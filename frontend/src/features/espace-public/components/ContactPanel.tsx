import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { FormulaireContact } from "./FormulaireContact";
export function ContactPanel({
  sujet,
  fermer,
  retourFocus,
}: {
  sujet: string;
  fermer: () => void;
  retourFocus: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) fermer();
      }}
    >
      <DialogContent
        className="uf-contact-panel"
        aria-describedby="contact-description"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          retourFocus();
        }}
      >
        <DialogTitle>Parlons de votre projet</DialogTitle>
        <DialogDescription id="contact-description">
          Écrivez à l’équipe Projet et Partenariat de l’Université de
          Fianarantsoa.
        </DialogDescription>
        <FormulaireContact sujet={sujet} />
      </DialogContent>
    </Dialog>
  );
}
