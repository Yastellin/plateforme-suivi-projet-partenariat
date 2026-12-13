import { AlertMessage } from '@/components/shared/AlertMessage';
// src/features/documents/components/ListeDocumentsEntite.tsx
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Download, FileText, Pencil, Upload, Trash2 } from "lucide-react";

import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useSupprimerDocument } from '@/features/documents/api/useSupprimerDocument';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { DocumentModifierDialog } from "@/features/documents/components/DocumentModifierDialog";
import { useDocumentsEntite } from "@/features/documents/api/useDocumentsEntite";
import { useTelechargerDocument } from "@/features/documents/api/useTelechargerDocument";
import { useUploadDocument } from "@/features/documents/api/useUploadDocument";
import { formaterDate } from "@/lib/format";
import type { DocumentFichier, TypeDocument } from "@/types/api";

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
  /** Modification des métadonnées et nouvelle version : réservées à la Présidence. */
  peutModifier?: boolean;
  /** Suppression définitive : activée explicitement sur les fiches concernées. */
  peutSupprimer?: boolean;
}

/** Dernière version active des documents rattachés à une entité métier. */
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
  const telechargement = useTelechargerDocument();
  const permissions = usePermissions();
  const suppression = useSupprimerDocument();
  const [aSupprimer, setASupprimer] = useState<DocumentFichier | null>(null);
  const suppressionAutorisee = peutSupprimer && permissions.estPresidence;
  const verrouSuppression = useRef(false);

  async function confirmerSuppression() {
    if (!aSupprimer || verrouSuppression.current) return;
    verrouSuppression.current = true;
    try {
      await suppression.mutateAsync(aSupprimer.id);
      setASupprimer(null);
      toast.success('Document supprimé avec succès');
    } catch {
      // Le document reste affiché et la confirmation ouverte pour réessayer.
      toast.error('Le document n’a pas pu être supprimé. Veuillez réessayer.');
    } finally {
      verrouSuppression.current = false;
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Chargement...</p>;
  }

  // Le contrat API reste la source d'autorisation ; une réponse refusée est
  // affichée explicitement plutôt que présentée comme une liste vide.
  if (isError) {
    return (
      <AlertMessage variant="error" as="p">
        {error?.message ?? "Impossible de charger les documents."}
      </AlertMessage>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <EmptyState
        icone={FileText}
        titre="Aucun document"
        description="Aucun document n'a encore été téléversé."
      />
    );
  }

  const types = [...new Set(documents.map((d) => d.type))];

  return (
    <div className="flex flex-col gap-4">
      {types.map((type) => (
        <div key={type} className="flex flex-col gap-2">
          <h4 className="font-heading text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            {LIBELLES_TYPE[type] ?? type}
          </h4>
          {documents
            .filter((d) => d.type === type)
            .sort((a, b) => b.version - a.version)
            .map((document) => (
              <LigneDocument
                key={document.id}
                document={document}
                cible={cible}
                peutModifier={peutModifier}
                onSupprimer={suppressionAutorisee && !document.est_archive ? () => setASupprimer(document) : undefined}
                suppressionEnCours={suppression.isPending}
                onTelecharger={() =>
                  telechargement.mutate({
                    id: document.id,
                    nomFichier: document.nom_fichier,
                  })
                }
              />
            ))}
        </div>
      ))}
      {aSupprimer ? (
        <ConfirmDialog
          ouvert
          titre="Supprimer le document ?"
          description={`Êtes-vous sûr de vouloir supprimer le document ${aSupprimer.nom_fichier} ? Cette action est irréversible.`}
          libelleAction="Supprimer"
          destructif
          enCours={suppression.isPending}
          onFermer={() => { if (!suppression.isPending) setASupprimer(null); }}
          onConfirmer={() => { void confirmerSuppression(); }}
        />
      ) : null}
    </div>
  );
}

function LigneDocument({
  document,
  cible,
  peutModifier,
  onTelecharger,
  onSupprimer,
  suppressionEnCours,
}: {
  document: DocumentFichier;
  cible: Record<string, string | undefined>;
  peutModifier: boolean;
  onTelecharger: () => void;
  onSupprimer?: () => void;
  suppressionEnCours: boolean;
}) {
  const [modifierOuvert, setModifierOuvert] = useState(false);
  const fichierRef = useRef<HTMLInputElement>(null);
  const nouvelleVersion = useUploadDocument();
  const peutAgir = peutModifier && !document.est_archive;

  async function onFichierChoisi(evenement: ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0];
    evenement.target.value = "";
    if (!fichier) return;
    try {
      // Même nom et même type : le serveur archive la version précédente.
      await nouvelleVersion.mutateAsync({
        fichier,
        type: document.type,
        nom_fichier: document.nom_fichier,
        projet_id: cible.projet_id,
        convention_id: cible.convention_id,
        cotutelle_id: cible.cotutelle_id,
        partenariat_id: cible.partenariat_id,
        partenaire_id: cible.partenaire_id,
      });
      toast.success(`Nouvelle version de ${document.nom_fichier} téléversée.`);
    } catch {
      toast.error("La nouvelle version n’a pas pu être téléversée.");
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <FileText size={16} className="text-muted-foreground" />
        <div>
          <p className="text-sm font-medium">{document.nom_fichier}</p>
          <p className="text-xs text-muted-foreground">
            Version {document.version} · {formaterDate(document.created_at)}
          </p>
        </div>
      </div>
      {/* Bleu : consulter/modifier ; rouge : suppression avec confirmation existante.
          Isoler les clics sans changer les permissions de gestion documentaire. */}
      <div className="flex flex-wrap items-center gap-2" onClick={(event) => event.stopPropagation()}>
        {document.est_archive ? (
          <Badge variant="outline">Archivée</Badge>
        ) : (
          <Badge variant="secondary">Courante</Badge>
        )}
        {peutAgir ? (
          <>
            <Button type="button"
              variant="info"
              size="icon"
              onClick={() => setModifierOuvert(true)}
              aria-label={`Modifier ${document.nom_fichier}`}
              title={`Modifier ${document.nom_fichier}`}
            >
              <Pencil size={16} aria-hidden="true" />
            </Button>
            <input
              ref={fichierRef}
              type="file"
              className="sr-only"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={onFichierChoisi}
              aria-label={`Fichier de la nouvelle version de ${document.nom_fichier}`}
            />
            <Button type="button" title={`Nouvelle version de ${document.nom_fichier}`}
              variant="info"
              size="sm"
              onClick={() => fichierRef.current?.click()}
              disabled={nouvelleVersion.isPending}
              aria-label={`Nouvelle version de ${document.nom_fichier}`}
            >
              <Upload size={16} aria-hidden="true" />
              {nouvelleVersion.isPending ? "Envoi…" : "Nouvelle version"}
            </Button>
          </>
        ) : null}
        {onSupprimer ? (
          <Button
            type="button"
            variant="dangerGhost"
            size="icon"
            onClick={onSupprimer}
            disabled={suppressionEnCours || nouvelleVersion.isPending}
            aria-label={`Supprimer ${document.nom_fichier}`}
            title={`Supprimer ${document.nom_fichier}`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        ) : null}
        <Button type="button"
          variant="info"
          size="icon"
          onClick={onTelecharger}
          aria-label={`Télécharger ${document.nom_fichier}`}
          title={`Télécharger ${document.nom_fichier}`}
        >
          <Download size={16} aria-hidden="true" />
        </Button>
      </div>
      {modifierOuvert ? (
        <DocumentModifierDialog document={document} onFermer={() => setModifierOuvert(false)} />
      ) : null}
    </div>
  );
}
