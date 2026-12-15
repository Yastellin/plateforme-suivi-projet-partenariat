// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSynchronisation } from '@/hooks/useSynchronisation';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/lib/api-client', () => ({ default: { get: mocks.get } }));
;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function EcranOuvert() { useSynchronisation(); return null; }
let conteneur: HTMLDivElement;
let racine: Root;
let client: QueryClient;
let flux: ReadableStreamDefaultController<Uint8Array>;
let actualiser: ReturnType<typeof vi.spyOn>;
const encodeur = new TextEncoder();

beforeEach(async () => {
  vi.useFakeTimers();
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
  client = new QueryClient();
  actualiser = vi.spyOn(client, 'invalidateQueries');
  mocks.get.mockReset();
  mocks.get.mockImplementation((_url, config: { signal: AbortSignal }) => Promise.resolve({
    data: new ReadableStream<Uint8Array>({
      start(controller) {
        flux = controller;
        config.signal.addEventListener('abort', () => { try { controller.close(); } catch { /* flux déjà fermé */ } }, { once: true });
      },
    }),
  }));
  await act(async () => racine.render(createElement(QueryClientProvider, { client }, createElement(EcranOuvert))));
});

afterEach(async () => {
  await act(async () => racine.unmount());
  client.clear();
  conteneur.remove();
  vi.useRealTimers();
});

describe('actualisation des écrans déjà ouverts', () => {
  it('utilise un flux authentifiable par en-tête et non un token dans l’URL', () => {
    expect(mocks.get).toHaveBeenCalledWith('/synchronisation/flux', expect.objectContaining({
      adapter: 'fetch', responseType: 'stream', headers: { Accept: 'text/event-stream' }, signal: expect.any(AbortSignal),
    }));
  });

  it('assemble les fragments SSE, ignore les battements et regroupe les mises à jour', async () => {
    await act(async () => {
      flux.enqueue(encodeur.encode('data: connexion\n\n'));
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(actualiser).not.toHaveBeenCalled();
    await act(async () => {
      flux.enqueue(encodeur.encode('data: actu'));
      flux.enqueue(encodeur.encode('aliser\n\ndata: actualiser\n\n'));
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(actualiser).toHaveBeenCalledTimes(1);
  });

  it('se reconnecte après une coupure et relit les données sur l’événement initial', async () => {
    await act(async () => {
      flux.error(new Error('Connexion interrompue'));
      await vi.advanceTimersByTimeAsync(3100);
    });
    expect(mocks.get).toHaveBeenCalledTimes(2);
    await act(async () => {
      flux.enqueue(encodeur.encode('data: actualiser\n\n'));
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(actualiser).toHaveBeenCalledTimes(1);
  });
});
