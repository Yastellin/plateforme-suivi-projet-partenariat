import { PublicTitle } from "../components/PublicUI";
import { FormulaireContact } from "../components/FormulaireContact";
import { COORDONNEES_PUBLIQUES as coord } from "../lib/coordonneesPubliques";
export function ContactPage() {
  return (
    <>
      <PublicTitle
        titre="Contactez-nous"
        description="Vous avez une question ou souhaitez en savoir plus sur nos projets et partenariats ? N'hésitez pas à nous écrire."
      />
      <div className="vt-wrap vt-section uf-contact-page">
        <section className="uf-side-card">
          <h2>Envoyez-nous un message</h2>
          <FormulaireContact />
        </section>
        <aside>
          <h2>Adresse</h2>
          <p>{coord.adresse}</p>
          <h2>Email</h2>
          <p>
            <a className="vt-link" href={`mailto:${coord.courriel}`}>
              {coord.courriel}
            </a>
          </p>
          <h2>Téléphone</h2>
          <p>
            <a className="vt-link" href={`tel:${coord.telephoneLien}`}>
              {coord.telephone}
            </a>
          </p>
          <h2>Horaires</h2>
          <p>Lundi — Vendredi : 08h00 — 16h30</p>
        </aside>
      </div>
    </>
  );
}
