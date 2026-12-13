import {
  DetailBlock,
  DetailField as Champ,
} from "@/components/shared/DetailBlock";
import { LienDetailContextuel } from "@/components/shared/LienDetailContextuel";
import { dateInformation } from "@/lib/detail-information";
import { LIBELLES_DOMAINE_PARTENARIAT } from "@/lib/status-mappings";
import type { Partenariat } from "@/types/api";
import { CHAMPS_SUIVI } from "../lib/champs-suivi";

export function PartenariatInformations({
  partenariat,
  cheminBase,
}: {
  partenariat: Partenariat;
  cheminBase: string;
}) {
  // Les blocs ne présentent que les informations métier, sans métadonnées système.
  return (
    <div className="space-y-6">
      <DetailBlock titre="Informations générales">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Intitulé">{partenariat.intitule}</Champ>
          <Champ libelle="Domaine">
            {LIBELLES_DOMAINE_PARTENARIAT[partenariat.domaine] ??
              partenariat.domaine}
          </Champ>
          <div className="sm:col-span-2">
            <Champ libelle="Objet" description>
              {partenariat.objet}
            </Champ>
          </div>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Période">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Date de début">
            {dateInformation(partenariat.date_debut)}
          </Champ>
          <Champ libelle="Date de fin">
            {dateInformation(partenariat.date_fin)}
          </Champ>
          <Champ libelle="Transmission">
            {partenariat.soumis_le ? "Transmis à la Présidence" : undefined}
          </Champ>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Établissements concernés">
        <dl>
          <Champ libelle="Établissements">
            {partenariat.etablissements.length ? (
              <ul className="space-y-2">
                {partenariat.etablissements.map((e) => (
                  <li key={e.id}>
                    {e.nom}
                    {e.sigle ? ` (${e.sigle})` : ""}
                  </li>
                ))}
              </ul>
            ) : undefined}
          </Champ>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Partenaires concernés">
        <dl>
          <Champ libelle="Partenaires">
            {partenariat.partenaires.length ? (
              <ul className="space-y-2">
                {partenariat.partenaires.map((p) => (
                  <li key={p.id}>
                    <LienDetailContextuel
                      to={`${cheminBase}/partenaires-partenariats/partenaires/${p.id}`}
                      className="text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      {p.nom}
                    </LienDetailContextuel>
                  </li>
                ))}
              </ul>
            ) : undefined}
          </Champ>
        </dl>
      </DetailBlock>
      <DetailBlock titre="Suivi">
        <dl className="grid gap-4">
          {CHAMPS_SUIVI.map((c) => (
            <Champ key={c.cle} libelle={c.libelle} description>
              {partenariat[c.cle]}
            </Champ>
          ))}
        </dl>
      </DetailBlock>
    </div>
  );
}
