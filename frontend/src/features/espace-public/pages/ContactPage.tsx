import { PublicTitle } from "../components/PublicUI";
import { FormulaireContact } from "../components/FormulaireContact";
import { COORDONNEES_PUBLIQUES as coord } from "../lib/coordonneesPubliques";
export function ContactPage() {
  return (
    <>
      <PublicTitle
        titre="Contactez-nous"
        description="Une question, une idée ou une proposition de collaboration ? Écrivez à notre équipe."
      />
      <div className="vt-wrap vt-section uf-contact-page">
        <section className="uf-side-card">
          <h2>Envoyez-nous un message</h2>
          <FormulaireContact />
        </section>
        <aside>
          <h2>Équipe Projet et Partenariat</h2>
          <p>{coord.adresse}</p>
          <p>
            <a className="vt-link" href={`mailto:${coord.courriel}`}>
              {coord.courriel}
            </a>
          </p>
          <p>
            <a className="vt-link" href={`tel:${coord.telephoneLien}`}>
              {coord.telephone}
            </a>
          </p>
        </aside>
      </div>
    </>
  );
}
