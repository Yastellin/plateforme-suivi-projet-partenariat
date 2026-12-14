import { useState } from "react";
import { Link } from "react-router-dom";
import type { PartenariatPublic } from "../api/usePublicDonneesDetail";
import { ContactPublicButton } from "./ContactPublic";

export function CooperationDetails({
  partenariat: p,
}: {
  partenariat: PartenariatPublic;
}) {
  return (
    <div className="uf-cooperation-content">
      <span className="vt-badge">{p.domaine}</span>
      <h2>{p.intitule}</h2>
      {p.objet && <p>{p.objet}</p>}
      <div className="uf-relations">
        <section>
          <h3>Établissements</h3>
          <ul>
            {p.etablissements.map((e) => (
              <li key={e.id}>
                {e.nom}
                {e.sigle ? ` (${e.sigle})` : ""}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Partenaires</h3>
          <ul>
            {p.partenaires.map((p) => (
              <li key={p.id}>
                <Link className="vt-link" to={`/partenaires/${p.id}`}>
                  {p.nom}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ContactPublicButton
        sujet={`Coopération : ${p.intitule}`}
        className="vt-link"
      >
        Parlons de cette coopération
      </ContactPublicButton>
    </div>
  );
}
export function CooperationExplorer({
  partenariats,
}: {
  partenariats: PartenariatPublic[];
}) {
  const [selection, setSelection] = useState<string | null>(null);
  const choisi =
    partenariats.find((p) => p.id === selection) ?? partenariats[0];
  if (!choisi) return null;
  return (
    <div className="uf-explorer">
      <div
        role="group"
        aria-label="Choisir une coopération"
        className="uf-cooperation-choices"
      >
        {partenariats.map((p) => (
          <button
            type="button"
            key={p.id}
            aria-pressed={p.id === choisi.id}
            onClick={() => {
              setSelection(p.id);
              console.log("[partenariats] coopération sélectionnée");
            }}
          >
            <strong>{p.intitule}</strong>
            <small>{p.domaine}</small>
          </button>
        ))}
      </div>
      <CooperationDetails partenariat={choisi} />
    </div>
  );
}
export function CooperationGraph({
  partenariats,
}: {
  partenariats: PartenariatPublic[];
}) {
  const [actif, setActif] = useState<string | null>(null);
  const etablissements = [
    ...new Map(
      partenariats.flatMap((p) => p.etablissements).map((e) => [e.id, e]),
    ).values(),
  ];
  const partenaires = [
    ...new Map(
      partenariats.flatMap((p) => p.partenaires).map((e) => [e.id, e]),
    ).values(),
  ];
  const liens = partenariats.flatMap((p) =>
    p.etablissements.flatMap((e) =>
      p.partenaires.map((r) => ({
        a: `e-${e.id}`,
        b: `p-${r.id}`,
        titre: p.intitule,
        key: `${p.id}-${e.id}-${r.id}`,
        y1: etablissements.findIndex((i) => i.id === e.id) * 90 + 50,
        y2: partenaires.findIndex((i) => i.id === r.id) * 90 + 50,
      })),
    ),
  );
  const height =
    Math.max(etablissements.length, partenaires.length, 1) * 90 + 15;
  return (
    <div className="uf-graph-container">
      <p>
        Survolez ou sélectionnez un organisme pour suivre ses liens. Le schéma
        se parcourt aussi au clavier.
      </p>
      <div
        className="uf-graph-scroll"
        tabIndex={0}
        role="region"
        aria-label="Schéma des liens, défilement horizontal"
      >
        <svg
          viewBox={`0 0 1000 ${height}`}
          role="group"
          aria-label="Liens entre établissements et partenaires"
          className="uf-graph"
        >
          {liens.map((l) => (
            <path
              key={l.key}
              d={`M330 ${l.y1} C500 ${l.y1} 500 ${l.y2} 670 ${l.y2}`}
              className={
                actif
                  ? actif === l.a || actif === l.b
                    ? "uf-edge-active"
                    : "uf-edge-muted"
                  : ""
              }
            >
              <title>{l.titre}</title>
            </path>
          ))}
          {[
            ...etablissements.map((e, i) => ({
              id: `e-${e.id}`,
              nom: e.nom,
              x: 0,
              y: i * 90 + 20,
            })),
            ...partenaires.map((p, i) => ({
              id: `p-${p.id}`,
              nom: p.nom,
              x: 670,
              y: i * 90 + 20,
            })),
          ].map((n) => (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={n.nom}
              aria-pressed={actif === n.id}
              onMouseEnter={() => setActif(n.id)}
              onMouseLeave={() => setActif(null)}
              onFocus={() => setActif(n.id)}
              onBlur={() => setActif(null)}
              onClick={() => setActif(actif === n.id ? null : n.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActif(actif === n.id ? null : n.id);
                }
                if (e.key === "Escape") setActif(null);
              }}
            >
              <rect x={n.x} y={n.y} width="330" height="60" rx="2" />
              <foreignObject x={n.x + 12} y={n.y + 6} width="306" height="48">
                <div className="uf-graph-label">{n.nom}</div>
              </foreignObject>
            </g>
          ))}
        </svg>
      </div>
      {!liens.length && <p>Aucun lien public disponible pour ce schéma.</p>}
    </div>
  );
}
