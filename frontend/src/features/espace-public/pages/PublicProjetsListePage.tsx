import { useState } from "react";
import { usePublicProjetsPublies } from "../api/usePublicDonneesDetail";
import {
  PublicTitle,
  PublicState,
  ViewSwitch,
  PublicPagination,
  ProjectCard,
  CollaborationInvite,
} from "../components/PublicUI";
import { normaliser, libeller } from "../lib/presentation";
export function PublicProjetsListePage() {
  const query = usePublicProjetsPublies();
  const [recherche, setRecherche] = useState("");
  const [domaine, setDomaine] = useState("");
  const [mode, setMode] = useState<"cartes" | "liste">("cartes");
  const [page, setPage] = useState(1);
  const projets = query.data ?? [];
  const domaines = [
    ...new Set(projets.map((p) => p.domaine).filter((d): d is string => !!d)),
  ].sort();
  const visibles = projets.filter(
    (p) =>
      (!domaine || p.domaine === domaine) &&
      normaliser(
        `${p.nom} ${p.intitule_officiel ?? ""} ${p.description ?? ""} ${p.etablissement?.nom ?? ""}`,
      ).includes(normaliser(recherche.trim())),
  );
  const pages = Math.ceil(visibles.length / 9),
    current = Math.min(page, pages || 1);
  return (
    <>
      <PublicTitle
        titre="Tous nos Projets"
        description="Explorez les projets publics de l'université, leurs domaines et leurs établissements partenaires."
      />
      <div className="vt-wrap vt-section">
        <div className="uf-toolbar">
          <div
            className="uf-filters"
            role="group"
            aria-label="Filtrer par domaine"
          >
            {["", ...domaines].map((d) => (
              <button
                className="uf-chip"
                type="button"
                key={d}
                aria-pressed={domaine === d}
                onClick={() => {
                  setDomaine(d);
                  setPage(1);
                  console.log("[projets] filtre de domaine modifié");
                }}
              >
                {d ? libeller(d) : "Tous"}
              </button>
            ))}
          </div>
          <label className="uf-search">
            <span className="sr-only">Rechercher un projet</span>
            <input
              type="search"
              placeholder="Rechercher un projet"
              value={recherche}
              onChange={(e) => {
                setRecherche(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <ViewSwitch
            value={mode}
            onChange={setMode}
            options={[
              ["cartes", "Cartes"],
              ["liste", "Liste"],
            ]}
          />
        </div>
        {!query.isError && !query.isLoading && (
          <p role="status" className="uf-result-count">
            {visibles.length} projet{visibles.length > 1 ? "s" : ""} affiché
            {visibles.length > 1 ? "s" : ""}
          </p>
        )}
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!visibles.length}
        >
          <div
            className={mode === "liste" ? "uf-directory" : "uf-project-grid"}
          >
            {visibles.slice((current - 1) * 9, current * 9).map((p) => (
              <ProjectCard key={p.id} projet={p} />
            ))}
          </div>
          <PublicPagination page={current} pages={pages} onChange={setPage} />
        </PublicState>
      </div>
      <CollaborationInvite />
    </>
  );
}
