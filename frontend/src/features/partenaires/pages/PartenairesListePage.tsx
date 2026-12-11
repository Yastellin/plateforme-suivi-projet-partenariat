// src/features/partenaires/pages/PartenairesListePage.tsx

import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Archive, Handshake, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { usePartenaires } from "../api/usePartenaires";

import { useArchiverPartenaire } from "../api/useArchiverPartenaire";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import type { Partenaire } from "@/types/api";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelBody } from "@/components/shared/Panel";
import { FilterChips } from "@/components/shared/FilterChips";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { TablePagination } from "@/components/shared/TablePagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";

import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { usePermissions } from "@/hooks/usePermissions";
import { LogoMedia } from "@/components/shared/ImageMedia";
import { filtrerListeGenerale } from "@/lib/perimetre-liste";

const LIMITE_PAR_PAGE = 20;

export function PartenairesListePage() {
  const { utilisateur } = useAuth();
  const permissions = usePermissions();
  const [parametresUrl, setParametresUrl] = useSearchParams();
  const statut = parametresUrl.get("statut");
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");

  const [aArchiver, setAArchiver] = useState<Partenaire | null>(null);
  const archiver = useArchiverPartenaire();

  const { data, isLoading } = usePartenaires({
    page,
    limit: LIMITE_PAR_PAGE,
    recherche,
    statut: statut === "ACTIF" || statut === "SUSPENDU" ? statut : undefined,
  });

  const role = utilisateur?.role;
  const cheminBase =
    role === "PRESIDENCE"
      ? "/presidence"
      : role === "ETABLISSEMENT"
        ? "/etablissement"
        : "/decideur";
  const partenaires = filtrerListeGenerale(data?.data ?? [], role);
  // Modification directe : Présidence, ou établissement propriétaire.
  const peutModifierLigne = (partenaire: Partenaire) =>
    (permissions.estPresidence && partenaire.cree_par_role === "PRESIDENCE") ||
    (permissions.estEtablissement &&
      partenaire.cree_par_role === "ETABLISSEMENT");

  return (
    <div>
      <PageHeader
        titre="Partenaires"
        description={
          role === "PRESIDENCE"
            ? "Partenaires créés par la Présidence. Les données des établissements se consultent dans leurs vues dédiées."
            : "Partenaires accessibles dans votre périmètre."
        }
        actions={permissions.peutCreer ? (
          <Link
            to={`${cheminBase}/partenaires-partenariats/partenaires/nouveau`}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"
          >
            <Plus className="h-3.5 w-3.5" /> Nouveau partenaire
          </Link>
        ) : null}
      />

      <Panel>
        <TableToolbar
          valeurRecherche={recherche}
          onRechercheChange={(valeur) => {
            setRecherche(valeur);
            setPage(1);
          }}
          placeholderRecherche="Rechercher un partenaire…"
          enfants={<FilterChips
            options={[{ cle: 'tous', libelle: 'Tous' }, { cle: 'ACTIF', libelle: 'Actifs' }, { cle: 'SUSPENDU', libelle: 'Suspendus' }]}
            valeur={statut === 'ACTIF' || statut === 'SUSPENDU' ? statut : 'tous'}
            onChange={(valeur) => {
              const suivants = new URLSearchParams(parametresUrl);
              if (valeur === 'tous') suivants.delete('statut');
              else suivants.set('statut', valeur);
              setPage(1);
              setParametresUrl(suivants);
            }}
          />}
        />

        {isLoading ? (
          <div className="flex flex-col gap-3 p-[16px_18px]">
            {[0, 1, 2, 3, 4].map((cle) => (
              <Skeleton key={cle} className="h-12 w-full" />
            ))}
          </div>
        ) : partenaires.length === 0 ? (
          <EmptyState
            icone={Handshake}
            titre={
              recherche
                ? "Aucun résultat pour cette recherche"
                : "Aucun partenaire enregistré"
            }
            description={
              recherche
                ? "Essayez avec un autre terme de recherche."
                : "Les partenaires ajoutés apparaîtront ici."
            }
          />
        ) : (
          <PanelBody>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>

                    {[
                      "Partenaire",
                      "Type",
                      "Pays",
                      "Transmission / vitrine",
                      "Statut",
                    ].map((entete) => (
                      <th
                        key={entete}
                        scope="col"
                        className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                      >
                        {entete}
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-right text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {partenaires.map((partenaire) => (
                    <tr
                      key={partenaire.id}
                      className="hover:bg-[var(--color-page-bg)]"
                    >

                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                        <Link
                          to={`${cheminBase}/partenaires-partenariats/partenaires/${partenaire.id}`}
                          className="flex items-center gap-3 font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"
                        >
                          <LogoMedia
                            src={partenaire.logo_url}
                            nom={partenaire.nom}
                            className="h-9 w-9 flex-shrink-0 rounded-md border border-[var(--color-border)] object-contain text-xs"
                            loading="lazy"
                          />
                          {partenaire.nom}
                        </Link>
                      </td>
                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px] text-[var(--color-text-secondary)]">
                        {partenaire.type}
                      </td>
                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px] text-[var(--color-text-secondary)]">
                        {partenaire.pays}
                      </td>
                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                          {partenaire.visibilite === "PUBLIC"
                            ? partenaire.statut === "ACTIF"
                              ? "Visible sur la vitrine"
                              : "Visibilité suspendue"
                            : partenaire.soumis_le
                              ? "Transmis automatiquement à la Présidence"
                              : partenaire.cree_par_role === "PRESIDENCE"
                                ? "Donnée Présidence — visibilité privée"
                                : "Consultable par la Présidence"}
                        </span>
                      </td>
                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                        <StatusBadge
                          libelle={
                            partenaire.statut === "ACTIF" ? "Actif" : "Suspendu"
                          }
                          tonalite={
                            partenaire.statut === "ACTIF" ? "actif" : "attente"
                          }
                        />
                      </td>
                      <td className="whitespace-nowrap border-b border-[var(--color-border)] px-[18px] py-[13px] text-right">
                        <div className="inline-flex items-center gap-1">
                          {peutModifierLigne(partenaire) ? (
                            <Link
                              to={`${cheminBase}/partenaires-partenariats/partenaires/${partenaire.id}`}
                              aria-label={`Modifier ${partenaire.nom}`}
                              title="Modifier"
                              className="grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          ) : null}
                          {permissions.peutArchiver ? (
                            <button
                              type="button"
                              aria-label={`Archiver ${partenaire.nom}`}
                              title="Archiver"
                              onClick={() => setAArchiver(partenaire)}
                              className="grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[var(--status-expire-fg)]"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data?.meta ? (
              <TablePagination meta={data.meta} onChangerPage={setPage} />
            ) : null}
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
                toast.success("Partenaire archivé");
                setAArchiver(null);
              },
              onError: (erreur: Error) => toast.error(erreur.message),
            })
          }
          titre="Archiver ce partenaire ?"
          description="Cette action retire le partenaire des listes actives. Il restera consultable dans les archives."
          nomCible={aArchiver.nom}
          libelleAction="Archiver"
          enCours={archiver.isPending}
        />
      ) : null}
    </div>
  );
}
