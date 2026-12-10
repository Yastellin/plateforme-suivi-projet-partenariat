// src/features/documents/api/useModifierDocument.ts
import { useMutation, useQueryClient } from "@tanstack/react-query"
import apiClient from "@/lib/api-client"
import type { DocumentFichier, TypeDocument } from "@/types/api"

export interface PayloadModifierDocument {
  id: string
  nom_fichier?: string
  type?: TypeDocument
}

/** Modifie le nom et/ou le type d'un document. Le fichier reste inchangé. */
export function useModifierDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...corps }: PayloadModifierDocument) => {
      const reponse = await apiClient.patch<DocumentFichier>(`/documents/${id}`, corps)
      return reponse.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] })
    },
  })
}
