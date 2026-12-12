// @vitest-environment jsdom
import { act, createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EtablissementsListePage } from '@/features/etablissements/pages/EtablissementsListePage';
import { EtablissementDetailPage } from '@/features/etablissements/pages/EtablissementDetailPage';
import type { RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  projets: vi.fn(), partenaires: vi.fn(), partenariats: vi.fn(), vide: false,
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('@/hooks/useDebounce', () => ({ useDebounce: (valeur: unknown) => valeur }));
vi.mock('react-router-dom', async (original) => ({
  ...await original<typeof import('react-router-dom')>(), useParams: () => ({ id: 'etablissement-1' }),
}));
const etablissement = { id: 'etablissement-1', nom: 'Faculté des Sciences', sigle: 'FDS' };
const meta = { page: 1, limit: 10, total: 11, totalPages: 2 };
vi.mock('@/features/etablissements/api/useEtablissements', () => ({ useEtablissements: () => ({ data: { data: [etablissement], meta }, isLoading: false }) }));
vi.mock('@/features/etablissements/api/useEtablissement', () => ({ useEtablissement: () => ({ data: etablissement, isLoading: false }) }));
vi.mock('@/features/tableau-de-bord/api/useComparatifEtablissements', () => ({ useComparatifEtablissements: () => ({ data: [{ etablissement_id: 'etablissement-1', projets: 11, projets_actifs: 1, partenaires: 11, partenariats: 11 }] }) }));
vi.mock('@/features/projets/api/useProjets', () => ({ useProjets: (filtres: unknown) => {
  etat.projets(filtres);
  return { data: { meta, data: etat.vide ? [] : [{ id: 'projet-1', nom: 'Projet test', statut: 'EN_COURS', date_debut: '2026-01-01', date_fin_prevue: '2028-01-01' }] } };
} }));
vi.mock('@/features/partenaires/api/usePartenaires', () => ({ usePartenaires: (filtres: unknown) => {
  etat.partenaires(filtres);
  return { data: { meta, data: etat.vide ? [] : [{ id: 'partenaire-1', nom: 'Université partenaire', type: 'Université', pays: 'Madagascar' }] } };
} }));
vi.mock('@/features/partenariats/api/usePartenariats', () => ({ usePartenariats: (filtres: unknown) => {
  etat.partenariats(filtres);
  return { data: { meta, data: etat.vide ? [] : [{ id: 'partenariat-1', intitule: 'Accord test', partenaires: [], domaine: 'RECHERCHE', statut: 'EN_COURS', date_debut: '2026-01-01' }] } };
} }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let cle = 0;
function Position() {
  const location = useLocation();
  return createElement('output', { 'data-state': JSON.stringify(location.state) }, location.pathname);
}
const position = () => conteneur.querySelector('output')?.textContent;
const clic = async (element: Element) => act(async () => element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
async function afficher(Page: ComponentType) {
  await act(async () => racine.render(createElement(MemoryRouter, { key: ++cle, initialEntries: ['/initial'] }, createElement(Page), createElement(Position))));
}
beforeEach(() => {
  etat.role = 'PRESIDENCE'; etat.vide = false;
  etat.projets.mockClear(); etat.partenaires.mockClear(); etat.partenariats.mockClear();
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });

const sections = [
  ['Projets', 'projets/projet-1'],
  ['Partenariats', 'partenaires-partenariats/partenariats/partenariat-1'],
  ['Partenaires', 'partenaires-partenariats/partenaires/partenaire-1'],
] as const;
const section = (titre: string) => Array.from(conteneur.querySelectorAll('section')).find((s) => s.querySelector('h2')?.textContent?.startsWith(titre))!;

describe.each(['PRESIDENCE', 'DECIDEUR'] as const)('navigation établissements pour %s', (role) => {
  const base = role === 'PRESIDENCE' ? '/presidence' : '/decideur';
  beforeEach(() => { etat.role = role; });

  it('ouvre la fiche depuis chaque colonne de la liste hors Actions', async () => {
    await afficher(EtablissementsListePage);
    const nombre = conteneur.querySelectorAll('tbody td:not([data-actions])').length;
    expect(nombre).toBe(5);
    for (let index = 0; index < nombre; index++) {
      await afficher(EtablissementsListePage);
      await clic(conteneur.querySelectorAll('tbody td:not([data-actions])')[index]);
      expect(position()).toBe(`${base}/etablissements/etablissement-1`);
    }
  });

  it('exclut le fond de la cellule Actions mais conserve son lien Ouvrir', async () => {
    await afficher(EtablissementsListePage);
    const actions = conteneur.querySelector('tbody td[data-actions]')!;
    await clic(actions);
    expect(position()).toBe('/initial');
    await clic(actions.querySelector('a')!);
    expect(position()).toBe(`${base}/etablissements/etablissement-1`);
  });

  it.each(sections)('ouvre le bon détail depuis chaque cellule du tableau %s', async (titre, chemin) => {
    await afficher(EtablissementDetailPage);
    const nombre = section(titre).querySelectorAll('tbody td').length;
    expect(nombre).toBeGreaterThan(2);
    for (let index = 0; index < nombre; index++) {
      await afficher(EtablissementDetailPage);
      const cellule = section(titre).querySelectorAll('tbody td')[index];
      await clic(cellule.firstElementChild ?? cellule);
      expect(position()).toBe(`${base}/${chemin}`);
      if (!chemin.startsWith('etablissements/')) {
        expect(JSON.parse(conteneur.querySelector('output')!.getAttribute('data-state')!))
          .toEqual({ fromEstablishment: { id: 'etablissement-1', name: 'FDS' } });
      }
    }
  });

  it('permet la navigation par Entrée depuis les quatre tableaux', async () => {
    for (const [Page, selecteur, chemin] of [
      [EtablissementsListePage, 'tbody tr', 'etablissements/etablissement-1'],
      ...sections.map(([titre, chemin]) => [EtablissementDetailPage, titre, chemin] as const),
    ] as const) {
      await afficher(Page);
      const ligne = selecteur === 'tbody tr' ? conteneur.querySelector('tbody tr')! : section(selecteur).querySelector('tbody tr')!;
      expect(ligne.getAttribute('tabindex')).toBe('0');
      await act(async () => ligne.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
      expect(position()).toBe(`${base}/${chemin}`);
      if (!chemin.startsWith('etablissements/')) {
        expect(JSON.parse(conteneur.querySelector('output')!.getAttribute('data-state')!))
          .toEqual({ fromEstablishment: { id: 'etablissement-1', name: 'FDS' } });
      }
    }
  });
});

describe('contrôles conservés hors des lignes', () => {
  it('conserve une pagination indépendante pour les trois tableaux sans navigation de détail', async () => {
    await afficher(EtablissementDetailPage);
    await clic(section('Projets').querySelector('[aria-label="Page suivante"]')!);
    expect(etat.projets).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, etablissement_id: 'etablissement-1', vue: 'ETABLISSEMENT' }));
    expect(etat.partenaires).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    expect(etat.partenariats).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    expect(position()).toBe('/initial');
  });

  it('ne rend pas les lignes vides cliquables', async () => {
    etat.vide = true;
    await afficher(EtablissementDetailPage);
    expect(conteneur.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(conteneur.querySelectorAll('tbody tr[tabindex]')).toHaveLength(0);
    await clic(conteneur.querySelector('tbody td')!);
    expect(position()).toBe('/initial');
  });
});
