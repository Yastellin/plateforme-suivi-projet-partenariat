import { LessThan, Not, In, type FindOptionsWhere } from 'typeorm';
import type { Projet } from './entities/projet.entity';
import { StatutProjet } from '../common/enums/statut-projet.enum';

export const STATUTS_HORS_RETARD = [
  StatutProjet.BROUILLON,
  StatutProjet.TERMINE,
  StatutProjet.EXPIRE,
];

export function conditionsRetardProjet(
  maintenant = new Date(),
): FindOptionsWhere<Projet> {
  return {
    statut: Not(In(STATUTS_HORS_RETARD)),
    date_fin_prevue: LessThan(maintenant),
  };
}
