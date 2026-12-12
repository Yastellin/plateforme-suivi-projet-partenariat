// src/features/projets/pages/ProjetsListePage.tsx

import { LigneTableauCliquable } from "@/components/shared/LigneTableauCliquable";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Archive, FolderKanban, Pencil, Plus } from "lucide-react";
import { useProjets } from "../api/useProjets";

import { useArchiverProjet } from "../api/useArchiverProjet";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelBody } from "@/components/shared/Panel";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { FilterChips } from "@/components/shared/FilterChips";
import { TablePagination } from "@/components/shared/TablePagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { usePermissions } from "@/hooks/usePermissions";
import { formaterDate } from "@/lib/format";
import { LIBELLES_STATUT_PROJET } from "@/lib/status-mappings";
import type { Projet, StatutProjet } from "@/types/api";
import { toast } from "sonner";

import { peutModifierProjet } from "@/features/projets/lib/permissions-projet";

import { filtrerListeGenerale } from "@/lib/perimetre-liste";

const LIMITE_PAR_PAGE = 20;

type FiltreProjet =
  | "tous"
  | "BROUILLON"
  | "EN_ATTENTE"
  | "EN_COURS"
  | "SUSPENDU"
  | "TERMINE"
  | "EXPIRE";

const OPTIONS_FILTRE = [
  { cle: "tous", libelle: "Tous" },
  { cle: "BROUILLON", libelle: "Brouillons" },
  { cle: "EN_ATTENTE", libelle: "En attente" },
  { cle: "EN_COURS", libelle: "En cours" },
  { cle: "SUSPENDU", libelle: "Suspendus" },
  { cle: "TERMINE", libelle: "Terminés" },
  { cle: "EXPIRE", libelle: "Expirés" },
];

export function ProjetsListePage() {
  const { utilisateur } = useAuth();
  const permissions = usePermissions();
  const [parametresUrl] = useSearchParams();
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<FiltreProjet>(() => OPTIONS_FILTRE.some((option) => option.cle === parametresUrl.get("statut")) ? parametresUrl.get("statut") as FiltreProjet : "tous");

  const { data, isLoading } = useProjets({
    page,
    limit: LIMITE_PAR_PAGE,
    recherche,
    statut: filtre === "tous" ? undefined : filtre,
  });

  const [aArchiver, setAArchiver] = useState<Projet | null>(null);
  const archiver = useArchiverProjet();

  const role = utilisateur?.role;
  const cheminBase =
    role === "PRESIDENCE"
      ? "/presidence"
      : role === "ETABLISSEMENT"
        ? "/etablissement"
        : "/decideur";
  const afficherActionsModification = permissions.peutModifier;

  const projets = filtrerListeGenerale(data?.data ?? [], role);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-[var(--radius)]" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        titre="Projets"
        description={
          role === "PRESIDENCE"
            ? "Projets créés par la Présidence. Les données des établissements se consultent dans leurs vues dédiées."
            : "Projets accessibles dans votre périmètre."
        }
        actions={
          <>
            {permissions.peutCreer ? (
              <Link
                to={`${cheminBase}/projets/nouveau`}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Nouveau projet
              </Link>
            ) : null}

          </>
        }
      />

      <Panel>
        <TableToolbar
          valeurRecherche={recherche}
          onRechercheChange={(valeur) => {
            setRecherche(valeur);
            setPage(1);
          }}
          placeholderRecherche="Rechercher un projet…"
          enfants={
            <FilterChips
              options={OPTIONS_FILTRE}
              valeur={filtre}
              onChange={(valeur) => {
                setFiltre(valeur as FiltreProjet);
                setPage(1);
              }}
            />
          }
        />

        {projets.length === 0 ? (
          <EmptyState
            icone={FolderKanban}
            titre={
              recherche
                ? "Aucun résultat pour cette recherche"
                : "Aucun projet enregistré"
            }
            description={
              recherche
                ? "Essayez avec un autre terme de recherche."
                : "Les projets ajoutés apparaîtront ici."
            }
          />
        ) : (
          <PanelBody>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>

                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Nom
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Type
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Date de début
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Échéance
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Statut
                    </th>
                    {afficherActionsModification ? (
                      <th
                        scope="col"
                        className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                      >
                        Actions
                      </th>
                    ) : null}

                  </tr>
                </thead>
                <tbody>
                  {projets.map((projet) => {
                    const info =
                      LIBELLES_STATUT_PROJET[projet.statut as StatutProjet] ??
                      LIBELLES_STATUT_PROJET.BROUILLON;
                    const dejaSoumis = Boolean(projet.soumis_le);
                    const dejaPublie = Boolean(projet.publie_le);

                    return (
                      <LigneTableauCliquable
                        key={projet.id}
                        vers={`${cheminBase}/projets/${projet.id}`}
                        libelle={`Voir ${projet.nom}`}
                        className="hover:bg-[var(--color-page-bg)]"
                      >

                        <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                          <Link
                            to={`${cheminBase}/projets/${projet.id}`}
                            className="text-[13.5px] font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"
                          >
                            {projet.nom}
                          </Link>
                          <span className="ml-2 inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
                            {dejaPublie
                              ? "Publié"
                              : dejaSoumis
                                ? "Transmis automatiquement à la Présidence"
                                : projet.cree_par_role === "PRESIDENCE"
                                  ? "Donnée Présidence"
                                  : "Consultable par la Présidence"}
                          </span>
                        </td>
                        <td className="border-b border-[var(--color-border)] px-[18px] py-[13px] text-[var(--color-text-secondary)]">
                          {projet.type}
                        </td>
                        <td className="whitespace-nowrap border-b border-[var(--color-border)] px-[18px] py-[13px] font-mono text-[12.5px]">
                          {formaterDate(projet.date_debut)}
                        </td>
                        <td className="whitespace-nowrap border-b border-[var(--color-border)] px-[18px] py-[13px] font-mono text-[12.5px]">
                          {formaterDate(projet.date_fin_prevue)}
                          {projet.en_retard ? (
                            <span className="ml-1.5 text-[var(--status-expire-fg)]">
                              retard
                            </span>
                          ) : null}
                        </td>
                        <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                          <StatusBadge
                            libelle={info.libelle}
                            tonalite={info.tonalite}
                          />
                        </td>
                        {afficherActionsModification ? (
                          <td data-actions className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                            <div className="flex flex-wrap items-center gap-2">
                            {peutModifierProjet(projet, role) ? (
                              <Link
                                to={`${cheminBase}/projets/${projet.id}/modifier`}
                                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                                aria-label={`Modifier ${projet.nom}`}
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                Modifier
                              </Link>
                            ) : (
                              <span
                                className="text-[var(--color-text-secondary)]"
                                aria-label="Modification non autorisée"
                              >
                                —
                              </span>
                            )}
                            {permissions.peutArchiver ? (
                              <button
                                type="button"
                                onClick={() => setAArchiver(projet)}
                                aria-label={`Archiver ${projet.nom}`}
                                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"
                              >
                                <Archive className="h-3 w-3" aria-hidden="true" />
                                Archiver
                              </button>
                            ) : null}
                            </div>
                          </td>
                        ) : null}

                      </LigneTableauCliquable>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data?.meta && (
              <TablePagination meta={data.meta} onChangerPage={setPage} />
            )}
          </PanelBody>
        )}
      </Panel>

      {aArchiver ? (
        <DestructiveConfirmDialog
          ouvert
          onFermer={() => setAArchiver(null)}
          onConfirmer={() =>
            archiver.mutate(aArchiver.id, {
              onSuccess: () => {
                toast.success("Projet archivé");
                setAArchiver(null);
              },
              onError: (erreur: Error) => toast.error(erreur.message),
            })
          }
          titre="Archiver ce projet ?"
          description="Cette action retire le projet des listes actives. Il restera consultable dans les archives."
          nomCible={aArchiver.nom}
          libelleAction="Archiver"
          enCours={archiver.isPending}
        />
      ) : null}
    </div>
  );
}
