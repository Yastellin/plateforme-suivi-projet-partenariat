import type { RoleUtilisateur } from '@/types/api';

/** Le périmètre est appliqué par le serveur AVANT pagination. Ne jamais
 * refiltrer une page côté client (totaux et compteurs deviendraient faux). */
export function filtrerListeGenerale<T>(donnees: T[], _role?: RoleUtilisateur): T[] {
  return donnees;
}
