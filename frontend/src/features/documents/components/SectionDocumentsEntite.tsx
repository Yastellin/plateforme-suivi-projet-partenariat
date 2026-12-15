import { DocumentDropzone } from "./DocumentDropzone";
import { ListeDocumentsEntite } from "./ListeDocumentsEntite";

interface SectionDocumentsEntiteProps {
  projetId?: string;
  partenaireId?: string;
  partenariatId?: string;
  conventionId?: string;
  cotutelleId?: string;
  peutModifier?: boolean;
  peutSupprimer?: boolean;
}

/** Même ordre sur toutes les fiches : ajout en haut, fichiers existants en bas.
 * Les droits sont transmis par la fiche et ne sont jamais accordés par le layout. */
export function SectionDocumentsEntite({
  peutModifier = false,
  peutSupprimer = false,
  ...cible
}: SectionDocumentsEntiteProps) {
  return (
    <div>
      {peutModifier ? (
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-6">
          <h3
            data-typography="document-heading"
            className="mb-4 text-sm font-semibold text-slate-900 dark:text-white"
          >
            Téléverser un nouveau document
          </h3>
          <DocumentDropzone {...cible} />
        </div>
      ) : null}
      <ListeDocumentsEntite
        {...cible}
        peutModifier={peutModifier}
        peutSupprimer={peutSupprimer}
      />
    </div>
  );
}
