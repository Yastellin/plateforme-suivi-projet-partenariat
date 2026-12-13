import { Archive, Eye, Pencil } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { lireProvenanceEtablissement } from '@/lib/navigation-etablissement';

interface Props {
  nom: string;
  versDetail: string;
  versModification?: string;
  onArchiver?: () => void;
}

const CLASSE_ACTION = 'grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]';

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
      <Link state={state} to={versDetail} aria-label={`Voir ${nom}`} title="Voir" className={`${CLASSE_ACTION} hover:text-[var(--color-brand)]`}>
        <Eye className="h-4 w-4" aria-hidden="true" />
      </Link>
      {versModification ? (
        <Link state={state} to={versModification} aria-label={`Modifier ${nom}`} title="Modifier" className={`${CLASSE_ACTION} hover:text-[var(--color-brand)]`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
      {onArchiver ? (
        <button type="button" onClick={onArchiver} aria-label={`Archiver ${nom}`} title="Archiver" className={`${CLASSE_ACTION} hover:text-[var(--status-expire-fg)]`}>
          <Archive className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
