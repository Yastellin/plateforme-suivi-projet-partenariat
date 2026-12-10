// src/features/partenariats/api/useRenouvelerPartenariat.ts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import type { Partenariat, StatutPartenariat } from '@/types/api';

/** Statuts d'un partenariat en vigueur ou suspendu : seuls ceux-ci se renouvellent. */
const STATUTS_RENOUVELABLES: StatutPartenariat[] = ['EN_COURS', 'SUSPENDU'];

/** Vrai si le partenariat peut recevoir un renouvellement annuel (date de fin requise). */
export function peutRenouvelerPartenariat(partenariat: Partenariat): boolean {
  return (
    !partenariat.archive &&
    !!partenariat.date_fin &&
    STATUTS_RENOUVELABLES.includes(partenariat.statut)
  );
}

async function renouvelerPartenariat(id: string): Promise<Partenariat> {
  const reponse = await apiClient.post<Partenariat>(`/partenariats/${id}/renouveler`);
  return reponse.data;
}

export function useRenouvelerPartenariat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renouvelerPartenariat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partenariats'] });
    },
  });
}
