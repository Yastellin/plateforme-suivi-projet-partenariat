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
  ['projets', 'Projet recherche'],
  ['partenaires-partenariats/partenariats', 'Accord recherche'],
  ['partenaires-partenariats/partenaires', 'Université partenaire'],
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
  it.each(fiches)('affiche la hiérarchie établissement pour %s et permet de revenir', async (chemin, titre) => {
    await afficherFil(`/${role}/${chemin}/${idDonnee}`, titre, {
      fromEstablishment: { id: 'etablissement-fds', name: 'FDS' },
    });
    const nav = conteneur.querySelector('nav')!;
    expect(nav.textContent).toBe(`Tableau de bordÉtablissementsFDS${titre}`);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe(titre);
    const lien = nav.querySelector<HTMLAnchorElement>(`a[href="/${role}/etablissements/etablissement-fds"]`)!;
    expect(lien).not.toBeNull();
    await act(async () => lien.click());
    expect(conteneur.querySelector('output')?.textContent).toBe(`/${role}/etablissements/etablissement-fds`);
  });

  it.each(fiches)('conserve le fil par défaut sans contexte pour %s', async (chemin, titre) => {
    await afficherFil(`/${role}/${chemin}/${idDonnee}`, titre);
    const nav = conteneur.querySelector('nav')!;
    expect(nav.textContent).not.toContain('Établissements');
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe(titre);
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
