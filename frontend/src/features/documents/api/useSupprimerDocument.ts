import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import type { DocumentFichier } from '@/types/api';

/** Suppression définitive, distincte de l'archivage restaurable. */
export function useSupprimerDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/documents/${id}/definitif`);
    },
    onSuccess: async (_resultat, id) => {
      // Empêche une lecture déjà en vol de réintroduire le document supprimé.
      await queryClient.cancelQueries({ queryKey: ['documents'] });
      queryClient.setQueriesData<DocumentFichier[]>({ queryKey: ['documents'] }, (documents) =>
        Array.isArray(documents) ? documents.filter((document) => document.id !== id) : documents,
      );
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] === 'documents' && query.queryKey.includes(id),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['documents'] }),
        queryClient.invalidateQueries({ queryKey: ['archives'] }),
      ]);
    },
  });
}
