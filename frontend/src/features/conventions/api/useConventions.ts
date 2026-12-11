// src/features/conventions/api/useConventions.ts
import { useQuery, keepPreviousData } from "@tanstack/react-query"
import apiClient from "@/lib/api-client"
import type { PageServeur, Convention } from "@/types/api"

export interface FiltresConventions {
  page?: number
  limit?: number
  reference?: string
  titre?: string
  statut?: string
  partenariat_id?: string
  projet_id?: string
  archive?: boolean
}

/** Le tableau de bord trie toutes les pages, pas seulement les 100 dernières. */
export async function recupererConventions(filtres: FiltresConventions, toutesPages = false, signal?: AbortSignal): Promise<PageServeur<Convention>> {
  const premiere = await apiClient.get<PageServeur<Convention>>("/conventions", { params: filtres, signal })
  if (!toutesPages) return premiere.data
  const lignes = [...premiere.data.data]
  for (let page = (filtres.page ?? 1) + 1; page <= premiere.data.meta.totalPages; page += 1) {
    const suivante = await apiClient.get<PageServeur<Convention>>("/conventions", { params: { ...filtres, page }, signal })
    lignes.push(...suivante.data.data)
  }
  return { ...premiere.data, data: lignes }
}

export function useConventions(filtres: FiltresConventions, toutesPages = false) {
  return useQuery({
    queryKey: ["conventions", filtres, { toutesPages }],
    queryFn: ({ signal }) => recupererConventions(filtres, toutesPages, signal),
    placeholderData: keepPreviousData,
  })
}
