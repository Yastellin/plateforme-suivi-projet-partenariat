import type { Location } from 'react-router-dom';
import { typeFicheDepuisChemin } from '@/lib/type-fiche';

interface ProvenanceEtablissement {
  id: string;
  name: string;
}

/** Même contexte de navigation pour le fil d'Ariane et le menu latéral.
 * Ce state décrit uniquement la provenance, jamais une autorisation RBAC.
 */
export function provenanceEtablissement(
  location: Pick<Location, 'pathname' | 'state'>,
): ProvenanceEtablissement | null {
  const provenance = location.state?.fromEstablishment;
  const prefixe = location.pathname.split('/')[1];
  const estFiche =
    (prefixe === 'presidence' || prefixe === 'decideur') &&
    typeFicheDepuisChemin(location.pathname) !== null;
  if (
    estFiche && provenance &&
    typeof provenance.id === 'string' && provenance.id.trim() &&
    typeof provenance.name === 'string' && provenance.name.trim()
  ) {
    return provenance;
  }
  return null;
}
