import { dateInformation } from '@/lib/detail-information';
import { ChampInformation as Champ, MetadonneesEntite } from '@/components/shared/ChampInformation';
import { formaterMontant } from '@/lib/format';
import { LIBELLES_STATUT_PROJET } from '@/lib/status-mappings';
import type { Projet } from '@/types/api';

export function ProjetInformations({ projet }: { projet: Projet }) {
  // Le porteur métier vient de la relation API ; ne pas le confondre avec
  // l'utilisateur créateur, dont l'identité n'est pas exposée par ce contrat.
  const porteur = projet.porteur;
  const nomPorteur = porteur?.type_porteur === 'ETABLISSEMENT'
    ? porteur.etablissement?.nom || porteur.etablissement_nom || porteur.nom
    : porteur?.nom;
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Champ libelle="Nom">{projet.nom}</Champ>
      <Champ libelle="Intitulé officiel">{projet.intitule_officiel}</Champ>
      <Champ libelle="Type">{projet.type}</Champ>
      <Champ libelle="Domaine">{projet.domaine}</Champ>
      <Champ libelle="Budget">{projet.budget != null ? formaterMontant(projet.budget) : undefined}</Champ>
      <Champ libelle="Statut">{LIBELLES_STATUT_PROJET[projet.statut]?.libelle ?? projet.statut}</Champ>
      <Champ libelle="Date de début">{dateInformation(projet.date_debut)}</Champ>
      <Champ libelle="Date de fin prévue">{dateInformation(projet.date_fin_prevue)}</Champ>
      <Champ libelle="Porteur du projet">{nomPorteur || projet.porteur_id}</Champ>
      <Champ libelle="Type de porteur">{porteur ? { PERSONNE: 'Personne', ETABLISSEMENT: 'Établissement', AUTRE: 'Autre' }[porteur.type_porteur] : undefined}</Champ>
      <Champ libelle="Institution du porteur">{porteur?.institution_rattachement || porteur?.etablissement?.nom || porteur?.etablissement_nom}</Champ>
      <Champ libelle="Établissement de rattachement">{projet.etablissement?.nom || projet.etablissement_nom || projet.etablissement_id}</Champ>
      <Champ libelle="Partenariat lié">{projet.partenariat?.intitule || projet.partenariat_id}</Champ>
      {/* Relations déjà chargées par GET /projets/:id, auparavant invisibles. */}
      <Champ libelle="Partenaires">{projet.partenaires?.map(l => l.partenaire?.nom || l.partenaire_id).join(', ')}</Champ>
      <Champ libelle="Bailleurs">{projet.bailleurs?.map(l => l.bailleur?.nom || l.bailleur_id).join(', ')}</Champ>
      <Champ libelle="Bénéficiaires">{projet.beneficiaires?.map(l => l.beneficiaire?.nom || l.beneficiaire_id).join(', ')}</Champ>
      <Champ libelle="Sites">{projet.sites?.map(l => l.site?.nom || l.site_id).join(', ')}</Champ>
      <Champ libelle="En retard">{projet.en_retard == null ? undefined : projet.en_retard ? 'Oui' : 'Non'}</Champ>
      <MetadonneesEntite entite={projet} />
    </dl>
  );
}
