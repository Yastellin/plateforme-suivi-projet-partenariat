// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartenaireDetailPage } from '@/features/partenaires/pages/PartenaireDetailPage';
import type { RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({ role: 'PRESIDENCE' as RoleUtilisateur }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('react-router-dom', async (original) => ({
  ...await original<typeof import('react-router-dom')>(), useParams: () => ({ id: 'partenaire-test' }),
}));
vi.mock('@/features/partenaires/api/usePartenaire', () => ({ usePartenaire: () => ({ data: {
  id: 'partenaire-test', nom: 'Université partenaire', type: 'Université', pays: 'Madagascar',
  statut: 'ACTIF', visibilite: 'PUBLIC', cree_par_role: 'PRESIDENCE', contacts: [],
  email: 'contact@universite.mg', adresse: 'Fianarantsoa',
}, isLoading: false }) }));
vi.mock('@/features/partenaires/api/useUpdatePartenaire', () => ({ useUpdatePartenaire: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/partenaires/api/useArchiverPartenaire', () => ({ useArchiverPartenaire: () => ({ mutate: vi.fn() }) }));
vi.mock('@/features/soumissions/api/useActionWorkflow', () => ({ useActionWorkflow: () => ({ mutate: vi.fn() }) }));
vi.mock('@/components/shared/LogoUploader', () => ({ LogoUploader: ({ lectureSeule }: { lectureSeule: boolean }) => createElement('div', { 'data-logo-lecture-seule': String(lectureSeule) }, 'Logo') }));
vi.mock('@/features/partenaires/components/ContactsSection', () => ({ ContactsSection: ({ peutGerer }: { peutGerer: boolean }) => createElement('section', { 'data-contacts-modifiables': String(peutGerer) }, createElement('h3', null, 'Contacts')) }));
vi.mock('@/features/documents/components/SectionDocumentsEntite', () => ({ SectionDocumentsEntite: ({ peutSupprimer }: { peutSupprimer: boolean }) => createElement('div', { 'data-documents-suppression': String(peutSupprimer) }, 'Liste documentaire') }));
vi.mock('@/features/partenaires/components/PartenaireForm', () => ({ PartenaireForm: () => createElement('form', { 'aria-label': 'Modifier le partenaire' }) }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => {
  etat.role = 'PRESIDENCE';
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
async function afficher() { await act(async () => racine.render(createElement(MemoryRouter, null, createElement(PartenaireDetailPage)))); }
const carte = (titre: string) => Array.from(conteneur.querySelectorAll('h3')).find((h) => h.textContent === titre)!.closest('section')!;

describe('fiche partenaire : grille responsive équilibrée', () => {
  it.each(['PRESIDENCE', 'ETABLISSEMENT', 'DECIDEUR'] as const)('répartit Informations sur deux colonnes et empile les trois cartes latérales pour %s', async (role) => {
    etat.role = role;
    await afficher();
    const informations = carte('Informations');
    const grille = informations.parentElement!;
    expect(grille.classList.contains('grid-cols-1')).toBe(true);
    expect(grille.classList.contains('lg:grid-cols-3')).toBe(true);
    expect(grille.classList.contains('gap-6')).toBe(true);
    expect(grille.classList.contains('w-full')).toBe(true);
    expect(informations.classList.contains('lg:col-span-2')).toBe(true);
    const droite = carte('Identité visuelle').parentElement!;
    expect(droite.parentElement).toBe(grille);
    expect(droite.classList.contains('lg:col-span-1')).toBe(true);
    expect(droite.classList.contains('flex-col')).toBe(true);
    expect(droite.classList.contains('gap-6')).toBe(true);
    expect(Array.from(droite.children)).toEqual([carte('Identité visuelle'), carte('Coordonnées'), carte('Contacts')]);
    expect(conteneur.textContent).toContain('contact@universite.mg');
    const modifiable = role === 'PRESIDENCE';
    expect(conteneur.querySelector('[data-logo-lecture-seule]')?.getAttribute('data-logo-lecture-seule')).toBe(String(!modifiable));
    expect(conteneur.querySelector('[data-contacts-modifiables]')?.getAttribute('data-contacts-modifiables')).toBe(String(modifiable));
    if (modifiable) {
      expect(carte('Documents').parentElement).not.toBe(grille);
      expect(conteneur.querySelector('[data-documents-suppression]')?.getAttribute('data-documents-suppression')).toBe('true');
    }
  });

  it('conserve la grille et la largeur du formulaire pendant l’édition', async () => {
    await afficher();
    await act(async () => Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes('Modifier'))!.click());
    expect(carte('Informations').querySelector('form')).not.toBeNull();
    expect(carte('Informations').classList.contains('lg:col-span-2')).toBe(true);
    expect(carte('Identité visuelle')).not.toBeNull();
  });
});
