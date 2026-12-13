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
    { libelle: 'Type', valeur: partenaire.type },
    { libelle: 'Pays', valeur: partenaire.pays },
    { libelle: 'Adresse', valeur: partenaire.adresse ?? '—' },
    { libelle: 'Visibilité', valeur: partenaire.visibilite === 'PUBLIC' ? 'Publique' : 'Privée' },
    { libelle: 'Partenaire stratégique', valeur: partenaire.est_strategique ? 'Oui' : 'Non' },
    { libelle: 'Description', valeur: partenaire.description ?? '—' },
  ];

  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      {lignes.map((ligne) => (
        <div key={ligne.libelle}>
          <DataLabel>
            {ligne.libelle}
          </DataLabel>
          <DataValue>{ligne.valeur}</DataValue>
        </div>
      ))}
    </dl>
  );
}