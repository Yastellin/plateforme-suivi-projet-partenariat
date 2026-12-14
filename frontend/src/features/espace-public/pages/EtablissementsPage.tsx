import { useState } from "react";
import { Link } from "react-router-dom";
import { usePublicEtablissements } from "../api/usePublicEtablissements";
import { usePublicProjetsPublies } from "../api/usePublicDonneesDetail";
import {
  PublicTitle,
  PublicState,
  PublicPagination,
  CollaborationInvite,
} from "../components/PublicUI";
export function EtablissementsPage() {
  const [page, setPage] = useState(1);
  const query = usePublicEtablissements({ page, limit: 20 });
  const projets = usePublicProjetsPublies();
  return (
    <>
      <PublicTitle
        titre="Établissements membres"
        description="Découvrez les établissements de l'Université de Fianarantsoa et leurs domaines de compétence."
      />
      <div className="vt-wrap vt-section">
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!query.data?.data?.length}
        >
          <div className="uf-establishment-bands">
            {query.data?.data.map((e) => (
              <article className="uf-establishment-band" key={e.id}>
                <strong className="uf-sigle">
                  {e.sigle || e.nom.slice(0, 2)}
                </strong>
                <div>
                  <h2>{e.nom}</h2>
                  {e.description && <p>{e.description}</p>}
                </div>
                <div>
                  {projets.isError ? (
                    <p>
                      Les projets associés sont momentanément indisponibles.
                    </p>
                  ) : projets.isLoading ? (
                    <p>Chargement des projets…</p>
                  ) : projets.data?.some(
                      (p) => p.etablissement?.id === e.id,
                    ) ? (
                    projets.data
                      .filter((p) => p.etablissement?.id === e.id)
                      .map((p) => (
                        <Link
                          className="vt-link"
                          to={`/projets/${p.id}`}
                          key={p.id}
                        >
                          {p.nom}
                        </Link>
                      ))
                  ) : (
                    <p>Aucun projet publié pour le moment.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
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
