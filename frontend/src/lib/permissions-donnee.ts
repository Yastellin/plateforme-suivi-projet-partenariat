import type { RoleUtilisateur } from '@/types/api';

/**
 * cree_par_role est l'origine propriétaire renvoyée par l'API pour les trois
 * entités. Ne pas déduire la propriété du state de navigation ni d'un simple
 * etablissement_id : une donnée Présidence peut être rattachée à un établissement.
 * Une origine inconnue reste non modifiable par la Présidence (refus par défaut).
 * Le backend reste responsable de l'autorisation effective des mutations.
 */
export function estLectureSeulePourPresidence(
  donnee: { cree_par_role: RoleUtilisateur | null },
  role: RoleUtilisateur | null | undefined,
): boolean {
  return role === 'PRESIDENCE' && donnee.cree_par_role !== 'PRESIDENCE';
}
