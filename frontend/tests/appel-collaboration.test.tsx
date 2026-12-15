// @vitest-environment jsdom
import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { CarteAppelCollaboration } from "@/features/espace-public/components/AppelCollaboration"
import { cheminCible } from "@/features/espace-public/lib/appelsCollaboration"
import type { AppelCollaborationListePublic } from "@/features/appels-collaboration/api/useAppelsCollaboration"

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true

let conteneur: HTMLDivElement
let racine: Root

beforeEach(() => {
  conteneur = document.createElement("div")
  document.body.appendChild(conteneur)
  racine = createRoot(conteneur)
})

afterEach(() => {
  act(() => racine.unmount())
  conteneur.remove()
})

const appel: AppelCollaborationListePublic = {
  id: "a-1",
  titre: "Recherche de co-financeur",
  description: "Nous cherchons un partenaire.",
  type_collaboration: "Financement",
  date_limite: "2027-03-31T00:00:00.000Z",
  contact_nom: "Marie Rakoto",
  contact_email: "marie@uf.mg",
  contact_telephone: null,
  date_publication: "2026-10-01T00:00:00.000Z",
  cible_type: "projet",
  cible_id: "p-1",
  cible_nom: "Projet Alpha",
}

function rendre(element: ReturnType<typeof createElement>) {
  act(() => {
    racine.render(createElement(MemoryRouter, null, element))
  })
}

describe("appels à collaboration — liste publique", () => {
  it("affiche la fiche visée et renvoie vers la page dédiée de l'appel", () => {
    rendre(createElement(CarteAppelCollaboration, { appel }))

    expect(conteneur.textContent).toContain("Projet : Projet Alpha")
    expect(conteneur.textContent).toContain("Recherche de co-financeur")
    expect(conteneur.textContent).toContain("Financement")
    const lien = conteneur.querySelector('a[href="/appels-collaboration/a-1"]')
    expect(lien).not.toBeNull()
  })

  it("n'affiche pas l'appel sur la fiche elle-même : la carte ne contient pas de bouton de contact", () => {
    rendre(createElement(CarteAppelCollaboration, { appel }))
    expect(conteneur.textContent).not.toContain("Proposer une collaboration")
  })

  it("construit le chemin public de chaque type de fiche", () => {
    expect(cheminCible("projet", "p-1")).toBe("/projets/p-1")
    expect(cheminCible("partenariat", "t-1")).toBe("/partenariats/t-1")
    expect(cheminCible("partenaire", "s-1")).toBe("/partenaires/s-1")
  })
})
