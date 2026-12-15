// src/features/projets/api/useProjets.ts

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import type { PageServeur, Projet, StatutProjet } from '@/types/api';

interface ParametresProjets {
  page: number;
  limit: number;
  recherche?: string;
  statut?: StatutProjet;
  en_retard?: boolean;
  etablissement_id?: string;
  vue?: 'ETABLISSEMENT';
}

async function recupererProjets(parametres: ParametresProjets): Promise<PageServeur<Projet>> {
  const reponse = await apiClient.get<PageServeur<Projet>>('/projets', {
    params: {
      page: parametres.page,
      vue: parametres.vue,
      limit: parametres.limit,
      nom: parametres.recherche || undefined,
      statut: parametres.statut,
      en_retard: parametres.en_retard,
      etablissement_id: parametres.etablissement_id,
    },
  });
  return reponse.data;
}

export function useProjets(parametres: ParametresProjets) {
  return useQuery({
    queryKey: ['projets', 'liste', parametres],
    queryFn: () => recupererProjets(parametres),
    placeholderData: (precedent) => precedent,
  });
}
