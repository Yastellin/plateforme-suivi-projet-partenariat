import { useState } from "react";
import { Link } from "react-router-dom";
import { usePublicAccueil } from "../api/usePublicAccueil";
import { usePublicPartenariatsPublies } from "../api/usePublicDonneesDetail";
import {
  PublicSection,
  PublicState,
  ProjectCard,
  NewsCard,
  CollaborationInvite,
} from "../components/PublicUI";
import { ContactPublicButton } from "../components/ContactPublic";
import { PartnerCarousel } from "../components/PartnerCarousel";
import { CooperationDetails } from "../components/CooperationExplorer";
import { CompteurAnime } from "../components/CompteurAnime";

export function AccueilPage() {
  const query = usePublicAccueil();
  const cooperations = usePublicPartenariatsPublies();
  const data = query.data;
  const [photoChargee, setPhotoChargee] = useState(false);
  const photo = import.meta.env.VITE_UF_HERO_IMAGE as string | undefined;
  const rows = [
    [
      data?.compteurs?.nombre_etablissements,
      "établissements",
      data?.etablissements_a_la_une?.map((e) => e.sigle || e.nom).join(", "),
      "/etablissements",
    ],
    [
      data?.compteurs?.nombre_partenaires,
      "partenaires",
      [
        ...new Set(
          data?.partenaires_a_la_une?.map((p) =>
            p.type.replaceAll("_", " ").toLocaleLowerCase("fr"),
          ),
        ),
      ].join(", "),
      "/partenaires",
    ],
    [
      data?.compteurs?.nombre_projets_actifs,
      "projets actifs",
      [
        ...new Set(
          data?.projets_a_la_une?.map((p) => p.domaine).filter(Boolean),
        ),
      ].join(", "),
      "/projets",
    ],
    [
      data?.compteurs?.nombre_pays_partenaires,
      "pays partenaires",
      [...new Set(data?.partenaires_a_la_une?.map((p) => p.pays))].join(", "),
      "/partenaires",
    ],
  ] as const;
  return (
    <>
      <section
        className={`uf-hero ${photo && photoChargee ? "uf-hero-photo" : ""}`}
      >
        {photo && (
          <img
            className="uf-hero-photo-media"
            src={photo}
            alt=""
            fetchPriority="high"
            onLoad={() => setPhotoChargee(true)}
            onError={() => setPhotoChargee(false)}
          />
        )}
        <div>
          <h1>Des Hautes Terres, nous cherchons avec le monde</h1>
          <p>
            L’Université relie ses facultés et ses écoles à des partenaires de
            recherche, de formation et de terrain.
          </p>
          <div className="uf-actions">
            <Link to="/projets" className="vt-btn uf-btn-gold">
              Explorer les projets
            </Link>
            <ContactPublicButton className="vt-btn">
              Devenir partenaire
            </ContactPublicButton>
          </div>
        </div>
      </section>
      <section
        className="vt-wrap uf-stats"
        aria-label="Chiffres clés de l’Université"
      >
        <dl>
          {rows.map(([n, label, detail, href]) => (
            <div key={label}>
              <dt>
                <Link to={href}>{label}</Link>
              </dt>
              <dd>
                {typeof n === "number" ? <CompteurAnime valeur={n} /> : "–"}
              </dd>
              <dd className="uf-stat-detail">
                {query.isLoading
                  ? "Chargement…"
                  : detail ||
                    "Consultez les informations publiques dans cette rubrique."}
              </dd>
            </div>
          ))}
        </dl>
        {query.isError && (
          <p role="alert">Les chiffres sont momentanément indisponibles.</p>
        )}
      </section>
      <PublicSection titre="Dernières actualités" lien="/actualites">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!data?.dernieres_publications?.length}
        >
          <div className="uf-news-mosaic">
            {data?.dernieres_publications?.slice(0, 3).map((p) => (
              <NewsCard key={p.id} publication={p} />
            ))}
          </div>
        </PublicState>
      </PublicSection>
      <PublicSection titre="Projets à découvrir" lien="/projets">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!data?.projets_a_la_une?.length}
        >
          <div className="uf-featured-projects">
            {data?.projets_a_la_une?.slice(0, 3).map((p) => (
              <ProjectCard key={p.id} projet={p} />
            ))}
          </div>
        </PublicState>
      </PublicSection>
      <section className="vt-wrap vt-section uf-cooperation-home">
        <div>
          <h2>Coopérations en cours</h2>
          <p>
            Dépliez une coopération pour voir son objet et les organismes
            associés.
          </p>
          <Link to="/partenariats" className="vt-link">
            Tous les partenariats
          </Link>
        </div>
        <PublicState
          loading={cooperations.isLoading}
          error={cooperations.isError}
          retry={cooperations.refetch}
          empty={!cooperations.data?.length}
        >
          <div>
            {cooperations.data?.slice(0, 3).map((p) => (
              <details className="uf-accordion" key={p.id}>
                <summary>{p.intitule}</summary>
                <CooperationDetails partenariat={p} />
              </details>
            ))}
          </div>
        </PublicState>
      </section>
      <PartnerCarousel partenaires={data?.partenaires_a_la_une ?? []} />
      <CollaborationInvite />
    </>
  );
}
