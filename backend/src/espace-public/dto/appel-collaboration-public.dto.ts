import { PartenairePublicDto } from './partenaire-public.dto';
import { PartenariatPublicDto } from './partenariat-public.dto';
import { ProjetPublicDto } from './projet-public.dto';

export type CibleAppelPublique = 'projet' | 'partenariat' | 'partenaire';

/** Champs publics d'un appel publié (aucune donnée interne). */
export interface AppelCollaborationPubliqueDto {
  id: string;
  titre: string;
  description: string;
  type_collaboration: string;
  date_limite: Date | null;
  contact_nom: string;
  contact_email: string;
  contact_telephone: string | null;
  date_publication: Date | null;
}

/** Ligne de la liste publique des appels à collaboration. */
export interface AppelCollaborationListePubliqueDto {
  id: string;
  titre: string;
  type_collaboration: string;
  date_limite: Date | null;
  date_publication: Date | null;
  cible_type: CibleAppelPublique;
  cible_id: string;
  cible_nom: string;
}

/** Page publique d'un appel : l'appel et les détails de la fiche visée. */
export interface AppelCollaborationDetailPubliqueDto {
  appel: AppelCollaborationPubliqueDto;
  cible_type: CibleAppelPublique;
  projet: ProjetPublicDto | null;
  partenaire: PartenairePublicDto | null;
  /** Partenariats proposés : celui du projet, ou celui(ceux) de la fiche visée. */
  partenariats: PartenariatPublicDto[];
  /** Projets rattachés au partenariat ou au partenaire visé. */
  projets: ProjetPublicDto[];
}
