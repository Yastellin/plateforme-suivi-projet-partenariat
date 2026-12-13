import { libelleCompteur, totalListe, type DonneesCompteur, type EntiteCompteur } from '@/lib/compteur-liste';

type CompteurListeProps = {
  donnees?: DonneesCompteur | null;
  entite: EntiteCompteur;
  chargement?: boolean;
};

/** Compteur du périmètre réellement retourné par l'API, filtres compris.
 * Même rendu dans PageHeader et dans les listes d'onglets. */
export function CompteurListe({ donnees, entite, chargement = false }: CompteurListeProps) {
  const total = totalListe(donnees);
  return (
    <span data-list-count={total} role="status" aria-live="polite" aria-atomic="true">
      {total !== undefined ? libelleCompteur(total, entite) : chargement ? 'Chargement…' : 'Nombre indisponible'}
    </span>
  );
}
