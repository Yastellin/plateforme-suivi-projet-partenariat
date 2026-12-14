// @vitest-environment jsdom
import { act, createElement, type ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const etat = vi.hoisted(() => ({
  accueil: {} as any,
  projets: {} as any,
  partenaires: {} as any,
  accords: {} as any,
  publications: {} as any,
  etablissements: {} as any,
}));
vi.mock("@/features/espace-public/api/usePublicAccueil", () => ({
  usePublicAccueil: () => etat.accueil,
}));
vi.mock("@/features/espace-public/api/usePublicDonneesDetail", () => ({
  usePublicProjetsPublies: () => etat.projets,
  usePublicTousPartenaires: () => etat.partenaires,
  usePublicPartenariatsPublies: () => etat.accords,
}));
vi.mock("@/features/espace-public/api/usePublicPublications", () => ({
  usePublicPublications: () => etat.publications,
}));
vi.mock("@/features/espace-public/api/usePublicEtablissements", () => ({
  usePublicEtablissements: () => etat.etablissements,
}));
import { AccueilPage } from "@/features/espace-public/pages/AccueilPage";
import { ActualitesPage } from "@/features/espace-public/pages/ActualitesPage";
import { PublicProjetsListePage } from "@/features/espace-public/pages/PublicProjetsListePage";
import { PublicPartenairesListePage } from "@/features/espace-public/pages/PublicPartenairesListePage";
import { PublicPartenariatsListePage } from "@/features/espace-public/pages/PublicPartenariatsListePage";
import { EtablissementsPage } from "@/features/espace-public/pages/EtablissementsPage";
import {
  ProjectCard,
  PublicMedia,
} from "@/features/espace-public/components/PublicUI";
import { CooperationGraph } from "@/features/espace-public/components/CooperationExplorer";
const e = {
  id: "e",
  nom: "Faculté test",
  sigle: "FT",
  description: "Description établissement",
  logo_url: null,
};
const partenaire = (i = 0) => ({
  id: `p${i}`,
  nom: `Partenaire ${i}`,
  type: i ? "ENTREPRISE" : "UNIVERSITE",
  pays: i ? "France" : "Madagascar",
  logo_url: null,
});
const projet = (i = 0) => ({
  id: `j${i}`,
  nom: `Projet ${i}`,
  domaine: i ? "Formation" : "Recherche",
  description: `Description ${i}`,
  partenaires: [partenaire()],
  etablissement: e,
});
const accord = (i = 0) => ({
  id: `a${i}`,
  intitule: `Coopération ${i}`,
  domaine: "Formation",
  objet: `Objet ${i}`,
  etablissements: [e],
  partenaires: [partenaire(i)],
});
const news = (i = 0) => ({
  id: `n${i}`,
  titre: `Actualité ${i}`,
  description_publique: `Résumé ${i}`,
  date_publication: "2026-01-01",
  projet_id: "j0",
  projet: projet(),
  photos: [],
  image_couverture_url: null,
});
const requete = (data: any) => ({
  data,
  isLoading: false,
  isError: false,
  refetch: vi.fn(),
});
const page = (data: any[]) => ({
  data,
  meta: { page: 1, totalPages: 1, total: data.length },
});
beforeEach(() => {
  etat.projets = requete([projet(), projet(1)]);
  etat.partenaires = requete([partenaire(), partenaire(1)]);
  etat.accords = requete([accord(), accord(1)]);
  etat.publications = requete(page([news(), news(1)]));
  etat.etablissements = requete(page([e]));
  etat.accueil = requete({
    projets_a_la_une: [projet(), projet(1)],
    dernieres_publications: [news(), news(1)],
    partenaires_a_la_une: [partenaire()],
    etablissements_a_la_une: [e],
    compteurs: {
      nombre_etablissements: 1,
      nombre_partenaires: 2,
      nombre_projets_actifs: 2,
      nombre_pays_partenaires: 2,
    },
  });
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});
const html = (Page: ComponentType) => {
  const div = document.createElement("div");
  div.innerHTML = renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(Page)),
  );
  return div;
};
const pages: [string, ComponentType, keyof typeof etat][] = [
  ["Projets", PublicProjetsListePage, "projets"],
  ["Partenaires", PublicPartenairesListePage, "partenaires"],
  ["Partenariats", PublicPartenariatsListePage, "accords"],
  ["Actualités", ActualitesPage, "publications"],
  ["Établissements", EtablissementsPage, "etablissements"],
];
describe("vitrine publique conforme au nouveau gabarit", () => {
  it("conserve les titres et liens éditoriaux de develop dans le nouveau gabarit", () => {
    const d = html(AccueilPage);
    expect(d.querySelector("h1")?.textContent).toBe(
      "Projets et partenariats de l'Université de Fianarantsoa",
    );
    for (const [href, libelle] of [
      ["/actualites", "Voir toutes les actualités"],
      ["/projets", "Voir tous les projets"],
      ["/partenariats", "Voir tous les partenariats"],
      ["/partenaires", "Voir tous les partenaires"],
    ]) {
      expect(
        [...d.querySelectorAll(`a[href="${href}"]`)].some((a) =>
          a.textContent?.includes(libelle),
        ),
      ).toBe(true);
    }
    expect(
      d.querySelector('.uf-hero a[href="/partenaires"]')?.textContent,
    ).toContain("Nos partenaires");
  });
  it.each([
    [PublicProjetsListePage, "Tous nos Projets"],
    [PublicPartenariatsListePage, "Tous nos Partenariats"],
    [PublicPartenairesListePage, "Tous nos Partenaires"],
    [ActualitesPage, "Toutes nos Actualités"],
    [EtablissementsPage, "Établissements membres"],
  ] as const)(
    "conserve le titre de rubrique de develop (%s)",
    (Page, titre) => {
      expect(html(Page).querySelector("h1")?.textContent).toBe(titre);
    },
  );
  it.each(pages)(
    "%s utilise un titre et les marges publiques",
    (_name, Page) => {
      const d = html(Page);
      expect(d.querySelector("h1")).not.toBeNull();
      expect(d.querySelector(".uf-page-title.vt-wrap")).not.toBeNull();
    },
  );
  it.each(pages)(
    "%s distingue une erreur réseau d’une liste vide",
    (_name, Page, key) => {
      etat[key].isError = true;
      etat[key].data = undefined;
      const d = html(Page);
      expect(d.querySelector('[role="alert"]')?.textContent).toContain(
        "pas pu être chargées",
      );
      expect(d.textContent).not.toContain("Aucun résultat");
    },
  );
  it.each(pages)(
    "%s expose un état de chargement accessible",
    (_name, Page, key) => {
      etat[key].isLoading = true;
      expect(html(Page).querySelector('[aria-busy="true"]')).not.toBeNull();
    },
  );
  it("respecte l’ordre actualités, projets et coopérations de l’accueil", () => {
    const titres = [...html(AccueilPage).querySelectorAll("h2")].map(
      (e) => e.textContent,
    );
    expect(titres.indexOf("Nos Actualités")).toBeLessThan(
      titres.indexOf("Nos Projets"),
    );
    expect(titres.indexOf("Nos Projets")).toBeLessThan(
      titres.indexOf("Nos Partenariats"),
    );
  });
  it("affiche des compteurs avec libellé et détail réels, sans faux zéro", () => {
    let d = html(AccueilPage);
    expect(d.querySelectorAll(".uf-stats dl > div")).toHaveLength(4);
    expect(d.querySelector(".uf-stat-detail")?.textContent).toBe("FT");
    etat.accueil = requete(undefined);
    d = html(AccueilPage);
    expect(d.querySelector(".uf-stats")?.textContent).not.toMatch(/\b0\b/);
  });
  it("ne présente aucun champ confidentiel même injecté dans les données", () => {
    etat.projets.data[0] = {
      ...projet(),
      budget: 999999,
      contact_prive: "secret@example.org",
      date_fin_prevue: "2099-12-31",
    };
    const d = html(PublicProjetsListePage);
    expect(d.textContent).not.toMatch(/999999|secret@|2099/);
  });
  it("ne reprend ni bandeau maquette, ni illustration, ni outil d’ajout de photo", () => {
    const d = html(AccueilPage);
    expect(d.textContent).not.toMatch(
      /Maquette|Ajouter une photo|Choisir ma photo/,
    );
    expect(d.querySelector('input[type="file"]')).toBeNull();
    expect(d.innerHTML).not.toContain("wikimedia");
  });
  it("limite les sélections d’accueil à trois éléments éditoriaux", () => {
    etat.accueil.data.projets_a_la_une = Array.from({ length: 6 }, (_, i) =>
      projet(i),
    );
    expect(
      html(AccueilPage).querySelectorAll(".uf-featured-projects > article"),
    ).toHaveLength(3);
  });
  it("relie les cartes et invitations aux routes publiques canoniques", () => {
    const d = html(AccueilPage);
    expect(d.querySelector('a[href="/projets/j0"]')).not.toBeNull();
    expect(d.querySelector('a[href="/actualites/n0"]')).not.toBeNull();
    expect(d.querySelector(".uf-invite a")?.getAttribute("href")).toContain(
      "/contact?",
    );
  });
  it("présente la répartition par pays et les filtres de type", () => {
    const d = html(PublicPartenairesListePage);
    expect(d.querySelectorAll(".uf-countries li")).toHaveLength(2);
    expect(
      d.querySelector('[aria-label="Filtrer par type"]')?.textContent,
    ).toContain("Université");
  });
  it("présente les établissements en bandes et relie leurs projets", () => {
    const d = html(EtablissementsPage);
    expect(d.querySelector(".uf-establishment-band")?.textContent).toContain(
      "Description établissement",
    );
    expect(d.querySelector('a[href="/projets/j0"]')).not.toBeNull();
  });
  it("présente les actualités en chronologie avec date éditoriale, sans archives internes", () => {
    const d = html(ActualitesPage);
    expect(d.querySelectorAll(".uf-news-timeline > li")).toHaveLength(2);
    expect(d.querySelector("time")?.textContent).toContain("2026");
    expect(d.textContent).not.toContain("Archiver");
  });
  it("le schéma décrit ses liens et propose des nœuds accessibles au clavier", () => {
    const d = document.createElement("div");
    d.innerHTML = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(CooperationGraph, { partenariats: etat.accords.data }),
      ),
    );
    expect(d.querySelectorAll("svg path")).toHaveLength(2);
    expect(d.querySelectorAll('g[tabindex="0"][role="button"]')).toHaveLength(
      3,
    );
    expect(d.querySelector("path title")?.textContent).toBe("Coopération 0");
  });
  it("n’invente pas de photo pour une carte sans média", () => {
    const d = document.createElement("div");
    d.innerHTML = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ProjectCard, { projet: projet() as any }),
      ),
    );
    expect(d.querySelector("img")).toBeNull();
  });
  it("conserve une légende fournie par le backend pour la galerie", () => {
    const s = renderToStaticMarkup(
      createElement(PublicMedia, {
        src: "/uploads/photo.jpg",
        legende: "Légende publique",
      }),
    );
    expect(s).toContain("<figcaption>Légende publique</figcaption>");
  });
});
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | undefined;
let container: HTMLDivElement;
afterEach(async () => {
  if (root) {
    await act(async () => root!.unmount());
    container.remove();
    root = undefined;
  }
});
async function monter(Page: ComponentType) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () =>
    root!.render(createElement(MemoryRouter, null, createElement(Page))),
  );
  return container;
}
const click = async (d: HTMLElement, text: string) => {
  const btn = [...d.querySelectorAll("button")].find(
    (b) => b.textContent === text,
  )!;
  expect(btn).toBeTruthy();
  await act(async () => btn.click());
};
it("bascule les projets en liste et filtre réellement par domaine", async () => {
  const d = await monter(PublicProjetsListePage);
  await click(d, "Liste");
  expect(d.querySelector(".uf-directory")).not.toBeNull();
  await click(d, "Recherche");
  expect(d.querySelectorAll(".uf-project-card")).toHaveLength(1);
  expect(d.querySelector(".uf-project-card")?.textContent).toContain(
    "Projet 0",
  );
});
it("bascule les partenaires en annuaire et filtre réellement par type", async () => {
  const d = await monter(PublicPartenairesListePage);
  await click(d, "Annuaire");
  await click(d, "Université");
  expect(d.querySelectorAll(".uf-directory .uf-partner-card")).toHaveLength(1);
});
it("change la coopération affichée puis ouvre le schéma", async () => {
  const d = await monter(PublicPartenariatsListePage);
  const choices = d.querySelectorAll<HTMLButtonElement>(
    ".uf-cooperation-choices button",
  );
  await act(async () => choices[1].click());
  expect(d.querySelector(".uf-cooperation-content")?.textContent).toContain(
    "Objet 1",
  );
  await click(d, "Schéma des liens");
  expect(d.querySelector("svg.uf-graph")).not.toBeNull();
});
