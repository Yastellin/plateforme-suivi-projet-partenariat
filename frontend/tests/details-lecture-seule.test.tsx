// @vitest-environment jsdom
import { act, createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjetDetailPage } from '@/features/projets/pages/ProjetDetailPage';
import { PartenaireDetailPage } from '@/features/partenaires/pages/PartenaireDetailPage';
import { PartenariatDetailPage } from '@/features/partenariats/pages/PartenariatDetailPage';
import type { RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  origine: 'ETABLISSEMENT' as RoleUtilisateur | null,
  contexte: false,
  rattachement: 'fds',
}));
const partenaire = () => ({ id: 'partenaire-1', nom: 'Partenaire FDS', type: 'Université', pays: 'Madagascar', statut: 'ACTIF', visibilite: 'PRIVE', contacts: [], cree_par_role: etat.origine, etablissement_id: etat.rattachement, soumis_le: '2026-01-01', archive: false });
vi.mock('@/features/appels-collaboration/components/AppelsCollaborationPanel', () => ({ AppelsCollaborationPanel: () => null }))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role, etablissement_id: 'fds' } }) }));
vi.mock('react-router-dom', async (original) => ({ ...await original<typeof import('react-router-dom')>(), useParams: () => ({ id: 'test' }) }));
vi.mock('@/features/projets/api/useProjet', () => ({ useProjet: () => ({ data: { id: 'projet-1', nom: 'Projet FDS', type: 'Recherche', statut: 'TERMINE', cree_par_role: etat.origine, etablissement_id: etat.rattachement, soumis_le: '2026-01-01', archive: false } }) }));
vi.mock('@/features/partenaires/api/usePartenaire', () => ({ usePartenaire: () => ({ data: partenaire() }) }));
vi.mock('@/features/partenariats/api/usePartenariat', () => ({ usePartenariat: () => ({ data: { id: 'partenariat-1', intitule: 'Accord FDS', domaine: 'RECHERCHE', statut: 'TERMINE', cree_par_role: etat.origine, etablissements: [{ id: etat.rattachement }], soumis_le: '2026-01-01', archive: false } }) }));
vi.mock('@/features/projets/api/useArchiverProjet', () => ({ useArchiverProjet: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/projets/api/usePublierProjet', () => ({ usePublierProjet: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/projets/api/useRenouvelerProjet', () => ({ useRenouvelerProjet: () => ({ mutate: vi.fn() }), peutRenouvelerProjet: () => true }));
vi.mock('@/features/partenaires/api/useUpdatePartenaire', () => ({ useUpdatePartenaire: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenaires/api/useArchiverPartenaire', () => ({ useArchiverPartenaire: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenariats/api/useUpdatePartenariat', () => ({ useUpdatePartenariat: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenariats/api/useArchiverPartenariat', () => ({ useArchiverPartenariat: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenariats/api/useRenouvelerPartenariat', () => ({ useRenouvelerPartenariat: () => ({ mutate: vi.fn() }), peutRenouvelerPartenariat: () => true }));
vi.mock('@/features/soumissions/api/useActionWorkflow', () => ({ useActionWorkflow: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/projets/components/ProjetInformations', () => ({ ProjetInformations: () => createElement('p', null, 'Informations projet') }));
vi.mock('@/features/partenaires/components/PartenaireInformations', () => ({ PartenaireInformations: () => createElement('p', null, 'Informations partenaire') }));
vi.mock('@/features/partenariats/components/PartenariatInformations', () => ({ PartenariatInformations: () => createElement('p', null, 'Informations partenariat') }));
vi.mock('@/features/partenaires/components/PartenaireCoordonnees', () => ({ PartenaireCoordonnees: () => null }));
vi.mock('@/features/partenaires/components/PartenaireForm', () => ({ PartenaireForm: () => createElement('form', { 'data-edition': true }) }));
vi.mock('@/features/partenariats/components/PartenariatForm', () => ({ PartenariatForm: () => createElement('form', { 'data-edition': true }) }));
vi.mock('@/components/shared/LogoUploader', () => ({ LogoUploader: ({ lectureSeule }: { lectureSeule: boolean }) => createElement('div', { 'data-logo-modifiable': String(!lectureSeule) }) }));
vi.mock('@/features/partenaires/components/ContactsSection', () => ({ ContactsSection: ({ peutGerer }: { peutGerer: boolean }) => createElement('div', { 'data-contacts-modifiables': String(peutGerer) }) }));
vi.mock('@/features/documents/components/DocumentDropzone', () => ({ DocumentDropzone: () => createElement('input', { type: 'file' }) }));
vi.mock('@/features/documents/components/ListeDocumentsEntite', () => ({
  ListeDocumentsEntite: ({ peutModifier = false, peutSupprimer = false }: { peutModifier?: boolean; peutSupprimer?: boolean }) => createElement('div', {
    'data-documents-modifiables': String(peutModifier), 'data-documents-suppression': String(peutSupprimer),
  }, createElement('a', { href: '/rapport.pdf' }, 'rapport.pdf')),
}));
// SectionDocumentsEntite reste réel : on vérifie aussi sa propagation des droits.

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let cle = 0;
beforeEach(() => {
  etat.role = 'PRESIDENCE'; etat.origine = 'ETABLISSEMENT'; etat.contexte = false; etat.rattachement = 'fds';
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
async function afficher(Page: ComponentType) {
  await act(async () => racine.render(createElement(MemoryRouter, {
    key: ++cle,
    initialEntries: [{ pathname: '/presidence/projets/test', state: etat.contexte ? { fromEstablishment: { name: 'FDS', id: 'fds' } } : undefined }],
  }, createElement(Page))));
}
const pages = [['projet', ProjetDetailPage], ['partenaire', PartenaireDetailPage], ['partenariat', PartenariatDetailPage]] as const;
const editionDisponible = () => Boolean(conteneur.querySelector('[data-edition], a[href$="/modifier"]')) || Array.from(conteneur.querySelectorAll('button')).some((b) => b.textContent?.includes('Modifier'));

function verifierLectureSeule() {
  expect(editionDisponible()).toBe(false);
  expect(conteneur.textContent).not.toContain('Transmission :');
  expect(conteneur.textContent).not.toContain('Transmis automatiquement à la Présidence');
  expect(conteneur.querySelector('input[type="file"]')).toBeNull();
  expect(conteneur.querySelector('[data-documents-modifiables="true"], [data-documents-suppression="true"]')).toBeNull();
  expect(conteneur.querySelector('[data-logo-modifiable="true"], [data-contacts-modifiables="true"]')).toBeNull();
  for (const texte of ['Archiver', 'Renouveler', 'Publier', 'Rendre visible', 'Ajouter à la vitrine', 'Gérer la publication']) {
    expect(conteneur.textContent).not.toContain(texte);
  }
  expect(conteneur.querySelector('a[href="/rapport.pdf"]')).not.toBeNull();
}

describe.each(pages)('lecture seule de la fiche %s', (_nom, Page) => {
  it.each([true, false])('masque toutes les mutations Présidence sur une donnée établissement (contexte : %s)', async (contexte) => {
    etat.contexte = contexte;
    await afficher(Page);
    verifierLectureSeule();
  });

  it('ne confond pas rattachement à un établissement et propriété établissement', async () => {
    etat.origine = 'PRESIDENCE'; etat.contexte = true;
    await afficher(Page);
    expect(editionDisponible()).toBe(false);
    expect(conteneur.querySelector('input[type="file"]')).not.toBeNull();
    expect(conteneur.querySelector('[data-documents-suppression="true"]')).not.toBeNull();
    expect(conteneur.textContent).toContain('Archiver');
    expect(conteneur.querySelector('[data-detail-grid]')?.classList.contains('lg:grid-cols-3')).toBe(true);
    const actions = conteneur.querySelector('[data-detail-sidebar]')!;
    expect(actions.textContent).toContain('Archiver');
  });

  it('reste en lecture seule si l’origine propriétaire est inconnue', async () => {
    etat.origine = null;
    await afficher(Page);
    verifierLectureSeule();
  });

  it('ne donne aucun droit documentaire à l’établissement propriétaire et réserve les formulaires à l’édition', async () => {
    etat.role = 'ETABLISSEMENT';
    await afficher(Page);
    expect(editionDisponible()).toBe(false);
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
  });

  it('préserve la lecture seule du décideur', async () => {
    etat.role = 'DECIDEUR';
    await afficher(Page);
    expect(editionDisponible()).toBe(false);
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
    expect(conteneur.querySelector('[data-documents-suppression="true"]')).toBeNull();
  });
});
