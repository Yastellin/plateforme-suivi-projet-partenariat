// src/components/shared/DestructiveConfirmDialog.tsx

import { Button } from "@/components/ui/button";
import { useEffect, useState } from 'react';
import { Loader2, TriangleAlert } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DestructiveConfirmDialogProps {
  ouvert: boolean;
  onFermer: () => void;
  onConfirmer: () => void;
  titre: string;
  description: string;
  nomCible?: string;
  texteConfirmation?: string;
  libelleAction?: string;
  libelleBouton?: string;
  enCours?: boolean;
}

// Palette sémantique partagée ; confirmations et callbacks métier conservés.
export function DestructiveConfirmDialog({
  ouvert,
  onFermer,
  onConfirmer,
  titre,
  description,
  nomCible,
  texteConfirmation,
  libelleAction,
  libelleBouton,
  enCours = false,
}: DestructiveConfirmDialogProps) {
  const [saisie, setSaisie] = useState('');
  const cible = (nomCible ?? texteConfirmation ?? 'CONFIRMER').trim();
  const libelleFinale = libelleAction ?? libelleBouton ?? 'Confirmer';
  const correspond = saisie.trim() === cible;

  useEffect(() => {
    if (ouvert) {
      setSaisie('');
    }
  }, [ouvert]);

  return (
    <Dialog open={ouvert} onOpenChange={(valeur) => !valeur && onFermer()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--status-expire-bg)] text-[var(--status-expire-fg)]">
            <TriangleAlert className="h-5 w-5" />
          </div>
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <label htmlFor="confirmation-saisie" className="mb-1.5 block text-[12.5px] font-medium text-[var(--color-text-secondary)]">
            Tapez « {cible} » pour confirmer
          </label>
          <input
            id="confirmation-saisie"
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
            autoComplete="off"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--status-expire-fg)]"
          />
        </div>

        {/* La nouvelle palette ne change ni la saisie obligatoire ni le blocage en cours. */}
        <DialogFooter>
          <Button
            variant="secondary"
            type="button"
            onClick={onFermer}
            disabled={enCours}
          >
            Annuler
          </Button>
          <Button
            variant="danger"
            type="button"
            onClick={onConfirmer}
            disabled={!correspond || enCours}
          >
            {enCours ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {libelleFinale}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}