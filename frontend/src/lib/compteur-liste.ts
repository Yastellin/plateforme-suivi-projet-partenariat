/** Total serveur prioritaire pour les listes paginées ; longueur API pour les
 * tableaux simples. Ne pas inventer zéro avant réception des données. */
export type DonneesCompteur = readonly unknown[] | {
  data?: readonly unknown[];
  meta?: { total?: number };
};

export function totalListe(donnees?: DonneesCompteur | null): number | undefined {
  if (!donnees) return undefined;
  if ('meta' in donnees && donnees.meta?.total !== undefined) {
    const total = donnees.meta.total;
    return Number.isSafeInteger(total) && total >= 0 ? total : undefined;
  }
  if (Array.isArray(donnees)) return donnees.length;
  if ('data' in donnees && Array.isArray(donnees.data)) return donnees.data.length;
  return undefined;
}

const ENTITES = {
  projet: ['projet', 'projets', 'enregistré', 'enregistrés'],
  partenaire: ['partenaire', 'partenaires', 'enregistré', 'enregistrés'],
  partenariat: ['partenariat', 'partenariats', 'enregistré', 'enregistrés'],
  convention: ['convention', 'conventions', 'enregistrée', 'enregistrées'],
  etablissement: ['établissement', 'établissements', 'enregistré', 'enregistrés'],
  document: ['document', 'documents', 'enregistré', 'enregistrés'],
  cotutelle: ['cotutelle', 'cotutelles', 'enregistrée', 'enregistrées'],
  publication: ['publication', 'publications', 'enregistrée', 'enregistrées'],
  archive: ['archive', 'archives', 'enregistrée', 'enregistrées'],
  activite: ['activité', 'activités', 'enregistrée', 'enregistrées'],
  notification: ['notification', 'notifications', 'enregistrée', 'enregistrées'],
  message: ['message', 'messages', 'enregistré', 'enregistrés'],
  porteur: ['porteur', 'porteurs', 'enregistré', 'enregistrés'],
  bailleur: ['bailleur', 'bailleurs', 'enregistré', 'enregistrés'],
  beneficiaire: ['bénéficiaire', 'bénéficiaires', 'enregistré', 'enregistrés'],
  site: ['site', 'sites', 'enregistré', 'enregistrés'],
  compte: ['compte', 'comptes', 'enregistré', 'enregistrés'],
  // Une recherche produit des résultats, pas de nouveaux enregistrements.
  resultat: ['résultat', 'résultats', 'trouvé', 'trouvés'],
} as const;
export type EntiteCompteur = keyof typeof ENTITES;

export function libelleCompteur(total: number, entite: EntiteCompteur): string {
  const [singulier, pluriel, accordSingulier, accordPluriel] = ENTITES[entite];
  // Accord français : zéro reste au singulier.
  return `${total} ${total > 1 ? pluriel : singulier} ${total > 1 ? accordPluriel : accordSingulier}`;
}
