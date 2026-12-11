// src/features/partenaires/api/useRenouvellementPartenaire.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export interface ElementRenouvelable {
  type: "PROJET" | "PARTENARIAT";
  id: string;
  libelle: string;
  statut: string;
  date_fin: string | null;
  peut_renouveler: boolean;
  raison: string | null;
  valeurs: Record<string, string | number | null>;
}

export interface ReponseRenouvellement {
  projets: ElementRenouvelable[];
  partenariats: ElementRenouvelable[];
}

export interface PayloadRenouvellementPartenaire {
  projets?: Array<{
    id: string;
    date_fin_prevue: string;
    nom?: string;
    intitule_officiel?: string;
    budget?: number;
  }>;
  partenariats?: Array<{
    id: string;
    date_fin: string;
    intitule?: string;
    objet?: string;
    actions_prevues?: string;
    perspectives_recommandations?: string;
  }>;
}

export function useRenouvellementPartenaire(partenaireId: string, actif: boolean) {
  return useQuery({
    queryKey: ["partenaires", partenaireId, "renouvellement"],
    queryFn: async () => {
      const reponse = await apiClient.get<ReponseRenouvellement>(`/partenaires/${partenaireId}/renouvellement`);
      return reponse.data;
    },
    enabled: actif && Boolean(partenaireId),
  });
}

export function useRenouvelerPartenaire(partenaireId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PayloadRenouvellementPartenaire) => {
      const reponse = await apiClient.post<ReponseRenouvellement>(`/partenaires/${partenaireId}/renouvellement`, payload);
      return reponse.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
      queryClient.invalidateQueries({ queryKey: ["projets"] });
      queryClient.invalidateQueries({ queryKey: ["partenariats"] });
    },
  });
}
