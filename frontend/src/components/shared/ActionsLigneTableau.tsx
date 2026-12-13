import { Archive, Eye, Pencil } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { lireProvenanceEtablissement } from '@/lib/navigation-etablissement';

interface Props {
  nom: string;
  versDetail: string;
  versModification?: string;
  onArchiver?: () => void;
}

/** Actions identiques dans les listes : Voir consulte, Modifier ouvre une route
 * dédiée, Archiver conserve sa confirmation (ce n'est pas une suppression).
 * Isoler les événements sans preventDefault préserve liens et navigation clavier.
 */
export function ActionsLigneTableau({ nom, versDetail, versModification, onArchiver }: Props) {
  const location = useLocation();
  // Transmettre seulement une provenance valide, jamais un state utilisé comme droit.
  const provenance = lireProvenanceEtablissement(location.state);
  const state = provenance ? { fromEstablishment: provenance } : undefined;
  return (
    <div
      className="inline-flex items-center gap-1"
      onClick={(event) => event.stopPropagation()}
      onAuxClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {/* De vrais liens bleus préservent navigation native et provenance. */}
      <Button asChild variant="info" size="icon">
        <Link state={state} to={versDetail} aria-label={`Voir ${nom}`} title="Voir">
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
      {versModification ? (
        <Button asChild variant="info" size="icon">
          <Link state={state} to={versModification} aria-label={`Modifier ${nom}`} title="Modifier">
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
      {onArchiver ? (
        // Le rouge annonce le risque ; la confirmation métier reste chez l'appelant.
        <Button type="button" variant="dangerGhost" size="icon" onClick={onArchiver} aria-label={`Archiver ${nom}`} title="Archiver">
          <Archive className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
