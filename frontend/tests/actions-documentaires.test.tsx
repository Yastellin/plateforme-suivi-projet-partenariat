// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { ActionsDocument } from "@/features/documents/components/ActionsDocument";
import { ListeDocumentsEntite } from "@/features/documents/components/ListeDocumentsEntite";
import { DocumentVersionsListe } from "@/features/documents/components/DocumentVersionsListe";
import type { DocumentFichier } from "@/types/api";

const etat = vi.hoisted(() => ({
  role: "PRESIDENCE",
  upload: vi.fn(),
  rename: vi.fn(),
  download: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("@/hooks/usePermissions", () => ({
  usePermissions: () => ({ estPresidence: etat.role === "PRESIDENCE" }),
}));
vi.mock("@/features/documents/api/useUploadDocument", () => ({
  useUploadDocument: () => ({ mutateAsync: etat.upload, isPending: false }),
}));
vi.mock("@/features/documents/api/useModifierDocument", () => ({
  useModifierDocument: () => ({ mutateAsync: etat.rename, isPending: false }),
}));
vi.mock("@/features/documents/api/useTelechargerDocument", () => ({
  useTelechargerDocument: () => ({ mutate: etat.download }),
}));
vi.mock("@/features/documents/api/useSupprimerDocument", () => ({
  useSupprimerDocument: () => ({ mutateAsync: etat.remove, isPending: false }),
}));
vi.mock("@/features/documents/api/useDocumentsEntite", () => ({
  useDocumentsEntite: () => ({
    data: [{ id: "d1", nom_fichier: "accord.pdf", type: "AUTRE", version: 2 }],
    isLoading: false,
  }),
}));
vi.mock("@/features/documents/api/useVersionsDocument", () => ({
  useVersionsDocument: () => ({
    data: [{ id: "d1", nom_fichier: "accord.pdf", type: "AUTRE", version: 2 }],
    isLoading: false,
  }),
}));

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
const doc = {
  id: "d1",
  nom_fichier: "accord.pdf",
  type: "AUTRE",
  version: 2,
  projet_id: "p1",
  est_archive: false,
} as DocumentFichier;
beforeEach(() => {
  etat.role = "PRESIDENCE";
  vi.clearAllMocks();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
const button = (label: string) =>
  container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label} accord.pdf"]`,
  )!;
const render = async (props = {}) =>
  act(async () =>
    root.render(
      createElement(ActionsDocument, {
        document: doc,
        peutModifier: true,
        peutSupprimer: true,
        ...props,
      }),
    ),
  );

it("uniformise ordre, icônes et variantes des quatre actions", async () => {
  await render();
  const boutons = Array.from(container.querySelectorAll("button"));
  expect(boutons.map((b) => b.getAttribute("aria-label"))).toEqual([
    "Modifier accord.pdf",
    "Nouvelle version de accord.pdf",
    "Télécharger accord.pdf",
    "Supprimer accord.pdf",
  ]);
  expect(boutons.map((b) => b.dataset.variant)).toEqual([
    "info",
    "info",
    "info",
    "dangerGhost",
  ]);
  for (const icon of ["pencil", "upload-cloud", "download", "trash-2"]) {
    // Les noms d'export lucide peuvent être aliasés (UploadCloud -> cloud-upload).
    expect(
      container.querySelector(
        icon === "upload-cloud"
          ? ".lucide-cloud-upload, .lucide-upload-cloud"
          : `.lucide-${icon}`,
      ),
    ).not.toBeNull();
  }
});

it.each(["projet_id", "partenaire_id", "partenariat_id", "convention_id"])(
  "envoie la nouvelle version avec le même nom/type et le rattachement %s",
  async (cle) => {
    await render({ cible: { [cle]: "entite" } });
    const input =
      container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const fichier = new File(["PDF"], "nouveau.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(input, "files", { value: [fichier] });
    await act(async () =>
      input.dispatchEvent(new Event("change", { bubbles: true })),
    );
    expect(etat.upload).toHaveBeenCalledExactlyOnceWith({
      fichier,
      nom_fichier: "accord.pdf",
      type: "AUTRE",
      [cle]: "entite",
    });
  },
);

it("ouvre la vraie modale et enregistre le renommage sans téléverser de fichier", async () => {
  await render();
  await act(async () => button("Modifier").click());
  const input = document.querySelector<HTMLInputElement>("#document-nom")!;
  expect(input).not.toBeNull();
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(input, "accord-renomme.pdf");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () =>
    document
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  expect(etat.rename).toHaveBeenCalledWith(
    expect.objectContaining({ id: "d1", nom_fichier: "accord-renomme.pdf" }),
  );
  expect(etat.upload).not.toHaveBeenCalled();
});

it.each(["DECIDEUR", "ETABLISSEMENT"])(
  "ne donne pas de droits de mutation au rôle %s",
  async (role) => {
    etat.role = role;
    await render();
    expect(button("Modifier")).toBeNull();
    expect(button("Supprimer")).toBeNull();
    expect(button("Télécharger")).not.toBeNull();
  },
);

it("conserve uniquement le téléchargement pour une version archivée", async () => {
  await render({ document: { ...doc, est_archive: true } });
  expect(container.querySelectorAll("button")).toHaveLength(1);
  await act(async () => button("Télécharger").click());
  expect(etat.download).toHaveBeenCalledWith({
    id: "d1",
    nomFichier: "accord.pdf",
    archive: true,
  });
});

it.each(["projetId", "partenaireId", "partenariatId", "conventionId"])(
  "propose aussi le crayon dans la liste %s",
  async (cle) => {
    await act(async () =>
      root.render(
        createElement(ListeDocumentsEntite, {
          [cle]: "e1",
          peutModifier: true,
          peutSupprimer: true,
        }),
      ),
    );
    expect(button("Modifier")).not.toBeNull();
    expect(container.querySelector("h3")?.textContent).toBe(
      "Documents existants (1)",
    );
  },
);

it("réutilise les quatre actions pour la version courante dans la liste de versions", async () => {
  await act(async () =>
    root.render(createElement(DocumentVersionsListe, { documentId: "d1" })),
  );
  expect(button("Modifier")).not.toBeNull();
  expect(button("Supprimer")).not.toBeNull();
});
