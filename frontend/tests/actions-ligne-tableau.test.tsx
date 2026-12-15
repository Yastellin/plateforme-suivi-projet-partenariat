// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ActionsLigneTableau } from '@/components/shared/ActionsLigneTableau';

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => { conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur); });
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
function Position() { const location = useLocation(); return createElement('output', null, JSON.stringify({ path: location.pathname, state: location.state })); }
const provenance = { fromEstablishment: { id: 'fds', name: 'FDS' } };

it.each(['Voir', 'Modifier'])('isole %s de la ligne sans bloquer le lien, et conserve le contexte', async (action) => {
  const clicLigne = vi.fn();
  const toucheLigne = vi.fn();
  await act(async () => racine.render(createElement(MemoryRouter, { initialEntries: [{ pathname: '/liste', state: { ...provenance, ancienBrouillon: true } }] },
    createElement('table', null, createElement('tbody', null, createElement('tr', { onClick: clicLigne, onKeyDown: toucheLigne }, createElement('td', null,
      createElement(ActionsLigneTableau, { nom: 'Accord test', versDetail: '/fiche', versModification: '/fiche/modifier' }))))), createElement(Position))));
  const lien = conteneur.querySelector<HTMLElement>(`a[title="${action}"]`)!;
  expect(lien.dataset.variant).toBe('info');
  expect(lien.dataset.size).toBe('icon');
  await act(async () => {
    lien.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    lien.querySelector('svg')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
  expect(clicLigne).not.toHaveBeenCalled();
  expect(toucheLigne).not.toHaveBeenCalled();
  expect(JSON.parse(conteneur.querySelector('output')!.textContent!)).toEqual({ path: action === 'Voir' ? '/fiche' : '/fiche/modifier', state: provenance });
});

it('déclenche Archiver une seule fois sans déclencher la ligne', async () => {
  const clicLigne = vi.fn();
  const archiver = vi.fn();
  await act(async () => racine.render(createElement(MemoryRouter, null,
    createElement('table', null, createElement('tbody', null, createElement('tr', { onClick: clicLigne }, createElement('td', null,
      createElement(ActionsLigneTableau, { nom: 'Accord test', versDetail: '/fiche', onArchiver: archiver }))))))));
  const bouton = conteneur.querySelector('button')!;
  expect(bouton.dataset.variant).toBe('dangerGhost');
  expect(bouton.dataset.size).toBe('icon');
  expect(bouton.getAttribute('aria-label')).toBe('Archiver Accord test');
  expect(bouton.getAttribute('title')).toBe('Archiver');
  await act(async () => bouton.click());
  expect(archiver).toHaveBeenCalledOnce();
  expect(clicLigne).not.toHaveBeenCalled();
  expect(conteneur.querySelector('a[title="Modifier"]')).toBeNull();
});
