// @vitest-environment jsdom
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { ProjetInformations } from '@/features/projets/components/ProjetInformations';
import { CotutelleInformations } from '@/features/cotutelles/components/CotutelleInformations';
import { PartenaireInformations } from '@/features/partenaires/components/PartenaireInformations';
import { PartenaireCoordonnees } from '@/features/partenaires/components/PartenaireCoordonnees';
import { PartenariatInformations } from '@/features/partenariats/components/PartenariatInformations';
import { ChampInformation } from '@/components/shared/ChampInformation';
import { dateInformation } from '@/lib/detail-information';
import type { Projet, Partenaire, Partenariat, CotutelleThese } from '@/types/api';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });
const render = async (node: ReactNode) => act(async () => root.render(createElement(MemoryRouter, null, node)));
function valeur(libelle: string) {
  const label = Array.from(container.querySelectorAll('dt')).find(l => l.textContent === libelle);
  expect(label, libelle).toBeDefined();
  expect(label?.getAttribute('data-typography')).toBe('label');
  expect(label?.nextElementSibling?.getAttribute('data-typography')).toBe('value');
  return label?.nextElementSibling?.textContent;
}

it('affiche le porteur personne et toutes les relations du projet, distincts de l’origine de création', async () => {
  const projet = {
    id: 'pr1', nom: 'Projet test', budget: 0, statut: 'EN_COURS', cree_par_role: 'PRESIDENCE',
    porteur: { type_porteur: 'PERSONNE', nom: 'Dr Rakoto', institution_rattachement: 'Laboratoire' },
    etablissement: { nom: 'Faculté des sciences' }, partenariat: { intitule: 'Coopération scientifique' },
    partenaires: [{ partenaire_id: 'p1', partenaire: { nom: 'Université partenaire' } }],
    bailleurs: [{ bailleur_id: 'b1', bailleur: { nom: 'Fondation' } }],
    beneficiaires: [{ beneficiaire_id: 'be1', beneficiaire: { nom: 'Étudiants' } }],
    sites: [{ site_id: 's1', site: { nom: 'Campus' } }], archive: false, en_retard: false,
    nombre_renouvellements: 0, soumis_le: null, publie_le: null,
  } as Projet;
  await render(createElement(ProjetInformations, { projet }));
  expect(valeur('Porteur du projet')).toBe('Dr Rakoto');
  expect(valeur('Institution du porteur')).toBe('Laboratoire');
  expect(valeur('Origine de création')).toBe('Présidence');
  expect(valeur('Établissement de rattachement')).toBe('Faculté des sciences');
  expect(valeur('Partenariat lié')).toBe('Coopération scientifique');
  expect(valeur('Partenaires')).toBe('Université partenaire');
  expect(valeur('Bailleurs')).toBe('Fondation');
  expect(valeur('Bénéficiaires')).toBe('Étudiants');
  expect(valeur('Sites')).toBe('Campus');
  expect(valeur('Budget')).toBe('0');
  expect(valeur('Renouvellements')).toBe('0');
  expect(valeur('En retard')).toBe('Non');
  expect(valeur('Transmission')).toBe('Non renseigné');
});

it('résout un porteur établissement sans nom personnel et garde les valeurs absentes visibles', async () => {
  await render(createElement(ProjetInformations, { projet: {
    id: 'pr1', statut: 'BROUILLON', porteur: { type_porteur: 'ETABLISSEMENT', nom: null, etablissement: { nom: 'École doctorale' } },
  } as Projet }));
  expect(valeur('Porteur du projet')).toBe('École doctorale');
  expect(valeur('Type de porteur')).toBe('Établissement');
  expect(valeur('Date de début')).toBe('Non renseigné');
  await render(createElement(ProjetInformations, { projet: { id: 'pr1', statut: 'BROUILLON', porteur: null } as Projet }));
  expect(valeur('Porteur du projet')).toBe('Non renseigné');
  expect(container.textContent).not.toContain('Invalid Date');
});

it('affiche tous les champs de cotutelle, y compris mobilité, rattachements et narratifs null', async () => {
  await render(createElement(CotutelleInformations, { cotutelle: {
    id: 'c1', type: 'COTUTELLE', nom_doctorant: 'Doctorant test',
    etablissement: { id: 'e1', nom: 'École doctorale', sigle: 'ED' },
    partenaire: { id: 'p1', nom: 'Université de coopération' },
    convention: { id: 'v1', titre: 'Accord', reference: 'REF-01' },
    mobilite_realisee: 'Séjour de six mois', publications_produites: null, perspectives: null,
    date_prevue_soutenance: null, archive: false,
  } as CotutelleThese }));
  expect(valeur('Université / organisme partenaire')).toBe('Université de coopération');
  expect(valeur('Convention liée')).toBe('Accord (REF-01)');
  expect(valeur('Mobilité réalisée')).toBe('Séjour de six mois');
  for (const champ of ['Spécialité', 'Soutenance prévue', 'Publications produites', 'Difficultés rencontrées', 'Perspectives']) expect(valeur(champ)).toBe('Non renseigné');
});

it('affiche les métadonnées du partenaire et toutes ses coordonnées multiples sans doublons', async () => {
  const partenaire = { id: 'p1', nom: 'Université', statut: 'ACTIF', visibilite: 'PRIVE', est_strategique: false, email: 'a@example.test', emails: ['a@example.test', 'b@example.test'], telephones: ['+261 32 12 345 67'], site_web: null, archive: false } as Partenaire;
  await render(createElement('div', null, createElement(PartenaireInformations, { partenaire }), createElement(PartenaireCoordonnees, { partenaire })));
  expect(valeur('Partenaire stratégique')).toBe('Non');
  expect(valeur('Adresses e-mail')).toBe('a@example.test\nb@example.test');
  expect(valeur('Téléphones')).toBe('+261 32 12 345 67');
  expect(valeur('Site web')).toBe('Non renseigné');
  expect(valeur('Modifié le')).toBe('Non renseigné');
});

it('conserve tous les champs de suivi du partenariat même vides', async () => {
  await render(createElement(PartenariatInformations, { cheminBase: '/presidence', partenariat: {
    id: 'p1', intitule: 'Coopération', domaine: 'RECHERCHE', statut: 'EN_COURS', etablissements: [], partenaires: [],
    soumis_le: '2026-12-01', created_at: '2026-01-01', updated_at: '2026-12-01', archive: false,
  } as unknown as Partenariat }));
  for (const champ of ['Actions réalisées', 'Actions en cours', 'Actions prévues', 'Résultats obtenus', 'Difficultés et contraintes', 'Perspectives et recommandations']) expect(valeur(champ)).toBe('Non renseigné');
  expect(valeur('Transmission')).toContain('2026');
});

it.each([null, undefined, '', '   '])('stabilise le rendu des valeurs vides : %s', async (children) => {
  await render(createElement('dl', null, createElement(ChampInformation, { libelle: 'Champ' }, children)));
  expect(valeur('Champ')).toBe('Non renseigné');
  expect(dateInformation('invalide')).toBeUndefined();
});
