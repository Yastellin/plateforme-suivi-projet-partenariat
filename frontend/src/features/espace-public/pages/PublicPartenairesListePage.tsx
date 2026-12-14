import { useState } from "react";
import { usePublicTousPartenaires } from "../api/usePublicDonneesDetail";
import {
  PublicTitle,
  PublicState,
  ViewSwitch,
  PublicPagination,
  PartnerCard,
  CollaborationInvite,
} from "../components/PublicUI";
import { libeller, normaliser } from "../lib/presentation";
export function PublicPartenairesListePage() {
  const query = usePublicTousPartenaires();
  const [type, setType] = useState("");
  const [recherche, setRecherche] = useState("");
  const [pays, setPays] = useState("");
  const [mode, setMode] = useState<"cartes" | "annuaire">("cartes");
  const [page, setPage] = useState(1);
  const partenaires = query.data ?? [];
  const countries = Object.entries(
    partenaires.reduce<Record<string, number>>((acc, p) => {
      acc[p.pays || "Non précisé"] = (acc[p.pays || "Non précisé"] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  const max = Math.max(1, ...countries.map((c) => c[1]));
  const types = [...new Set(partenaires.map((p) => p.type))].sort();
  const visibles = partenaires.filter(
    (p) =>
      (!type || p.type === type) &&
      (!pays || p.pays === pays) &&
      normaliser(`${p.nom} ${p.pays} ${p.type}`).includes(
        normaliser(recherche.trim()),
      ),
  );
  const pages = Math.ceil(visibles.length / 12),
    current = Math.min(page, pages || 1);
  return (
    <>
      <PublicTitle
        titre="Tous nos Partenaires"
        description="Les entreprises, institutions et universités qui collaborent avec l'Université de Fianarantsoa."
      />
      <div className="vt-wrap vt-section">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!partenaires.length}
        >
          <section className="uf-countries" aria-labelledby="pays-titre">
            <h2 id="pays-titre">Répartition par pays</h2>
            <ul>
              {countries.map(([p, n]) => (
                <li key={p}>
                  <button
                    type="button"
                    aria-pressed={pays === p}
                    onClick={() => {
                      setPays(pays === p ? "" : p);
                      setPage(1);
                    }}
                  >
                    <span>{p}</span>
                    <span className="uf-country-bar">
                      <i style={{ width: `${(n / max) * 100}%` }} />
                    </span>
                    <strong>{n}</strong>
                  </button>
                </li>
              ))}
            </ul>
            {pays && (
              <button
                className="vt-link"
                type="button"
                onClick={() => setPays("")}
              >
                Tous les pays
              </button>
            )}
          </section>
          <div className="uf-toolbar">
            <div
              className="uf-filters"
              role="group"
              aria-label="Filtrer par type"
            >
              {["", ...types].map((t) => (
                <button
                  className="uf-chip"
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => {
                    setType(t);
                    setPage(1);
                    console.log("[partenaires] filtre de type modifié");
                  }}
                >
                  {t ? libeller(t) : "Tous"}
                </button>
              ))}
            </div>
            <label className="uf-search">
              <span className="sr-only">Rechercher un partenaire</span>
              <input
                type="search"
                value={recherche}
                placeholder="Rechercher un partenaire"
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
                ["annuaire", "Annuaire"],
              ]}
            />
          </div>
          <p role="status" className="uf-result-count">
            {visibles.length} partenaire(s)
          </p>
          <PublicState empty={!visibles.length}>
            <div
              className={mode === "cartes" ? "uf-partner-grid" : "uf-directory"}
            >
              {visibles.slice((current - 1) * 12, current * 12).map((p) => (
                <PartnerCard key={p.id} partenaire={p} />
              ))}
            </div>
            <PublicPagination page={current} pages={pages} onChange={setPage} />
          </PublicState>
        </PublicState>
      </div>
      <CollaborationInvite />
    </>
  );
}
