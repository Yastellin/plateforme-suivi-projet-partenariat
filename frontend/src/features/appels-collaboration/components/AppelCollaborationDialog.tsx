// src/features/appels-collaboration/components/AppelCollaborationDialog.tsx
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreerAppelCollaboration,
  useModifierAppelCollaboration,
  type AppelCollaboration,
  type CibleAppel,
  type PayloadAppel,
} from "@/features/appels-collaboration/api/useAppelsCollaboration";

interface Props {
  /** Appel existant (modification) ; absent pour une création. */
  appel?: AppelCollaboration;
  cible?: CibleAppel;
  onFermer: () => void;
}

function messageErreur(erreur: unknown, defaut: string): string {
  const message = (erreur as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? defaut;
}

/** Formulaire interne de rédaction d'un appel à collaboration (brouillon). */
export function AppelCollaborationDialog({ appel, cible, onFermer }: Props) {
  const creation = useCreerAppelCollaboration();
  const modification = useModifierAppelCollaboration();
  const enCours = creation.isPending || modification.isPending;

  const [valeurs, setValeurs] = useState({
    titre: appel?.titre ?? "",
    description: appel?.description ?? "",
    type_collaboration: appel?.type_collaboration ?? "",
    date_limite: appel?.date_limite ? appel.date_limite.slice(0, 10) : "",
    contact_nom: appel?.contact_nom ?? "",
    contact_email: appel?.contact_email ?? "",
    contact_telephone: appel?.contact_telephone ?? "",
  });

  function majChamp(champ: keyof typeof valeurs, valeur: string) {
    setValeurs((actuel) => ({ ...actuel, [champ]: valeur }));
  }

  async function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    const payload: PayloadAppel = {
      titre: valeurs.titre.trim(),
      description: valeurs.description.trim(),
      type_collaboration: valeurs.type_collaboration.trim(),
      date_limite: valeurs.date_limite ? `${valeurs.date_limite}T00:00:00.000Z` : undefined,
      contact_nom: valeurs.contact_nom.trim(),
      contact_email: valeurs.contact_email.trim(),
      contact_telephone: valeurs.contact_telephone.trim() || undefined,
    };
    try {
      if (appel) {
        await modification.mutateAsync({ id: appel.id, ...payload });
        toast.success("Appel à collaboration modifié.");
      } else {
        await creation.mutateAsync({ ...payload, ...cible } as PayloadAppel & CibleAppel);
        toast.success("Appel à collaboration créé en brouillon.");
      }
      onFermer();
    } catch (erreur) {
      toast.error(messageErreur(erreur, "L’appel n’a pas pu être enregistré."));
    }
  }

  return (
    <Dialog open onOpenChange={(ouvert) => !ouvert && onFermer()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={enregistrer} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{appel ? "Modifier l’appel" : "Nouvel appel à collaboration"}</DialogTitle>
            <DialogDescription>
              {appel?.statut === "PUBLIEE"
                ? "Cet appel est publié : les modifications sont visibles immédiatement sur la page publique."
                : "L’appel est enregistré en brouillon. Il n’apparaît sur l’espace public qu’après publication."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appel-titre">Titre</Label>
            <Input id="appel-titre" value={valeurs.titre} maxLength={255} onChange={(e) => majChamp("titre", e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appel-type">Type de collaboration</Label>
            <Input
              id="appel-type"
              value={valeurs.type_collaboration}
              maxLength={100}
              placeholder="Ex. financement, stage, co-encadrement"
              onChange={(e) => majChamp("type_collaboration", e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appel-description">Description du besoin</Label>
            <Textarea id="appel-description" value={valeurs.description} rows={5} onChange={(e) => majChamp("description", e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appel-date-limite">Date limite (facultative)</Label>
            <Input id="appel-date-limite" type="date" value={valeurs.date_limite} onChange={(e) => majChamp("date_limite", e.target.value)} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="appel-contact-nom">Contact (nom)</Label>
              <Input id="appel-contact-nom" value={valeurs.contact_nom} maxLength={255} onChange={(e) => majChamp("contact_nom", e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="appel-contact-email">Contact (e-mail)</Label>
              <Input id="appel-contact-email" type="email" value={valeurs.contact_email} onChange={(e) => majChamp("contact_email", e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="appel-contact-tel">Contact (téléphone, facultatif)</Label>
              <Input id="appel-contact-tel" value={valeurs.contact_telephone} maxLength={50} onChange={(e) => majChamp("contact_telephone", e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onFermer}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" disabled={enCours}>
              {enCours ? "Enregistrement…" : appel ? "Enregistrer les modifications" : "Enregistrer le brouillon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
