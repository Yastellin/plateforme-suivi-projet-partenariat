// @vitest-environment jsdom
import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { AppelCollaboration } from "@/features/espace-public/components/AppelCollaboration"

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

function rendre(type: "projet" | "partenariat" | "partenaire", titre: string) {
  act(() => {
    racine.render(
      createElement(
        MemoryRouter,
        null,
        createElement(AppelCollaboration, { type, titre }),
      ),
    )
  })
}

describe("AppelCollaboration", () => {
  it("affiche le titre de l'appel et le bouton vers le contact", () => {
    rendre("projet", "Projet Agro")

    expect(conteneur.textContent).toContain("Vous souhaitez collaborer ?")
    const lien = conteneur.querySelector("a")
    expect(lien?.textContent).toBe("Proposer une collaboration")
    expect(lien?.getAttribute("href")?.startsWith("/contact?sujet=")).toBe(true)
    expect(new URLSearchParams(lien?.getAttribute("href")?.split("?")[1]).get("sujet")).toBe(
      "Proposition de collaboration : Projet Agro",
    )
  })

  it("pré-remplit le sujet avec le nom du partenariat", () => {
    rendre("partenariat", "Accord cadre Madagascar")

    const lien = conteneur.querySelector("a")
    expect(new URLSearchParams(lien?.getAttribute("href")?.split("?")[1]).get("sujet")).toBe(
      "Proposition de collaboration : Accord cadre Madagascar",
    )
  })

  it("tronque le sujet à la limite du formulaire de contact", () => {
    rendre("partenaire", "A".repeat(300))

    const lien = conteneur.querySelector("a")
    const sujet = new URLSearchParams(lien?.getAttribute("href")?.split("?")[1]).get("sujet") ?? ""
    expect(sujet.length).toBeLessThanOrEqual(200)
  })
})
