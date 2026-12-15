// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjetDetailPage } from '@/features/projets/pages/ProjetDetailPage';
import type { Projet, RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  projet: undefined as Projet | undefined,
  chargement: false,
  televerser: vi.fn(),
  cibleListe: vi.fn(),
}));
vi.mock('@/features/appels-collaboration/components/AppelsCollaborationPanel', () => ({ AppelsCollaborationPanel: () => null }))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('react-router-dom', async (original) => ({
  ...await original<typeof import('react-router-dom')>(),
  useParams: () => ({ id: 'projet-test' }),
}));
vi.mock('@/features/projets/api/useProjet', () => ({
  useProjet: () => ({ data: etat.projet, isLoading: etat.chargement }),
}));
vi.mock('@/features/projets/api/useArchiverProjet', () => ({
  useArchiverProjet: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/projets/api/useRenouvelerProjet', () => ({
  useRenouvelerProjet: () => ({ mutate: vi.fn(), isPending: false }),
  peutRenouvelerProjet: () => false,
}));
vi.mock('@/features/projets/api/usePublierProjet', () => ({
  usePublierProjet: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/documents/api/useUploadDocument', () => ({
  useUploadDocument: () => ({ isPending: false, mutateAsync: etat.televerser }),
}));
vi.mock('@/features/documents/components/ListeDocumentsEntite', () => ({
  ListeDocumentsEntite: (props: { projetId: string; peutModifier: boolean }) => {
    etat.cibleListe(props);
    return createElement('ul', { 'aria-label': 'Fichiers existants' }, createElement('li', null, 'rapport.pdf'));
  },
}));
vi.mock('react-dropzone', () => ({
  useDropzone: (options: { onDrop: (fichiers: File[]) => void }) => ({
    getRootProps: () => ({}),
    getInputProps: () => ({
      type: 'file', multiple: true,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => options.onDrop(Array.from(event.currentTarget.files ?? [])),
    }),
    isDragActive: false,
    open: vi.fn(),
  }),
}));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
const afficher = async () => act(async () => {
  racine.render(createElement(MemoryRouter, null, createElement(ProjetDetailPage)));
});
beforeEach(() => {
  etat.role = 'PRESIDENCE';
  etat.chargement = false;
  etat.projet = {
    id: 'projet-test', nom: 'Projet de recherche', type: 'Recherche', statut: 'BROUILLON',
    cree_par_role: 'PRESIDENCE', budget: null, archive: false,
    date_debut: '2026-01-01', date_fin_prevue: '2028-01-01', created_at: '2026-01-01',
  } as Projet;
  etat.televerser.mockReset().mockResolvedValue(undefined);
  etat.cibleListe.mockClear();
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('fiche projet en pleine largeur', () => {
  it('répartit informations/documents à gauche et statut/actions à droite', async () => {
    await afficher();
    const page = conteneur.firstElementChild!;
    expect(page.classList.contains('w-full')).toBe(true);
    expect(page.classList.contains('min-w-0')).toBe(true);
    const cartes = Array.from(page.querySelectorAll('section'));
    expect(cartes.map((carte) => carte.querySelector('h2')?.textContent)).toEqual([
      'Informations générales', 'Financement', 'Période', 'Porteur du projet', 'Relations du projet', 'Documents associés', 'Statut & Publication', 'Actions',
    ]);
    const gauche = conteneur.querySelector('[data-detail-main]')!;
    const droite = conteneur.querySelector('[data-detail-sidebar]')!;
    const grille = conteneur.querySelector('[data-detail-grid]')!;
    expect(grille.classList.contains('lg:grid-cols-3')).toBe(true);
    expect(grille.classList.contains('gap-6')).toBe(true);
    expect(gauche.classList.contains('lg:col-span-2')).toBe(true);
    expect(droite.classList.contains('lg:col-span-1')).toBe(true);
    expect(cartes[0].closest('[data-detail-main]')).toBe(gauche);
    const documents = cartes.find(c => c.querySelector('h2')?.textContent === 'Documents associés')!;
    expect(documents.parentElement).toBe(gauche);
    expect(documents.querySelector('header p')).toBeNull();
    expect(cartes[6].parentElement).toBe(droite);
    expect(cartes[7].parentElement).toBe(droite);
    expect(conteneur.querySelector('a[href="/presidence/publications/projet-test"]')).not.toBeNull();
    expect(conteneur.querySelector('a[href="/presidence/projets/projet-test/modifier"]')).toBeNull();
    const liste = conteneur.querySelector('[aria-label="Fichiers existants"]')!;
    const depot = conteneur.querySelector('input[type="file"]')!;
    expect(liste.closest('section')).toBe(documents);
    expect(depot.closest('section')).toBe(documents);
    expect(liste.previousElementSibling?.contains(depot)).toBe(true);
    expect(depot.parentElement?.classList.contains('border-dashed')).toBe(true);
    expect(etat.cibleListe).toHaveBeenCalledWith({ projetId: 'projet-test', peutModifier: true, peutSupprimer: true });
  });

  it('propose la publication autorisée dans la carte de statut et l’archivage dans Actions', async () => {
    await afficher();
    const sidebar = conteneur.querySelector('[data-detail-sidebar]')!;
    const publication = Array.from(sidebar.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Publier')!;
    const archive = Array.from(sidebar.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Archiver')!;
    expect(publication.closest('section')?.querySelector('h2')?.textContent).toBe('Statut & Publication');
    expect(publication.classList.contains('bg-[#047857]')).toBe(true);
    expect(archive.closest('section')?.querySelector('h2')?.textContent).toBe('Actions');
    expect(archive.classList.contains('bg-red-600')).toBe(true);
    expect(publication.type).toBe('button');
  });

  it('affiche un badge Publié non cliquable et un lien public, sans seconde publication', async () => {
    etat.projet!.publie_le = '2026-12-11';
    await afficher();
    const badge = conteneur.querySelector('[data-publication-status]')!;
    expect(badge.tagName).toBe('SPAN');
    expect(badge.textContent).toBe('Publié');
    expect(badge.closest('button, a')).toBeNull();
    expect(conteneur.querySelector('a[href="/projets/projet-test"]')?.textContent).toContain('Voir la page publique');
    expect(Array.from(conteneur.querySelectorAll('button')).some((b) => b.textContent?.trim() === 'Publier')).toBe(false);
  });

  it('téléverse depuis la carte Documents avec le rattachement projet', async () => {
    await afficher();
    const fichier = new File(['contenu'], 'annexe.pdf', { type: 'application/pdf' });
    const champ = conteneur.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(champ, 'files', { value: [fichier] });
    await act(async () => champ.dispatchEvent(new Event('change', { bubbles: true })));
    const bouton = Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes('Téléverser'))!;
    await act(async () => bouton.click());
    expect(etat.televerser).toHaveBeenCalledWith(expect.objectContaining({ fichier, projet_id: 'projet-test' }));
  });

  it('préserve la lecture seule des documents pour le décideur', async () => {
    etat.role = 'DECIDEUR';
    await afficher();
    expect(conteneur.textContent).toContain('rapport.pdf');
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
    expect(etat.cibleListe).toHaveBeenCalledWith({ projetId: 'projet-test', peutModifier: false, peutSupprimer: false });
    expect(conteneur.textContent).not.toContain('Gérer la publication');
  });

  it('préserve le message documentaire sans édition dans la fiche pour l’établissement propriétaire', async () => {
    etat.role = 'ETABLISSEMENT';
    etat.projet!.cree_par_role = 'ETABLISSEMENT';
    await afficher();
    expect(conteneur.textContent).toContain('Les documents officiels sont gérés par la Présidence.');
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
    expect(etat.cibleListe).not.toHaveBeenCalled();
    expect(conteneur.querySelector('a[href="/etablissement/projets/projet-test/modifier"]')).toBeNull();
  });

  it('gère un projet introuvable sans afficher les documents', async () => {
    etat.projet = undefined;
    await afficher();
    expect(conteneur.textContent).toContain('Projet introuvable.');
    expect(etat.cibleListe).not.toHaveBeenCalled();
  });
});
