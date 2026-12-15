import {
  DetailBlock,
  DetailField as Champ,
} from "@/components/shared/DetailBlock";
import type { Partenaire } from "@/types/api";

export function PartenaireCoordonnees({
  partenaire,
}: {
  partenaire: Partenaire;
}) {
  // Audit : les tableaux API peuvent contenir d'autres coordonnées que la
  // valeur principale héritée ; conserver toutes les valeurs sans doublons.
  const emails = [
    ...new Set(
      [partenaire.email, ...(partenaire.emails ?? [])].filter(Boolean),
    ),
  ];
  const telephones = [
    ...new Set(
      [partenaire.telephone, ...(partenaire.telephones ?? [])].filter(Boolean),
    ),
  ];
  return (
    <DetailBlock titre="Coordonnées">
      <dl className="grid gap-4">
        <Champ libelle="Adresses e-mail">{emails.join("\n")}</Champ>
        <Champ libelle="Téléphones">{telephones.join("\n")}</Champ>
        <Champ libelle="Site web">
          {partenaire.site_web ? (
            <a
              href={partenaire.site_web}
              target="_blank"
              rel="noreferrer"
              className="break-all text-[var(--color-brand)] hover:underline"
            >
              {partenaire.site_web}
            </a>
          ) : undefined}
        </Champ>
      </dl>
    </DetailBlock>
  );
}
