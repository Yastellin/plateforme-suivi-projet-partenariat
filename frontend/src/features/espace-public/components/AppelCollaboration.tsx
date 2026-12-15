// src/features/espace-public/components/AppelCollaboration.tsx

import { Link } from "react-router-dom"
import { Handshake } from "lucide-react"
import { formaterDate } from "@/lib/format"
import { LIBELLES_CIBLE } from "@/features/espace-public/lib/appelsCollaboration"
import type { AppelCollaborationListePublic } from "@/features/appels-collaboration/api/useAppelsCollaboration"

interface CarteAppelCollaborationProps {
  appel: AppelCollaborationListePublic
}

/** Carte d'un appel à collaboration dans la liste publique. */
export function CarteAppelCollaboration({ appel }: CarteAppelCollaborationProps) {
  return (
    <article className="vt-appel-collaboration" aria-labelledby={`appel-${appel.id}`}>
      <div className="vt-appel-collaboration-texte">
        <span className="vt-appel-collaboration-icone" aria-hidden="true">
          <Handshake size={22} />
        </span>
        <div>
          <p className="vt-surtitre">
            {LIBELLES_CIBLE[appel.cible_type]} : {appel.cible_nom}
          </p>
          <h2 id={`appel-${appel.id}`}>
            <Link to={`/appels-collaboration/${appel.id}`}>{appel.titre}</Link>
          </h2>
          <p className="vt-muted">
            {appel.type_collaboration}
            {appel.date_limite ? ` · date limite : ${formaterDate(appel.date_limite)}` : ""}
          </p>
        </div>
      </div>
      <Link to={`/appels-collaboration/${appel.id}`} className="vt-btn vt-btn-ghost">
        Voir l’appel
      </Link>
    </article>
  )
}
