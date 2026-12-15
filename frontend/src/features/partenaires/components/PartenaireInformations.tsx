import {
  DetailBlock,
  DetailField as Champ,
} from "@/components/shared/DetailBlock";
import type { Partenaire } from "@/types/api";

export function PartenaireInformations({
  partenaire,
}: {
  partenaire: Partenaire;
}) {
  // Identité métier uniquement : ni ID ni dates techniques ; le statut reste à droite.
  return (
    <div className="space-y-6">
      <DetailBlock titre="Informations générales">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Nom">{partenaire.nom}</Champ>
          <Champ libelle="Type">{partenaire.type}</Champ>
          <Champ libelle="Pays">{partenaire.pays}</Champ>
          <Champ libelle="Adresse">{partenaire.adresse}</Champ>
          <div className="sm:col-span-2">
            <Champ libelle="Description" description>
              {partenaire.description}
            </Champ>
          </div>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Profil du partenaire">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Visibilité">
            {partenaire.visibilite
              ? partenaire.visibilite === "PUBLIC"
                ? "Publique"
                : "Privée"
              : undefined}
          </Champ>
          <Champ libelle="Partenaire stratégique">
            {partenaire.est_strategique == null
              ? undefined
              : partenaire.est_strategique
                ? "Oui"
                : "Non"}
          </Champ>
        </dl>
      </DetailBlock>
    </div>
  );
}
