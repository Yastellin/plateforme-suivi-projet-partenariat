// src/features/documents/components/SectionDocumentsEntite.tsx
import { DocumentDropzone } from "@/features/documents/components/DocumentDropzone";
import { ListeDocumentsEntite } from "@/features/documents/components/ListeDocumentsEntite";

interface SectionDocumentsEntiteProps {
  projetId?: string;
  partenaireId?: string;
  /** Ajout, modification et nouvelle version : réservés à la Présidence. */
  peutModifier?: boolean;
  /** Suppression définitive avec confirmation, réservée à la Présidence. */
  peutSupprimer?: boolean;
}

/** Ajout de documents et liste éditable pour un projet ou un partenaire. */
export function SectionDocumentsEntite({ projetId, partenaireId, peutModifier = false, peutSupprimer = false }: SectionDocumentsEntiteProps) {
  return (
    <div className="flex flex-col gap-4">
      {peutModifier ? <DocumentDropzone projetId={projetId} partenaireId={partenaireId} /> : null}
      <div>
        <h3 className="mb-2 font-heading text-sm font-semibold">Documents existants</h3>
        <ListeDocumentsEntite projetId={projetId} partenaireId={partenaireId} peutModifier={peutModifier} peutSupprimer={peutSupprimer} />
      </div>
    </div>
  );
}
