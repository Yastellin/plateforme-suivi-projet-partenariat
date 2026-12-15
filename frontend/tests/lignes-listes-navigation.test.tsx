// @vitest-environment jsdom
import { act, createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConventionsListePage } from '@/features/conventions/pages/ConventionsListePage';
import { ProjetsListePage } from '@/features/projets/pages/ProjetsListePage';
import { PartenairesListePage } from '@/features/partenaires/pages/PartenairesListePage';
import { PartenariatsListePage } from '@/features/partenariats/pages/PartenariatsListePage';
import type { RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({ role: 'PRESIDENCE' as RoleUtilisateur }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('@/hooks/useDebounce', () => ({ useDebounce: (v: unknown) => v }));
const meta = { page: 1, limit: 20, total: 1, totalPages: 1 };
const origine = () => etat.role === 'ETABLISSEMENT' ? 'ETABLISSEMENT' : 'PRESIDENCE';
const date = '2026-12-01';
vi.mock('@/features/conventions/api/useConventions', () => ({ useConventions: () => ({ isLoading: false, data: { meta, data: [
  { id: 'convention-1', titre: 'Convention test', reference: 'CONV-TEST', statut: 'BROUILLON', date_signature: date },
] } }) }));
vi.mock('@/features/projets/api/useProjets', () => ({ useProjets: () => ({ isLoading: false, data: { meta, data: [
  { id: 'projet-1', nom: 'Projet test', type: 'Recherche', statut: 'EN_COURS', date_debut: date, date_fin_prevue: date, cree_par_role: origine(), archive: false },
] } }) }));
vi.mock('@/features/partenaires/api/usePartenaires', () => ({ usePartenaires: () => ({ isLoading: false, data: { meta, data: [
  { id: 'partenaire-1', nom: 'Partenaire test', type: 'Université', pays: 'Madagascar', statut: 'ACTIF', cree_par_role: origine() },
] } }) }));
vi.mock('@/features/partenariats/api/usePartenariats', () => ({ usePartenariats: () => ({ isLoading: false, data: { meta, data: [
  { id: 'partenariat-1', intitule: 'Partenariat test', domaine: 'RECHERCHE', statut: 'EN_COURS', partenaires: [], etablissements: [], date_debut: date, cree_par_role: origine() },
] } }) }));
vi.mock('@/features/etablissements/api/useEtablissements', () => ({ useEtablissements: () => ({ data: { data: [] } }) }));
vi.mock('@/features/conventions/api/useArchiverConvention', () => ({ useArchiverConvention: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/projets/api/useArchiverProjet', () => ({ useArchiverProjet: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenaires/api/useArchiverPartenaire', () => ({ useArchiverPartenaire: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenariats/api/useArchiverPartenariat', () => ({ useArchiverPartenariat: () => ({ mutate: vi.fn() }) }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let cle = 0;
function Position() { return createElement('output', { 'data-position': true }, useLocation().pathname); }
async function afficher(Page: ComponentType) {
  await act(async () => racine.render(createElement(MemoryRouter, { key: ++cle, initialEntries: ['/liste'] },
    createElement(Page), createElement(Position))));
}
const position = () => conteneur.querySelector('output')?.textContent;
const click = async (element: Element) => act(async () => {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
});
beforeEach(() => {
  etat.role = 'PRESIDENCE';
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });

const pages = [
  ['Conventions', ConventionsListePage, 'conventions/convention-1'],
  ['Projets', ProjetsListePage, 'projets/projet-1'],
  ['Partenaires', PartenairesListePage, 'partenaires-partenariats/partenaires/partenaire-1'],
  ['Partenariats', PartenariatsListePage, 'partenaires-partenariats/partenariats/partenariat-1'],
] as const;

describe.each(pages)('navigation des lignes : %s', (_nom, Page, detail) => {
  it.each(['PRESIDENCE', 'ETABLISSEMENT', 'DECIDEUR'] as const)('ouvre le détail depuis toutes les cellules hors Actions pour %s', async (role) => {
    etat.role = role;
    const base = role === 'PRESIDENCE' ? '/presidence' : role === 'ETABLISSEMENT' ? '/etablissement' : '/decideur';
    await afficher(Page);
    const nombreCellules = conteneur.querySelectorAll('tbody tr td:not([data-actions])').length;
    expect(nombreCellules).toBeGreaterThan(2);
    for (let index = 0; index < nombreCellules; index++) {
      await afficher(Page);
      const cellule = conteneur.querySelectorAll('tbody tr td:not([data-actions])')[index];
      await click(cellule);
      expect(position()).toBe(`${base}/${detail}`);
    }
  });

  // Les conventions ne sont routées que pour Présidence et Décideur.
  it.each(_nom === 'Conventions' ? ['PRESIDENCE', 'DECIDEUR'] as const : ['PRESIDENCE', 'ETABLISSEMENT', 'DECIDEUR'] as const)('sépare Voir et Modifier avec des icônes accessibles pour %s', async (role) => {
    etat.role = role;
    const base = role === 'PRESIDENCE' ? '/presidence' : role === 'ETABLISSEMENT' ? '/etablissement' : '/decideur';
    await afficher(Page);
    const voir = conteneur.querySelector('td[data-actions] a[title="Voir"]')!;
    expect(voir.getAttribute('aria-label')).toMatch(/^Voir /);
    expect(voir.querySelector('svg')).not.toBeNull();
    await click(voir.querySelector('svg')!);
    expect(position()).toBe(`${base}/${detail}`);
    await afficher(Page);
    const modifier = conteneur.querySelector('td[data-actions] a[title="Modifier"]');
    if (role === 'DECIDEUR') {
      expect(modifier).toBeNull();
      expect(conteneur.querySelector('td[data-actions] button')).toBeNull();
    } else {
      expect(modifier?.getAttribute('aria-label')).toMatch(/^Modifier /);
      await click(modifier!.querySelector('svg')!);
      expect(position()).toBe(`${base}/${detail}/modifier`);
    }
  });

  it('ne navigue ni sur le fond de la cellule Actions ni sur Archiver', async () => {
    await afficher(Page);
    const actions = conteneur.querySelector('tbody td[data-actions]')!;
    expect(actions).not.toBeNull();
    await click(actions);
    expect(position()).toBe('/liste');
    const archiver = actions.querySelector('button[aria-label^="Archiver"]')!;
    await click(archiver.querySelector('svg') ?? archiver);
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(position()).toBe('/liste');
  });

  it('préserve le lien du titre et la navigation clavier de la ligne', async () => {
    await afficher(Page);
    const titre = conteneur.querySelector('tbody tr td a')!;
    await click(titre);
    expect(position()).toBe(`/presidence/${detail}`);
    await afficher(Page);
    const ligne = conteneur.querySelector<HTMLTableRowElement>('tbody tr')!;
    expect(ligne.tabIndex).toBe(0);
    expect(ligne.getAttribute('aria-label')).toMatch(/^Voir /);
    expect(ligne.getAttribute('role')).not.toBe('link');
    await act(async () => ligne.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
    expect(position()).toBe(`/presidence/${detail}`);
  });
});
