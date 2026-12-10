// src/features/documents/api/useDocumentsEntite.ts
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import type { DocumentFichier } from "@/types/api";

interface CibleDocuments {
  projet_id?: string;
  convention_id?: string;
  cotutelle_id?: string;
  partenariat_id?: string;
  partenaire_id?: string;
}

async function recupererDocuments(
  cible: CibleDocuments,
): Promise<DocumentFichier[]> {
  const reponse = await apiClient.get<{ data: DocumentFichier[] }>(
    "/documents",
    {
      params: {
        limit: 100,
        projet_id: cible.projet_id,
        convention_id: cible.convention_id,
        cotutelle_id: cible.cotutelle_id,
        partenariat_id: cible.partenariat_id,
        partenaire_id: cible.partenaire_id,
      },
    },
  );
  return reponse.data?.data ?? [];
}

export function cleDocumentsEntite(cible: CibleDocuments) {
  return ["documents", cible];
}

export function useDocumentsEntite(cible: CibleDocuments) {
  return useQuery({
    queryKey: cleDocumentsEntite(cible),
    queryFn: () => recupererDocuments(cible),
    enabled: Boolean(
      cible.projet_id ||
      cible.convention_id ||
      cible.cotutelle_id ||
      cible.partenariat_id ||
      cible.partenaire_id,
    ),
  });
}
