import type { ReactNode } from 'react';
import { DataLabel, DataValue } from './typography';
import { dateInformation, roleInformation } from '@/lib/detail-information';

/** Les attributs optionnels gardent leur emplacement, y compris à null ou vide. */
export function ChampInformation({ libelle, children }: { libelle: string; children?: ReactNode }) {
  const vide = children == null || (typeof children === 'string' && !children.trim());
  return <div className="min-w-0"><DataLabel>{libelle}</DataLabel><DataValue className="whitespace-pre-wrap break-words">{vide ? 'Non renseigné' : children}</DataValue></div>;
}

/** Métadonnées API affichées comme des valeurs, jamais comme une notice de droits. */
export function MetadonneesEntite({ entite }: { entite: {
  id: string; created_at?: string; updated_at?: string; archive?: boolean;
  nombre_renouvellements?: number; cree_par_role?: string | null;
  soumis_le?: string | null; publie_le?: string | null;
} }) {
  return <>
    <ChampInformation libelle="Identifiant">{entite.id}</ChampInformation>
    <ChampInformation libelle="Créé le">{dateInformation(entite.created_at)}</ChampInformation>
    <ChampInformation libelle="Modifié le">{dateInformation(entite.updated_at)}</ChampInformation>
    {'archive' in entite && <ChampInformation libelle="Archivé">{entite.archive == null ? undefined : entite.archive ? 'Oui' : 'Non'}</ChampInformation>}
    {'nombre_renouvellements' in entite && <ChampInformation libelle="Renouvellements">{entite.nombre_renouvellements}</ChampInformation>}
    {'cree_par_role' in entite && <ChampInformation libelle="Origine de création">{roleInformation(entite.cree_par_role)}</ChampInformation>}
    {'soumis_le' in entite && <ChampInformation libelle="Transmission">{dateInformation(entite.soumis_le)}</ChampInformation>}
    {'publie_le' in entite && <ChampInformation libelle="Publié le">{dateInformation(entite.publie_le)}</ChampInformation>}
  </>;
}
