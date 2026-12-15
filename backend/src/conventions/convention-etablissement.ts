import { IsNull, type SelectQueryBuilder } from 'typeorm';
import { Role } from '../common/enums/role.enum';
// backend/src/conventions/convention-etablissement.ts
import type { FindOptionsRelations } from 'typeorm';
import type { Convention } from './entities/convention.entity';
import type { Etablissement } from '../etablissements/entities/etablissement.entity';

/** Relations nécessaires pour exposer l'établissement d'une convention (porteur du projet, sinon partenariat). */
export const CHARGEMENT_ETABLISSEMENT: FindOptionsRelations<Convention> = {
  partenariat: { etablissements: { etablissement: true } },
  projet: { etablissement: true },
  cotutelles: true,
};

/** Établissement de référence : celui du projet, sinon le premier établissement du partenariat. */
export function etablissementDeConvention(
  convention: Convention,
): Etablissement | null {
  return (
    convention.projet?.etablissement ??
    convention.partenariat?.etablissements?.[0]?.etablissement ??
    null
  );
}

/** Même rattachement dans les cartes, répartitions et échéances. Le OR évite
 * d'oublier les conventions rattachées seulement à un partenariat. */
export function perimetreConventions(
  where: import('typeorm').FindOptionsWhere<Convention>,
  etablissementId?: string,
  presidence = false,
): import('typeorm').FindOptionsWhere<Convention>[] {
  if (presidence) {
    // Une convention autonome est créée par la Présidence. Si elle est liée,
    // aucun de ses parents ne doit être une donnée d'établissement.
    return [
      { ...where, projet_id: IsNull(), partenariat_id: IsNull() },
      {
        ...where,
        projet: { cree_par_role: Role.PRESIDENCE },
        partenariat_id: IsNull(),
      },
      {
        ...where,
        projet_id: IsNull(),
        partenariat: { cree_par_role: Role.PRESIDENCE },
      },
      {
        ...where,
        projet: { cree_par_role: Role.PRESIDENCE },
        partenariat: { cree_par_role: Role.PRESIDENCE },
      },
    ];
  }
  if (!etablissementId) return [where];
  return [
    { ...where, projet: { etablissement_id: etablissementId } },
    {
      ...where,
      partenariat: { etablissements: { etablissement_id: etablissementId } },
    },
  ];
}

/** Version SQL identique aux FindOptions (comptages, activité, répartition). */
export function filtrerConventionsPresidence(
  query: SelectQueryBuilder<Convention>,
  alias = 'c',
) {
  return query
    .leftJoin(`${alias}.projet`, 'origineProjet')
    .leftJoin(`${alias}.partenariat`, 'originePartenariat')
    .andWhere(
      `(${alias}.projet_id IS NULL OR origineProjet.cree_par_role = :originePresidence)`,
    )
    .andWhere(
      `(${alias}.partenariat_id IS NULL OR originePartenariat.cree_par_role = :originePresidence)`,
    )
    .setParameter('originePresidence', Role.PRESIDENCE);
}
