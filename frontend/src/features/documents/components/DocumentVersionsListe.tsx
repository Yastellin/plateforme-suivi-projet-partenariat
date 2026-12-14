// src/features/documents/components/DocumentVersionsListe.tsx
import { FileText } from "lucide-react";
import { ActionsDocument } from "./ActionsDocument";
import { usePermissions } from "@/hooks/usePermissions";
import { EmptyState } from "@/components/shared/EmptyState";
import { useVersionsDocument } from "@/features/documents/api/useVersionsDocument";

export function DocumentVersionsListe({ documentId }: { documentId: string }) {
  const { data: versions, isLoading } = useVersionsDocument(documentId);
  const permissions = usePermissions();

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Chargement...</p>;
  }

  if (!versions || versions.length === 0) {
    return (
      <EmptyState
        icone={FileText}
        titre="Aucun document"
        description="Aucun document n'a encore ete televerse."
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {[...versions]
        .sort((a, b) => b.version - a.version)
        .map((doc) => (
          <div
            key={doc.id}
            className="flex min-w-0 flex-col gap-3 rounded-lg border border-gray-200 dark:border-gray-800 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-2">
              <FileText size={16} className="text-muted-foreground" />
              <div>
                <p className="break-words text-sm font-medium">{doc.nom_fichier}</p>
                <p className="text-xs text-muted-foreground">
                  Version {doc.version} {doc.est_archive && "(archivee)"}
                </p>
              </div>
            </div>
            <ActionsDocument document={doc} peutModifier={permissions.estPresidence} peutSupprimer={permissions.estPresidence} libelleTelechargement={`Télécharger ${doc.nom_fichier}, version ${doc.version}`} />
          </div>
        ))}
    </div>
  );
}
