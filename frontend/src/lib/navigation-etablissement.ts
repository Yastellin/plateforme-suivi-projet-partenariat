import type { Location } from 'react-router-dom';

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
  const segments = location.pathname.split('/').filter(Boolean);
  const estFiche =
    /^\/(presidence|decideur)\/(projets|partenaires-partenariats\/(partenaires|partenariats))\/[^/]+\/?$/.test(location.pathname) &&
    segments.at(-1) !== 'nouveau';
  if (
    estFiche && provenance &&
    typeof provenance.id === 'string' && provenance.id.trim() &&
    typeof provenance.name === 'string' && provenance.name.trim()
  ) {
    return provenance;
  }
  return null;
}
