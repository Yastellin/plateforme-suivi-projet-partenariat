// @vitest-environment jsdom
import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { MemoryRouter, useLocation } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { ContexteTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext"
import { Breadcrumbs } from "@/components/layout/Breadcrumbs"

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true

let conteneur: HTMLDivElement
let racine: Root

beforeEach(() => {
  conteneur = document.createElement("div")
  document.body.appendChild(conteneur)
  racine = createRoot(conteneur)
})

afterEach(async () => {
  await act(async () => racine.unmount())
  conteneur.remove()
})

describe("fil d’Ariane des partenaires", () => {
  it("masque le segment de regroupement tout en gardant le lien parent correct", async () => {
    await act(async () => {
      racine.render(
        createElement(
          MemoryRouter,
          {
            initialEntries: [
              "/presidence/partenaires-partenariats/partenaires/12345678-1234-1234-1234-123456789abc",
            ],
          },
          createElement(Breadcrumbs),
        ),
      )
    })

    const navigation = conteneur.querySelector<HTMLElement>(
      'nav[aria-label="Fil d\'Ariane"]',
    )!

    expect(navigation.textContent).toContain("Partenaires")
    expect(navigation.textContent).not.toContain("Partenaires & Partenariats")
    expect(
      navigation.querySelector<HTMLAnchorElement>(
        'a[href="/presidence/partenaires-partenariats/partenaires"]',
      ),
    ).not.toBeNull()
  })
})

const idDonnee = '12345678-1234-1234-1234-123456789abc';
const fiches = [
  ['projets', 'Projet recherche', 'Détail du projet'],
  ['partenaires-partenariats/partenariats', 'Accord recherche', 'Détail du partenariat'],
  ['partenaires-partenariats/partenaires', 'Université partenaire', 'Détail du partenaire'],
  ['conventions', 'Convention recherche', 'Détail de la convention'],
] as const;

function PositionBreadcrumb() {
  return createElement('output', null, useLocation().pathname);
}

async function afficherFil(pathname: string, titre: string, state?: unknown) {
  await act(async () => racine.render(createElement(
    MemoryRouter,
    { initialEntries: [{ pathname, state }] },
    createElement(ContexteTitreBreadcrumb.Provider,
      { value: { titre, definirTitre: () => undefined } },
      createElement(Breadcrumbs),
    ),
    createElement(PositionBreadcrumb),
  )));
}

describe.each(['presidence', 'decideur'])('fil contextuel pour %s', (role) => {
  it.each(fiches)('affiche la hiérarchie établissement pour %s et permet de revenir', async (chemin, titre, type) => {
    await afficherFil(`/${role}/${chemin}/${idDonnee}`, titre, {
      fromEstablishment: { id: 'etablissement-fds', name: 'FDS' },
    });
    const nav = conteneur.querySelector('nav')!;
    expect(nav.textContent).toBe(`Tableau de bordÉtablissementsFDS${type}`);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe(type);
    expect(nav.textContent).not.toContain(titre);
    const courant = nav.querySelector('[aria-current="page"]')!;
    expect(courant.tagName).toBe('SPAN');
    expect(courant.closest('a')).toBeNull();
    expect(courant.querySelector('a')).toBeNull();
    const lien = nav.querySelector<HTMLAnchorElement>(`a[href="/${role}/etablissements/etablissement-fds"]`)!;
    expect(lien).not.toBeNull();
    await act(async () => lien.click());
    expect(conteneur.querySelector('output')?.textContent).toBe(`/${role}/etablissements/etablissement-fds`);
  });

  it.each(fiches)('conserve le fil par défaut sans contexte pour %s', async (chemin, titre, type) => {
    await afficherFil(`/${role}/${chemin}/${idDonnee}`, titre);
    const nav = conteneur.querySelector('nav')!;
    expect(nav.textContent).not.toContain('Établissements');
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe(type);
    expect(nav.textContent).not.toContain(titre);
    const courant = nav.querySelector('[aria-current="page"]')!;
    expect(courant.tagName).toBe('SPAN');
    expect(courant.closest('a')).toBeNull();
    expect(courant.querySelector('a')).toBeNull();
    expect(nav.querySelector(`a[href="/${role}/${chemin}"]`)).not.toBeNull();
  });
});

describe('contexte de provenance ignoré hors fiche ou invalide', () => {
  it.each([
    ['/presidence/projets', { fromEstablishment: { name: 'FDS', id: 'fds' } }],
    ['/presidence/projets/nouveau', { fromEstablishment: { name: 'FDS', id: 'fds' } }],
    [`/presidence/projets/${idDonnee}`, { fromEstablishment: { name: 'FDS' } }],
    [`/presidence/projets/${idDonnee}`, { fromEstablishment: { name: '', id: 'fds' } }],
  ])('ne remplace pas le fil par défaut sur %s', async (pathname, state) => {
    await afficherFil(pathname, 'Projet recherche', state);
    expect(conteneur.querySelector('nav')?.textContent).not.toContain('Établissements');
  });
});

describe('libellés structurels et pages hors périmètre', () => {
  it.each(fiches)('affiche le type %s côté établissement, même avant chargement des données', async (chemin, _titre, type) => {
    await afficherFil(`/etablissement/${chemin}/${idDonnee}`, '');
    expect(conteneur.querySelector('[aria-current="page"]')?.textContent).toBe(type);
  });

  it.each([
    ['/presidence/etablissements/' + idDonnee, 'FDS', 'FDS'],
    ['/presidence/documents/' + idDonnee, 'Rapport annuel', 'Rapport annuel'],
    ['/presidence/projets/' + idDonnee + '/modifier', 'Ancien projet', 'modifier'],
    ['/presidence/conventions/nouveau', 'Ancien titre', 'Nouveau'],
    ['/presidence/projets', 'Ancien titre', 'Projets'],
  ])('préserve les autres libellés sur %s', async (pathname, titre, attendu) => {
    await afficherFil(pathname, titre);
    expect(conteneur.querySelector('[aria-current="page"]')?.textContent).toBe(attendu);
  });
});
