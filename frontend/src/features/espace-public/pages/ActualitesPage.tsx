import { useState } from "react";
import { Link } from "react-router-dom";
import { usePublicPublications } from "../api/usePublicPublications";
import {
  PublicTitle,
  PublicState,
  PublicPagination,
  PublicMedia,
  CollaborationInvite,
} from "../components/PublicUI";
import { dateEditoriale } from "../lib/presentation";
export function ActualitesPage() {
  const [page, setPage] = useState(1);
  const query = usePublicPublications({ page, limit: 12 });
  return (
    <>
      <PublicTitle
        titre="Toutes nos Actualités"
        description="Les actualités publiques, classées de la plus récente à la plus ancienne."
      />
      <div className="vt-wrap vt-section">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!query.data?.data.length}
        >
          <ol className="uf-news-timeline">
            {query.data?.data.map((p) => (
              <li key={p.id}>
                <time dateTime={p.date_publication ?? undefined}>
                  {dateEditoriale(p.date_publication)}
                </time>
                <article>
                  <PublicMedia src={p.image_couverture_url || p.photo_url} />
                  <div>
                    <Link className="vt-link" to={`/projets/${p.projet_id}`}>
                      {p.projet?.nom}
                    </Link>
                    <h2>
                      <Link to={`/actualites/${p.id}`}>{p.titre}</Link>
                    </h2>
                    {p.description_publique && <p>{p.description_publique}</p>}
                  </div>
                </article>
              </li>
            ))}
          </ol>
          <PublicPagination
            page={page}
            pages={query.data?.meta.totalPages ?? 1}
            onChange={setPage}
          />
        </PublicState>
      </div>
      <CollaborationInvite />
    </>
  );
}
