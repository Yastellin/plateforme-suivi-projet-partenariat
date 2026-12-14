import { Link, useParams } from "react-router-dom";
import { usePublicPublicationDetail } from "../api/usePublicPublications";
import {
  PublicState,
  PublicMedia,
  CollaborationInvite,
} from "../components/PublicUI";
import { dateEditoriale } from "../lib/presentation";
import { FilAriane } from "../components/FilAriane";
import { PageIntrouvable } from "../components/PageIntrouvable";
import { PartageSocial } from "../components/PartageSocial";
export function PublicationDetailPage() {
  const { id } = useParams();
  const query = usePublicPublicationDetail(id);
  const p = query.data;
  if (query.isLoading)
    return (
      <div className="vt-wrap vt-section">
        <PublicState loading />
      </div>
    );
  if (query.isError && (query.error as { status?: number })?.status !== 404)
    return (
      <div className="vt-wrap vt-section">
        <PublicState error retry={query.refetch} />
      </div>
    );
  if (!p)
    return (
      <PageIntrouvable
        titre="Publication introuvable"
        description="Cette publication n’existe pas ou a été retirée."
      />
    );
  return (
    <>
      <article className="vt-wrap uf-detail">
        <FilAriane
          etapes={[
            { libelle: "Accueil", to: "/" },
            { libelle: "Actualités", to: "/actualites" },
            { libelle: p.titre },
          ]}
        />
        <header>
          {p.date_publication && (
            <time dateTime={p.date_publication}>
              {dateEditoriale(p.date_publication)}
            </time>
          )}
          <h1>{p.titre}</h1>
        </header>
        <PublicMedia src={p.image_couverture_url} className="uf-detail-cover" />
        <div className="uf-detail-columns">
          <div>
            {p.description_publique && (
              <section>
                <h2>Le projet en action</h2>
                <p className="uf-prose">{p.description_publique}</p>
              </section>
            )}
            {p.resultats && (
              <section>
                <h2>Résultats obtenus</h2>
                <p className="uf-prose">{p.resultats}</p>
              </section>
            )}
            {!!p.photos?.length && (
              <section>
                <h2>En images</h2>
                <div className="uf-gallery">
                  {[...p.photos]
                    .sort((a, b) => a.ordre - b.ordre)
                    .map((photo) => (
                      <PublicMedia
                        key={photo.id}
                        src={photo.url_fichier}
                        legende={photo.legende}
                      />
                    ))}
                </div>
              </section>
            )}
          </div>
          <aside>
            <div className="uf-side-card">
              <h2>Projet associé</h2>
              <Link className="vt-link" to={`/projets/${p.projet_id}`}>
                {p.projet?.nom}
              </Link>
              <p>{p.projet?.etablissement?.nom}</p>
            </div>
            <PartageSocial />
          </aside>
        </div>
      </article>
      <CollaborationInvite />
    </>
  );
}
