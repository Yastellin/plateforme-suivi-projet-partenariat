// src/features/espace-public/pages/PublicAppelCollaborationDetailPage.tsx

import { Link, useParams } from "react-router-dom"
import { Handshake, Landmark } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import {
  usePublicAppelCollaboration,
  type PartenariatDetailPublic,
  type ProjetDetailPublic,
} from "@/features/appels-collaboration/api/useAppelsCollaboration"
import { FilAriane } from "@/features/espace-public/components/FilAriane"
import { PageIntrouvable } from "@/features/espace-public/components/PageIntrouvable"
import { LIBELLES_CIBLE, cheminCible } from "@/features/espace-public/lib/appelsCollaboration"
import { LIMITES_CONTACT } from "@/lib/validators/message-contact"
import { formaterDate } from "@/lib/format"

export function PublicAppelCollaborationDetailPage() {
  const { id } = useParams()
  const requete = usePublicAppelCollaboration(id)

  if (requete.isLoading) {
    return (
      <div className="vt-wrap vt-section" aria-busy="true">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    )
  }

  if (requete.isError) {
    const introuvable = (requete.error as { response?: { status?: number } } | null)?.response?.status === 404
    if (introuvable) {
      return <PageIntrouvable titre="Appel introuvable" description="Cet appel n'existe pas ou n'est plus publié." />
    }
    return (
      <div className="vt-wrap vt-section">
        <EmptyState
          icone={Handshake}
          titre="L’appel n’a pas pu être chargé"
          description="Vérifiez votre connexion puis réessayez."
          action={
            <button type="button" className="vt-btn vt-btn-ghost" onClick={() => requete.refetch()}>
              Réessayer
            </button>
          }
        />
      </div>
    )
  }

  const detail = requete.data
  if (!detail) return null
  const { appel } = detail

  const sujet = `Réponse à l'appel à collaboration : ${appel.titre}`.slice(0, LIMITES_CONTACT.sujet.max)
  const destination = `/contact?${new URLSearchParams({ appel: appel.id, sujet }).toString()}`
  const cibleNom = detail.projet?.nom ?? detail.partenaire?.nom ?? detail.partenariats[0]?.intitule ?? ""

  return (
    <div className="vt-detail-page">
      <div className="vt-wrap vt-detail-breadcrumb">
        <FilAriane
          etapes={[
            { libelle: "Accueil", to: "/" },
            { libelle: "Appels à collaboration", to: "/appels-collaboration" },
            { libelle: appel.titre },
          ]}
        />
      </div>

      <header className="vt-wrap vt-detail-hero vt-detail-hero-compact">
        <div className="vt-detail-hero-content">
          <span className="vt-surtitre">Appel à collaboration · {LIBELLES_CIBLE[detail.cible_type]}</span>
          <h1>{appel.titre}</h1>
          <p className="vt-detail-intro">
            {appel.type_collaboration}
            {appel.date_limite ? ` · date limite : ${formaterDate(appel.date_limite)}` : ""}
          </p>
          <div style={{ marginTop: 16 }}>
            <Link to={destination} className="vt-btn vt-btn-primary">
              Proposer une collaboration
            </Link>
          </div>
        </div>
      </header>

      <div className="vt-wrap vt-section">
        <section className="vt-detail-section">
          <h2>Le besoin</h2>
          <p className="vt-detail-prose" style={{ whiteSpace: "pre-line" }}>
            {appel.description}
          </p>
        </section>

        <section className="vt-detail-section">
          <h2>Contact</h2>
          <ul className="vt-detail-link-list">
            <li>{appel.contact_nom}</li>
            <li>
              <a href={`mailto:${appel.contact_email}`}>{appel.contact_email}</a>
            </li>
            {appel.contact_telephone ? (
              <li>
                <a href={`tel:${appel.contact_telephone}`}>{appel.contact_telephone}</a>
              </li>
            ) : null}
          </ul>
        </section>

        {detail.projet ? <ProjetVise projet={detail.projet} /> : null}

        {detail.partenaire ? (
          <section className="vt-detail-section">
            <h2>
              <Handshake size={20} aria-hidden="true" /> Partenaire visé : {detail.partenaire.nom}
            </h2>
            <ul className="vt-detail-link-list">
              {detail.partenaire.type ? <li>Type : {detail.partenaire.type}</li> : null}
              {detail.partenaire.pays ? <li>Pays : {detail.partenaire.pays}</li> : null}
              {detail.partenaire.site_web ? (
                <li>
                  <a href={detail.partenaire.site_web} target="_blank" rel="noreferrer">
                    {detail.partenaire.site_web}
                  </a>
                </li>
              ) : null}
            </ul>
            {detail.partenaire.description ? (
              <p className="vt-detail-prose">{detail.partenaire.description}</p>
            ) : null}
            <p>
              <Link to={cheminCible("partenaire", detail.partenaire.id)}>Voir la fiche du partenaire</Link>
            </p>
          </section>
        ) : null}

        <section className="vt-detail-section">
          <h2>
            <Landmark size={20} aria-hidden="true" /> Partenariats proposés
          </h2>
          {detail.partenariats.length > 0 ? (
            <ul className="vt-detail-entity-grid">
              {detail.partenariats.map((partenariat) => (
                <PartenariatItem key={partenariat.id} partenariat={partenariat} />
              ))}
            </ul>
          ) : (
            <p className="vt-muted">Aucun partenariat public n’est rattaché à cette fiche.</p>
          )}
        </section>

        {detail.projets.length > 0 ? (
          <section className="vt-detail-section">
            <h2>Projets rattachés</h2>
            <ul className="vt-detail-link-list">
              {detail.projets.map((projet) => (
                <li key={projet.id}>
                  <Link to={cheminCible("projet", projet.id)}>{projet.nom}</Link>
                  {projet.intitule_officiel ? ` — ${projet.intitule_officiel}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="vt-detail-section">
          <h2>Vous souhaitez collaborer ?</h2>
          <p>
            Proposez une collaboration {cibleNom ? `autour de « ${cibleNom} »` : ""} : votre message sera transmis à la
            Présidence, avec la référence de cet appel.
          </p>
          <Link to={destination} className="vt-btn vt-btn-primary">
            Proposer une collaboration
          </Link>
        </section>
      </div>
    </div>
  )
}

function ProjetVise({ projet }: { projet: ProjetDetailPublic }) {
  return (
    <section className="vt-detail-section">
      <h2>Projet visé : {projet.nom}</h2>
      {projet.intitule_officiel ? <p className="vt-detail-prose">{projet.intitule_officiel}</p> : null}
      <ul className="vt-detail-link-list">
        <li>Type : {projet.type}</li>
        {projet.domaine ? <li>Domaine : {projet.domaine}</li> : null}
        <li>Statut : {projet.statut}</li>
        <li>
          Période : {formaterDate(projet.date_debut)} → {formaterDate(projet.date_fin_prevue)}
        </li>
        {projet.etablissement ? (
          <li>
            Établissement : {projet.etablissement.sigle ? `${projet.etablissement.sigle} — ` : ""}
            {projet.etablissement.nom}
          </li>
        ) : null}
      </ul>
      {projet.description ? <p className="vt-detail-prose">{projet.description}</p> : null}
      {projet.partenaires.length > 0 ? (
        <>
          <h3>Partenaires du projet</h3>
          <ul className="vt-detail-link-list">
            {projet.partenaires.map((partenaire) => (
              <li key={partenaire.id}>
                <Link to={cheminCible("partenaire", partenaire.id)}>{partenaire.nom}</Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p>
        <Link to={cheminCible("projet", projet.id)}>Voir la fiche du projet</Link>
      </p>
    </section>
  )
}

function PartenariatItem({ partenariat }: { partenariat: PartenariatDetailPublic }) {
  return (
    <li>
      <Link to={cheminCible("partenariat", partenariat.id)}>
        <strong>{partenariat.intitule}</strong>
      </Link>
      {partenariat.objet ? <p>{partenariat.objet}</p> : null}
      <p className="vt-muted">
        {partenariat.domaine} · {formaterDate(partenariat.date_debut)}
        {partenariat.date_fin ? ` → ${formaterDate(partenariat.date_fin)}` : ""}
      </p>
      {partenariat.etablissements.length > 0 ? (
        <p className="vt-muted">
          Établissements : {partenariat.etablissements.map((e) => e.sigle ?? e.nom).join(", ")}
        </p>
      ) : null}
      {partenariat.partenaires.length > 0 ? (
        <p className="vt-muted">Partenaires : {partenariat.partenaires.map((p) => p.nom).join(", ")}</p>
      ) : null}
    </li>
  )
}
