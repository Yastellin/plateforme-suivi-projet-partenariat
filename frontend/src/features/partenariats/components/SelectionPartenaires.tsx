// src/features/partenariats/components/SelectionPartenaires.tsx

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ChecklistSelection, type OptionSelection } from '@/components/forms/ChecklistSelection';
import { usePartenaires } from '@/features/partenaires/api/usePartenaires';
import { useDebounce } from '@/hooks/useDebounce';
import { CreationRapidePartenaire } from './CreationRapidePartenaire';

const LIMITE_OPTIONS = 100;

interface SelectionPartenairesProps {
  selection: string[];
  libelles: Record<string, string>;
  onChange: (ids: string[], libellesAjoutes: Record<string, string>) => void;
  erreur?: string;
  autoriserCreation?: boolean;
}

export function SelectionPartenaires({ selection, libelles, onChange, erreur, autoriserCreation = false }: SelectionPartenairesProps) {
  const [recherche, setRecherche] = useState('');
  const [creationOuverte, setCreationOuverte] = useState(false);
  const [partenairesCrees, setPartenairesCrees] = useState<OptionSelection[]>([]);
  const rechercheDifferee = useDebounce(recherche, 300);
  const { data, isLoading } = usePartenaires({ page: 1, limit: LIMITE_OPTIONS, recherche: rechercheDifferee });

  const resultats = (data?.data ?? []).map((partenaire) => ({
    id: partenaire.id,
    libelle: partenaire.nom,
    detail: `${partenaire.type}, ${partenaire.pays}`,
  }));
  // Conserver les créations même avant le refetch, hors des 100 premiers résultats,
  // ou lorsqu'une recherche encore en cours ne contient pas leur nom.
  const optionsParId = new Map<string, OptionSelection>();
  for (const option of [...partenairesCrees, ...resultats]) optionsParId.set(option.id, option);
  for (const id of selection) {
    if (!optionsParId.has(id)) optionsParId.set(id, { id, libelle: libelles[id] ?? id });
  }
  const options = [...optionsParId.values()];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ChecklistSelection
        options={options}
        selection={selection}
        libelles={libelles}
        onChange={onChange}
        chargement={isLoading && partenairesCrees.length === 0 && selection.length === 0}
        messageVide={recherche ? 'Aucun partenaire ne correspond à cette recherche.' : 'Aucun partenaire disponible.'}
        recherche={{ valeur: recherche, onChange: setRecherche, placeholder: 'Rechercher un partenaire' }}
        actionRecherche={autoriserCreation ? (
          <button
            type="button"
            onClick={() => setCreationOuverte(true)}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] px-3.5 text-[13px] font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-chrome-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Créer un partenaire
          </button>
        ) : null}
        erreur={erreur}
      />
      {creationOuverte ? (
        <CreationRapidePartenaire
          nomInitial={recherche.trim()}
          onFermer={() => setCreationOuverte(false)}
          onCreation={(partenaire) => {
            setPartenairesCrees((precedents) => [...precedents, {
              id: partenaire.id,
              libelle: partenaire.nom,
              detail: `${partenaire.type}, ${partenaire.pays}`,
            }]);
            setRecherche('');
            onChange([...new Set([...selection, partenaire.id])], { [partenaire.id]: partenaire.nom });
          }}
        />
      ) : null}
    </div>
  );
}
