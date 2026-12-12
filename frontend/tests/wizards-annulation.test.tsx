// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjetWizard } from '@/features/projets/components/ProjetWizard';
import { PartenariatWizard } from '@/features/partenariats/components/PartenariatWizard';
import { CLE_BROUILLON_PARTENARIAT_SESSION } from '@/features/partenariats/session-draft';
import type { DocumentEnAttente } from '@/features/documents/components/DocumentDropzone';

const etat = vi.hoisted(() => ({
  valeurs: {} as Record<string, unknown>,
  annuler: vi.fn(),
  garde: (() => false) as () => boolean,
}));

// Observer les valeurs tout en exécutant le vrai hook de restauration/sauvegarde.
vi.mock('@/components/forms/wizard/useWizardDraft', async (original) => {
  const reel = await original<typeof import('@/components/forms/wizard/useWizardDraft')>();
  return { useWizardDraft: (options: Parameters<typeof reel.useWizardDraft>[0]) => {
    etat.valeurs[options.cle] = options.valeurs;
    return reel.useWizardDraft(options);
  } };
});
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { id: 'test', role: 'PRESIDENCE' } }) }));
vi.mock('@/components/shared/GardeNavigation', () => ({ GardeNavigation: ({ doitBloquer }: { doitBloquer: () => boolean }) => {
  etat.garde = doitBloquer;
  return null;
} }));
vi.mock('@/features/projets/api/useCreateProjet', () => ({ useCreateProjet: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/features/partenariats/api/useCreatePartenariat', () => ({ useCreatePartenariat: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/features/documents/api/useUploadDocument', () => ({ useUploadDocument: () => ({ mutateAsync: vi.fn(), isPending: false }) }));
vi.mock('@/features/etablissements/api/useEtablissements', () => ({ useEtablissements: () => ({ data: { data: [] } }) }));
vi.mock('@/features/projets/components/SelectionPorteur', () => ({ SelectionPorteur: () => null }));
vi.mock('@/features/projets/components/SelectionBailleurs', () => ({ SelectionBailleurs: () => null }));
vi.mock('@/features/projets/components/SelectionBeneficiaires', () => ({ SelectionBeneficiaires: () => null }));
vi.mock('@/features/projets/components/SelectionSites', () => ({ SelectionSites: () => null }));
vi.mock('@/features/partenariats/components/SelectionPartenaires', () => ({
  SelectionPartenaires: ({ selection, libelles }: { selection: string[]; libelles: Record<string, string> }) =>
    createElement('output', { 'data-selection': true }, JSON.stringify({ selection, libelles })),
}));
vi.mock('@/features/documents/components/DocumentDropzone', () => ({
  DocumentDropzone: ({ onDocumentPret }: { onDocumentPret: (documents: DocumentEnAttente[]) => void }) => {
    const [nombre, setNombre] = useState(0);
    return createElement('button', { type: 'button', 'data-documents': nombre, onClick: () => {
      setNombre(1);
      onDocumentPret([{ fichier: new File(['test'], 'test.pdf'), type: 'AUTRE' }]);
    } }, 'Ajouter document test');
  },
}));
vi.mock('sonner', () => ({ toast: { info: vi.fn(), success: vi.fn(), error: vi.fn() } }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let cle = 0;
const cleProjet = 'projet-wizard';
const clePartenariat = 'uf_brouillon_partenariat_test';
const bouton = (texte: string) => Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes(texte))!;
const cliquer = async (texte: string) => act(async () => bouton(texte).click());
const etape = () => conteneur.querySelector('li[aria-current="step"]')?.textContent;
async function afficher(type: 'projet' | 'partenariat') {
  await act(async () => racine.render(createElement(MemoryRouter, { key: ++cle },
    type === 'projet'
      ? createElement(ProjetWizard, { onAnnuler: etat.annuler, onSucces: vi.fn() })
      : createElement(PartenariatWizard),
  )));
}

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear(); window.sessionStorage.clear();
  etat.valeurs = {}; etat.annuler.mockReset();
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove(); vi.useRealTimers();
});

const projetRestaure = {
  nom: 'Projet commencé', type: 'Recherche', intitule_officiel: 'Intitulé ancien',
  domaine: 'Sciences', budget: 123, date_debut: '', date_fin_prevue: '',
  statut: 'EN_COURS', etablissement_id: 'fds',
  porteur: { mode: 'existant', porteur_id: 'porteur-1' },
  bailleurs_ids: ['bailleur-1'], beneficiaires_ids: ['beneficiaire-1'], sites_ids: ['site-1'], etapeActive: 0,
};
const partenariatRestaure = {
  formulaire: {
    intitule: 'Accord commencé', objet: 'Ancien objet', domaine: 'RECHERCHE',
    date_debut: '', date_fin: '', partenaires_ids: ['partenaire-1'], etablissements_ids: [],
  },
  libelles: { 'partenaire-1': 'Ancien partenaire' }, etape: 1, version: 2,
};

describe('abandon explicite des deux wizards', () => {
  it.each([false, true])('nettoie le projet, ses documents et son brouillon (étape avancée : %s)', async (avancer) => {
    window.localStorage.setItem(cleProjet, JSON.stringify(projetRestaure));
    await afficher('projet');
    expect(conteneur.querySelector<HTMLInputElement>('[name="nom"]')?.value).toBe('Projet commencé');
    await cliquer('Ajouter document test');
    expect(conteneur.querySelector('[data-documents="1"]')).not.toBeNull();
    if (avancer) {
      await cliquer('Suivant');
      expect(etape()).toContain('Dates & statut');
    }
    await cliquer('Annuler');
    expect(etat.annuler).toHaveBeenCalledOnce();
    expect(etape()).toContain('Informations');
    expect(conteneur.querySelector<HTMLInputElement>('[name="nom"]')?.value).toBe('');
    expect(conteneur.querySelector('[data-documents="0"]')).not.toBeNull();
    expect(etat.valeurs[cleProjet]).toEqual({
      nom: '', intitule_officiel: '', type: '', domaine: '', budget: undefined,
      date_debut: '', date_fin_prevue: '', statut: 'BROUILLON', etablissement_id: '',
      porteur: { mode: 'nouveau', type_porteur: 'PERSONNE', nom: '', institution_rattachement: '' },
      bailleurs_ids: [], beneficiaires_ids: [], sites_ids: [], etapeActive: 0,
    });
    // Même si la navigation est retardée, l'intervalle ne ressuscite pas le brouillon.
    await act(async () => vi.advanceTimersByTime(60000));
    expect(window.localStorage.getItem(cleProjet)).toBeNull();
    await afficher('projet');
    expect(etape()).toContain('Informations');
    expect(conteneur.querySelector<HTMLInputElement>('[name="nom"]')?.value).toBe('');
  });

  it.each(['local', 'session'])('nettoie le partenariat restauré depuis %s, puis rouvre vierge', async (origine) => {
    if (origine === 'local') {
      window.localStorage.setItem(clePartenariat, JSON.stringify(partenariatRestaure));
    } else {
      window.sessionStorage.setItem(CLE_BROUILLON_PARTENARIAT_SESSION, JSON.stringify(partenariatRestaure));
    }
    await afficher('partenariat');
    if (origine === 'session') await cliquer('Suivant');
    expect(etape()).toContain('Informations');
    expect(conteneur.querySelector<HTMLInputElement>('[name="intitule"]')?.value).toBe('Accord commencé');
    // Simuler également un ancien brouillon de retour encore présent.
    window.sessionStorage.setItem(CLE_BROUILLON_PARTENARIAT_SESSION, JSON.stringify(partenariatRestaure));
    await cliquer('Annuler');
    expect(etape()).toContain('Partenaires');
    expect(etat.garde()).toBe(false);
    expect(etat.valeurs[clePartenariat]).toEqual({
      formulaire: { intitule: '', objet: '', domaine: undefined, date_debut: '', date_fin: '', partenaires_ids: [], etablissements_ids: [] },
      libelles: {}, etape: 0, version: 2,
    });
    expect(conteneur.querySelector('[data-selection]')?.textContent).toBe('{"selection":[],"libelles":{}}');
    await act(async () => vi.advanceTimersByTime(60000));
    expect(window.localStorage.getItem(clePartenariat)).toBeNull();
    expect(window.sessionStorage.getItem(CLE_BROUILLON_PARTENARIAT_SESSION)).toBeNull();
    await afficher('partenariat');
    expect(etape()).toContain('Partenaires');
    expect(conteneur.querySelector('[data-selection]')?.textContent).toBe('{"selection":[],"libelles":{}}');
  });
});
