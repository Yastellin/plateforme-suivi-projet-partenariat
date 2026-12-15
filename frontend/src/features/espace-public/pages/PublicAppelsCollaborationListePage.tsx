// src/features/espace-public/pages/PublicAppelsCollaborationListePage.tsx

import { Handshake } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import { usePublicAppelsCollaboration } from "@/features/appels-collaboration/api/useAppelsCollaboration"
import { CarteAppelCollaboration } from "@/features/espace-public/components/AppelCollaboration"
import { FilAriane } from "@/features/espace-public/components/FilAriane"

export function PublicAppelsCollaborationListePage() {
  const requete = usePublicAppelsCollaboration()

  return (
    <div className="vt-detail-page">
      <div className="vt-wrap vt-detail-breadcrumb">
        <FilAriane etapes={[{ libelle: "Accueil", to: "/" }, { libelle: "Appels à collaboration" }]} />
      </div>
      <header className="vt-wrap vt-detail-hero vt-detail-hero-compact">
        <div className="vt-detail-hero-content">
          <span className="vt-surtitre">Collaborer avec l’Université</span>
          <h1>Appels à collaboration</h1>
          <p className="vt-detail-intro">
            Projets et partenariats pour lesquels la Présidence recherche des collaborations.
          </p>
        </div>
      </header>

      <div className="vt-wrap vt-section">
        {requete.isLoading ? (
          <div aria-busy="true">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="mt-4 h-24 w-full" />
          </div>
        ) : null}

        {requete.isError ? (
          <EmptyState
            icone={Handshake}
            titre="Les appels n’ont pas pu être chargés"
            description="Vérifiez votre connexion puis réessayez."
          />
        ) : null}

        {requete.data && requete.data.length === 0 ? (
          <EmptyState
            icone={Handshake}
            titre="Aucun appel à collaboration en cours"
            description="Revenez plus tard : les nouveaux appels publiés par la Présidence apparaîtront ici."
          />
        ) : null}

        {requete.data && requete.data.length > 0 ? (
          <div className="vt-appels-liste">
            {requete.data.map((appel) => (
              <CarteAppelCollaboration key={appel.id} appel={appel} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
