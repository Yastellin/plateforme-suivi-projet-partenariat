// src/features/documents/components/DocumentModifierDialog.tsx
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useModifierDocument } from "@/features/documents/api/useModifierDocument";
import type { DocumentFichier, TypeDocument } from "@/types/api";

const TYPES: { value: TypeDocument; label: string }[] = [
  { value: "TDR", label: "Termes de référence" },
  { value: "DESCRIPTION", label: "Description de projet" },
  { value: "CONVENTION", label: "Convention" },
  { value: "AUTRE", label: "Autre" },
];

interface DocumentModifierDialogProps {
  document: DocumentFichier;
  onFermer: () => void;
}

/** Modification des métadonnées (nom et type). Le fichier n'est pas remplacé ici. */
// Couleurs et états partagés ; les callbacks métier et le reset des formulaires restent inchangés.
export function DocumentModifierDialog({ document, onFermer }: DocumentModifierDialogProps) {
  const [nom, setNom] = useState(document.nom_fichier);
  const [type, setType] = useState<TypeDocument>(document.type);
  const modification = useModifierDocument();

  const nomNettoye = nom.trim();
  const modifie = nomNettoye !== document.nom_fichier || type !== document.type;

  async function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    if (!nomNettoye || !modifie) return;
    try {
      await modification.mutateAsync({
        id: document.id,
        nom_fichier: nomNettoye !== document.nom_fichier ? nomNettoye : undefined,
        type: type !== document.type ? type : undefined,
      });
      toast.success("Document modifié.");
      onFermer();
    } catch (erreur) {
      const message = (erreur as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message ?? "Le document n’a pas pu être modifié.");
    }
  }

  return (
    <Dialog open onOpenChange={(ouvert) => !ouvert && onFermer()}>
      <DialogContent>
        <form onSubmit={enregistrer} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Modifier le document</DialogTitle>
            <DialogDescription>
              Modifiez le nom ou le type. Pour remplacer le fichier, utilisez « Nouvelle version ».
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="document-nom">Nom du document</Label>
            <Input
              id="document-nom"
              value={nom}
              maxLength={255}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="document-type">Type</Label>
            <Select value={type} onValueChange={(valeur) => setType(valeur as TypeDocument)}>
              <SelectTrigger id="document-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onFermer}>
              Annuler
            </Button>
            <Button variant="primary" type="submit" disabled={!nomNettoye || !modifie || modification.isPending}>
              {modification.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
