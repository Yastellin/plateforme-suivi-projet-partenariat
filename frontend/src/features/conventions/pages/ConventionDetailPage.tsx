import { MetadonneesEntite } from '@/components/shared/ChampInformation';
import { DetailPageLayout } from "@/components/shared/DetailPageLayout";
import { PageDescription } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { DataLabel, DataValue } from "@/components/shared/typography";
// src/features/conventions/pages/ConventionDetailPage.tsx

import { useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { FileText, Archive, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Panel, PanelHeader, PanelBody } from "@/components/shared/Panel";
import { LIBELLES_STATUT_CONVENTION } from "@/lib/status-mappings";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentDropzone } from "@/features/documents/components/DocumentDropzone";
import { ListeDocumentsEntite } from "@/features/documents/components/ListeDocumentsEntite";
import { useConvention } from "@/features/conventions/api/useConvention";
import { useArchiverConvention } from "@/features/conventions/api/useArchiverConvention";
import {
  useRenouvelerConvention,
  peutRenouvelerConvention,
} from "@/features/conventions/api/useRenouvelerConvention";
import { usePermissions } from "@/hooks/usePermissions";
import { formaterDate } from "@/lib/format";
import { LogoEtablissement } from "@/components/shared/LogoEtablissement";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";

interface ChampDetail {
  libelle: string;
  valeur: ReactNode;
  sousValeur?: string | null;
  mono?: boolean;
}

// Grille libellé / valeur ; une valeur vide s'affiche « — ».
function DetailChamps({ elements, metadonnees }: { elements: ChampDetail[]; metadonnees?: ReactNode }) {
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
      {elements.map((champ) => (
        <div key={champ.libelle} className="min-w-0">
          <DataLabel>{champ.libelle}</DataLabel>
          <DataValue className={champ.mono ? "font-mono" : undefined}>
            {champ.valeur == null || champ.valeur === "" ? "Non renseigné" : champ.valeur}
            {champ.sousValeur ? (
              <PageDescription className="mt-1">
                {champ.sousValeur}
              </PageDescription>
            ) : null}
          </DataValue>
        </div>
      ))}
      {metadonnees}
    </dl>
  );
}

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
      information={
        <>
          <Panel>
            <PanelHeader titre="Informations générales" />
            <PanelBody>
              {/* Audit : compléter l'identité et la traçabilité depuis l'API. */}
              <DetailChamps
                metadonnees={<MetadonneesEntite entite={convention} />}
                elements={[
                  { libelle: "Titre", valeur: convention.titre },
                  {
                    libelle: "Référence",
                    valeur: convention.reference,
                    mono: true,
                  },
                  {
                    libelle: "Statut",
                    valeur: (
                      <StatusBadge
                        libelle={info.libelle}
                        tonalite={info.tonalite}
                      />
                    ),
                  },
                  {
                    libelle: "Établissement",
                    valeur: convention.etablissement_nom ? (
                      <span className="inline-flex items-center gap-2">
                        <LogoEtablissement
                          logoUrl={convention.etablissement_logo_url}
                          nom={convention.etablissement_nom}
                          className="h-6 w-6"
                        />
                        {convention.etablissement_nom}
                      </span>
                    ) : null,
                  },
                  {
                    libelle: "Dernière étape",
                    valeur: convention.date_derniere_etape
                      ? formaterDate(convention.date_derniere_etape)
                      : null,
                    mono: true,
                  },
                ]}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader titre="Dates" />
            <PanelBody>
              <DetailChamps
                elements={[
                  {
                    libelle: "Date de signature",
                    valeur: convention.date_signature
                      ? formaterDate(convention.date_signature)
                      : null,
                    mono: true,
                  },
                  {
                    libelle: "Date de début",
                    valeur: convention.date_debut
                      ? formaterDate(convention.date_debut)
                      : null,
                    mono: true,
                  },
                  {
                    libelle: "Date de fin",
                    valeur: convention.date_fin
                      ? formaterDate(convention.date_fin)
                      : null,
                    mono: true,
                  },
                ]}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              titre="Liens"
              sousTitre="Partenariat, projet et cotutelle rattachés à cette convention"
            />
            <PanelBody>
              <DetailChamps
                elements={[
                  {
                    libelle: "Partenariat",
                    valeur: convention.partenariat
                      ? convention.partenariat.libelle
                      : null,
                    sousValeur: convention.partenariat?.complement,
                  },
                  {
                    libelle: "Projet",
                    valeur: convention.projet
                      ? convention.projet.libelle
                      : null,
                    sousValeur: convention.projet?.complement,
                  },
                  {
                    libelle: "Cotutelle",
                    valeur: convention.cotutelle
                      ? convention.cotutelle.libelle
                      : null,
                    sousValeur: convention.cotutelle?.complement,
                  },
                ]}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader titre="Description" />
            <PanelBody>
              <PageDescription className="whitespace-pre-wrap">
                {convention.description?.trim()
                  ? convention.description
                  : "Aucune description renseignée."}
              </PageDescription>
            </PanelBody>
          </Panel>
        </>
      }
      documents={
        <>
          {permissions.estPresidence || permissions.estDecideur ? (
            <Panel>
              <PanelHeader
                titre="Documents associés"
                sousTitre="Fichiers liés à cette convention, téléchargeables depuis cette fiche"
              />
              <PanelBody className="flex flex-col gap-6">
                {permissions.peutTeleverser ? (
                  <div>
                    <h3 className="mb-1 text-sm font-semibold">
                      Téléverser des documents
                    </h3>
                    <p className="mb-3 text-sm text-[var(--color-text-secondary)]">
                      Ajoutez plusieurs fichiers liés à cette convention.
                    </p>
                    <DocumentDropzone conventionId={convention.id} />
                  </div>
                ) : null}
                <ListeDocumentsEntite
                  conventionId={convention.id}
                  peutSupprimer={permissions.peutTeleverser}
                />
              </PanelBody>
            </Panel>
          ) : null}
        </>
      }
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
