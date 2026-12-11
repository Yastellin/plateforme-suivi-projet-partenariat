import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Role } from '../enums/role.enum';

export type EtatSoumissionListe = 'SOUMISES' | 'NON_SOUMISES';

export interface PerimetreListeDonnees {
  etablissementId?: string;
  origine?: Role.PRESIDENCE | Role.ETABLISSEMENT;
  etatSoumission?: EtatSoumissionListe;
}

/** Présidence : ses créations uniquement, ou une vue dédiée établissement ; établissement : son propre périmètre uniquement. */
export function determinerPerimetreListe(
  utilisateur: unknown,
  etablissementDemande?: string,
  vue?: 'ETABLISSEMENT',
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
      origine: Role.ETABLISSEMENT,
      etablissementId:
        typeof donnees.etablissement_id === 'string'
          ? donnees.etablissement_id
          : undefined,
    };
  }

  if (donnees.role === Role.PRESIDENCE) {
    if (vue === 'ETABLISSEMENT') {
      if (!etablissementDemande)
        throw new BadRequestException(
          'Choisissez un établissement pour cette vue dédiée.',
        );
      return {
        etablissementId: etablissementDemande,
        origine: Role.ETABLISSEMENT,
      };
    }
    return {
      origine: Role.PRESIDENCE,
      ...(etablissementDemande
        ? { etablissementId: etablissementDemande }
        : {}),
    };
  }
  if (donnees.role === Role.DECIDEUR && etablissementDemande) {
    return {
      etablissementId: etablissementDemande,
      origine: Role.ETABLISSEMENT,
    };
  }
  return {};
}
