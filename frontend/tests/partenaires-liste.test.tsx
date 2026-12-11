// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartenairesListePage } from '@/features/partenaires/pages/PartenairesListePage';

const mocks = vi.hoisted(() => ({ filtres: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: 'ETABLISSEMENT' } }) }));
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
  it('conserve la création et rend le filtre de la carte actif visible et réinitialisable', async () => {
    await act(async () => racine.render(createElement(MemoryRouter, { initialEntries: ['/etablissement/partenaires?statut=ACTIF'] }, createElement(PartenairesListePage))));
    expect(conteneur.querySelector('a')?.getAttribute('href')).toBe('/etablissement/partenaires-partenariats/partenaires/nouveau');
    expect(conteneur.textContent).toContain('Nouveau partenaire');
    expect(conteneur.textContent).not.toContain('Soumettre');
    const boutons = Array.from(conteneur.querySelectorAll('button'));
    expect(boutons.find((b) => b.textContent === 'Actifs')?.getAttribute('aria-pressed')).toBe('true');
    expect(mocks.filtres).toHaveBeenLastCalledWith(expect.objectContaining({ statut: 'ACTIF', page: 1 }));
    await act(async () => boutons.find((b) => b.textContent === 'Tous')?.click());
    expect(mocks.filtres).toHaveBeenLastCalledWith(expect.objectContaining({ statut: undefined, page: 1 }));
  });
});
