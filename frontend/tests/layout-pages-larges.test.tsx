// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConventionCreatePage } from '@/features/conventions/pages/ConventionCreatePage';
import { ConventionEditPage } from '@/features/conventions/pages/ConventionEditPage';
import { EtablissementDetailPage } from '@/features/etablissements/pages/EtablissementDetailPage';

vi.mock('react-router-dom', async (original) => ({
  ...await original<typeof import('react-router-dom')>(),
  useParams: () => ({ id: 'test' }),
}));
vi.mock('@/features/conventions/components/ConventionForm', () => ({ ConventionForm: () => createElement('form') }));
vi.mock('@/features/conventions/api/useConvention', () => ({ useConvention: () => ({ data: { id: 'test', reference: 'CONV-TEST' }, isLoading: false }) }));
vi.mock('@/hooks/usePermissions', () => ({ usePermissions: () => ({ estDecideur: false }) }));
vi.mock('@/features/etablissements/api/useEtablissement', () => ({ useEtablissement: () => ({ data: { id: 'uuid-etablissement-secret', nom: 'Faculté des Sciences', sigle: 'FDS', logo_url: '/uploads/logos/fds.png', created_at: '1999-01-02', updated_at: '2000-03-04' }, isLoading: false }) }));
vi.mock('@/features/tableau-de-bord/api/useComparatifEtablissements', () => ({ useComparatifEtablissements: () => ({ data: [] }) }));
const pageVide = () => ({ data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }, isLoading: false });
vi.mock('@/features/projets/api/useProjets', () => ({ useProjets: () => pageVide() }));
vi.mock('@/features/partenaires/api/usePartenaires', () => ({ usePartenaires: () => pageVide() }));
vi.mock('@/features/partenariats/api/usePartenariats', () => ({ usePartenariats: () => pageVide() }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => {
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('pages pleine largeur', () => {
  it('affiche les attributs de l’établissement et les valeurs absentes avec DataLabel/DataValue', async () => {
    await act(async () => racine.render(createElement(MemoryRouter, null, createElement(EtablissementDetailPage))));
    const labels = new Map(Array.from(conteneur.querySelectorAll('dt')).map(dt => [dt.textContent, dt.nextElementSibling]));
    expect(labels.get('Nom')?.textContent).toBe('Faculté des Sciences');
    expect(labels.get('Sigle')?.textContent).toBe('FDS');
    for (const label of ['Description']) {
      expect(labels.get(label)?.textContent).toBe('Non renseigné');
      expect(labels.get(label)?.getAttribute('data-typography')).toBe('value');
    }
    // Le logo réel est conservé, sans sa description technique redondante.
    expect(conteneur.querySelector('header img')?.getAttribute('src')).toBe('/api/uploads/logos/fds.png');
    for (const label of ['Identifiant', 'ID', 'Logo', 'Créé le', 'Modifié le', 'Dernière modification']) expect(labels.has(label)).toBe(false);
    for (const texte of ['uuid-etablissement-secret', '1999', '2000', 'Renseigné (affiché']) expect(conteneur.textContent).not.toContain(texte);
  });

  it.each([
    ['création convention', ConventionCreatePage],
    ['modification convention', ConventionEditPage],
    ['détail établissement', EtablissementDetailPage],
  ] as const)('%s utilise toute la largeur disponible sans conteneur centré restrictif', async (_nom, Page) => {
    await act(async () => racine.render(createElement(MemoryRouter, null, createElement(Page))));
    const page = conteneur.firstElementChild!;
    expect(page.classList.contains('w-full')).toBe(true);
    expect(page.classList.contains('min-w-0')).toBe(true);
    expect(page.className).not.toMatch(/max-w-|mx-auto/);
  });

  it('conserve les trois tableaux de l’établissement et leur défilement horizontal local', async () => {
    await act(async () => racine.render(createElement(MemoryRouter, null, createElement(EtablissementDetailPage))));
    const tableaux = conteneur.querySelectorAll('table');
    expect(tableaux).toHaveLength(3);
    tableaux.forEach((tableau) => {
      expect(tableau.classList.contains('w-full')).toBe(true);
      expect(tableau.parentElement?.classList.contains('overflow-x-auto')).toBe(true);
    });
  });
});
