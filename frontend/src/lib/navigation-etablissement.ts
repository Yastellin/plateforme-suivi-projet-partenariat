import type { Location } from 'react-router-dom';
import { typeFicheDepuisChemin } from '@/lib/type-fiche';

interface ProvenanceEtablissement {
  id: string;
  name: string;
}

/** Valide la provenance indépendamment de l'URL : le menu lui donne priorité.
 * Elle décrit uniquement la navigation, jamais une autorisation RBAC.
 */
export function lireProvenanceEtablissement(state: unknown): ProvenanceEtablissement | null {
  if (!state || typeof state !== 'object' || !('fromEstablishment' in state)) return null;
  const provenance = state.fromEstablishment;
  if (
    provenance && typeof provenance === 'object' &&
    'id' in provenance && typeof provenance.id === 'string' && provenance.id.trim() &&
    'name' in provenance && typeof provenance.name === 'string' && provenance.name.trim()
  ) {
    return { id: provenance.id, name: provenance.name };
  }
  return null;
}

/** Le fil d'Ariane contextuel s'applique aux fiches métier, pas aux listes
 * ou aux formulaires qui porteraient accidentellement un ancien state.
 */
export function provenanceEtablissement(
  location: Pick<Location, 'pathname' | 'state'>,
): ProvenanceEtablissement | null {
  const prefixe = location.pathname.split('/')[1];
  const estFiche =
    (prefixe === 'presidence' || prefixe === 'decideur') &&
    typeFicheDepuisChemin(location.pathname) !== null;
  return estFiche ? lireProvenanceEtablissement(location.state) : null;
}
