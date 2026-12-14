// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SectionDocumentsEntite } from '@/features/documents/components/SectionDocumentsEntite';
import { ListeDocumentsEntite } from '@/features/documents/components/ListeDocumentsEntite';
import type { DocumentFichier, RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  get: vi.fn(), supprimer: vi.fn(), succes: vi.fn(), erreur: vi.fn(), telecharger: vi.fn(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('@/lib/api-client', () => ({ default: { get: etat.get, delete: etat.supprimer } }));
vi.mock('sonner', () => ({ toast: { success: etat.succes, error: etat.erreur } }));
vi.mock('@/features/documents/api/useTelechargerDocument', () => ({ useTelechargerDocument: () => ({ mutate: etat.telecharger }) }));
vi.mock('@/features/documents/api/useUploadDocument', () => ({ useUploadDocument: () => ({ isPending: false }) }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let client: QueryClient;
let documents: DocumentFichier[];
const premier = { id: 'doc-1', nom_fichier: 'export_tout.pdf', type: 'AUTRE', version: 1, est_archive: false, created_at: '2026-12-01' } as DocumentFichier;
const second = { ...premier, id: 'doc-2', nom_fichier: 'PROG-RESEAU.pdf' };
const bouton = (nom: string) => Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent === nom)!;
const corbeille = () => conteneur.querySelector<HTMLButtonElement>('[aria-label="Supprimer export_tout.pdf"]')!;
const cliquer = async (element: HTMLButtonElement) => act(async () => {
  element.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
});
const attendre = async (verification: () => void) => vi.waitFor(async () => {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 5)); });
  verification();
});
async function afficher(cible = 'projetId', peutSupprimer = true, viaSection = false) {
  await act(async () => racine.render(createElement(QueryClientProvider, { client },
    createElement(viaSection ? SectionDocumentsEntite : ListeDocumentsEntite, { [cible]: 'entite-1', peutSupprimer }))));
  await attendre(() => expect(conteneur.textContent).toContain('export_tout.pdf'));
}
beforeEach(() => {
  vi.clearAllMocks();
  etat.role = 'PRESIDENCE';
  documents = [{ ...premier }, { ...second }];
  etat.get.mockImplementation(async () => ({ data: { data: [...documents] } }));
  etat.supprimer.mockImplementation(async (url: string) => {
    const id = url.split('/')[2];
    documents = documents.filter((d) => d.id !== id);
  });
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  client.clear();
  conteneur.remove();
});

describe('suppression définitive depuis la liste documentaire partagée', () => {
  it.each(['projetId', 'partenariatId', 'conventionId', 'partenaireId'])('%s confirme, supprime côté serveur et retire uniquement la ligne concernée', async (cible) => {
    await afficher(cible);
    const telechargement = conteneur.querySelector('[aria-label="Télécharger export_tout.pdf"]');
    expect(corbeille().previousElementSibling).toBe(telechargement);
    expect(corbeille().dataset.variant).toBe('dangerGhost');
    expect(corbeille().dataset.size).toBe('icon');
    expect(telechargement?.getAttribute('data-variant')).toBe('info');
    await cliquer(corbeille());
    expect(etat.supprimer).not.toHaveBeenCalled();
    const dialogue = document.querySelector('[role="dialog"]')!;
    expect(dialogue.textContent).toContain('Êtes-vous sûr de vouloir supprimer le document export_tout.pdf ? Cette action est irréversible.');
    await cliquer(bouton('Annuler'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(etat.supprimer).not.toHaveBeenCalled();
    expect(conteneur.textContent).toContain('export_tout.pdf');
    await cliquer(corbeille());
    expect(bouton('Supprimer').getAttribute('data-variant')).toBe('danger');
    expect(bouton('Supprimer').className).toContain('bg-red-600');
    await cliquer(bouton('Supprimer'));
    await attendre(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
    expect(etat.supprimer).toHaveBeenCalledExactlyOnceWith('/documents/doc-1/definitif');
    expect(conteneur.textContent).not.toContain('export_tout.pdf');
    expect(conteneur.textContent).toContain('PROG-RESEAU.pdf');
    expect(etat.succes).toHaveBeenCalledWith('Document supprimé avec succès');
  });

  it('transmet la suppression à la liste depuis la section documentaire du partenaire', async () => {
    await afficher('partenaireId', true, true);
    await cliquer(corbeille());
    expect(etat.supprimer).not.toHaveBeenCalled();
    await cliquer(bouton('Supprimer'));
    await attendre(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
    expect(etat.supprimer).toHaveBeenCalledExactlyOnceWith('/documents/doc-1/definitif');
    expect(conteneur.textContent).not.toContain('export_tout.pdf');
    expect(conteneur.textContent).toContain('PROG-RESEAU.pdf');
  });

  it('conserve le document et la modale en cas d’erreur serveur', async () => {
    etat.supprimer.mockRejectedValue(new Error('Stockage indisponible'));
    await afficher();
    await cliquer(corbeille());
    await cliquer(bouton('Supprimer'));
    await attendre(() => expect(etat.erreur).toHaveBeenCalled());
    expect(conteneur.textContent).toContain('export_tout.pdf');
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(etat.succes).not.toHaveBeenCalled();
  });

  it('empêche les doubles clics et la fermeture pendant la requête', async () => {
    let terminer!: () => void;
    etat.supprimer.mockImplementation(() => new Promise<void>((resolve) => { terminer = resolve; }));
    await afficher();
    await cliquer(corbeille());
    await cliquer(bouton('Supprimer'));
    await attendre(() => expect(bouton('Supprimer').disabled).toBe(true));
    expect(bouton('Annuler').disabled).toBe(true);
    await cliquer(bouton('Supprimer'));
    expect(etat.supprimer).toHaveBeenCalledTimes(1);
    expect(conteneur.textContent).toContain('export_tout.pdf');
    documents = [second];
    await act(async () => terminer());
    await attendre(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  });

  it('affiche l’état vide après suppression du dernier document et purge son cache détail', async () => {
    documents = [premier];
    client.setQueryData(['documents', 'doc-1'], premier);
    client.setQueryData(['documents', { projet_id: 'autre' }], [second]);
    await afficher();
    await cliquer(corbeille());
    await cliquer(bouton('Supprimer'));
    await attendre(() => expect(conteneur.textContent).toContain('Aucun document'));
    expect(client.getQueryData(['documents', 'doc-1'])).toBeUndefined();
    expect(client.getQueryData(['documents', { projet_id: 'autre' }])).toEqual([second]);
  });

  it.each(['DECIDEUR', 'ETABLISSEMENT'] as const)('ne propose pas de suppression au rôle %s même si la prop est activée', async (role) => {
    etat.role = role;
    await afficher();
    expect(corbeille()).toBeNull();
    expect(conteneur.querySelector('[aria-label="Télécharger export_tout.pdf"]')).not.toBeNull();
  });

  it('n’ajoute pas de suppression aux autres usages non activés de la liste', async () => {
    await afficher('partenaireId', false);
    expect(corbeille()).toBeNull();
  });
});
