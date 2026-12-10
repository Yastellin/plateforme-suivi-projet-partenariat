/**
 * Calcul de la date de fin après un renouvellement annuel.
 *
 * Règle métier : la prolongation part de la date de fin actuelle, pour que
 * chaque renouvellement ajoute exactement un an au contrat. Si la date de fin
 * est déjà dépassée, la prolongation part de la date du jour : le contrat
 * redevient ainsi valable pour une année pleine à compter du renouvellement.
 */

/** Durée ajoutée à chaque renouvellement, en années. */
export const DUREE_RENOUVELLEMENT_ANNEES = 1;

export function calculerNouvelleDateFin(
  dateFinActuelle: Date,
  maintenant: Date,
): Date {
  const base =
    dateFinActuelle.getTime() > maintenant.getTime()
      ? dateFinActuelle
      : maintenant;

  const nouvelleDateFin = new Date(base.getTime());
  nouvelleDateFin.setUTCFullYear(
    nouvelleDateFin.getUTCFullYear() + DUREE_RENOUVELLEMENT_ANNEES,
  );
  return nouvelleDateFin;
}
