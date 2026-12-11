// @vitest-environment jsdom
import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { RenouvellementPartenaireDialog } from "@/features/partenaires/components/RenouvellementPartenaireDialog"

const etat = vi.hoisted(() => ({
  mutateAsync: vi.fn().mockResolvedValue({ projets: [], partenariats: [] }),
}))

const donnees = vi.hoisted(() => ({
      projets: [
        {
          type: "PROJET",
          id: "p-1",
          libelle: "Projet A",
          statut: "EN_COURS",
          date_fin: "2030-06-01T00:00:00.000Z",
          peut_renouveler: true,
          raison: null,
          valeurs: { nom: "Projet A", intitule_officiel: null, budget: 1000 },
        },
        {
          type: "PROJET",
          id: "p-2",
          libelle: "Projet verrouillé",
          statut: "TERMINE",
          date_fin: "2025-01-01T00:00:00.000Z",
          peut_renouveler: false,
          raison: "statut « TERMINE » non renouvelable",
          valeurs: { nom: "Projet verrouillé", intitule_officiel: null, budget: null },
        },
      ],
      partenariats: [
        {
          type: "PARTENARIAT",
          id: "a-1",
          libelle: "Partenariat B",
          statut: "EN_COURS",
          date_fin: "2030-09-01T00:00:00.000Z",
          peut_renouveler: true,
          raison: null,
          valeurs: { intitule: "Partenariat B", objet: "Objet initial", actions_prevues: null, perspectives_recommandations: null },
        },
      ],
    }))

vi.mock("@/features/partenaires/api/useRenouvellementPartenaire", () => ({
  useRenouvellementPartenaire: () => ({ isLoading: false, isError: false, data: donnees }),
  useRenouvelerPartenaire: () => ({ mutateAsync: etat.mutateAsync, isPending: false }),
}))

// jsdom n'implémente pas ResizeObserver, requis par les cases à cocher Radix.
class ResizeObserverFactice {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverFactice)

let conteneur: HTMLDivElement
let racine: Root

beforeEach(() => {
  conteneur = document.createElement("div")
  document.body.appendChild(conteneur)
  racine = createRoot(conteneur)
  etat.mutateAsync.mockClear()
})

afterEach(() => {
  act(() => racine.unmount())
  conteneur.remove()
})

describe("RenouvellementPartenaireDialog", () => {
  it("désactive les éléments non renouvelables", async () => {
    await act(async () => {
      racine.render(createElement(RenouvellementPartenaireDialog, { partenaireId: "part-1", onFermer: () => {} }))
    })

    const caseVerrouillee = document.querySelector<HTMLButtonElement>('[aria-label="Renouveler Projet verrouillé"]')
    const caseActive = document.querySelector<HTMLButtonElement>('[aria-label="Renouveler Projet A"]')
    expect(caseVerrouillee?.disabled).toBe(true)
    expect(caseActive?.disabled).toBe(false)
    expect(document.body.textContent).toContain("Non renouvelable")
  })

  it("n'envoie que les éléments cochés avec la date et les champs modifiés", async () => {
    await act(async () => {
      racine.render(createElement(RenouvellementPartenaireDialog, { partenaireId: "part-1", onFermer: () => {} }))
    })

    const caseProjet = document.querySelector<HTMLButtonElement>('[aria-label="Renouveler Projet A"]')
    await act(async () => {
      caseProjet?.click()
    })

    const bouton = Array.from(document.querySelectorAll("button")).find((b) => b.textContent === "Renouveler") as HTMLButtonElement
    await act(async () => {
      bouton.closest("form")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
    })

    expect(etat.mutateAsync).toHaveBeenCalledTimes(1)
    const payload = etat.mutateAsync.mock.calls[0][0]
    expect(payload.partenariats).toBeUndefined()
    expect(payload.projets).toHaveLength(1)
    expect(payload.projets[0].id).toBe("p-1")
    expect(payload.projets[0].date_fin_prevue).toMatch(/T00:00:00\.000Z$/)
    // Aucun champ n'a été modifié : seuls l'identifiant et la date sont envoyés.
    expect(Object.keys(payload.projets[0]).sort()).toEqual(["date_fin_prevue", "id"])
  })
})
