// src/components/shared/ConfirmDialog.tsx

import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ConfirmDialogProps {
  ouvert?: boolean;
  open?: boolean;
  onFermer?: () => void;
  onOpenChange?: (ouvert: boolean) => void;
  onConfirmer?: () => void;
  onConfirm?: () => void;
  titre: string;
  description: string;
  libelleAction?: string;
  libelleConfirmation?: string;
  libelleAnnulation?: string;
  enCours?: boolean;
  destructif?: boolean;
}

// Palette sémantique partagée ; confirmations et callbacks métier conservés.
export function ConfirmDialog({
  ouvert,
  open,
  onFermer,
  onOpenChange,
  onConfirmer,
  onConfirm,
  titre,
  description,
  libelleAction = 'Confirmer',
  libelleConfirmation,
  libelleAnnulation = 'Annuler',
  enCours = false,
  destructif = false,
}: ConfirmDialogProps) {
  const isOpen = ouvert ?? open ?? false;
  const handleClose = onFermer ?? ((() => onOpenChange?.(false)) as () => void);
  const handleConfirm = onConfirmer ?? onConfirm ?? (() => undefined);
  const actionLabel = libelleConfirmation ?? libelleAction;

  return (
    <Dialog open={isOpen} onOpenChange={(valeur) => {
      if (!valeur) {
        handleClose();
      } else if (onOpenChange) {
        onOpenChange(valeur);
      }
    }}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Seule une confirmation destructive est rouge ; publier/valider reste vert. */}
        <DialogFooter>
          <Button
            variant="secondary"
            type="button"
            onClick={handleClose}
            disabled={enCours}
          >
            {libelleAnnulation}
          </Button>
          <Button
            variant={destructif ? "danger" : "primary"}
            type="button"
            onClick={handleConfirm}
            disabled={enCours}
          >
            {enCours ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}