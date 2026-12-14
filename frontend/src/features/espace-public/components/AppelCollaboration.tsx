// src/features/espace-public/components/AppelCollaboration.tsx

import { ContactPublicButton } from "./ContactPublic";
import { Handshake } from "lucide-react";
import { LIMITES_CONTACT } from "@/lib/validators/message-contact";

export type TypeCollaboration = "projet" | "partenariat" | "partenaire";

const LIBELLES_CIBLE: Record<TypeCollaboration, string> = {
  projet: "ce projet",
  partenariat: "ce partenariat",
  partenaire: "ce partenaire",
};

interface AppelCollaborationProps {
  type: TypeCollaboration;
  /** Nom affiché de la fiche (projet, partenariat ou partenaire). */
  titre: string;
}

// Appel à collaborer, affiché en bas d'une fiche publique. Le lien ouvre le
// formulaire de contact avec le sujet déjà renseigné.
export function AppelCollaboration({ type, titre }: AppelCollaborationProps) {
  const sujet = `Proposition de collaboration : ${titre}`.slice(
    0,
    LIMITES_CONTACT.sujet.max,
  );
  const identifiantTitre = `appel-collaboration-${type}`;

  return (
    <section
      className="vt-appel-collaboration"
      aria-labelledby={identifiantTitre}
    >
      <div className="vt-appel-collaboration-texte">
        <span className="vt-appel-collaboration-icone" aria-hidden="true">
          <Handshake size={22} />
        </span>
        <div>
          <h2 id={identifiantTitre}>Vous souhaitez collaborer ?</h2>
          <p>
            Décrivez votre proposition pour {LIBELLES_CIBLE[type]} dans le
            formulaire de contact.
          </p>
        </div>
      </div>
      <ContactPublicButton sujet={sujet} className="vt-btn vt-btn-primary">
        Proposer une collaboration
      </ContactPublicButton>
    </section>
  );
}
