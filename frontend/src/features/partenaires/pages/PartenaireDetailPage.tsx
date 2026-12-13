import { AlertMessage } from '@/components/shared/AlertMessage';
// src/features/partenaires/pages/PartenaireDetailPage.tsx

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Archive, Check, Globe, RefreshCw } from "lucide-react";
import { usePartenaire } from "../api/usePartenaire";
import { useArchiverPartenaire } from "../api/useArchiverPartenaire";
import { PartenaireInformations } from "../components/PartenaireInformations";
import { PartenaireCoordonnees } from "../components/PartenaireCoordonnees";
import { ContactsSection } from "../components/ContactsSection";
import { SectionDocumentsEntite } from "@/features/documents/components/SectionDocumentsEntite";
import { RenouvellementPartenaireDialog } from "../components/RenouvellementPartenaireDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageHeader } from "@/components/shared/PageHeader";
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
  const [actionWorkflow, setActionWorkflow] = useState<
    "rendre-visible" | null
  >(null);

  const { data: partenaire, isLoading } = usePartenaire(id ?? "");
  useTitreBreadcrumb(partenaire?.nom);
  const { mutate: archiver, isPending: enCoursArchivage } =
    useArchiverPartenaire();

  const miseEnVitrine = useActionWorkflow(
    "partenaires",
    id ?? "",
    "publier",
  );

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
      (permissions.estEtablissement && partenaire.cree_par_role === "ETABLISSEMENT"));
  const presenceVitrine = partenaire.visibilite === "PUBLIC";
  const visibleSurVitrine = presenceVitrine && partenaire.statut === "ACTIF";

  return (
    <div className="w-full min-w-0">
      <PageHeader
        titre={partenaire.nom}
        description={`${partenaire.type} — ${partenaire.pays}`}
        badge={
          <StatusBadge
            libelle={partenaire.statut === "ACTIF" ? "Actif" : "Suspendu"}
            tonalite={partenaire.statut === "ACTIF" ? "actif" : "attente"}
          />
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {peutModifierPartenaire ? (
              <button
                type="button"
                onClick={() => setRenouvellementOuvert(true)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text-primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Renouveler
              </button>
            ) : null}

            {permissions.estPresidence && !lectureSeule &&
            (partenaire.soumis_le ||
              partenaire.cree_par_role === "PRESIDENCE") &&
            !presenceVitrine ? (
              <button
                type="button"
                onClick={() => setActionWorkflow("rendre-visible")}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-brand)]"
              >
                <Globe className="h-3.5 w-3.5" /> Rendre visible
              </button>
            ) : null}
            {permissions.estPresidence && presenceVitrine ? (
              <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                <Check className="h-3.5 w-3.5" />
                {visibleSurVitrine
                  ? "Visible sur la vitrine"
                  : "Visibilité suspendue"}
              </span>
            ) : null}
            {permissions.peutArchiver && peutModifierPartenaire ? (
              <button
                type="button"
                onClick={() => setDialogueArchivageOuvert(true)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"
              >
                <Archive className="h-3.5 w-3.5" /> Archiver
              </button>
            ) : null}
          </div>
        }
      />

      <p className="mb-4 text-xs font-medium text-[var(--color-text-secondary)]">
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
      </p>

      <div className="grid w-full min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <Panel className="min-w-0 lg:col-span-2">
          <PanelHeader titre="Informations" sousTitre="Fiche du partenaire" />
          <PanelBody>
            {/* La fiche consulte ; l'édition complète est réservée à /modifier. */}
            <PartenaireInformations partenaire={partenaire} />
          </PanelBody>
        </Panel>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-1">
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
        </div>
      </div>

      {permissions.estPresidence ? (
        <Panel className="mt-6">
          <PanelHeader
            titre="Documents"
            sousTitre={peutGererDocuments
              ? "Ajoutez de nouveaux documents, modifiez leur nom ou leur type, ou téléversez une nouvelle version."
              : "Documents associés au partenaire, disponibles en consultation."}
          />
          <PanelBody>
            <SectionDocumentsEntite partenaireId={partenaire.id} peutModifier={peutGererDocuments} peutSupprimer={peutGererDocuments} />
          </PanelBody>
        </Panel>
      ) : null}

      {peutModifierPartenaire && renouvellementOuvert ? (
        <RenouvellementPartenaireDialog partenaireId={partenaire.id} onFermer={() => setRenouvellementOuvert(false)} />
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
    </div>
  );
}
