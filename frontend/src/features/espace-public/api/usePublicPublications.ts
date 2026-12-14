// src/features/espace-public/api/usePublicPublications.ts
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import type { PageServeur, PublicationPublique } from "@/types/api";

export interface FiltresPublicPublications {
  page?: number;
  limit?: number;
  projet_id?: string;
  recherche?: string;
}

// Publications publiees par la Presidence (statut PUBLIEE, projet non archive).
export function usePublicPublications(filtres: FiltresPublicPublications = {}) {
  return useQuery({
    queryKey: ["public-publications", filtres],
    queryFn: async () => {
      const reponse = await apiClient.get<PageServeur<PublicationPublique>>(
        "/public/publications",
        {
          params: filtres,
        },
      );
      return reponse.data;
    },
    placeholderData: keepPreviousData,
  });
}

// Détail public d'une publication, exposé séparément de la requête paginée.
export function usePublicPublicationDetail(id?: string) {
  return useQuery({
    queryKey: ["public-publication", id],
    queryFn: async () =>
      (await apiClient.get<PublicationPublique>(`/public/publications/${id}`))
        .data,
    enabled: Boolean(id),
  });
}
