// src/features/tableau-de-bord/components/GraphiqueStatuts.tsx

import { Skeleton } from '@/components/ui/skeleton';
import { RepartitionBars, type LigneRepartition } from '@/components/shared/RepartitionBars';
import type { CompteursTableauDeBord } from '@/types/api';

interface GraphiqueStatutsProps {
  compteurs: CompteursTableauDeBord | undefined;
  chargement: boolean;
}

export function GraphiqueStatuts({ compteurs, chargement }: GraphiqueStatutsProps) {
  if (chargement || !compteurs) {
    return (
      <div className="flex flex-col gap-4">
        {[0, 1, 2, 3].map((cle) => (
          <Skeleton key={cle} className="h-4 w-full" />
        ))}
      </div>
    );
  }

  const repartition = compteurs.repartition_conventions;
  const lignes: LigneRepartition[] = [
    { cle: 'brouillon', libelle: 'Brouillons', valeur: repartition?.BROUILLON ?? 0, ton: 'circuit' },
    { cle: 'attente', libelle: 'En attente de signature', valeur: repartition?.EN_ATTENTE_SIGNATURE ?? 0, ton: 'warning' },
    { cle: 'signees', libelle: 'Signées', valeur: repartition?.SIGNEE ?? 0, ton: 'brand' },
    { cle: 'actives', libelle: 'Actives', valeur: repartition?.ACTIVE ?? 0, ton: 'brand' },
    { cle: 'suspendues', libelle: 'Suspendues', valeur: repartition?.SUSPENDUE ?? 0, ton: 'warning' },
    { cle: 'expirees', libelle: 'Expirées', valeur: repartition?.EXPIREE ?? 0, ton: 'error' },
  ];

  return <RepartitionBars lignes={lignes} />;
}
