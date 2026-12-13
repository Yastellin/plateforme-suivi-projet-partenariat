import { ChampInformation as Champ, MetadonneesEntite } from '@/components/shared/ChampInformation';
import { Panel, PanelHeader, PanelBody } from '@/components/shared/Panel';
// src/features/etablissements/pages/EtablissementDetailPage.tsx

import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Activity,
  Briefcase,
  Building2,
  Inbox,
  LayoutGrid,
  Link2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LigneTableauCliquable } from "@/components/shared/LigneTableauCliquable";
import { TablePagination } from "@/components/shared/TablePagination";
import type { PageServeur } from "@/types/api";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useEtablissement } from "@/features/etablissements/api/useEtablissement";
import { useComparatifEtablissements } from "@/features/tableau-de-bord/api/useComparatifEtablissements";
import { useProjets } from "@/features/projets/api/useProjets";
import { usePartenaires } from "@/features/partenaires/api/usePartenaires";
import { usePartenariats } from "@/features/partenariats/api/usePartenariats";
import { useTitreBreadcrumb } from "@/contexts/TitreBreadcrumbContext";
import { usePermissions } from "@/hooks/usePermissions";
import { obtenirInfoStatut, LIBELLES_DOMAINE_PARTENARIAT } from "@/lib/status-mappings";
import { formaterDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type Onglet = "all" | "projets" | "partenariats" | "partenaires";

// Couleurs de pastille (classes complètes pour que Tailwind les détecte)
const TEINTES = {
  sky: {
    carte: "border-sky-200/70 bg-linear-to-br from-sky-50 to-white dark:border-sky-400/20 dark:from-sky-400/10 dark:to-transparent",
    pastille: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
  },
  emerald: {
    carte: "border-emerald-200/70 bg-linear-to-br from-emerald-50 to-white dark:border-emerald-400/20 dark:from-emerald-400/10 dark:to-transparent",
    pastille: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  violet: {
    carte: "border-violet-200/70 bg-linear-to-br from-violet-50 to-white dark:border-violet-400/20 dark:from-violet-400/10 dark:to-transparent",
    pastille: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
  },
  amber: {
    carte: "border-amber-200/70 bg-linear-to-br from-amber-50 to-white dark:border-amber-400/20 dark:from-amber-400/10 dark:to-transparent",
    pastille: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
  },
} as const;

type Teinte = keyof typeof TEINTES;

export function EtablissementDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const permissions = usePermissions();
  const [onglet, setOnglet] = useState<Onglet>("all");
  const { data: etablissement, isLoading } = useEtablissement(id);
  const { data: comparatif } = useComparatifEtablissements();
  const [pageProjets, setPageProjets] = useState(1);
  const [pagePartenaires, setPagePartenaires] = useState(1);
  const [pagePartenariats, setPagePartenariats] = useState(1);
  const projets = useProjets({ page: pageProjets, limit: 10, etablissement_id: id, vue: 'ETABLISSEMENT' });
  const partenaires = usePartenaires({ page: pagePartenaires, limit: 10, etablissement_id: id, vue: 'ETABLISSEMENT' });
  const partenariats = usePartenariats({ page: pagePartenariats, limit: 10, etablissement_id: id, vue: 'ETABLISSEMENT' });
  useTitreBreadcrumb(etablissement?.sigle || etablissement?.nom);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-[var(--radius)]" />
      </div>
    );
  }
  if (!etablissement) {
    return (
      <EmptyState variant="error"
        icone={Building2}
        titre="Établissement introuvable"
        description="Cet établissement n'existe pas ou a été supprimé."
      />
    );
  }

  const statistiques = comparatif?.find((item) => item.etablissement_id === id);
  const cheminBase = permissions.estDecideur ? "/decideur" : "/presidence";

  // Contexte de provenance partagé par les lignes et leurs liens explicites.
  const contexteNavigation = {
    fromEstablishment: {
      id: etablissement.id,
      name: etablissement.sigle || etablissement.nom,
    },
  };

  const nbProjets = projets.data?.meta.total ?? 0;
  const nbPartenariats = partenariats.data?.meta.total ?? 0;
  const nbPartenaires = partenaires.data?.meta.total ?? 0;

  const kpis: { libelle: string; valeur: number; icone: LucideIcon; teinte: Teinte }[] = [
    { libelle: "Projets", valeur: statistiques?.projets ?? nbProjets, icone: Briefcase, teinte: "sky" },
    { libelle: "Projets actifs", valeur: statistiques?.projets_actifs ?? 0, icone: Activity, teinte: "emerald" },
    { libelle: "Partenaires", valeur: statistiques?.partenaires ?? nbPartenaires, icone: Users, teinte: "violet" },
    { libelle: "Partenariats", valeur: statistiques?.partenariats ?? nbPartenariats, icone: Link2, teinte: "amber" },
  ];

  const onglets: { cle: Onglet; libelle: string; icone: LucideIcon; compteur?: number }[] = [
    { cle: "all", libelle: "Vue d'ensemble", icone: LayoutGrid },
    { cle: "projets", libelle: "Projets", icone: Briefcase, compteur: nbProjets },
    { cle: "partenariats", libelle: "Partenariats", icone: Link2, compteur: nbPartenariats },
    { cle: "partenaires", libelle: "Partenaires", icone: Users, compteur: nbPartenaires },
  ];

  const afficher = (section: Exclude<Onglet, "all">) => onglet === "all" || onglet === section;

  return (
    <div className="w-full min-w-0">
      {/* En-tête : logo et identité, posé directement sur la page */}
      <header className="mt-6 flex flex-wrap items-center gap-5">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-black/5 bg-white shadow-sm sm:h-20 sm:w-20 dark:border-white/10 dark:bg-white/10">
          {etablissement.logo_url ? (
            <img
              src={etablissement.logo_url}
              alt=""
              className="h-full w-full rounded-2xl object-contain p-2"
            />
          ) : (
            <span className="text-xl font-bold tracking-tight text-emerald-700 sm:text-2xl dark:text-emerald-300">
              {initiales(etablissement.sigle || etablissement.nom)}
            </span>
          )}
        </div>
        <div className="min-w-[16rem] flex-1">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-slate-500 dark:text-slate-400">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Établissement
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {etablissement.nom}
          </h1>
          {etablissement.sigle ? (
            <span className="mt-2 inline-block rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
              {etablissement.sigle}
            </span>
          ) : null}
        </div>
      </header>

      {/* Audit : le GET établissement fournit aussi description et dates,
          auparavant absentes de la fiche, même lorsque le logo est affiché. */}
      <Panel className="mt-6">
        <PanelHeader titre="Informations générales" />
        <PanelBody><dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Nom">{etablissement.nom}</Champ>
          <Champ libelle="Sigle">{etablissement.sigle}</Champ>
          <Champ libelle="Description">{etablissement.description}</Champ>
          <Champ libelle="Logo">{etablissement.logo_url ? 'Renseigné (affiché dans l’en-tête)' : undefined}</Champ>
          <MetadonneesEntite entite={etablissement} />
        </dl></PanelBody>
      </Panel>

      {/* Indicateurs */}
      <section
        aria-label="Statistiques"
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {kpis.map((kpi) => {
          const Icone = kpi.icone;
          return (
            <div
              key={kpi.libelle}
              className={cn("rounded-2xl border p-4 shadow-sm bg-white dark:bg-[#0e1714]", TEINTES[kpi.teinte].carte)}
            >
              <span
                className={cn("grid h-9 w-9 place-items-center rounded-lg", TEINTES[kpi.teinte].pastille)}
                aria-hidden="true"
              >
                <Icone className="h-[18px] w-[18px]" />
              </span>
              <div className="mt-3 text-3xl font-bold tracking-tight tabular-nums">{kpi.valeur}</div>
              <div className="text-sm font-medium text-slate-600 dark:text-slate-300">{kpi.libelle}</div>
            </div>
          );
        })}
      </section>

      {/* Filtre par section */}
      <div
        role="tablist"
        aria-label="Filtrer l'affichage"
        className="mt-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-black/5 bg-white p-1.5 dark:border-white/10 dark:bg-white/[.04]"
      >
        {onglets.map((item) => {
          const actif = onglet === item.cle;
          const Icone = item.icone;
          return (
            <button
              key={item.cle}
              type="button"
              role="tab"
              aria-selected={actif}
              onClick={() => setOnglet(item.cle)}
              className={cn(
                "flex h-11 min-w-fit flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition",
                actif
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10",
              )}
            >
              <Icone className="h-4 w-4" aria-hidden="true" />
              {item.libelle}
              {item.compteur !== undefined ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                    actif
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-white/10",
                  )}
                >
                  {item.compteur}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Sections en tableaux */}
      <div className="mt-4 flex flex-col gap-4">
        {afficher("projets") ? (
          <Section
            titre="Projets"
            description="Projets de cet établissement"
            icone={Briefcase}
            teinte="sky"
            meta={projets.data?.meta}
            onChangerPage={setPageProjets}
            total={projets.data?.meta.total ?? 0}
            colonnes={["Intitulé", "Statut", "Début", "Fin"]}
            messageVide="Aucun projet pour le moment."
            lignes={(projets.data?.data ?? []).map((projet) => {
              const statut = obtenirInfoStatut(projet.statut);
              return (
                <LigneTableauCliquable
                  key={projet.id}
                  vers={`${cheminBase}/projets/${projet.id}`}
                  state={contexteNavigation}
                  libelle={`Voir ${projet.nom}`}
                  className="border-t border-black/5 dark:border-white/10"
                >
                  <td className="px-5 py-3">
                    <Link
                      to={`${cheminBase}/projets/${projet.id}`}
                      state={contexteNavigation}
                      className="font-semibold text-[var(--color-brand)] hover:underline"
                    >
                      {projet.nom}
                    </Link>
                    {projet.intitule_officiel ? (
                      <p className="text-xs text-slate-500">{projet.intitule_officiel}</p>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <StatusBadge libelle={statut.libelle} tonalite={statut.tonalite} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 tabular-nums">{formaterDate(projet.date_debut)}</td>
                  <td className="whitespace-nowrap px-5 py-3 tabular-nums">
                    {projet.date_fin_prevue ? formaterDate(projet.date_fin_prevue) : "—"}
                  </td>
                </LigneTableauCliquable>
              );
            })}
          />
        ) : null}

        {afficher("partenariats") ? (
          <Section
            titre="Partenariats"
            description="Partenariats impliquant cet établissement"
            icone={Link2}
            teinte="amber"
            meta={partenariats.data?.meta}
            onChangerPage={setPagePartenariats}
            total={partenariats.data?.meta.total ?? 0}
            colonnes={["Partenaire", "Type", "Statut", "Période"]}
            messageVide="Aucun partenariat pour le moment."
            lignes={(partenariats.data?.data ?? []).map((partenariat) => {
              const statut = obtenirInfoStatut(partenariat.statut);
              const nomsPartenaires = partenariat.partenaires.map((partenaire) => partenaire.nom).join(", ");
              return (
                <LigneTableauCliquable
                  key={partenariat.id}
                  vers={`${cheminBase}/partenaires-partenariats/partenariats/${partenariat.id}`}
                  state={contexteNavigation}
                  libelle={`Voir ${partenariat.intitule}`}
                  className="border-t border-black/5 dark:border-white/10"
                >
                  <td className="px-5 py-3">
                    <Link
                      to={`${cheminBase}/partenaires-partenariats/partenariats/${partenariat.id}`}
                      state={contexteNavigation}
                      className="font-semibold text-[var(--color-brand)] hover:underline"
                    >
                      {nomsPartenaires || partenariat.intitule}
                    </Link>
                    <p className="text-xs text-slate-500">{partenariat.intitule}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {LIBELLES_DOMAINE_PARTENARIAT[partenariat.domaine] ?? partenariat.domaine}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <StatusBadge libelle={statut.libelle} tonalite={statut.tonalite} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 tabular-nums">
                    {formaterDate(partenariat.date_debut)}
                    {" → "}
                    {partenariat.date_fin ? formaterDate(partenariat.date_fin) : "—"}
                  </td>
                </LigneTableauCliquable>
              );
            })}
          />
        ) : null}

        {afficher("partenaires") ? (
          <Section
            titre="Partenaires"
            description="Organisations partenaires de cet établissement"
            icone={Users}
            teinte="violet"
            meta={partenaires.data?.meta}
            onChangerPage={setPagePartenaires}
            total={partenaires.data?.meta.total ?? 0}
            colonnes={["Nom", "Type", "Pays"]}
            messageVide="Aucun partenaire pour le moment."
            lignes={(partenaires.data?.data ?? []).map((partenaire) => (
              <LigneTableauCliquable
                key={partenaire.id}
                vers={`${cheminBase}/partenaires-partenariats/partenaires/${partenaire.id}`}
                state={contexteNavigation}
                libelle={`Voir ${partenaire.nom}`}
                className="border-t border-black/5 dark:border-white/10"
              >
                <td className="px-5 py-3">
                  <Link
                    to={`${cheminBase}/partenaires-partenariats/partenaires/${partenaire.id}`}
                    state={contexteNavigation}
                    className="font-semibold text-[var(--color-brand)] hover:underline"
                  >
                    {partenaire.nom}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-5 py-3">{partenaire.type}</td>
                <td className="whitespace-nowrap px-5 py-3">{partenaire.pays}</td>
              </LigneTableauCliquable>
            ))}
          />
        ) : null}
      </div>
    </div>
  );
}

interface SectionProps {
  titre: string;
  description: string;
  icone: LucideIcon;
  teinte: Teinte;
  total: number;
  meta?: PageServeur<unknown>["meta"];
  onChangerPage?: (page: number) => void;
  colonnes: string[];
  messageVide: string;
  lignes: ReactNode[];
}

// Carte à en-tête + tableau. Si aucune ligne : une seule ligne d'état vide, sans action.
function Section({ titre, description, icone: Icone, teinte, total, colonnes, messageVide, lignes, meta, onChangerPage }: SectionProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-black/5 bg-white dark:border-white/10 dark:bg-white/[.04]">
      <div className="flex items-center gap-3 px-5 py-4">
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", TEINTES[teinte].pastille)} aria-hidden="true">
          <Icone className="h-[18px] w-[18px]" />
        </span>
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            {titre}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-white/10">
              {total}
            </span>
          </h2>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-white/5">
            <tr>
              {colonnes.map((colonne) => (
                <th key={colonne} scope="col" className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">
                  {colonne}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.length > 0 ? (
              lignes
            ) : (
              <tr>
                <td colSpan={colonnes.length} className="px-5 py-10 text-center">
                  <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/10">
                    <Inbox className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-medium">{messageVide}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Les éléments rattachés à cet établissement apparaîtront ici.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {meta && onChangerPage ? <TablePagination meta={meta} onChangerPage={onChangerPage} /> : null}
      <div className="border-t border-black/5 px-5 py-2.5 text-xs text-slate-500 dark:border-white/10">
        {total} résultat{total > 1 ? "s" : ""}
      </div>
    </section>
  );
}

function initiales(texte: string): string {
  const mots = texte.trim().split(/\s+/).filter(Boolean);
  if (mots.length >= 2) return `${mots[0][0]}${mots[1][0]}`.toUpperCase();
  return texte.slice(0, 2).toUpperCase();
}
