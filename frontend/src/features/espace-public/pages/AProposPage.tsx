import { PublicTitle, CollaborationInvite } from "../components/PublicUI";
export function AProposPage() {
  return (
    <>
      <PublicTitle
        titre="À propos de la plateforme"
        description="La vitrine des projets et des coopérations de l’Université de Fianarantsoa."
      />
      <div className="vt-wrap vt-section uf-about">
        <section>
          <h2>Notre mission</h2>
          <p>
            Former, chercher et agir avec le territoire, en ouvrant l’Université
            à des coopérations utiles et durables.
          </p>
        </section>
        <section>
          <h2>Un réseau ouvert sur le monde</h2>
          <p>
            Cette plateforme présente les projets, les partenaires et les
            résultats rendus publics par l’Université. Elle facilite les
            échanges entre les établissements et les organismes qui souhaitent
            construire de nouvelles collaborations.
          </p>
        </section>
      </div>
      <CollaborationInvite />
    </>
  );
}
