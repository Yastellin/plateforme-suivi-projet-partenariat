import { SectionDocumentsEntite } from '@/features/documents/components/SectionDocumentsEntite';
import { DetailBlock } from '@/components/shared/DetailBlock';
import { ConventionInformations } from '../components/ConventionInformations';
import { DetailPageLayout } from "@/components/shared/DetailPageLayout";
import { PageDescription } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
// src/features/conventions/pages/ConventionDetailPage.tsx

import { useState } from "react";
import { useParams } from "react-router-dom";
import { FileText, Archive, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LIBELLES_STATUT_CONVENTION } from "@/lib/status-mappings";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useConvention } from "@/features/conventions/api/useConvention";
import { useArchiverConvention } from "@/features/conventions/api/useArchiverConvention";
import {
  useRenouvelerConvention,
  peutRenouvelerConvention,
} from "@/features/conventions/api/useRenouvelerConvention";
import { usePermissions } from "@/hooks/usePermissions";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";

export function ConventionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const permissions = usePermissions();
  const [archivageOuvert, setArchivageOuvert] = useState(false);
  const [renouvellementOuvert, setRenouvellementOuvert] = useState(false);
  const { data: convention, isLoading } = useConvention(id);
  useTitreBreadcrumb(convention?.titre);
  const archiver = useArchiverConvention();
  const renouveler = useRenouvelerConvention();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-[var(--radius)]" />
      </div>
    );
  }

  if (!convention) {
    return (
      <EmptyState
        variant="error"
        icone={FileText}
        titre="Convention introuvable"
        description="Cette convention n'existe pas ou a été supprimée."
      />
    );
  }

  const info =
    LIBELLES_STATUT_CONVENTION[convention.statut] ??
    LIBELLES_STATUT_CONVENTION.BROUILLON;

  const actionsAutorisees =
    permissions.peutArchiver ||
    (permissions.peutRenouveler && peutRenouvelerConvention(convention));

  return (
    <DetailPageLayout
      title={convention.titre}
      description={convention.reference}
      information={<ConventionInformations convention={convention} />}
      documents={permissions.estPresidence || permissions.estDecideur ? <DetailBlock titre="Documents associés"><SectionDocumentsEntite conventionId={convention.id} peutModifier={permissions.peutTeleverser} peutSupprimer={permissions.peutTeleverser} /></DetailBlock> : null}
      status={
        <>
          <StatusBadge libelle={info.libelle} tonalite={info.tonalite} />
          <PageDescription>
            Cette convention ne dispose pas de page publique ni d’action de
            publication.
          </PageDescription>
        </>
      }
      actions={
        actionsAutorisees ? (
          <>
            {permissions.peutRenouveler &&
            peutRenouvelerConvention(convention) ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRenouvellementOuvert(true)}
              >
                <RefreshCw aria-hidden="true" />
                Renouveler
              </Button>
            ) : null}
            {permissions.peutArchiver ? (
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
      <DestructiveConfirmDialog
        ouvert={archivageOuvert}
        onFermer={() => setArchivageOuvert(false)}
        onConfirmer={() =>
          archiver.mutate(convention.id, {
            onSuccess: () => {
              toast.success("Convention archivée");
              setArchivageOuvert(false);
            },
            onError: (e: Error) => toast.error(e.message),
          })
        }
        titre="Archiver cette convention ?"
        description="Cette action est irréversible."
        nomCible={convention.reference}
        libelleAction="Archiver"
      />

      {permissions.peutRenouveler && peutRenouvelerConvention(convention) ? (
        <ConfirmDialog
          ouvert={renouvellementOuvert}
          onFermer={() => setRenouvellementOuvert(false)}
          onConfirmer={() =>
            renouveler.mutate(convention.id, {
              onSuccess: () => {
                toast.success("Convention renouvelée pour un an");
                setRenouvellementOuvert(false);
              },
              onError: (e: Error) => toast.error(e.message),
            })
          }
          titre="Renouveler cette convention pour un an ?"
          description="La date de fin de la convention est prolongée d'un an. Une convention expirée redevient active."
          libelleAction="Renouveler"
          enCours={renouveler.isPending}
        />
      ) : null}
    </DetailPageLayout>
  );
}
