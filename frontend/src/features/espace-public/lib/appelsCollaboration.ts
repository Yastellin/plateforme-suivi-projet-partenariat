// src/features/espace-public/lib/appelsCollaboration.ts

export const LIBELLES_CIBLE = {
  projet: "Projet",
  partenariat: "Partenariat",
  partenaire: "Partenaire",
} as const

/** Chemin public de la fiche visée par un appel. */
export function cheminCible(cibleType: keyof typeof LIBELLES_CIBLE, cibleId: string) {
  const segment = cibleType === "projet" ? "projets" : cibleType === "partenariat" ? "partenariats" : "partenaires"
  return `/${segment}/${cibleId}`
}
