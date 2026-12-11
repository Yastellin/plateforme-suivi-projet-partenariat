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
): import('typeorm').FindOptionsWhere<Convention>[] {
  if (!etablissementId) return [where];
  return [
    { ...where, projet: { etablissement_id: etablissementId } },
    {
      ...where,
      partenariat: { etablissements: { etablissement_id: etablissementId } },
    },
  ];
}
