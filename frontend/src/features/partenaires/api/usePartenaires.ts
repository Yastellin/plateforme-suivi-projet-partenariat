// src/features/partenaires/api/usePartenaires.ts

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import type { PageServeur, Partenaire, StatutPartenaire } from '@/types/api';

interface ParametresPartenaires {
  page: number;
  limit: number;
  recherche?: string;
  statut?: StatutPartenaire;
  etablissement_id?: string;
  vue?: 'ETABLISSEMENT';
}

async function recupererPartenaires(parametres: ParametresPartenaires): Promise<PageServeur<Partenaire>> {
  const reponse = await apiClient.get<PageServeur<Partenaire>>('/partenaires', {
    params: {
      page: parametres.page,
      vue: parametres.vue,
      limit: parametres.limit,
      nom: parametres.recherche || undefined,
      statut: parametres.statut,
      etablissement_id: parametres.etablissement_id,
    },
  });
  return reponse.data;
}

export function usePartenaires(parametres: ParametresPartenaires) {
  return useQuery({
    queryKey: ['partenaires', parametres],
    queryFn: () => recupererPartenaires(parametres),
    placeholderData: (precedent) => precedent,
  });
}
