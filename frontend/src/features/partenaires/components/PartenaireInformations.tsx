import { MetadonneesEntite } from '@/components/shared/ChampInformation';
import { DataLabel, DataValue } from '@/components/shared/typography';
// src/features/partenaires/components/PartenaireInformations.tsx

import type { Partenaire } from '@/types/api';

interface PartenaireInformationsProps {
  partenaire: Partenaire;
}

interface LigneInformation {
  libelle: string;
  valeur: string;
}

export function PartenaireInformations({ partenaire }: PartenaireInformationsProps) {
  const lignes: LigneInformation[] = [
    // Audit : identité et statut explicites, même hors de l'en-tête.
    { libelle: 'Nom', valeur: partenaire.nom },
    { libelle: 'Statut', valeur: partenaire.statut === 'ACTIF' ? 'Actif' : 'Suspendu' },
    { libelle: 'Établissement de rattachement (identifiant)', valeur: partenaire.etablissement_id ?? 'Non renseigné' },
    { libelle: 'Type', valeur: partenaire.type },
    { libelle: 'Pays', valeur: partenaire.pays },
    { libelle: 'Adresse', valeur: partenaire.adresse ?? '—' },
    { libelle: 'Visibilité', valeur: partenaire.visibilite === 'PUBLIC' ? 'Publique' : 'Privée' },
    { libelle: 'Partenaire stratégique', valeur: partenaire.est_strategique == null ? 'Non renseigné' : partenaire.est_strategique ? 'Oui' : 'Non' },
    { libelle: 'Description', valeur: partenaire.description ?? '—' },
  ];

  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      {lignes.map((ligne) => (
        <div key={ligne.libelle}>
          <DataLabel>
            {ligne.libelle}
          </DataLabel>
          <DataValue>{ligne.valeur?.trim() || 'Non renseigné'}</DataValue>
        </div>
      ))}
      {/* Dates, archivage et transmission proviennent de la réponse API. */}
      <MetadonneesEntite entite={partenaire} />
    </dl>
  );
}