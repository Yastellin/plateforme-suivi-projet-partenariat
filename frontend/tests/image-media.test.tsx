// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ImageMedia, LogoMedia } from "@/components/shared/ImageMedia";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let conteneur: HTMLDivElement;
let racine: Root;

beforeEach(() => {
  conteneur = document.createElement("div");
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});

afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe("ImageMedia", () => {
  it("remplit le cadre de la photo sans déformation, avec recadrage si nécessaire", async () => {
    await act(async () => {
      racine.render(
        createElement(ImageMedia, { src: "/images/photo.jpg", alt: "Photo" }),
      );
    });
    const image = conteneur.querySelector("img")!;
    for (const classe of [
      "h-full",
      "w-full",
      "max-w-full",
      "min-w-0",
      "object-cover",
      "object-center",
    ]) {
      expect(image.classList.contains(classe)).toBe(true);
    }
  });
  it("conserve les dimensions explicites des vignettes existantes", async () => {
    await act(async () => {
      racine.render(
        createElement(ImageMedia, {
          src: "/images/photo.jpg",
          className: "h-20 w-20",
        }),
      );
    });
    const image = conteneur.querySelector("img")!;
    expect(image.classList.contains("h-20")).toBe(true);
    expect(image.classList.contains("w-20")).toBe(true);
    expect(image.classList.contains("h-full")).toBe(false);
    expect(image.classList.contains("w-full")).toBe(false);
  });
  it("garde les logos entièrement visibles dans leur conteneur", async () => {
    await act(async () => {
      racine.render(
        createElement(LogoMedia, {
          src: "/images/logo.png",
          nom: "Université",
        }),
      );
    });
    const image = conteneur.querySelector("img")!;
    expect(image.classList.contains("object-contain")).toBe(true);
    expect(image.classList.contains("object-cover")).toBe(false);
  });
  it("permet de voir une photo entière avec contain lorsque nécessaire", async () => {
    await act(async () => {
      racine.render(
        createElement(ImageMedia, {
          src: "/images/photo.jpg",
          ajustement: "contain",
        }),
      );
    });
    expect(
      conteneur.querySelector("img")?.classList.contains("object-contain"),
    ).toBe(true);
  });
  it("essaie le chemin historique puis retire un logo indisponible", async () => {
    await act(async () => {
      racine.render(
        createElement(LogoMedia, {
          src: "/uploads/logos/etablissements/uf.png",
          nom: "Université de Toliara",
        }),
      );
    });

    const image = conteneur.querySelector("img");
    expect(image?.getAttribute("src")).toBe(
      "/api/uploads/logos/etablissements/uf.png",
    );

    await act(async () => {
      image?.dispatchEvent(new Event("error"));
    });

    const imageHistorique = conteneur.querySelector("img");
    expect(imageHistorique?.getAttribute("src")).toBe(
      "/uploads/logos/etablissements/uf.png",
    );

    await act(async () => {
      imageHistorique?.dispatchEvent(new Event("error"));
    });

    expect(conteneur.querySelector("img")).toBeNull();
    expect(conteneur.textContent).toBe("");
    expect(conteneur.querySelector('[role="img"]')).toBeNull();
  });
});
