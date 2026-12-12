import { matchPath } from 'react-router-dom';

// Les chemins métier sont centralisés pour partager la détection entre le
// fil d'Ariane et le contexte établissement, sans dépendre des données chargées.
const TYPES_FICHE = [
  { chemin: 'projets', libelle: 'Projet' },
  { chemin: 'partenaires-partenariats/partenariats', libelle: 'Partenariat' },
  { chemin: 'partenaires-partenariats/partenaires', libelle: 'Partenaire' },
  { chemin: 'conventions', libelle: 'Convention' },
] as const;

export function typeFicheDepuisChemin(pathname: string): string | null {
  for (const { chemin, libelle } of TYPES_FICHE) {
    const correspondance = matchPath(`/:role/${chemin}/:id`, pathname);
    if (
      correspondance &&
      ['presidence', 'etablissement', 'decideur'].includes(correspondance.params.role ?? '') &&
      correspondance.params.id !== 'nouveau'
    ) {
      return libelle;
    }
  }
  return null;
}
