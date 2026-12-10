import { describe, expect, it } from "vitest";
import {
  creerLienFicheDocument,
  lireCibleDocuments,
} from "../src/features/documents/lib/cible-documents";

describe("cibles des documents de partenaire", () => {
  it("reconnaît le filtre partenaire_id et le lien vers la fiche partenaire", () => {
    const cible = lireCibleDocuments(new URLSearchParams({ partenaire_id: "partenaire-4" }));

    expect(cible?.entite).toBe("partenaire");
    expect(cible && creerLienFicheDocument("/presidence", cible)).toBe(
      "/presidence/partenaires-partenariats/partenaires/partenaire-4",
    );
  });
});
