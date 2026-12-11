import { ForbiddenException } from '@nestjs/common';
import { Role } from '../enums/role.enum';

export type EtatSoumissionListe = 'SOUMISES' | 'NON_SOUMISES';

export interface PerimetreListeDonnees {
  etablissementId?: string;
  origine?: Role.PRESIDENCE | Role.ETABLISSEMENT;
  etatSoumission?: EtatSoumissionListe;
}

/** Présidence : vue globale ; établissement : son propre périmètre uniquement. */
export function determinerPerimetreListe(
  utilisateur: unknown,
  etablissementDemande?: string,
): PerimetreListeDonnees {
  if (!utilisateur || typeof utilisateur !== 'object') {
    return {};
  }

  const donnees = utilisateur as {
    role?: unknown;
    etablissement_id?: unknown;
  };

  if (donnees.role === Role.ETABLISSEMENT) {
    if (
      typeof donnees.etablissement_id !== 'string' ||
      !donnees.etablissement_id
    ) {
      throw new ForbiddenException('Aucun établissement associé à ce compte.');
    }
    return {
      etablissementId:
        typeof donnees.etablissement_id === 'string'
          ? donnees.etablissement_id
          : undefined,
    };
  }

  if (donnees.role === Role.PRESIDENCE && etablissementDemande) {
    return { etablissementId: etablissementDemande };
  }

  return {};
}
