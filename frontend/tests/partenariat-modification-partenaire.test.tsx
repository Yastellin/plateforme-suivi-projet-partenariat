// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartenariatForm } from '@/features/partenariats/components/PartenariatForm';
import type { Partenariat } from '@/types/api';

const mocks = vi.hoisted(() => ({ creer: vi.fn(), role: 'ETABLISSEMENT' }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: mocks.role } }) }));
vi.mock('@/hooks/useDebounce', () => ({ useDebounce: (v: unknown) => v }));
vi.mock('@/components/shared/GardeNavigation', () => ({ GardeNavigation: () => null }));
vi.mock('@/features/partenaires/api/useCreatePartenaire', () => ({ useCreatePartenaire: () => ({ mutateAsync: mocks.creer, isPending: false }) }));
vi.mock('@/features/partenaires/api/usePartenaires', () => ({ usePartenaires: () => ({ data: { data: [] }, isLoading: false }) }));
vi.mock('@/features/partenaires/api/useRechercheDoublon', () => ({ useRechercheDoublon: () => ({ data: [] }), useRechercheDoublonsPartenaireCoordonnees: () => ({ data: [] }) }));
vi.mock('@/features/partenariats/components/SelectionEtablissements', () => ({ SelectionEtablissements: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
const partenariat = {
  id: 'accord-1', intitule: 'Accord existant', objet: 'Objet initial', domaine: 'RECHERCHE',
  date_debut: '2025-01-01', date_fin: '2028-12-31',
  partenaires: [{ id: 'ancien', nom: 'Partenaire existant' }], etablissements: [],
} as unknown as Partenariat;

beforeEach(() => {
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
  mocks.creer.mockReset();
  mocks.creer.mockResolvedValue({ partenaire: { id: 'nouveau', nom: 'Nouveau partenaire', type: 'Université', pays: 'Madagascar' }, logoTeleverse: true });
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
async function saisir(selecteur: string, valeur: string) {
  const champ = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(selecteur)!;
  const prototype = champ instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(champ, valeur);
    champ.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('création complète de partenaire pendant la modification du partenariat', () => {
  it.each(['PRESIDENCE', 'ETABLISSEMENT'])('préserve les saisies et sélectionne la création pour %s sans soumettre le partenariat parent', async (role) => {
    mocks.role = role;
    const enregistrer = vi.fn();
    await act(async () => racine.render(createElement(PartenariatForm, { partenariat, estPresidence: role === 'PRESIDENCE', onSoumettre: enregistrer, onAnnuler: vi.fn(), enCours: false })));
    await saisir('textarea[name="objet"]', 'Objet modifié avant la création du partenaire');
    await act(async () => Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent?.includes('Créer un partenaire'))!.click());
    expect(document.querySelector('[role="dialog"] input[name="adresse"]')).not.toBeNull();
    await saisir('[role="dialog"] input[name="nom"]', 'Nouveau partenaire');
    await saisir('[role="dialog"] input[name="type"]', 'Université');
    await saisir('[role="dialog"] input[name="pays"]', 'Madagascar');
    await act(async () => document.querySelector('[role="dialog"] form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(mocks.creer).toHaveBeenCalledOnce();
    expect(enregistrer).not.toHaveBeenCalled();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(conteneur.querySelector<HTMLTextAreaElement>('textarea[name="objet"]')?.value).toBe('Objet modifié avant la création du partenaire');
    expect(conteneur.querySelectorAll('input[type="checkbox"]:checked')).toHaveLength(2);
    await act(async () => conteneur.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(enregistrer).toHaveBeenCalledWith(expect.objectContaining({ partenaires_ids: ['ancien', 'nouveau'], objet: 'Objet modifié avant la création du partenaire' }), expect.any(Function));
  });
});
