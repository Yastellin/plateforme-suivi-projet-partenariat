import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Archive, Globe, Newspaper, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { DetailPageLayout } from "@/components/shared/DetailPageLayout";
import { PublicationBadge } from "@/components/shared/PublicationBadge";
import { PageDescription } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { AlertMessage } from "@/components/shared/AlertMessage";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Panel, PanelHeader, PanelBody } from "@/components/shared/Panel";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { usePermissions } from "@/hooks/usePermissions";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";
import { LIBELLES_STATUT_PROJET } from "@/lib/status-mappings";
import { estLectureSeulePourPresidence } from "@/lib/permissions-donnee";
import { ListeDocumentsEntite } from "@/features/documents/components/ListeDocumentsEntite";
import { DocumentDropzone } from "@/features/documents/components/DocumentDropzone";
import { ProjetInformations } from "../components/ProjetInformations";
import { useProjet } from "../api/useProjet";
import { useArchiverProjet } from "../api/useArchiverProjet";
import {
  useRenouvelerProjet,
  peutRenouvelerProjet,
} from "../api/useRenouvelerProjet";
import { usePublierProjet } from "../api/usePublierProjet";

export function ProjetDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const permissions = usePermissions();
  const [archivageOuvert, setArchivageOuvert] = useState(false);
  const [renouvellementOuvert, setRenouvellementOuvert] = useState(false);
  const [publicationOuverte, setPublicationOuverte] = useState(false);
  const { data: projet, isLoading } = useProjet(id);
  useTitreBreadcrumb(projet?.nom);
  const { mutate: archiver, isPending: archivageEnCours } = useArchiverProjet();
  const renouveler = useRenouvelerProjet();
  const publier = usePublierProjet(id);
  const role = utilisateur?.role;
  const cheminBase =
    role === "PRESIDENCE"
      ? "/presidence"
      : role === "ETABLISSEMENT"
        ? "/etablissement"
        : "/decideur";

  if (isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  if (!projet)
    return <AlertMessage variant="error">Projet introuvable.</AlertMessage>;

  // Réorganisation visuelle uniquement : conserver les droits d'origine réelle.
  const lectureSeule = estLectureSeulePourPresidence(projet, role);
  const originePresidence = projet.cree_par_role === "PRESIDENCE";
  const estPublie = Boolean(projet.publie_le);
  const peutPublier =
    !lectureSeule &&
    permissions.estPresidence &&
    !estPublie &&
    (Boolean(projet.soumis_le) || originePresidence);
  const peutArchiver = permissions.peutArchiver && originePresidence;
  const peutRenouveler =
    permissions.peutRenouveler &&
    originePresidence &&
    peutRenouvelerProjet(projet);
  const peutGererDocuments = permissions.peutTeleverser && !lectureSeule;
  const info =
    LIBELLES_STATUT_PROJET[projet.statut] ?? LIBELLES_STATUT_PROJET.BROUILLON;

  return (
    <DetailPageLayout
      title={projet.nom}
      description={projet.type}
      badge={<PublicationBadge published={estPublie} />}
      notice={
        projet.soumis_le ? (
          <PageDescription>
            Transmis automatiquement à la Présidence le{" "}
            {new Date(projet.soumis_le).toLocaleDateString("fr-FR")}
          </PageDescription>
        ) : null
      }
      information={
        <Panel>
          <PanelHeader titre="Informations générales" />
          <PanelBody>
            <ProjetInformations projet={projet} />
          </PanelBody>
        </Panel>
      }
      documents={
        <Panel>
          <PanelHeader
            titre="Documents associés"
            sousTitre="Fichiers liés au projet, téléchargeables depuis cette fiche"
          />
          <PanelBody className="space-y-6">
            {permissions.estEtablissement ? (
              <PageDescription>
                Les documents officiels sont gérés par la Présidence.
              </PageDescription>
            ) : (
              <>
                {peutGererDocuments ? (
                  <div>
                    <h3 className="mb-1 text-sm font-semibold">
                      Téléverser des documents
                    </h3>
                    <PageDescription className="mb-3">
                      Ajoutez plusieurs fichiers liés à ce projet.
                    </PageDescription>
                    <DocumentDropzone projetId={projet.id} />
                  </div>
                ) : null}
                <ListeDocumentsEntite
                  projetId={projet.id}
                  peutModifier={peutGererDocuments}
                  peutSupprimer={peutGererDocuments}
                />
              </>
            )}
          </PanelBody>
        </Panel>
      }
      status={
        <>
          <StatusBadge libelle={info.libelle} tonalite={info.tonalite} />
          {estPublie ? (
            <Button asChild variant="secondary" className="w-full">
              <Link to={`/projets/${projet.id}`}>
                <Globe aria-hidden="true" />
                Voir la page publique
              </Link>
            </Button>
          ) : null}
          {peutPublier ? (
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => setPublicationOuverte(true)}
            >
              <Globe aria-hidden="true" />
              Publier
            </Button>
          ) : null}
          {/* L'éditeur reste accessible au propriétaire autorisé, distinct de la mise en ligne. */}
          {permissions.estPresidence && !lectureSeule ? (
            <Button asChild variant="secondary" className="w-full">
              <Link to={`${cheminBase}/publications/${projet.id}`}>
                <Newspaper aria-hidden="true" />
                Gérer la publication
              </Link>
            </Button>
          ) : null}
        </>
      }
      actions={
        peutRenouveler || peutArchiver ? (
          <>
            {peutRenouveler ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRenouvellementOuvert(true)}
              >
                <RefreshCw aria-hidden="true" />
                Renouveler
              </Button>
            ) : null}
            {peutArchiver ? (
              <Button
                type="button"
                variant="danger"
                onClick={() => setArchivageOuvert(true)}
              >
                <Archive aria-hidden="true" />
                Archiver
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {peutArchiver ? (
        <DestructiveConfirmDialog
          ouvert={archivageOuvert}
          onFermer={() => setArchivageOuvert(false)}
          onConfirmer={() =>
            archiver(id, {
              onSuccess: () => {
                toast.success("Projet archivé");
                navigate(`${cheminBase}/projets`);
              },
              onError: (erreur) => toast.error(erreur.message),
            })
          }
          titre="Archiver ce projet"
          description="Cette action retire le projet des listes actives. Il restera consultable dans les archives."
          nomCible={projet.nom}
          libelleAction="Archiver"
          enCours={archivageEnCours}
        />
      ) : null}
      {peutPublier ? (
        <ConfirmDialog
          ouvert={publicationOuverte}
          onFermer={() => setPublicationOuverte(false)}
          onConfirmer={() =>
            publier.mutate(undefined, {
              onSuccess: () => {
                toast.success("Projet publié");
                setPublicationOuverte(false);
              },
              onError: (erreur) => toast.error(erreur.message),
            })
          }
          titre="Publier ce projet ?"
          description="Le projet sera rendu visible sur l'espace public une fois publié."
          libelleAction="Publier"
          enCours={publier.isPending}
        />
      ) : null}
      {peutRenouveler ? (
        <ConfirmDialog
          ouvert={renouvellementOuvert}
          onFermer={() => setRenouvellementOuvert(false)}
          onConfirmer={() =>
            renouveler.mutate(projet.id, {
              onSuccess: () => {
                toast.success("Projet renouvelé pour un an");
                setRenouvellementOuvert(false);
              },
              onError: (erreur) => toast.error(erreur.message),
            })
          }
          titre="Renouveler ce projet pour un an ?"
          description="La date de fin prévue du projet est prolongée d'un an. Le projet reste consultable dans son historique."
          libelleAction="Renouveler"
          enCours={renouveler.isPending}
        />
      ) : null}
    </DetailPageLayout>
  );
}
