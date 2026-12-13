// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartenairesListePage } from '@/features/partenaires/pages/PartenairesListePage';

const mocks = vi.hoisted(() => ({ filtres: vi.fn(), role: 'ETABLISSEMENT' }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: mocks.role } }) }));
vi.mock('@/hooks/usePermissions', () => ({ usePermissions: () => ({ peutCreer: true, estEtablissement: true }) }));
vi.mock('@/features/partenaires/api/useArchiverPartenaire', () => ({ useArchiverPartenaire: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/features/partenaires/api/usePartenaires', () => ({ usePartenaires: (filtres: unknown) => {
  mocks.filtres(filtres);
  return { data: { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }, isLoading: false };
} }));
;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => {
  mocks.filtres.mockClear();
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('liste des partenaires', () => {
  it.each(['PRESIDENCE', 'ETABLISSEMENT', 'DECIDEUR'])('masque la création et conserve le filtre actif réinitialisable pour %s', async (role) => {
    mocks.role = role;
    await act(async () => racine.render(createElement(MemoryRouter, { initialEntries: ['/etablissement/partenaires?statut=ACTIF'] }, createElement(PartenairesListePage))));
    expect(conteneur.querySelector('a[href$="/partenaires/nouveau"]')).toBeNull();
    expect(conteneur.textContent).not.toContain('Nouveau partenaire');
    expect(conteneur.querySelector('[data-list-count]')?.textContent).toBe('0 partenaire enregistré');
    expect(conteneur.textContent).not.toContain('accessibles dans votre périmètre');
    expect(conteneur.textContent).not.toContain('Soumettre');
    const boutons = Array.from(conteneur.querySelectorAll('button'));
    expect(boutons.find((b) => b.textContent === 'Actifs')?.getAttribute('aria-pressed')).toBe('true');
    expect(mocks.filtres).toHaveBeenLastCalledWith(expect.objectContaining({ statut: 'ACTIF', page: 1 }));
    await act(async () => boutons.find((b) => b.textContent === 'Tous')?.click());
    expect(mocks.filtres).toHaveBeenLastCalledWith(expect.objectContaining({ statut: undefined, page: 1 }));
  });
});
