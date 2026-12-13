// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConventionDetailPage } from '@/features/conventions/pages/ConventionDetailPage';
import type { Convention, RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  convention: undefined as Convention | undefined,
  chargement: false,
  televerser: vi.fn(),
  cibleListe: vi.fn(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('react-router-dom', async (original) => ({
  ...await original<typeof import('react-router-dom')>(),
  useParams: () => ({ id: 'convention-test' }),
}));
vi.mock('@/features/conventions/api/useConvention', () => ({
  useConvention: () => ({ data: etat.convention, isLoading: etat.chargement }),
}));
vi.mock('@/features/conventions/api/useArchiverConvention', () => ({
  useArchiverConvention: () => ({ mutate: vi.fn() }),
}));
vi.mock('@/features/conventions/api/useRenouvelerConvention', () => ({
  useRenouvelerConvention: () => ({ mutate: vi.fn(), isPending: false }),
  peutRenouvelerConvention: () => false,
}));
vi.mock('@/features/documents/api/useUploadDocument', () => ({
  useUploadDocument: () => ({ isPending: false, mutateAsync: etat.televerser }),
}));
vi.mock('@/features/documents/components/ListeDocumentsEntite', () => ({
  ListeDocumentsEntite: ({ conventionId }: { conventionId: string }) => {
    etat.cibleListe(conventionId);
    return createElement('ul', { 'aria-label': 'Fichiers existants' },
      createElement('li', null, 'export_tout.pdf'),
      createElement('li', null, 'PROG-RESEAU.pdf'));
  },
}));
// Même sélection native que dans les tests du composant, sans dépendre du DnD du navigateur.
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
  racine.render(createElement(MemoryRouter, null, createElement(ConventionDetailPage)));
});
beforeEach(() => {
  etat.role = 'PRESIDENCE';
  etat.chargement = false;
  etat.convention = {
    id: 'convention-test', titre: 'Convention de recherche', reference: 'CONV-TEST',
    statut: 'BROUILLON', description: 'Description de la convention',
  } as Convention;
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

describe('fiche convention : vue unique et documents intégrés', () => {
  it('complète les attributs de traçabilité dans Informations générales', async () => {
    Object.assign(etat.convention!, { archive: false, nombre_renouvellements: 0, created_at: '2026-01-01', updated_at: '2026-12-01' });
    await afficher();
    const champs = new Map(Array.from(conteneur.querySelectorAll('dt')).map(dt => [dt.textContent, dt.nextElementSibling?.textContent]));
    expect(champs.get('Titre')).toBe('Convention de recherche');
    expect(champs.get('Identifiant')).toBe('convention-test');
    expect(champs.get('Créé le')).toContain('2026');
    expect(champs.get('Modifié le')).toContain('2026');
    expect(champs.get('Renouvellements')).toBe('0');
    for (const libelle of ['Date de signature', 'Date de début', 'Date de fin', 'Partenariat', 'Projet', 'Cotutelle']) expect(champs.get(libelle)).toBe('Non renseigné');
  });

  it('affiche toutes les informations sans onglets et le dépôt juste avant les documents dans la même carte', async () => {
    await afficher();
    expect(conteneur.querySelector('[role="tablist"], [role="tab"], [role="tabpanel"]')).toBeNull();
    for (const titre of ['Informations générales', 'Dates', 'Liens', 'Description', 'Documents associés']) {
      expect(Array.from(conteneur.querySelectorAll('h2')).filter((h) => h.textContent === titre)).toHaveLength(1);
    }
    const liste = conteneur.querySelector('[aria-label="Fichiers existants"]')!;
    const depot = conteneur.querySelector('input[type="file"]')!;
    expect(depot.closest('section')).toBe(liste.closest('section'));
    expect(liste.previousElementSibling?.contains(depot)).toBe(true);
    expect(depot.parentElement?.classList.contains('border-dashed')).toBe(true);
    expect(conteneur.querySelectorAll('input[type="file"]')).toHaveLength(1);
    expect(conteneur.querySelectorAll('[aria-label="Fichiers existants"]')).toHaveLength(1);
    expect(etat.cibleListe).toHaveBeenCalledWith('convention-test');
    expect(conteneur.querySelector('a[href$="/modifier"]')).toBeNull();
    expect(Array.from(conteneur.querySelectorAll('button')).some((b) => b.textContent?.trim() === 'Modifier')).toBe(false);
  });

  it('partage la structure 2/3–1/3 sans inventer une publication de convention', async () => {
    await afficher();
    expect(conteneur.querySelector('[data-detail-grid]')?.classList.contains('lg:grid-cols-3')).toBe(true);
    expect(conteneur.querySelector('[data-detail-main]')?.classList.contains('lg:col-span-2')).toBe(true);
    expect(conteneur.querySelector('[data-detail-sidebar]')?.textContent).toContain('ne dispose pas de page publique');
    expect(Array.from(conteneur.querySelectorAll('button')).some((b) => b.textContent?.trim() === 'Publier')).toBe(false);
  });

  it('permet un téléversement depuis la fiche avec le bon rattachement convention', async () => {
    await afficher();
    const fichier = new File(['contenu'], 'annexe.pdf', { type: 'application/pdf' });
    const champ = conteneur.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(champ, 'files', { value: [fichier] });
    await act(async () => champ.dispatchEvent(new Event('change', { bubbles: true })));
    const bouton = Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes('Téléverser'))!;
    expect(bouton).toBeDefined();
    await act(async () => bouton.click());
    expect(etat.televerser).toHaveBeenCalledWith(expect.objectContaining({ fichier, convention_id: 'convention-test' }));
    expect(conteneur.querySelector('[aria-label="Fichiers existants"]')).not.toBeNull();
  });

  it('conserve la liste en lecture seule pour le décideur, sans téléversement', async () => {
    etat.role = 'DECIDEUR';
    await afficher();
    expect(conteneur.textContent).toContain('export_tout.pdf');
    expect(conteneur.textContent).toContain('PROG-RESEAU.pdf');
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
    expect(conteneur.textContent).not.toContain('Téléverser des documents');
  });

  it('ne présente pas de gestion documentaire au compte établissement', async () => {
    etat.role = 'ETABLISSEMENT';
    await afficher();
    expect(conteneur.textContent).not.toContain('Documents associés');
    expect(conteneur.querySelector('input[type="file"]')).toBeNull();
  });

  it('gère une convention introuvable sans afficher les documents', async () => {
    etat.convention = undefined;
    await afficher();
    expect(conteneur.textContent).toContain('Convention introuvable');
    expect(etat.cibleListe).not.toHaveBeenCalled();
  });
});
