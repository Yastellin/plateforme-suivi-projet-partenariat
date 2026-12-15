import {
  DetailBlock,
  DetailField as Champ,
} from "@/components/shared/DetailBlock";
import { dateInformation } from "@/lib/detail-information";
import type { Convention } from "@/types/api";

export function ConventionInformations({
  convention,
}: {
  convention: Convention;
}) {
  // La signature est une date métier ; création, modification et ID sont exclus.
  return (
    <div className="space-y-6">
      <DetailBlock titre="Informations générales">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Titre">{convention.titre}</Champ>
          <Champ libelle="Référence">{convention.reference}</Champ>
          <Champ libelle="Établissement">{convention.etablissement_nom}</Champ>
          <div className="sm:col-span-2">
            <Champ libelle="Description" description>
              {convention.description}
            </Champ>
          </div>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Période">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Date de signature">
            {dateInformation(convention.date_signature)}
          </Champ>
          <Champ libelle="Date de début">
            {dateInformation(convention.date_debut)}
          </Champ>
          <Champ libelle="Date de fin">
            {dateInformation(convention.date_fin)}
          </Champ>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Rattachements">
        <dl className="grid gap-4">
          <Champ libelle="Partenariat">
            {convention.partenariat ? (
              <>
                {convention.partenariat.libelle}
                {convention.partenariat.complement ? (
                  <span className="mt-1 block text-sm font-normal text-slate-600 dark:text-slate-400">
                    {convention.partenariat.complement}
                  </span>
                ) : null}
              </>
            ) : undefined}
          </Champ>
          <Champ libelle="Projet">
            {convention.projet ? (
              <>
                {convention.projet.libelle}
                {convention.projet.complement ? (
                  <span className="mt-1 block text-sm font-normal text-slate-600 dark:text-slate-400">
                    {convention.projet.complement}
                  </span>
                ) : null}
              </>
            ) : undefined}
          </Champ>
          <Champ libelle="Cotutelle">
            {convention.cotutelle ? (
              <>
                {convention.cotutelle.libelle}
                {convention.cotutelle.complement ? (
                  <span className="mt-1 block text-sm font-normal text-slate-600 dark:text-slate-400">
                    {convention.cotutelle.complement}
                  </span>
                ) : null}
              </>
            ) : undefined}
          </Champ>
        </dl>
      </DetailBlock>
    </div>
  );
}
