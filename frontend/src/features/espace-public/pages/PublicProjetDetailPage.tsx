import { Link, useParams } from "react-router-dom";
import { usePublicProjetsPublies } from "../api/usePublicDonneesDetail";
import { usePublicPublications } from "../api/usePublicPublications";
import {
  PublicState,
  PublicMedia,
  NewsCard,
  CollaborationInvite,
} from "../components/PublicUI";
import { FilAriane } from "../components/FilAriane";
import { ContactPublicButton } from "../components/ContactPublic";
import { PartageSocial } from "../components/PartageSocial";
import { PageIntrouvable } from "../components/PageIntrouvable";
export function PublicProjetDetailPage() {
  const { id } = useParams();
  const query = usePublicProjetsPublies();
  const news = usePublicPublications({ projet_id: id, limit: 100 });
  const p = query.data?.find((p) => p.id === id);
  if (query.isLoading || query.isError)
    return (
      <div className="vt-wrap vt-section">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
        />
      </div>
    );
  if (!p)
    return (
      <PageIntrouvable
        titre="Projet introuvable"
        description="Ce projet n’existe pas ou a été retiré."
      />
    );
  const publications = (news.data?.data ?? []).filter(
    (n) => n.projet_id === p.id,
  );
  const photos = publications
    .flatMap((n) => n.photos ?? [])
    .sort((a, b) => a.ordre - b.ordre);
  return (
    <>
      <article className="vt-wrap uf-detail">
        <FilAriane
          etapes={[
            { libelle: "Accueil", to: "/" },
            { libelle: "Projets", to: "/projets" },
            { libelle: p.nom },
          ]}
        />
        <header>
          <h1>{p.nom}</h1>
          {p.intitule_officiel && p.intitule_officiel !== p.nom && (
            <p className="uf-intro">{p.intitule_officiel}</p>
          )}
        </header>
        <PublicMedia
          className="uf-detail-cover"
          src={
            p.image_couverture_url ||
            publications.find((n) => n.image_couverture_url)
              ?.image_couverture_url
          }
        />
        <div className="uf-detail-columns">
          <div>
            <section>
              <h2>Le projet</h2>
              <p className="uf-prose">
                {p.description ||
                  "Aucun contenu complémentaire n’est publié pour ce projet."}
              </p>
            </section>
            {photos.length > 0 && (
              <section>
                <h2>En images</h2>
                <div className="uf-gallery">
                  {photos.map((photo) => (
                    <PublicMedia
                      key={photo.id}
                      src={photo.url_fichier}
                      legende={photo.legende}
                    />
                  ))}
                </div>
              </section>
            )}
            {news.isError && (
              <p role="alert">
                Les actualités et photos associées sont momentanément
                indisponibles.
              </p>
            )}
            {publications.length > 0 && (
              <section>
                <h2>Actualités liées</h2>
                <div className="uf-news-related">
                  {publications.map((n) => (
                    <NewsCard key={n.id} publication={n} />
                  ))}
                </div>
              </section>
            )}
          </div>
          <aside aria-label="Informations sur le projet">
            <div className="uf-side-card">
              <h2>Établissement porteur</h2>
              <p>
                {p.etablissement?.nom || p.etablissement_nom || "Non précisé"}
              </p>
              <h2>Partenaires</h2>
              <ul>
                {p.partenaires.map((r) => (
                  <li key={r.id}>
                    <Link className="vt-link" to={`/partenaires/${r.id}`}>
                      {r.nom}
                    </Link>
                  </li>
                ))}
              </ul>
              <ContactPublicButton
                sujet={`Collaborer sur le projet : ${p.nom}`}
              >
                Collaborer sur ce projet
              </ContactPublicButton>
            </div>
            <PartageSocial />
          </aside>
        </div>
      </article>
      <CollaborationInvite />
    </>
  );
}
