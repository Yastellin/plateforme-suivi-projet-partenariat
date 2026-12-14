// src/features/espace-public/api/usePublicDonneesDetail.ts
// Lectures publiques utilisees par les pages de liste et de detail (projets,
// partenariats, partenaires). Toutes les donnees viennent de l'API publique.
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import type { PageServeur, PartenairePublic, ProjetPublic } from "@/types/api";

export interface PartenariatPublic {
  id: string;
  intitule: string;
  objet: string | null;
  domaine: string;
  etablissements: {
    id: string;
    nom: string;
    sigle: string | null;
    logo_url: string | null;
  }[];
  partenaires: { id: string; nom: string; logo_url: string | null }[];
}

export function usePublicProjetsPublies() {
  return useQuery({
    queryKey: ["public-projets-publies"],
    queryFn: async () =>
      (await apiClient.get<ProjetPublic[]>("/public/projets/publies")).data,
  });
}

export function usePublicPartenariatsPublies() {
  return useQuery({
    queryKey: ["public-partenariats-publies"],
    queryFn: async () =>
      (await apiClient.get<PartenariatPublic[]>("/public/partenariats")).data,
  });
}

export function usePublicTousPartenaires() {
  return useQuery({
    queryKey: ["public-partenaires-tous"],
    queryFn: async () => {
      const resultats: PartenairePublic[] = [];
      let page = 1;
      let pages = 1;
      do {
        const { data } = await apiClient.get<PageServeur<PartenairePublic>>(
          "/public/partenaires",
          { params: { page, limit: 100 } },
        );
        resultats.push(...data.data);
        pages = data.meta.totalPages;
        page++;
      } while (page <= pages);
      return resultats;
    },
  });
}
