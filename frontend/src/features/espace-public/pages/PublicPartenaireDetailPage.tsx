import { Link, useParams } from "react-router-dom";
import {
  usePublicTousPartenaires,
  usePublicPartenariatsPublies,
  usePublicProjetsPublies,
} from "../api/usePublicDonneesDetail";
import {
  PublicState,
  ProjectCard,
  Identity,
  CollaborationInvite,
} from "../components/PublicUI";
import { libeller } from "../lib/presentation";
import { FilAriane } from "../components/FilAriane";
import { ContactPublicButton } from "../components/ContactPublic";
import { PartageSocial } from "../components/PartageSocial";
import { PageIntrouvable } from "../components/PageIntrouvable";
export function PublicPartenaireDetailPage() {
  const { id } = useParams();
  const query = usePublicTousPartenaires();
  const projets = usePublicProjetsPublies();
  const accords = usePublicPartenariatsPublies();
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
        titre="Partenaire introuvable"
        description="Ce partenaire n’existe pas ou a été retiré."
      />
    );
  const lies =
    projets.data?.filter((j) => j.partenaires.some((r) => r.id === p.id)) ?? [];
  const cooperations =
    accords.data?.filter((a) => a.partenaires.some((r) => r.id === p.id)) ?? [];
  const siteValide = p.site_web && /^https?:\/\//i.test(p.site_web);
  return (
    <>
      <article className="vt-wrap uf-detail">
        <FilAriane
          etapes={[
            { libelle: "Accueil", to: "/" },
            { libelle: "Partenaires", to: "/partenaires" },
            { libelle: p.nom },
          ]}
        />
        <header>
          <Identity nom={p.nom} logo={p.logo_url} />
          <h1>{p.nom}</h1>
          <p className="uf-intro">
            {libeller(p.type)} · {p.pays}
          </p>
        </header>
        <div className="uf-detail-columns">
          <div>
            {p.description && (
              <section>
                <h2>À propos</h2>
                <p className="uf-prose">{p.description}</p>
              </section>
            )}
            <section>
              <h2>Projets associés</h2>
              <PublicState
                loading={projets.isLoading}
                error={projets.isError}
                retry={projets.refetch}
                empty={!lies.length}
              >
                <div className="uf-news-related">
                  {lies.map((j) => (
                    <ProjectCard key={j.id} projet={j} />
                  ))}
                </div>
              </PublicState>
            </section>
            <section>
              <h2>Coopérations associées</h2>
              <PublicState
                loading={accords.isLoading}
                error={accords.isError}
                retry={accords.refetch}
                empty={!cooperations.length}
              >
                <ul>
                  {cooperations.map((a) => (
                    <li key={a.id}>
                      <Link className="vt-link" to={`/partenariats/${a.id}`}>
                        {a.intitule}
                      </Link>
                    </li>
                  ))}
                </ul>
              </PublicState>
            </section>
          </div>
          <aside>
            <div className="uf-side-card">
              <h2>Informations clés</h2>
              <p>{p.pays}</p>
              <p>{libeller(p.type)}</p>
              {siteValide && (
                <p>
                  <a
                    className="vt-link"
                    href={p.site_web!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visiter le site (nouvel onglet)
                  </a>
                </p>
              )}
              <ContactPublicButton sujet={`Collaborer avec : ${p.nom}`}>
                Proposer une collaboration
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
