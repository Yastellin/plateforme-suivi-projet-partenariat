import { dateInformation } from "@/lib/detail-information";
import {
  DetailBlock,
  DetailField as Champ,
} from "@/components/shared/DetailBlock";
import { formaterMontant } from "@/lib/format";
import type { Projet } from "@/types/api";

export function ProjetInformations({ projet }: { projet: Projet }) {
  // Le porteur métier reste distinct du compte créateur. Aucun identifiant,
  // horodatage technique ou UUID de relation n'est présenté dans ces blocs.
  const porteur = projet.porteur;
  const nomPorteur =
    porteur?.type_porteur === "ETABLISSEMENT"
      ? porteur.etablissement?.nom || porteur.etablissement_nom || porteur.nom
      : porteur?.nom;
  return (
    <div className="space-y-6">
      <DetailBlock titre="Informations générales">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Intitulé">{projet.nom}</Champ>
          <Champ libelle="Intitulé officiel">{projet.intitule_officiel}</Champ>
          <Champ libelle="Type">{projet.type}</Champ>
          <Champ libelle="Domaine">{projet.domaine}</Champ>
          {/* L'API Projet n'expose pas de description : ne pas substituer la publication publique. */}
          <div className="sm:col-span-2">
            <Champ libelle="Description" description />
          </div>
        </dl>
      </DetailBlock>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DetailBlock titre="Financement">
          <dl>
            <Champ libelle="Budget" montant>
              {projet.budget != null
                ? formaterMontant(projet.budget)
                : undefined}
            </Champ>
          </dl>
        </DetailBlock>
        <DetailBlock titre="Période">
          <dl className="grid gap-4">
            <Champ libelle="Date de début">
              {dateInformation(projet.date_debut)}
            </Champ>
            <Champ libelle="Date de fin prévue">
              {dateInformation(projet.date_fin_prevue)}
            </Champ>
          </dl>
        </DetailBlock>
      </div>
      <DetailBlock titre="Porteur du projet">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Porteur du projet">{nomPorteur}</Champ>
          <Champ libelle="Type de porteur">
            {porteur
              ? {
                  PERSONNE: "Personne",
                  ETABLISSEMENT: "Établissement",
                  AUTRE: "Autre",
                }[porteur.type_porteur]
              : undefined}
          </Champ>
          <Champ libelle="Institution du porteur">
            {porteur?.institution_rattachement ||
              porteur?.etablissement?.nom ||
              porteur?.etablissement_nom}
          </Champ>
          <Champ libelle="Établissement de rattachement">
            {projet.etablissement?.nom || projet.etablissement_nom}
          </Champ>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Relations du projet">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Partenariat lié">
            {projet.partenariat?.intitule}
          </Champ>
          <Champ libelle="Partenaires">
            {projet.partenaires
              ?.map((l) => l.partenaire?.nom)
              .filter(Boolean)
              .join(", ")}
          </Champ>
          <Champ libelle="Bailleurs">
            {projet.bailleurs
              ?.map((l) => l.bailleur?.nom)
              .filter(Boolean)
              .join(", ")}
          </Champ>
          <Champ libelle="Bénéficiaires">
            {projet.beneficiaires
              ?.map((l) => l.beneficiaire?.nom)
              .filter(Boolean)
              .join(", ")}
          </Champ>
          <Champ libelle="Sites">
            {projet.sites
              ?.map((l) => l.site?.nom)
              .filter(Boolean)
              .join(", ")}
          </Champ>
        </dl>
      </DetailBlock>
    </div>
  );
}
