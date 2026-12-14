import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type {
  PartenairePublic,
  ProjetPublic,
  PublicationPublique,
} from "@/types/api";
import type { PartenariatPublic } from "../api/usePublicDonneesDetail";
import { PartnerCard, ProjectCard, NewsCard } from "./PublicUI";

export function CarteStandard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
export const CarteMiseEnAvant = CarteStandard;
export function CartePartenaire({
  partenaire,
}: {
  partenaire: PartenairePublic;
  className?: string;
}) {
  return <PartnerCard partenaire={partenaire} />;
}
export function CarteProjet({
  projet,
}: {
  projet: ProjetPublic;
  className?: string;
  lien?: string;
}) {
  return <ProjectCard projet={projet} />;
}
export function CarteProjetTimeCard({
  projet,
}: {
  projet: ProjetPublic;
  className?: string;
  lien?: string;
  variante?: "accueil" | "liste";
}) {
  return <ProjectCard projet={projet} />;
}
export function CartePublication({
  publication,
}: {
  publication: PublicationPublique;
  className?: string;
  lien?: string;
}) {
  return <NewsCard publication={publication} />;
}
export function CartePartenariat({
  partenariat: p,
  className = "",
}: {
  partenariat: PartenariatPublic;
  className?: string;
}) {
  return (
    <article className={`uf-card ${className}`}>
      <div className="uf-card-body">
        <span className="vt-badge">{p.domaine}</span>
        <h3>
          <Link to={`/partenariats/${p.id}`}>{p.intitule}</Link>
        </h3>
        {p.objet && <p>{p.objet}</p>}
        <ul>
          {p.etablissements.map((e) => (
            <li key={e.id}>{e.sigle || e.nom}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
export const CartePartenariatTimeline = CartePartenariat;
