// @vitest-environment jsdom
import { act, createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartenaireEditPage } from '@/features/partenaires/pages/PartenaireEditPage';
import { PartenariatEditPage } from '@/features/partenariats/pages/PartenariatEditPage';
import type { RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  origine: 'PRESIDENCE' as RoleUtilisateur | null,
  chargement: false,
  absent: false,
  echec: false,
  mutate: vi.fn(),
  apresSucces: vi.fn(),
}));
const provenance = { fromEstablishment: { id: 'fds', name: 'FDS' } };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ utilisateur: { role: etat.role } }) }));
const resultat = () => ({ isLoading: etat.chargement, data: etat.absent ? undefined : { id: 'test', nom: 'Partenaire test', intitule: 'Accord test', cree_par_role: etat.origine } });
vi.mock('@/features/partenaires/api/usePartenaire', () => ({ usePartenaire: () => resultat() }));
vi.mock('@/features/partenariats/api/usePartenariat', () => ({ usePartenariat: () => resultat() }));
vi.mock('@/features/partenaires/api/useUpdatePartenaire', () => ({ useUpdatePartenaire: () => ({ mutate: etat.mutate }) }));
vi.mock('@/features/partenariats/api/useUpdatePartenariat', () => ({ useUpdatePartenariat: () => ({ mutate: etat.mutate }) }));
interface FormProps { onSoumettre: (values: object, apresSucces: () => void) => void; onAnnuler: () => void }
function FormulaireTest({ onSoumettre, onAnnuler }: FormProps) {
  return createElement('form', { onSubmit: (e) => { e.preventDefault(); onSoumettre({ nom: 'Modifié' }, etat.apresSucces); } },
    createElement('button', { type: 'submit' }, 'Enregistrer'),
    createElement('button', { type: 'button', onClick: onAnnuler }, 'Annuler'));
}
vi.mock('@/features/partenaires/components/PartenaireForm', () => ({ PartenaireForm: (props: FormProps) => createElement(FormulaireTest, props) }));
vi.mock('@/features/partenariats/components/PartenariatForm', () => ({ PartenariatForm: (props: FormProps) => createElement(FormulaireTest, props) }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
function Position() { const location = useLocation(); return createElement('output', null, JSON.stringify({ path: location.pathname, state: location.state })); }
beforeEach(() => {
  etat.role = 'PRESIDENCE'; etat.origine = 'PRESIDENCE'; etat.chargement = false; etat.absent = false; etat.echec = false;
  etat.apresSucces.mockReset();
  etat.mutate.mockReset().mockImplementation((_variables, options) => {
    if (etat.echec) options.onError(new Error('Échec simulé'));
    else options.onSuccess();
  });
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
async function afficher(Page: ComponentType, entite: string) {
  const base = etat.role === 'PRESIDENCE' ? '/presidence' : etat.role === 'ETABLISSEMENT' ? '/etablissement' : '/decideur';
  const detail = `${base}/partenaires-partenariats/${entite}/test`;
  await act(async () => racine.render(createElement(MemoryRouter, { initialEntries: [{ pathname: `${detail}/modifier`, state: provenance }] },
    createElement(Routes, null, createElement(Route, { path: `${base}/partenaires-partenariats/${entite}/:id/modifier`, element: createElement(Page) }), createElement(Route, { path: detail, element: createElement('p', null, 'Fiche consultée') })), createElement(Position))));
  return detail;
}
const position = () => JSON.parse(conteneur.querySelector('output')!.textContent!);
const click = async (texte: string) => { await act(async () => Array.from(conteneur.querySelectorAll('button')).find((b) => b.textContent === texte)!.click()); };

describe.each([['partenaires', PartenaireEditPage], ['partenariats', PartenariatEditPage]] as const)('route édition %s', (entite, Page) => {
  it.each(['PRESIDENCE', 'ETABLISSEMENT'] as const)('ouvre le formulaire pour le propriétaire %s, puis revient au détail après succès', async (role) => {
    etat.role = role; etat.origine = role;
    const detail = await afficher(Page, entite);
    expect(conteneur.querySelector('form')).not.toBeNull();
    await click('Enregistrer');
    expect(etat.mutate).toHaveBeenCalledWith({ id: 'test', valeurs: { nom: 'Modifié' } }, expect.any(Object));
    if (entite === 'partenariats') expect(etat.apresSucces).toHaveBeenCalledOnce();
    expect(position()).toEqual({ path: detail, state: provenance });
    expect(conteneur.textContent).toContain('Fiche consultée');
  });

  it.each([
    ['PRESIDENCE', 'ETABLISSEMENT'], ['ETABLISSEMENT', 'PRESIDENCE'],
    ['DECIDEUR', 'PRESIDENCE'], ['DECIDEUR', 'ETABLISSEMENT'], ['PRESIDENCE', null],
  ] as const)('refuse l’accès direct pour %s sur une origine %s, même avec un contexte établissement', async (role, origine) => {
    etat.role = role; etat.origine = origine;
    await afficher(Page, entite);
    expect(conteneur.querySelector('form')).toBeNull();
    expect(conteneur.querySelector('[data-feedback="info"][role="status"]')?.textContent).toContain('non autorisée');
    expect(etat.mutate).not.toHaveBeenCalled();
  });

  it('annule sans mutation et conserve le contexte de navigation', async () => {
    const detail = await afficher(Page, entite);
    await click('Annuler');
    expect(etat.mutate).not.toHaveBeenCalled();
    expect(position()).toEqual({ path: detail, state: provenance });
  });

  it('reste en édition si la sauvegarde échoue', async () => {
    etat.echec = true;
    const detail = await afficher(Page, entite);
    await click('Enregistrer');
    expect(position().path).toBe(`${detail}/modifier`);
    expect(conteneur.querySelector('form')).not.toBeNull();
    expect(etat.apresSucces).not.toHaveBeenCalled();
  });

  it('ne propose aucun formulaire pendant le chargement', async () => {
    etat.chargement = true;
    await afficher(Page, entite);
    expect(conteneur.querySelector('form')).toBeNull();
  });

  it('gère une fiche introuvable sans proposer de mutation', async () => {
    etat.absent = true;
    await afficher(Page, entite);
    expect(conteneur.textContent).toContain('introuvable');
    expect(conteneur.querySelector('form')).toBeNull();
  });
});
