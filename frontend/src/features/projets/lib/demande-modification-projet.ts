import type { Projet, RoleUtilisateur } from '@/types/api';

export const REFERENCE_DEMANDE_MODIFICATION_PROJET =
  'DEMANDE_MODIFICATION_PROJET';

export function peutDemanderModificationProjet(
  projet: Pick<Projet, 'archive' | 'cree_par_role' | 'publie_le' | 'statut'>,
  role: RoleUtilisateur | null | undefined,
): boolean {
  // Conservé pour compatibilité avec les anciens composants/notifications.
  // La modification est directe : aucune demande n'est plus nécessaire.
  void projet;
  void role;
  return false;
}
