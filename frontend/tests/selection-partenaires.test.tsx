// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SelectionPartenaires } from '@/features/partenariats/components/SelectionPartenaires';

const etat = vi.hoisted(() => ({
  data: [] as { id: string; nom: string; type: string; pays: string }[],
  isLoading: false,
  creer: vi.fn(),
  erreurToast: vi.fn(),
  role: 'PRESIDENCE',
  doublons: [] as { id: string; nom: string; raisons_doublon: string[] }[],
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: etat.erreurToast } }));

vi.mock('@/features/partenaires/api/usePartenaires', () => ({
  usePartenaires: () => ({ data: { data: etat.data }, isLoading: etat.isLoading }),
}));
vi.mock('@/features/partenaires/api/useCreatePartenaire', () => ({
  useCreatePartenaire: () => ({ mutateAsync: etat.creer, isPending: false }),
}));
vi.mock('@/hooks/useDebounce', () => ({ useDebounce: (valeur: unknown) => valeur }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
vi.mock('@/features/partenaires/api/useRechercheDoublon', () => ({
  useRechercheDoublon: (champ: string) => ({ data: champ === 'nom' ? etat.doublons : [] }),
  useRechercheDoublonsPartenaireCoordonnees: () => ({ data: [] }),
}));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let conteneur: HTMLDivElement;
let racine: Root;

function SelectionControlee() {
  const [selection, setSelection] = useState(['existant']);
  const [libelles, setLibelles] = useState({ existant: 'Partenaire existant' });
  return createElement(SelectionPartenaires, {
    selection, libelles, autoriserCreation: true,
    onChange: (ids, ajoutes) => {
      setSelection(ids);
      setLibelles((precedents) => ({ ...precedents, ...ajoutes }));
    },
  });
}

async function saisir(selecteur: string, valeur: string) {
  const entree = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(selecteur);
  expect(entree).not.toBeNull();
  const prototype = entree instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const definirValeur = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  await act(async () => {
    definirValeur?.call(entree, valeur);
    entree?.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function cliquer(texte: string) {
  const bouton = Array.from(document.querySelectorAll('button')).find((element) => element.textContent?.trim() === texte);
  expect(bouton).toBeDefined();
  await act(async () => bouton?.click());
}

async function soumettre() {
  await act(async () => {
    document.querySelector('[role="dialog"] form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

beforeEach(() => {
  etat.data = [];
  etat.isLoading = false;
  etat.role = 'PRESIDENCE';
  etat.doublons = [];
  etat.creer.mockReset();
  etat.erreurToast.mockReset();
  etat.creer.mockResolvedValue({ partenaire: { id: 'nouveau', nom: 'Université test', type: 'Université', pays: 'Madagascar' }, logoTeleverse: true });
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});

afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('création rapide depuis l’étape Partenaires', () => {
  it('propose toujours la création et préremplit le nom avec la recherche', async () => {
    etat.data = [{ id: 'existant', nom: 'Partenaire existant', type: 'ONG', pays: 'Madagascar' }];
    await act(async () => racine.render(createElement(SelectionControlee)));
    expect(conteneur.textContent).toContain('Nouveau partenaire');
    const boutonCreation = Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes('Nouveau partenaire'))!;
    expect(boutonCreation.classList.contains('bg-[var(--color-brand)]')).toBe(true);
    expect(boutonCreation.classList.contains('text-white')).toBe(true);
    expect(conteneur.textContent).not.toContain('Créer un partenaire');
    await saisir('input[type="search"]', 'Université test');
    await cliquer('Nouveau partenaire');
    expect(document.querySelector<HTMLInputElement>('input[name="nom"]')?.value).toBe('Université test');
    await cliquer('Annuler');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(etat.creer).not.toHaveBeenCalled();
    expect(conteneur.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked).toBe(true);
  });

  it('crée via l’API, ferme la modale et coche le partenaire sans attendre le refetch', async () => {
    await act(async () => racine.render(createElement(SelectionControlee)));
    await cliquer('Nouveau partenaire');
    await saisir('input[name="nom"]', 'Université test');
    await saisir('input[name="type"]', 'Université');
    await saisir('input[name="pays"]', 'Madagascar');
    await saisir('input[name="adresse"]', 'Fianarantsoa');
    await saisir('input[name="email"]', 'contact@universite.mg');
    await cliquer('Ajouter une adresse e-mail');
    await saisir('input[name="emails.0"]', 'autre@universite.mg');
    await saisir('input[name="site_web"]', 'https://universite.mg');
    await saisir('textarea[name="description"]', 'Partenaire de recherche');
    await act(async () => document.querySelector<HTMLInputElement>('input[name="est_strategique"]')?.click());
    await act(async () => {
      const visibilite = document.querySelector<HTMLSelectElement>('select[name="visibilite"]')!;
      visibilite.value = 'PUBLIC';
      visibilite.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await soumettre();

    expect(etat.creer).toHaveBeenCalledExactlyOnceWith({ valeurs: {
      nom: 'Université test', type: 'Université', pays: 'Madagascar', visibilite: 'PUBLIC', est_strategique: true,
      adresse: 'Fianarantsoa', telephone: '', telephones: [], email: 'contact@universite.mg',
      emails: ['autre@universite.mg'], site_web: 'https://universite.mg', description: 'Partenaire de recherche',
    }, logo: undefined });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    const cases = conteneur.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(cases).toHaveLength(2);
    expect([...cases].every((casePartenaire) => casePartenaire.checked)).toBe(true);
    expect(conteneur.textContent).toContain('Université test');
    expect(conteneur.querySelector<HTMLInputElement>('input[type="search"]')?.value).toBe('');
    // Le résultat réseau peut aussi contenir le nouveau partenaire : pas de doublon.
    etat.data = [{ id: 'nouveau', nom: 'Université test', type: 'Université', pays: 'Madagascar' }];
    await act(async () => racine.render(createElement(SelectionControlee)));
    expect(conteneur.querySelectorAll('input[type="checkbox"]')).toHaveLength(2);
  });

  it('valide les champs et conserve la saisie si la requête échoue', async () => {
    await act(async () => racine.render(createElement(SelectionControlee)));
    await cliquer('Nouveau partenaire');
    await saisir('input[name="nom"]', '');
    await soumettre();
    expect(etat.creer).not.toHaveBeenCalled();
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Le nom est obligatoire.');

    etat.creer.mockRejectedValueOnce(new Error('Ce partenaire existe déjà.'));
    await saisir('input[name="nom"]', 'Université test');
    await saisir('input[name="type"]', 'Université');
    await saisir('input[name="pays"]', 'Madagascar');
    await soumettre();
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Ce partenaire existe déjà.');
    expect(document.querySelector<HTMLInputElement>('input[name="nom"]')?.value).toBe('Université test');
    expect(conteneur.querySelectorAll('input[type="checkbox"]')).toHaveLength(1);
    await soumettre();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('affiche tous les champs du formulaire existant, dont le logo et les coordonnées multiples', async () => {
    await act(async () => racine.render(createElement(SelectionControlee)));
    await cliquer('Nouveau partenaire');
    const dialogue = document.querySelector('[role="dialog"]')!;
    for (const nom of ['nom', 'type', 'pays', 'adresse', 'telephone', 'email', 'site_web', 'description', 'visibilite', 'est_strategique']) {
      expect(dialogue.querySelector(`[name="${nom}"]`)).not.toBeNull();
    }
    expect(dialogue.querySelector('input[type="file"]')).not.toBeNull();
    await cliquer('Ajouter un numéro');
    await cliquer('Ajouter une adresse e-mail');
    expect(dialogue.querySelector('[name="telephones.0"]')).not.toBeNull();
    expect(dialogue.querySelector('[name="emails.0"]')).not.toBeNull();
  });

  it('respecte les droits de visibilité du formulaire existant', async () => {
    etat.role = 'ETABLISSEMENT';
    await act(async () => racine.render(createElement(SelectionControlee)));
    await cliquer('Nouveau partenaire');
    expect(document.querySelector('[name="visibilite"]')).toBeNull();
    expect(document.querySelector('[name="est_strategique"]')).not.toBeNull();
  });

  it('conserve le blocage des doublons du formulaire existant', async () => {
    etat.doublons = [{ id: 'autre', nom: 'Université test', raisons_doublon: ['nom identique'] }];
    await act(async () => racine.render(createElement(SelectionControlee)));
    await cliquer('Nouveau partenaire');
    await saisir('input[name="nom"]', 'Université test');
    await saisir('input[name="type"]', 'Université');
    await saisir('input[name="pays"]', 'Madagascar');
    const enregistrer = document.querySelector<HTMLButtonElement>('[role="dialog"] button[type="submit"]');
    expect(enregistrer?.disabled).toBe(true);
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Une fiche avec le même nom existe déjà.');
  });

  it('transmet le logo et isole la soumission du formulaire parent du wizard', async () => {
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:logo') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
    const soumettreWizard = vi.fn((evenement: { preventDefault: () => void }) => evenement.preventDefault());
    await act(async () => racine.render(createElement('form', { onSubmit: soumettreWizard }, createElement(SelectionControlee))));
    await cliquer('Nouveau partenaire');
    await saisir('input[name="nom"]', 'Université test');
    await saisir('input[name="type"]', 'Université');
    await saisir('input[name="pays"]', 'Madagascar');
    const logo = new File(['logo'], 'logo.png', { type: 'image/png' });
    await act(async () => {
      const entree = document.querySelector<HTMLInputElement>('[role="dialog"] input[type="file"]')!;
      Object.defineProperty(entree, 'files', { configurable: true, value: [logo] });
      entree.dispatchEvent(new Event('change', { bubbles: true }));
    });
    // Même si le téléversement échoue, le partenaire créé doit rester sélectionné.
    etat.creer.mockResolvedValueOnce({ partenaire: { id: 'nouveau', nom: 'Université test', type: 'Université', pays: 'Madagascar' }, logoTeleverse: false });
    await soumettre();
    expect(etat.creer).toHaveBeenCalledWith(expect.objectContaining({ logo }));
    expect(soumettreWizard).not.toHaveBeenCalled();
    expect(etat.erreurToast).toHaveBeenCalledWith(expect.stringContaining('le logo n’a pas pu être envoyé'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect([...conteneur.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].every((casePartenaire) => casePartenaire.checked)).toBe(true);
  });

  it('ne propose pas la création dans les sélecteurs qui ne l’autorisent pas', async () => {
    await act(async () => racine.render(createElement(SelectionPartenaires, {
      selection: [], libelles: {}, onChange: vi.fn(),
    })));
    expect(conteneur.textContent).not.toContain('Nouveau partenaire');
  });
});
