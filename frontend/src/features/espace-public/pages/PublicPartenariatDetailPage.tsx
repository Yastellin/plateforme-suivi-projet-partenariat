import { useParams } from "react-router-dom";
import { usePublicPartenariatsPublies } from "../api/usePublicDonneesDetail";
import { PublicState, CollaborationInvite } from "../components/PublicUI";
import { FilAriane } from "../components/FilAriane";
import { CooperationDetails } from "../components/CooperationExplorer";
import { PageIntrouvable } from "../components/PageIntrouvable";
export function PublicPartenariatDetailPage() {
  const { id } = useParams();
  const query = usePublicPartenariatsPublies();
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
        titre="Partenariat introuvable"
        description="Ce partenariat n’existe pas ou a été retiré."
      />
    );
  return (
    <>
      <article className="vt-wrap uf-detail">
        <FilAriane
          etapes={[
            { libelle: "Accueil", to: "/" },
            { libelle: "Partenariats", to: "/partenariats" },
            { libelle: p.intitule },
          ]}
        />
        <header>
          <h1>{p.intitule}</h1>
        </header>
        <CooperationDetails partenariat={p} />
      </article>
      <CollaborationInvite />
    </>
  );
}
