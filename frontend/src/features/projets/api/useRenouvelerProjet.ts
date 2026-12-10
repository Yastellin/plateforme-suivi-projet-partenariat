// src/features/projets/api/useRenouvelerProjet.ts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import type { Projet, StatutProjet } from '@/types/api';

/** Statuts d'un projet en vigueur, suspendu ou expiré : seuls ceux-ci se renouvellent. */
const STATUTS_RENOUVELABLES: StatutProjet[] = ['EN_COURS', 'SUSPENDU', 'EXPIRE'];

/** Vrai si le projet peut recevoir un renouvellement annuel. */
export function peutRenouvelerProjet(projet: Projet): boolean {
  return !projet.archive && STATUTS_RENOUVELABLES.includes(projet.statut);
}

async function renouvelerProjet(id: string): Promise<Projet> {
  const reponse = await apiClient.post<Projet>(`/projets/${id}/renouveler`);
  return reponse.data;
}

export function useRenouvelerProjet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renouvelerProjet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projets'] });
    },
  });
}
