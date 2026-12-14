import { useRef, useState, type ChangeEvent } from "react";
import { Download, Pencil, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { usePermissions } from "@/hooks/usePermissions";
import { useUploadDocument } from "../api/useUploadDocument";
import { useSupprimerDocument } from "../api/useSupprimerDocument";
import { useTelechargerDocument } from "../api/useTelechargerDocument";
import { DocumentModifierDialog } from "./DocumentModifierDialog";
import type { DocumentFichier } from "@/types/api";

type Cible = {
  projet_id?: string;
  convention_id?: string;
  cotutelle_id?: string;
  partenariat_id?: string;
  partenaire_id?: string;
};

/** Même barre sur les fiches, la liste globale et les versions. Les archives
 * restent téléchargeables seulement ; le backend conserve le dernier contrôle. */
export function ActionsDocument({
  document,
  cible,
  peutModifier = false,
  peutSupprimer = false,
  libelleTelechargement,
}: {
  document: DocumentFichier;
  cible?: Cible;
  peutModifier?: boolean;
  peutSupprimer?: boolean;
  libelleTelechargement?: string;
}) {
  const permissions = usePermissions();
  const [modifierOuvert, setModifierOuvert] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const verrou = useRef(false);
  const fichierRef = useRef<HTMLInputElement>(null);
  const upload = useUploadDocument();
  const suppression = useSupprimerDocument();
  const telechargement = useTelechargerDocument();
  const modifiable =
    peutModifier && permissions.estPresidence && !document.est_archive;
  const supprimable =
    peutSupprimer && permissions.estPresidence && !document.est_archive;
  const liens = cible ?? {
    projet_id: document.projet_id ?? undefined,
    convention_id: document.convention_id ?? undefined,
    cotutelle_id: document.cotutelle_id ?? undefined,
    partenariat_id: document.partenariat_id ?? undefined,
    partenaire_id: document.partenaire_id ?? undefined,
  };

  async function nouvelleVersion(event: ChangeEvent<HTMLInputElement>) {
    const fichier = event.target.files?.[0];
    event.target.value = "";
    if (!fichier || upload.isPending) return;
    try {
      await upload.mutateAsync({
        fichier,
        type: document.type,
        nom_fichier: document.nom_fichier,
        ...liens,
      });
      toast.success(`Nouvelle version de ${document.nom_fichier} téléversée.`);
    } catch {
      toast.error("La nouvelle version n’a pas pu être téléversée.");
    }
  }
  async function supprimer() {
    if (verrou.current) return;
    verrou.current = true;
    try {
      await suppression.mutateAsync(document.id);
      setConfirmation(false);
      toast.success("Document supprimé avec succès");
    } catch {
      toast.error("Le document n’a pas pu être supprimé. Veuillez réessayer.");
    } finally {
      verrou.current = false;
    }
  }
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      {modifiable && (
        <>
          <Button
            type="button"
            variant="info"
            size="icon"
            aria-label={`Modifier ${document.nom_fichier}`}
            title={`Modifier le nom de ${document.nom_fichier}`}
            onClick={() => setModifierOuvert(true)}
          >
            <Pencil size={16} aria-hidden="true" />
          </Button>
          <input
            ref={fichierRef}
            type="file"
            className="sr-only"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            aria-label={`Fichier de la nouvelle version de ${document.nom_fichier}`}
            onChange={nouvelleVersion}
          />
          <Button
            type="button"
            variant="info"
            size="icon"
            title={`Nouvelle version de ${document.nom_fichier}`}
            aria-label={`Nouvelle version de ${document.nom_fichier}`}
            disabled={upload.isPending || suppression.isPending}
            onClick={() => fichierRef.current?.click()}
          >
            <UploadCloud size={16} aria-hidden="true" />
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="info"
        size="icon"
        title={libelleTelechargement ?? `Télécharger ${document.nom_fichier}`}
        aria-label={
          libelleTelechargement ?? `Télécharger ${document.nom_fichier}`
        }
        disabled={telechargement.isPending}
        onClick={() =>
          telechargement.mutate({
            id: document.id,
            nomFichier: document.nom_fichier,
            ...(document.est_archive ? { archive: true } : {}),
          })
        }
      >
        <Download size={16} aria-hidden="true" />
      </Button>
      {supprimable && (
        <Button
          type="button"
          variant="dangerGhost"
          size="icon"
          title={`Supprimer ${document.nom_fichier}`}
          aria-label={`Supprimer ${document.nom_fichier}`}
          disabled={suppression.isPending || upload.isPending}
          onClick={() => setConfirmation(true)}
        >
          <Trash2 size={16} aria-hidden="true" />
        </Button>
      )}
      {modifierOuvert && (
        <DocumentModifierDialog
          document={document}
          onFermer={() => setModifierOuvert(false)}
        />
      )}
      {confirmation && (
        <ConfirmDialog
          ouvert
          titre="Supprimer le document ?"
          description={`Êtes-vous sûr de vouloir supprimer le document ${document.nom_fichier} ? Cette action est irréversible.`}
          libelleAction="Supprimer"
          destructif
          enCours={suppression.isPending}
          onFermer={() => {
            if (!suppression.isPending) setConfirmation(false);
          }}
          onConfirmer={() => {
            void supprimer();
          }}
        />
      )}
    </div>
  );
}
