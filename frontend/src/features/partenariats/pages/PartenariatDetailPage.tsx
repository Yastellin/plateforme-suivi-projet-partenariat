import { SectionDocumentsEntite } from '@/features/documents/components/SectionDocumentsEntite';
import { DetailBlock } from '@/components/shared/DetailBlock';
import { DetailPageLayout } from "@/components/shared/DetailPageLayout";
import { AppelsCollaborationPanel } from "@/features/appels-collaboration/components/AppelsCollaborationPanel"
import { PublicationBadge } from "@/components/shared/PublicationBadge";
import { Button } from "@/components/ui/button";
import { AlertMessage } from "@/components/shared/AlertMessage";
// src/features/partenariats/pages/PartenariatDetailPage.tsx

import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Archive, Globe, RefreshCw } from "lucide-react";
import { usePartenariat } from "../api/usePartenariat";
import { useArchiverPartenariat } from "../api/useArchiverPartenariat";
import {
  useRenouvelerPartenariat,
  peutRenouvelerPartenariat,
} from "../api/useRenouvelerPartenariat";
import { PartenariatInformations } from "../components/PartenariatInformations";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import {
  LIBELLES_DOMAINE_PARTENARIAT,
  LIBELLES_STATUT_PARTENARIAT,
} from "@/lib/status-mappings";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";
import { useActionWorkflow } from "@/features/soumissions/api/useActionWorkflow";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

import { estLectureSeulePourPresidence } from "@/lib/permissions-donnee";

export function PartenariatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const [dialogueArchivageOuvert, setDialogueArchivageOuvert] = useState(false);
  const [dialogueRenouvellementOuvert, setDialogueRenouvellementOuvert] =
    useState(false);
  const [dialogueVitrineOuvert, setDialogueVitrineOuvert] = useState(false);

  const { data: partenariat, isLoading } = usePartenariat(id ?? "");
  useTitreBreadcrumb(partenariat?.intitule);
  const { mutate: archiver, isPending: enCoursArchivage } =
    useArchiverPartenariat();
  const { mutate: renouveler, isPending: enCoursRenouvellement } =
    useRenouvelerPartenariat();
  const miseEnVitrine = useActionWorkflow("partenariats", id ?? "", "publier");

  const role = utilisateur?.role;
  const estPresidence = role === "PRESIDENCE";
  const cheminBase = estPresidence
    ? "/presidence"
    : role === "ETABLISSEMENT"
      ? "/etablissement"
      : "/decideur";

  function onConfirmerArchivage() {
    if (!id) {
      return;
    }
    archiver(id, {
      onSuccess: () => {
        toast.success("Partenariat archivé");
        navigate(`${cheminBase}/partenaires-partenariats/partenariats`);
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

  if (!partenariat) {
    return (
      <AlertMessage variant="error" as="p">
        Partenariat introuvable.
      </AlertMessage>
    );
  }

  const info = LIBELLES_STATUT_PARTENARIAT[partenariat.statut];
  const lectureSeule = estLectureSeulePourPresidence(partenariat, role);
  const peutGererDocuments = estPresidence && !lectureSeule;
  const peutModifier =
    !lectureSeule &&
    ((estPresidence && partenariat.cree_par_role === "PRESIDENCE") ||
      (role === "ETABLISSEMENT" &&
        partenariat.cree_par_role === "ETABLISSEMENT"));

  const peutPublier =
    estPresidence &&
    !lectureSeule &&
    Boolean(
      partenariat.soumis_le || partenariat.cree_par_role === "PRESIDENCE",
    ) &&
    !partenariat.publie_le;

  // Dashboard thématique sans informations système ; droits et workflow inchangés.
  return (
    <DetailPageLayout
      title={partenariat.intitule}
      description={LIBELLES_DOMAINE_PARTENARIAT[partenariat.domaine]}
      badge={<PublicationBadge published={Boolean(partenariat.publie_le)} />}
      information={
        <PartenariatInformations
          partenariat={partenariat}
          cheminBase={cheminBase}
        />
      }
      documents={role === 'PRESIDENCE' || role === 'DECIDEUR' ? <DetailBlock titre="Documents associés"><SectionDocumentsEntite partenariatId={partenariat.id} peutModifier={peutGererDocuments} peutSupprimer={peutGererDocuments} /></DetailBlock> : null}
      status={
        <>
          <StatusBadge libelle={info.libelle} tonalite={info.tonalite} />
          {partenariat.publie_le ? (
            <Button asChild variant="secondary" className="w-full">
              <Link to={`/partenariats/${partenariat.id}`}>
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
              onClick={() => setDialogueVitrineOuvert(true)}
            >
              <Globe aria-hidden="true" />
              Publier
            </Button>
          ) : null}
        </>
      }
      actions={
        estPresidence && peutModifier ? (
          <>
            {peutRenouvelerPartenariat(partenariat) ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDialogueRenouvellementOuvert(true)}
              >
                <RefreshCw aria-hidden="true" />
                Renouveler
              </Button>
            ) : null}
            <Button
              type="button"
              variant="danger"
              onClick={() => setDialogueArchivageOuvert(true)}
            >
              <Archive aria-hidden="true" />
              Archiver
            </Button>
          </>
        ) : null
      }
    >
      {!lectureSeule && dialogueVitrineOuvert ? (
        <ConfirmDialog
          ouvert
          onFermer={() => setDialogueVitrineOuvert(false)}
          onConfirmer={() =>
            miseEnVitrine.mutate(undefined, {
              onSuccess: () => {
                toast.success("Partenariat ajouté à la vitrine");
                setDialogueVitrineOuvert(false);
              },
              onError: (erreur) => toast.error(erreur.message),
            })
          }
          titre="Ajouter ce partenariat à la vitrine ?"
          description="Sa fiche synthétique sera visible sur la vitrine publique, sans contenu éditorial associé."
          libelleAction="Ajouter à la vitrine"
          enCours={miseEnVitrine.isPending}
        />
      ) : null}

      {estPresidence && peutModifier ? (
        <DestructiveConfirmDialog
          ouvert={dialogueArchivageOuvert}
          onFermer={() => setDialogueArchivageOuvert(false)}
          onConfirmer={onConfirmerArchivage}
          titre="Archiver ce partenariat"
          description="Cette action retire le partenariat des listes actives. Il restera consultable dans les archives."
          nomCible={partenariat.intitule}
          libelleAction="Archiver"
          enCours={enCoursArchivage}
        />
      ) : null}

      {estPresidence &&
      peutModifier &&
      peutRenouvelerPartenariat(partenariat) ? (
        <ConfirmDialog
          ouvert={dialogueRenouvellementOuvert}
          onFermer={() => setDialogueRenouvellementOuvert(false)}
          onConfirmer={() =>
            renouveler(partenariat.id, {
              onSuccess: () => {
                toast.success("Partenariat renouvelé pour un an");
                setDialogueRenouvellementOuvert(false);
              },
              onError: (e: Error) => toast.error(e.message),
            })
          }
          titre="Renouveler ce partenariat pour un an ?"
          description="La date de fin du partenariat est prolongée d'un an."
          libelleAction="Renouveler"
          enCours={enCoursRenouvellement}
        />
      ) : null}
    {estPresidence && !lectureSeule ? (
        <div className="mt-4">
          <AppelsCollaborationPanel cible={{ partenariat_id: partenariat.id }} />
        </div>
      ) : null}
    </DetailPageLayout>
  );
}
