import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type {
  ProjetPublic,
  PublicationPublique,
  PartenairePublic,
} from "@/types/api";
import { ContactPublicButton } from "./ContactPublic";
import { ImageMedia } from "@/components/shared/ImageMedia";
import { resoudreUrlsFichier } from "@/lib/url";

import { dateEditoriale, libeller } from "../lib/presentation";
export function PublicTitle({
  titre,
  description,
}: {
  titre: string;
  description: string;
}) {
  return (
    <header className="vt-wrap uf-page-title">
      <h1>{titre}</h1>
      <p>{description}</p>
    </header>
  );
}
export function PublicSection({
  titre,
  lien,
  libelleLien = "Tout découvrir",
  description,
  children,
  className = "",
}: {
  titre: string;
  lien?: string;
  libelleLien?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`vt-wrap vt-section ${className}`}>
      <div className="uf-section-heading">
        <div>
          <h2>{titre}</h2>
          {description && <p>{description}</p>}
        </div>
        {lien && (
          <Link className="vt-link" to={lien}>
            {libelleLien} <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
export function PublicState({
  loading,
  error,
  empty,
  retry,
  children,
}: {
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  retry?: () => unknown;
  children?: ReactNode;
}) {
  if (loading)
    return (
      <div className="uf-state" role="status" aria-busy="true">
        Chargement des informations…
      </div>
    );
  if (error)
    return (
      <div className="uf-state" role="alert">
        <h2>Les informations n’ont pas pu être chargées</h2>
        <p>Vérifiez votre connexion puis réessayez.</p>
        {retry && (
          <button type="button" className="vt-btn" onClick={retry}>
            Réessayer
          </button>
        )}
      </div>
    );
  if (empty)
    return (
      <div className="uf-state">
        <h2>Aucun contenu disponible</h2>
        <p>Aucun résultat ne correspond à cette sélection.</p>
      </div>
    );
  return children;
}
export function ViewSwitch<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: [T, string][];
}) {
  return (
    <div className="uf-switch" role="group" aria-label="Mode d’affichage">
      {options.map(([key, label]) => (
        <button
          type="button"
          key={key}
          aria-pressed={value === key}
          onClick={() => {
            onChange(key);
            console.log("[vitrine] changement d’affichage", key);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function PublicPagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <nav className="vt-pager" aria-label="Pagination">
      <button
        className="vt-btn"
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Page précédente"
      >
        <ChevronLeft />
      </button>
      <span aria-live="polite">
        Page {page} sur {pages}
      </span>
      <button
        className="vt-btn"
        type="button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        aria-label="Page suivante"
      >
        <ChevronRight />
      </button>
    </nav>
  );
}
export function PublicMedia({
  src,
  legende,
  className = "",
}: {
  src?: string | null;
  legende?: string | null;
  className?: string;
}) {
  const [erreur, setErreur] = useState<string | null>(null);
  const sources = resoudreUrlsFichier(src);
  const source = sources[(erreur ? sources.indexOf(erreur) : -1) + 1];
  if (!source) return null;
  return (
    <figure className={`uf-media ${className}`}>
      <div className="uf-media-frame">
        <ImageMedia
          src={source}
          resoudre={false}
          alt={legende ?? ""}
          loading="lazy"
          onError={() => setErreur(source)}
        />
      </div>
      {legende && <figcaption>{legende}</figcaption>}
    </figure>
  );
}
export function Identity({ nom, logo }: { nom: string; logo?: string | null }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const sources = resoudreUrlsFichier(logo);
  const source = sources[(erreur ? sources.indexOf(erreur) : -1) + 1];
  return (
    <span className="uf-identity" aria-hidden="true">
      {source ? (
        <ImageMedia
          src={source}
          resoudre={false}
          ajustement="contain"
          alt=""
          loading="lazy"
          onError={() => setErreur(source)}
        />
      ) : (
        nom
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function ProjectCard({ projet }: { projet: ProjetPublic }) {
  return (
    <article className="uf-card uf-project-card">
      <PublicMedia src={projet.image_couverture_url} />
      <div className="uf-card-body">
        {projet.domaine && (
          <span className="vt-badge">{libeller(projet.domaine)}</span>
        )}
        <h3>
          <Link to={`/projets/${projet.id}`}>{projet.nom}</Link>
        </h3>
        {projet.description && <p>{projet.description}</p>}
        <div className="uf-card-meta">
          <strong>
            {projet.etablissement?.sigle ||
              projet.etablissement?.nom ||
              projet.etablissement_sigle ||
              projet.etablissement_nom}
          </strong>
          <span>{projet.partenaires?.map((p) => p.nom).join(" · ")}</span>
        </div>
      </div>
    </article>
  );
}
export function NewsCard({
  publication,
}: {
  publication: PublicationPublique;
}) {
  return (
    <article className="uf-card uf-news-card">
      <PublicMedia
        src={
          publication.image_couverture_url ||
          publication.photo_url ||
          publication.photos?.[0]?.url_fichier
        }
      />
      <div className="uf-card-body">
        {publication.date_publication && (
          <time dateTime={publication.date_publication}>
            {dateEditoriale(publication.date_publication)}
          </time>
        )}
        <h3>
          <Link to={`/actualites/${publication.id}`}>{publication.titre}</Link>
        </h3>
        {publication.description_publique && (
          <p>{publication.description_publique}</p>
        )}
        <Link className="vt-link" to={`/projets/${publication.projet_id}`}>
          {publication.projet?.nom}
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
export function PartnerCard({ partenaire }: { partenaire: PartenairePublic }) {
  return (
    <article className="uf-card uf-partner-card">
      <Identity nom={partenaire.nom} logo={partenaire.logo_url} />
      <div>
        <h3>
          <Link to={`/partenaires/${partenaire.id}`}>{partenaire.nom}</Link>
        </h3>
        <p>{partenaire.pays}</p>
        <span className="vt-badge">{libeller(partenaire.type)}</span>
      </div>
    </article>
  );
}
export function CollaborationInvite() {
  return (
    <section className="vt-wrap uf-invite">
      <div>
        <h2>Vous souhaitez collaborer ?</h2>
        <p>Décrivez votre proposition dans le formulaire de contact.</p>
      </div>
      <ContactPublicButton className="vt-btn uf-btn-gold">
        Proposer une collaboration
      </ContactPublicButton>
    </section>
  );
}
