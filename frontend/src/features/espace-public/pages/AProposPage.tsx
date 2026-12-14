import { PublicTitle, CollaborationInvite } from "../components/PublicUI";
export function AProposPage() {
  return (
    <>
      <PublicTitle
        titre="À propos de la plateforme"
        description="La plateforme centralisée de suivi des projets et partenariats de l'Université de Fianarantsoa, conçue pour garantir la transparence et l'efficacité de la coopération universitaire."
      />
      <div className="vt-wrap vt-section uf-about">
        <section>
          <h2>Notre mission</h2>
          <p>
            Centraliser et optimiser la gestion des partenariats, projets,
            conventions et cotutelles de thèse au sein de l'Université de
            Fianarantsoa, en offrant un outil unique et transparent à toutes les
            parties prenantes.
          </p>
        </section>
        <section>
          <h2>Notre vision</h2>
          <p>
            Devenir la référence en matière de suivi numérique des partenariats
            universitaires à Madagascar, en favorisant la collaboration
            inter-établissement et la diffusion des résultats de recherche.
          </p>
        </section>
      </div>
      <section className="vt-wrap vt-section uf-about">
        <h2>Nos valeurs</h2>
        <div>
          <h3>Collaboration</h3>
          <p>
            Nous croyons en la force du travail conjoint entre établissements,
            partenaires et décideurs.
          </p>
        </div>
        <div>
          <h3>Transparence</h3>
          <p>
            Chaque étape du suivi est visible et traçable, de la soumission à la
            publication des résultats.
          </p>
        </div>
        <div>
          <h3>Excellence</h3>
          <p>
            Nous visons des standards élevés dans la gestion des projets et la
            qualité des conventions.
          </p>
        </div>
      </section>
      <CollaborationInvite />
    </>
  );
}
