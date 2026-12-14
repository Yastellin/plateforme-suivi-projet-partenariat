// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FormulaireContact } from "@/features/espace-public/components/FormulaireContact";
import {
  ContactPublicProvider,
  ContactPublicButton,
} from "@/features/espace-public/components/ContactPublic";
import { PartnerCarousel } from "@/features/espace-public/components/PartnerCarousel";
import { erreurPublique } from "@/features/espace-public/lib/erreursPubliques";
import { sanitizeName, sanitizePhone } from "@/shared/utils/inputSanitizers";
const mocks = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ default: { post: mocks.post } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let container: HTMLDivElement;
let client: QueryClient;
beforeEach(() => {
  mocks.post.mockReset();
  client = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  client.clear();
  vi.restoreAllMocks();
});
const mount = async (element: ReactNode, url = "/contact") =>
  act(async () =>
    root.render(
      createElement(
        QueryClientProvider,
        { client },
        createElement(MemoryRouter, { initialEntries: [url] }, element),
      ),
    ),
  );
const type = async (name: string, value: string) => {
  const element = document.querySelector<
    HTMLInputElement | HTMLTextAreaElement
  >(`[name="${name}"]`)!;
  const prototype =
    name === "message"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(
      element,
      value,
    );
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
};
const fill = async () => {
  await type("nom", "Rakoto123");
  await type("email", "test@example.org");
  await type("message", "Une demande réelle de collaboration à transmettre.");
};
const submit = async () =>
  act(async () => {
    document
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 30));
  });
it("filtre noms et téléphones sans perdre les accents ni le plus initial", () => {
  expect(sanitizeName("Élodie123 O’Neil")).toBe("Élodie O'Neil");
  expect(sanitizePhone("+261a34+22")).toBe("+2613422");
});
it("préremplit le sujet à partir de la route", async () => {
  await mount(
    createElement(FormulaireContact),
    "/contact?sujet=Collaborer%20sur%20le%20projet",
  );
  expect(
    document.querySelector<HTMLInputElement>('[name="sujet"]')?.value,
  ).toBe("Collaborer sur le projet");
});
it("valide en direct, filtre les deux champs et efface l’erreur sans blur", async () => {
  await mount(createElement(FormulaireContact, { sujet: "Collaboration" }));
  await type("nom", "A1");
  expect(document.querySelector('[role="alert"]')?.textContent).toContain(
    "au moins",
  );
  await type("nom", "Élodie123");
  expect(document.querySelector<HTMLInputElement>('[name="nom"]')?.value).toBe(
    "Élodie",
  );
  expect(document.querySelector('[id^="erreur-nom-"]')).toBeNull();
  await type("telephone", "+261abc34+22");
  expect(
    document.querySelector<HTMLInputElement>('[name="telephone"]')?.value,
  ).toBe("+2613422");
});
it("envoie au backend et affiche uniquement la référence qu’il retourne", async () => {
  mocks.post.mockResolvedValue({ data: { reference: "UF-REFERENCE-SERVEUR" } });
  await mount(createElement(FormulaireContact, { sujet: "Collaboration" }));
  await fill();
  await submit();
  expect(mocks.post).toHaveBeenCalledWith(
    "/public/contact",
    expect.objectContaining({
      nom: "Rakoto",
      email: "test@example.org",
      sujet: "Collaboration",
      etablissement_id: null,
    }),
  );
  expect(document.querySelector('[role="status"]')?.textContent).toContain(
    "UF-REFERENCE-SERVEUR",
  );
});
it("n’invente pas de référence lorsque la réponse serveur est incomplète", async () => {
  mocks.post.mockResolvedValue({ data: {} });
  await mount(createElement(FormulaireContact, { sujet: "Collaboration" }));
  await fill();
  await submit();
  expect(document.querySelector(".uf-reference")).toBeNull();
  expect(document.querySelector('[role="alert"]')?.textContent).toContain(
    "Envoi impossible",
  );
});
it("copie la référence serveur et gère l’échec du presse-papiers", async () => {
  const writeText = vi
    .fn()
    .mockRejectedValueOnce(new Error("denied"))
    .mockResolvedValueOnce(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  mocks.post.mockResolvedValue({ data: { reference: "UF-SERVEUR" } });
  await mount(createElement(FormulaireContact, { sujet: "Collaboration" }));
  await fill();
  await submit();
  const button = document.querySelector<HTMLButtonElement>(
    ".uf-confirmation button",
  )!;
  await act(async () => button.click());
  expect(document.querySelector('[role="alert"]')?.textContent).toContain(
    "Copie impossible",
  );
  await act(async () => button.click());
  expect(writeText).toHaveBeenLastCalledWith("UF-SERVEUR");
  expect(button.textContent).toContain("Référence copiée");
});
it.each([429, 400, 413, 500])(
  "traduit une erreur HTTP %s au lieu d’exposer le message anglais",
  (status) => {
    const message = erreurPublique({
      status,
      message: "Internal server error",
    });
    expect(message).not.toContain("Internal");
    expect(message.length).toBeGreaterThan(20);
  },
);
it("ouvre le panneau avec le bon sujet et le referme avec Échap", async () => {
  await mount(
    createElement(
      ContactPublicProvider,
      null,
      createElement(ContactPublicButton, { sujet: "Projet Biodiversité" }),
    ),
  );
  await act(async () =>
    container.querySelector<HTMLButtonElement>("button")!.click(),
  );
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  expect(
    document.querySelector<HTMLInputElement>('[name="sujet"]')?.value,
  ).toBe("Projet Biodiversité");
  await act(async () =>
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    ),
  );
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
it("permet de mettre le carrousel en pause, sans minuterie en mouvement réduit", async () => {
  const timer = vi.spyOn(globalThis, "setInterval");
  await mount(
    createElement(PartnerCarousel, {
      partenaires: [
        { id: "p", nom: "Université", pays: "Madagascar", type: "Université" },
        { id: "p2", nom: "Institut", pays: "France", type: "Institut" },
      ] as any,
    }),
  );
  expect(timer).not.toHaveBeenCalled();
  const button = container.querySelector<HTMLButtonElement>("button")!;
  await act(async () => button.click());
  expect(button.getAttribute("aria-pressed")).toBe("true");
  expect(button.textContent).toContain("Reprendre");
});
