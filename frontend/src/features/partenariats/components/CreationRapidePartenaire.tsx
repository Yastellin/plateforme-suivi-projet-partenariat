import { AlertMessage } from '@/components/shared/AlertMessage';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { PartenaireForm } from '@/features/partenaires/components/PartenaireForm';
import { useCreatePartenaire } from '@/features/partenaires/api/useCreatePartenaire';
import { useAuth } from '@/hooks/useAuth';
import type { PartenaireFormValues } from '@/lib/validators/partenaire.schema';
import type { Partenaire } from '@/types/api';

interface CreationRapidePartenaireProps {
  nomInitial: string;
  onFermer: () => void;
  onCreation: (partenaire: Partenaire) => void;
}

export function CreationRapidePartenaire({ nomInitial, onFermer, onCreation }: CreationRapidePartenaireProps) {
  const { utilisateur } = useAuth();
  const [erreur, setErreur] = useState('');
  const { mutateAsync: creer, isPending } = useCreatePartenaire();
  const envoiRef = useRef(false);

  function fermer() {
    if (!envoiRef.current) onFermer();
  }

  async function soumettre(valeurs: PartenaireFormValues, logo?: File) {
    if (envoiRef.current) return;
    envoiRef.current = true;
    setErreur('');
    try {
      const { partenaire, logoTeleverse } = await creer({ valeurs, logo });
      onCreation(partenaire);
      if (logo && !logoTeleverse) {
        toast.error('Partenaire créé et sélectionné, mais le logo n’a pas pu être envoyé. Vous pourrez le réessayer depuis sa fiche.');
      } else {
        toast.success('Partenaire créé et sélectionné');
      }
      onFermer();
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'La création a échoué. Veuillez réessayer.');
    } finally {
      envoiRef.current = false;
    }
  }

  return (
    <Dialog open onOpenChange={(ouvert) => { if (!ouvert) fermer(); }}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-[880px]"
        showCloseButton={!isPending}
        // Le portail conserve la propagation React : ne pas soumettre le wizard parent.
        onSubmit={(evenement) => evenement.stopPropagation()}
        aria-busy={isPending}
      >
        <DialogHeader>
          <DialogTitle>Nouveau partenaire</DialogTitle>
          <DialogDescription>
            Renseignez la fiche complète du partenaire. Il sera automatiquement sélectionné après l’enregistrement.
          </DialogDescription>
        </DialogHeader>
        {erreur ? <AlertMessage variant="error" as="p">{erreur}</AlertMessage> : null}
        <fieldset disabled={isPending} className="min-w-0">
          <PartenaireForm
            nomInitial={nomInitial}
            peutGererVisibilite={utilisateur?.role === 'PRESIDENCE'}
            onAnnuler={fermer}
            onSoumettre={soumettre}
            enCours={isPending}
          />
        </fieldset>
      </DialogContent>
    </Dialog>
  );
}
