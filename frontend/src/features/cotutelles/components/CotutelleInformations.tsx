import { dateInformation } from '@/lib/detail-information';
import { ChampInformation as Champ, MetadonneesEntite } from '@/components/shared/ChampInformation';
import type { CotutelleThese } from '@/types/api';

export function CotutelleInformations({ cotutelle }: { cotutelle: CotutelleThese }) {
  return <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    {/* Audit : identité, rattachements et mobilité étaient absents de la carte.
        Les libellés des rattachements viennent de GET /cotutelles/:id. */}
    <Champ libelle="Doctorant">{cotutelle.nom_doctorant}</Champ>
    <Champ libelle="Spécialité">{cotutelle.specialite}</Champ>
    <Champ libelle="Type">{cotutelle.type === 'COTUTELLE' ? 'Cotutelle' : 'Co-encadrement'}</Champ>
    {/* Pas de repli sur les UUID lorsque le libellé de relation est absent. */}
    <Champ libelle="Établissement de rattachement">{cotutelle.etablissement?.nom}</Champ>
    <Champ libelle="Université / organisme partenaire">{cotutelle.partenaire?.nom}</Champ>
    <Champ libelle="Convention liée">{cotutelle.convention ? `${cotutelle.convention.titre} (${cotutelle.convention.reference})` : undefined}</Champ>
    <Champ libelle="Directeur local">{cotutelle.directeur_these_local}</Champ>
    <Champ libelle="Directeur partenaire">{cotutelle.directeur_these_partenaire}</Champ>
    <Champ libelle="Financement">{cotutelle.financement_bourse}</Champ>
    <Champ libelle="Avancement">{cotutelle.etat_avancement}</Champ>
    <Champ libelle="Date de début">{dateInformation(cotutelle.date_debut)}</Champ>
    <Champ libelle="Soutenance prévue">{dateInformation(cotutelle.date_prevue_soutenance)}</Champ>
    {/* Les champs narratifs restent visibles même à null, sans panneaux vides. */}
    <Champ libelle="Mobilité réalisée">{cotutelle.mobilite_realisee}</Champ>
    <Champ libelle="Publications produites">{cotutelle.publications_produites}</Champ>
    <Champ libelle="Difficultés rencontrées">{cotutelle.difficultes_rencontrees}</Champ>
    <Champ libelle="Perspectives">{cotutelle.perspectives}</Champ>
    <MetadonneesEntite entite={cotutelle} />
  </dl>;
}
