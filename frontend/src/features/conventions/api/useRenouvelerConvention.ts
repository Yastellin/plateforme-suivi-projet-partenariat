// src/features/conventions/api/useRenouvelerConvention.ts
import { useMutation, useQueryClient } from "@tanstack/react-query"
import apiClient from "@/lib/api-client"
import type { Convention, StatutConvention } from "@/types/api"

/** Statuts d'une convention signée, active, suspendue ou expirée : seuls ceux-ci se renouvellent. */
const STATUTS_RENOUVELABLES: StatutConvention[] = ["SIGNEE", "ACTIVE", "SUSPENDUE", "EXPIREE"]

/** Vrai si la convention peut recevoir un renouvellement annuel (date de fin requise). */
export function peutRenouvelerConvention(convention: Convention): boolean {
  return (
    !convention.archive &&
    !!convention.date_fin &&
    STATUTS_RENOUVELABLES.includes(convention.statut)
  )
}

export function useRenouvelerConvention() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/conventions/${id}/renouveler`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conventions"] })
    },
  })
}
