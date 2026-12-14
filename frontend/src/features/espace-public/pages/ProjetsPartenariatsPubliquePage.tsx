import { Link } from "react-router-dom";
import { PublicTitle } from "../components/PublicUI";
export function ProjetsPartenariatsPubliquePage() {
  return (
    <>
      <PublicTitle
        titre="Projets et coopérations"
        description="Explorez l’écosystème de l’Université de Fianarantsoa."
      />
      <nav
        className="vt-wrap vt-section uf-ecosystem-links"
        aria-label="Explorer l’écosystème"
      >
        {[
          ["/projets", "Projets"],
          ["/partenariats", "Partenariats"],
          ["/partenaires", "Partenaires"],
          ["/actualites", "Actualités"],
        ].map(([url, label]) => (
          <Link key={url} to={url} className="uf-card">
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
