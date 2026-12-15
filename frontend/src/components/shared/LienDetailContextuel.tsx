import { Link, useLocation, useResolvedPath, type LinkProps } from 'react-router-dom';
import { lireProvenanceEtablissement } from '@/lib/navigation-etablissement';
import { typeFicheDepuisChemin } from '@/lib/type-fiche';

/** Lien entre fiches métier : chaque enfant retransmet la provenance au suivant.
 * Ne pas propager le state entier (états de formulaires, retours, etc.). Les liens
 * du menu et les liens externes ne passent pas par ce composant et restent libres
 * de quitter le contexte. Le state ne donne aucun droit sur la donnée cible.
 */
export function LienDetailContextuel({ to, state, ...props }: LinkProps) {
  const location = useLocation();
  const cible = useResolvedPath(to, { relative: props.relative });
  const provenance = lireProvenanceEtablissement(location.state);
  const prefixe = location.pathname.split('/')[1];
  const conserverContexte = provenance &&
    (prefixe === 'presidence' || prefixe === 'decideur') &&
    cible.pathname.split('/')[1] === prefixe &&
    typeFicheDepuisChemin(cible.pathname) !== null;

  return (
    <Link
      {...props}
      to={to}
      state={conserverContexte ? { ...state, fromEstablishment: provenance } : state}
    />
  );
}
