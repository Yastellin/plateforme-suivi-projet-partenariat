import { Link } from "react-router-dom";
import { COORDONNEES_PUBLIQUES as coord } from "@/features/espace-public/lib/coordonneesPubliques";
import { ContactPublicButton } from "@/features/espace-public/components/ContactPublic";
export function FooterPublique() {
  return (
    <footer className="vt-footer">
      <div className="vt-wrap">
        <div className="vt-footer-cols">
          <div>
            <h2>Notre mission</h2>
            <p>
              Former, chercher et agir avec le territoire, en ouvrant
              l’Université à des coopérations utiles et durables.
            </p>
          </div>
          <div>
            <h2>Annuaire des établissements</h2>
            <Link to="/etablissements">
              Découvrir les facultés et les écoles
            </Link>
            <p>
              <Link to="/partenaires">Partenaires</Link> ·{" "}
              <Link to="/partenariats">Partenariats</Link>
            </p>
            <p>
              <Link to="/a-propos">À propos de la plateforme</Link>
            </p>
          </div>
          <div>
            <h2>Nous écrire</h2>
            <p>
              Équipe Projet et Partenariat
              <br />
              Université de Fianarantsoa
            </p>
            <p>{coord.adresse}</p>
            <a href={`mailto:${coord.courriel}`}>{coord.courriel}</a>
            <br />
            <a href={`tel:${coord.telephoneLien}`}>{coord.telephone}</a>
            <p>
              <ContactPublicButton className="uf-footer-contact">
                Nous contacter
              </ContactPublicButton>
            </p>
          </div>
        </div>
        <div className="vt-legal">
          © {new Date().getFullYear()} Université de Fianarantsoa
        </div>
      </div>
    </footer>
  );
}
