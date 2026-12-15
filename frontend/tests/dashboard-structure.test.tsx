// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, afterEach, expect, it } from "vitest";
import { DetailBlock, DetailField } from "@/components/shared/DetailBlock";
import { ProjetInformations } from "@/features/projets/components/ProjetInformations";
import { PartenaireInformations } from "@/features/partenaires/components/PartenaireInformations";
import { PartenariatInformations } from "@/features/partenariats/components/PartenariatInformations";
import { ConventionInformations } from "@/features/conventions/components/ConventionInformations";
import type { Projet, Partenaire, Partenariat, Convention } from "@/types/api";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
const render = async (node: ReactNode) =>
  act(async () => root.render(createElement(MemoryRouter, null, node)));
const systeme = {
  id: "uuid-secret-ne-pas-afficher",
  created_at: "2001-02-03",
  updated_at: "2004-05-06",
  porteur_id: "uuid-porteur",
  etablissement_id: "uuid-etablissement",
  partenariat_id: "uuid-partenariat",
};

it.each([
  [
    "Projet",
    createElement(ProjetInformations, {
      projet: { ...systeme, nom: "Projet", statut: "EN_COURS" } as Projet,
    }),
  ],
  [
    "Partenaire",
    createElement(PartenaireInformations, {
      partenaire: { ...systeme, nom: "Partenaire" } as Partenaire,
    }),
  ],
  [
    "Partenariat",
    createElement(PartenariatInformations, {
      partenariat: {
        ...systeme,
        intitule: "Partenariat",
        etablissements: [],
        partenaires: [],
      } as unknown as Partenariat,
      cheminBase: "/presidence",
    }),
  ],
  [
    "Convention",
    createElement(ConventionInformations, {
      convention: { ...systeme, titre: "Convention" } as Convention,
    }),
  ],
])(
  "%s : cartes neutres et aucune donnée système ni repli UUID",
  async (_entite, node) => {
    await render(node);
    for (const interdit of [
      "uuid-",
      "2001",
      "2004",
      "Identifiant",
      "Créé le",
      "Modifié le",
      "Informations système",
      "Non renseigné",
    ])
      expect(container.textContent).not.toContain(interdit);
    expect(container.querySelectorAll(".ds-card").length).toBeGreaterThan(1);
    container.querySelectorAll(".ds-card").forEach((card) => {
      expect(card.classList.contains("border-gray-200")).toBe(true);
      expect(card.classList.contains("dark:border-gray-800")).toBe(true);
      expect(card.className).not.toMatch(
        /border-t-4|border-t-emerald|border-t-green/,
      );
    });
  },
);

it.each([null, undefined, "", "   "])(
  "affiche un tiret discret pour la valeur vide %s",
  async (children) => {
    await render(
      <DetailBlock titre="Bloc">
        <dl>
          <DetailField libelle="Valeur">{children}</DetailField>
        </dl>
      </DetailBlock>,
    );
    expect(container.querySelector("dd")?.textContent).toBe("–");
    expect(container.querySelector("dd span")?.className).toContain(
      "text-slate-400",
    );
  },
);

it("conserve zéro et le format budgétaire mis en valeur", async () => {
  await render(
    createElement(ProjetInformations, {
      projet: { ...systeme, nom: "Projet", budget: 0 } as Projet,
    }),
  );
  const budget = Array.from(container.querySelectorAll("dt")).find(
    (dt) => dt.textContent === "Budget",
  )!.nextElementSibling!;
  expect(budget.textContent).toBe("0");
  expect(budget.classList.contains("text-2xl")).toBe(true);
  expect(budget.classList.contains("text-emerald-600")).toBe(true);
  expect(
    Array.from(container.querySelectorAll("h2")).map((h) => h.textContent),
  ).toEqual([
    "Informations générales",
    "Financement",
    "Période",
    "Porteur du projet",
    "Relations du projet",
  ]);
});

it("place le fil sticky dans le main défilant, pas dans un petit wrapper non défilant", () => {
  const router = readFileSync(
    path.resolve(import.meta.dirname, "../src/router.tsx"),
    "utf8",
  );
  expect(router).toMatch(
    /<main[^>]*overflow-y-auto[\s\S]*?data-sticky-breadcrumb[\s\S]*?<Breadcrumbs \/>[\s\S]*?<Outlet \/>/,
  );
  expect(router).toContain(
    "sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm py-4 px-4 md:px-8 border-b border-gray-200 dark:border-gray-800",
  );
});
