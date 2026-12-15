import { FileText } from "lucide-react";
import { AlertMessage } from "@/components/shared/AlertMessage";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { useDocumentsEntite } from "../api/useDocumentsEntite";
import { ActionsDocument } from "./ActionsDocument";
import type { TypeDocument } from "@/types/api";

const LIBELLES_TYPE: Record<TypeDocument, string> = {
  TDR: "Termes de référence",
  DESCRIPTION: "Description de projet",
  CONVENTION: "Convention",
  AUTRE: "Autre",
};
interface Props {
  projetId?: string;
  conventionId?: string;
  cotutelleId?: string;
  partenariatId?: string;
  partenaireId?: string;
  peutModifier?: boolean;
  peutSupprimer?: boolean;
}

/** La liste porte son titre et son décompte API : aucune seconde requête dans
 * le parent. La séparation avec le téléversement est assurée par SectionDocumentsEntite. */
export function ListeDocumentsEntite({
  projetId,
  conventionId,
  cotutelleId,
  partenariatId,
  partenaireId,
  peutModifier = false,
  peutSupprimer = false,
}: Props) {
  const cible = {
    projet_id: projetId,
    convention_id: conventionId,
    cotutelle_id: cotutelleId,
    partenariat_id: partenariatId,
    partenaire_id: partenaireId,
  };
  const {
    data: documents,
    isLoading,
    isError,
    error,
  } = useDocumentsEntite(cible);
  return (
    <div>
      <h3
        data-typography="document-heading"
        className="mb-4 text-sm font-semibold text-slate-900 dark:text-white"
      >
        Documents existants
        {!isLoading && !isError && documents ? ` (${documents.length})` : ""}
      </h3>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Chargement...</p>
      ) : isError ? (
        <AlertMessage variant="error" as="p">
          {error?.message ?? "Impossible de charger les documents."}
        </AlertMessage>
      ) : !documents?.length ? (
        <EmptyState
          icone={FileText}
          titre="Aucun document"
          description="Aucun document n'a encore été téléversé."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {[...new Set(documents.map((d) => d.type))].map((type) => (
            <div key={type} className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {LIBELLES_TYPE[type] ?? type}
              </h4>
              {documents
                .filter((d) => d.type === type)
                .sort((a, b) => b.version - a.version)
                .map((document) => (
                  <div
                    key={document.id}
                    className="flex flex-col gap-3 rounded-lg border border-gray-200 dark:border-gray-800 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText size={16} className="shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">
                          {document.nom_fichier}
                        </p>
                        <p className="text-xs text-slate-500">
                          Version {document.version}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {document.est_archive ? "Archivée" : "Courante"}
                      </Badge>
                    </div>
                    <ActionsDocument
                      document={document}
                      cible={cible}
                      peutModifier={peutModifier}
                      peutSupprimer={peutSupprimer}
                    />
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
