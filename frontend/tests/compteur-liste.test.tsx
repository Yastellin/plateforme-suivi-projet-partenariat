// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CompteurListe } from '@/components/shared/CompteurListe';
import { libelleCompteur, totalListe, type EntiteCompteur } from '@/lib/compteur-liste';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => {
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('compteurs des listes', () => {
  it.each(['notifications/pages/NotificationsPage', 'historique/pages/HistoriquePage', 'messages-contact/pages/MessagesContactPage'])('ne réintroduit pas de compteur global dans le flux %s', (page) => {
    const source = readFileSync(path.resolve(import.meta.dirname, `../src/features/${page}.tsx`), 'utf8');
    expect(source).not.toContain('CompteurListe');
  });
  it.each([
    [0, 'projet', '0 projet enregistré'],
    [1, 'projet', '1 projet enregistré'],
    [24, 'projet', '24 projets enregistrés'],
    [1, 'convention', '1 convention enregistrée'],
    [2, 'convention', '2 conventions enregistrées'],
    [1, 'etablissement', '1 établissement enregistré'],
    [2, 'document', '2 documents enregistrés'],
    [2, 'publication', '2 publications enregistrées'],
    [2, 'resultat', '2 résultats trouvés'],
  ])('accorde %s %s', (total, entite, attendu) => {
    expect(libelleCompteur(total as number, entite as EntiteCompteur)).toBe(attendu);
  });

  it('privilégie le total API, pas la taille de la page ni un total inventé', () => {
    expect(totalListe({ data: [{ id: 'p1' }], meta: { total: 43 } })).toBe(43);
    expect(totalListe({ data: [], meta: { total: 0 } })).toBe(0);
    expect(totalListe([{ id: 'n1' }, { id: 'n2' }])).toBe(2);
    expect(totalListe({ data: [1] })).toBe(1);
    expect(totalListe(undefined)).toBeUndefined();
    expect(totalListe({ meta: { total: -1 } })).toBeUndefined();
  });

  it('distingue chargement, résultat vide, filtre et erreur sans fausse valeur zéro', async () => {
    await act(async () => racine.render(createElement(CompteurListe, { entite: 'partenaire', chargement: true })));
    expect(conteneur.textContent).toBe('Chargement…');
    expect(conteneur.querySelector('[data-list-count]')).toBeNull();
    await act(async () => racine.render(createElement(CompteurListe, { entite: 'partenaire', donnees: { data: [], meta: { total: 42 } } })));
    expect(conteneur.textContent).toBe('42 partenaires enregistrés');
    expect(conteneur.querySelector('[role="status"]')?.getAttribute('aria-live')).toBe('polite');
    await act(async () => racine.render(createElement(CompteurListe, { entite: 'partenaire', donnees: { data: [], meta: { total: 1 } } })));
    expect(conteneur.textContent).toBe('1 partenaire enregistré');
    await act(async () => racine.render(createElement(CompteurListe, { entite: 'partenaire', donnees: [] })));
    expect(conteneur.textContent).toBe('0 partenaire enregistré');
    await act(async () => racine.render(createElement(CompteurListe, { entite: 'partenaire' })));
    expect(conteneur.textContent).toBe('Nombre indisponible');
  });

  it.each([
    'projets/pages/ProjetsListePage', 'partenaires/pages/PartenairesListePage',
    'partenariats/pages/PartenariatsListePage', 'conventions/pages/ConventionsListePage',
    'etablissements/pages/EtablissementsListePage', 'documents/pages/DocumentsListePage',
    'cotutelles/pages/CotutellesListePage', 'publications/pages/PublicationsListePage',
    'archives/pages/ArchivesPage',
    'referentiels/pages/ReferentielsPage', 'comptes/pages/ParametresCompte', 'recherche/pages/RecherchePage',
  ])('conserve le compteur partagé dans %s', (page) => {
    const source = readFileSync(path.resolve(import.meta.dirname, `../src/features/${page}.tsx`), 'utf8');
    expect(source).toContain('<CompteurListe');
  });
});
