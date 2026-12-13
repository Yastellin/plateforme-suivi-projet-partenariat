import { DetailPageLayout } from "@/components/shared/DetailPageLayout";
import { PublicationBadge } from "@/components/shared/PublicationBadge";
import { PageDescription } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { AlertMessage } from "@/components/shared/AlertMessage";
// src/features/partenaires/pages/PartenaireDetailPage.tsx

import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Archive, Globe, RefreshCw } from "lucide-react";
import { usePartenaire } from "../api/usePartenaire";
import { useArchiverPartenaire } from "../api/useArchiverPartenaire";
import { PartenaireInformations } from "../components/PartenaireInformations";
import { PartenaireCoordonnees } from "../components/PartenaireCoordonnees";
import { ContactsSection } from "../components/ContactsSection";
import { SectionDocumentsEntite } from "@/features/documents/components/SectionDocumentsEntite";
import { RenouvellementPartenaireDialog } from "../components/RenouvellementPartenaireDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Panel, PanelHeader, PanelBody } from "@/components/shared/Panel";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { usePermissions } from "@/hooks/usePermissions";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";
import { useActionWorkflow } from "@/features/soumissions/api/useActionWorkflow";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { LogoUploader } from "@/components/shared/LogoUploader";

import { estLectureSeulePourPresidence } from "@/lib/permissions-donnee";

export function PartenaireDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const permissions = usePermissions();
  const [dialogueArchivageOuvert, setDialogueArchivageOuvert] = useState(false);
  const [renouvellementOuvert, setRenouvellementOuvert] = useState(false);
  const [actionWorkflow, setActionWorkflow] = useState<"rendre-visible" | null>(
    null,
  );

  const { data: partenaire, isLoading } = usePartenaire(id ?? "");
  useTitreBreadcrumb(partenaire?.nom);
  const { mutate: archiver, isPending: enCoursArchivage } =
    useArchiverPartenaire();

  const miseEnVitrine = useActionWorkflow("partenaires", id ?? "", "publier");

  const role = utilisateur?.role;
  const cheminBase =
    role === "PRESIDENCE"
      ? "/presidence"
      : role === "ETABLISSEMENT"
        ? "/etablissement"
        : "/decideur";

  function confirmerWorkflow() {
    const libelle = "Partenaire visible sur la vitrine";
    miseEnVitrine.mutate(undefined, {
      onSuccess: () => {
        toast.success(libelle);
        setActionWorkflow(null);
      },
      onError: (erreur) => toast.error(erreur.message),
    });
  }

  function onConfirmerArchivage() {
    if (!id) {
      return;
    }
    archiver(id, {
      onSuccess: () => {
        toast.success("Partenaire archivé");
        navigate(`${cheminBase}/partenaires-partenariats/partenaires`);
      },
      onError: (erreur) => toast.error(erreur.message),
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-[var(--radius)]" />
      </div>
    );
  }

  if (!partenaire) {
    return (
      <AlertMessage variant="error" as="p">
        Partenaire introuvable.
      </AlertMessage>
    );
  }

  const lectureSeule = estLectureSeulePourPresidence(partenaire, role);
  const peutGererDocuments = permissions.peutTeleverser && !lectureSeule;
  const peutModifierPartenaire =
    !lectureSeule &&
    ((permissions.estPresidence && partenaire.cree_par_role === "PRESIDENCE") ||
      (permissions.estEtablissement &&
        partenaire.cree_par_role === "ETABLISSEMENT"));
  const presenceVitrine = partenaire.visibilite === "PUBLIC";
  const visibleSurVitrine = presenceVitrine && partenaire.statut === "ACTIF";

  const peutPublier =
    permissions.estPresidence &&
    !lectureSeule &&
    Boolean(
      partenaire.soumis_le || partenaire.cree_par_role === "PRESIDENCE",
    ) &&
    !presenceVitrine;

  return (
    <DetailPageLayout
      title={partenaire.nom}
      description={`${partenaire.type} — ${partenaire.pays}`}
      badge={
        <PublicationBadge
          published={presenceVitrine}
          suspended={presenceVitrine && !visibleSurVitrine}
        />
      }
      notice={
        <PageDescription>
          Transmission :{" "}
          {partenaire.soumis_le
            ? "transmis automatiquement à la Présidence"
            : partenaire.cree_par_role === "PRESIDENCE"
              ? "donnée de la Présidence"
              : "consultable par la Présidence"}
          {" · "}
          Présence sur la vitrine :{" "}
          {visibleSurVitrine
            ? "visible"
            : presenceVitrine
              ? "suspendue car le partenaire n’est pas actif"
              : "privée"}
        </PageDescription>
      }
      information={
        <Panel>
          <PanelHeader
            titre="Informations générales"
            sousTitre="Fiche du partenaire"
          />
          <PanelBody>
            <PartenaireInformations partenaire={partenaire} />
          </PanelBody>
        </Panel>
      }
      documents={
        <>
          {permissions.estPresidence ? (
            <Panel>
              <PanelHeader
                titre="Documents associés"
                sousTitre={
                  peutGererDocuments
                    ? "Ajoutez de nouveaux documents, modifiez leur nom ou leur type, ou téléversez une nouvelle version."
                    : "Documents associés au partenaire, disponibles en consultation."
                }
              />
              <PanelBody>
                <SectionDocumentsEntite
                  partenaireId={partenaire.id}
                  peutModifier={peutGererDocuments}
                  peutSupprimer={peutGererDocuments}
                />
              </PanelBody>
            </Panel>
          ) : null}
        </>
      }
      status={
        <>
          <StatusBadge
            libelle={partenaire.statut === "ACTIF" ? "Actif" : "Suspendu"}
            tonalite={partenaire.statut === "ACTIF" ? "actif" : "attente"}
          />
          {visibleSurVitrine ? (
            <Button asChild variant="secondary" className="w-full">
              <Link to={`/partenaires/${partenaire.id}`}>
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
              onClick={() => setActionWorkflow("rendre-visible")}
            >
              <Globe aria-hidden="true" />
              Publier
            </Button>
          ) : null}
        </>
      }
      actions={
        peutModifierPartenaire ? (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRenouvellementOuvert(true)}
            >
              <RefreshCw aria-hidden="true" />
              Renouveler
            </Button>
            {permissions.peutArchiver ? (
              <Button
                type="button"
                variant="danger"
                onClick={() => setDialogueArchivageOuvert(true)}
              >
                <Archive aria-hidden="true" />
                Archiver
              </Button>
            ) : null}
          </>
        ) : null
      }
      extra={
        <>
          {" "}
          <Panel>
            <PanelHeader titre="Identité visuelle" />
            <PanelBody>
              <LogoUploader
                endpoint={`/partenaires/${partenaire.id}/logo`}
                logoUrl={partenaire.logo_url}
                nom={partenaire.nom}
                queryKeys={[
                  ["partenaires"],
                  ["partenaires", partenaire.id],
                  ["partenariats"],
                  ["projets"],
                  ["synthese"],
                  ["public"],
                  ["public-partenaires"],
                ]}
                lectureSeule={!peutModifierPartenaire}
              />
            </PanelBody>
          </Panel>
          <PartenaireCoordonnees partenaire={partenaire} />
          <ContactsSection
            partenaireId={partenaire.id}
            contacts={partenaire.contacts}
            peutGerer={peutModifierPartenaire}
          />
        </>
      }
    >
      {peutModifierPartenaire && renouvellementOuvert ? (
        <RenouvellementPartenaireDialog
          partenaireId={partenaire.id}
          onFermer={() => setRenouvellementOuvert(false)}
        />
      ) : null}

      {!lectureSeule && actionWorkflow ? (
        <ConfirmDialog
          ouvert
          onFermer={() => setActionWorkflow(null)}
          onConfirmer={confirmerWorkflow}
          titre="Rendre ce partenaire visible ?"
          description="Le partenaire actif apparaîtra sur la vitrine publique. Aucun contenu éditorial ne lui sera associé."
          libelleAction="Rendre visible"
          enCours={miseEnVitrine.isPending}
        />
      ) : null}

      {permissions.peutArchiver && peutModifierPartenaire ? (
        <DestructiveConfirmDialog
          ouvert={dialogueArchivageOuvert}
          onFermer={() => setDialogueArchivageOuvert(false)}
          onConfirmer={onConfirmerArchivage}
          titre="Archiver ce partenaire"
          description="Cette action retire le partenaire des listes actives. Il restera consultable dans les archives."
          nomCible={partenaire.nom}
          libelleAction="Archiver"
          enCours={enCoursArchivage}
        />
      ) : null}
    </DetailPageLayout>
  );
}
