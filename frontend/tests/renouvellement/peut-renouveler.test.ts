// src/features/renouvellement/__tests__/peut-renouveler.test.ts

import { describe, expect, it } from "vitest"
import type { Convention, Partenariat, Projet } from "@/types/api"
import { peutRenouvelerProjet } from "@/features/projets/api/useRenouvelerProjet"
import { peutRenouvelerPartenariat } from "@/features/partenariats/api/useRenouvelerPartenariat"
import { peutRenouvelerConvention } from "@/features/conventions/api/useRenouvelerConvention"

const projetDeBase = {
  id: "p1",
  nom: "Projet test",
  statut: "EN_COURS",
  archive: false,
  date_fin_prevue: "2027-06-30",
} as Projet

const partenariatDeBase = {
  id: "t1",
  intitule: "Partenariat test",
  statut: "EN_COURS",
  archive: false,
  date_fin: "2027-06-30",
} as Partenariat

const conventionDeBase = {
  id: "c1",
  reference: "CONV-1",
  titre: "Convention test",
  statut: "ACTIVE",
  archive: false,
  date_fin: "2027-06-30",
} as Convention

describe("peutRenouvelerProjet", () => {
  it.each(["EN_COURS", "SUSPENDU", "EXPIRE"] as const)("accepte le statut %s", (statut) => {
    expect(peutRenouvelerProjet({ ...projetDeBase, statut })).toBe(true)
  })

  it.each(["BROUILLON", "EN_ATTENTE", "TERMINE"] as const)("refuse le statut %s", (statut) => {
    expect(peutRenouvelerProjet({ ...projetDeBase, statut })).toBe(false)
  })

  it("refuse un projet archivé", () => {
    expect(peutRenouvelerProjet({ ...projetDeBase, archive: true })).toBe(false)
  })
})

describe("peutRenouvelerPartenariat", () => {
  it("accepte un partenariat en cours avec une date de fin", () => {
    expect(peutRenouvelerPartenariat(partenariatDeBase)).toBe(true)
  })

  it("refuse un partenariat sans date de fin", () => {
    expect(peutRenouvelerPartenariat({ ...partenariatDeBase, date_fin: null })).toBe(false)
  })

  it("refuse un partenariat archivé", () => {
    expect(peutRenouvelerPartenariat({ ...partenariatDeBase, archive: true })).toBe(false)
  })

  it("refuse un partenariat terminé", () => {
    expect(peutRenouvelerPartenariat({ ...partenariatDeBase, statut: "TERMINE" })).toBe(false)
  })
})

describe("peutRenouvelerConvention", () => {
  it.each(["SIGNEE", "ACTIVE", "SUSPENDUE", "EXPIREE"] as const)("accepte le statut %s", (statut) => {
    expect(peutRenouvelerConvention({ ...conventionDeBase, statut })).toBe(true)
  })

  it.each(["BROUILLON", "EN_ATTENTE_SIGNATURE"] as const)("refuse le statut %s", (statut) => {
    expect(peutRenouvelerConvention({ ...conventionDeBase, statut })).toBe(false)
  })

  it("refuse une convention sans date de fin", () => {
    expect(peutRenouvelerConvention({ ...conventionDeBase, date_fin: undefined })).toBe(false)
  })
})
