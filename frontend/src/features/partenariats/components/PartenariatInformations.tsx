import { MetadonneesEntite } from '@/components/shared/ChampInformation';
import { Panel, PanelHeader, PanelBody } from '@/components/shared/Panel';
import { DataLabel, DataValue } from '@/components/shared/typography';
// src/features/partenariats/components/PartenariatInformations.tsx

import type { ReactNode } from 'react';
import { LienDetailContextuel } from '@/components/shared/LienDetailContextuel';
import { LogoMedia } from '@/components/shared/ImageMedia';
import { dateInformation } from '@/lib/detail-information';
import { LIBELLES_STATUT_PARTENARIAT, LIBELLES_DOMAINE_PARTENARIAT } from '@/lib/status-mappings';
import type { Partenariat } from '@/types/api';
import { CHAMPS_SUIVI } from '../lib/champs-suivi';

interface PartenariatInformationsProps {
  partenariat: Partenariat;
  cheminBase: string;
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return <Panel><PanelHeader titre={titre} /><PanelBody>{children}</PanelBody></Panel>;
}

function Champ({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div>
      <DataLabel>{libelle}</DataLabel>
      <DataValue className="whitespace-pre-line">{children == null || children === '' ? 'Non renseigné' : children}</DataValue>
    </div>
  );
}

export function PartenariatInformations({ partenariat, cheminBase }: PartenariatInformationsProps) {
  // Audit : garder aussi les champs de suivi non renseignés, sans carte masquée.
  const champsSuiviRenseignes = CHAMPS_SUIVI;

  return (
    <div className="flex flex-col gap-6">
      <Section titre="Informations générales">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ libelle="Intitulé">{partenariat.intitule}</Champ>
          <Champ libelle="Statut">{LIBELLES_STATUT_PARTENARIAT[partenariat.statut]?.libelle ?? partenariat.statut}</Champ>
          <MetadonneesEntite entite={partenariat} />
          <Champ libelle="Domaine">{LIBELLES_DOMAINE_PARTENARIAT[partenariat.domaine]}</Champ>
          <Champ libelle="Période">
            <span className="font-mono">
              {dateInformation(partenariat.date_debut) ?? 'Non renseigné'}
              {partenariat.date_fin ? ` au ${dateInformation(partenariat.date_fin) ?? 'Non renseigné'}` : ' (sans date de fin)'}
            </span>
          </Champ>
          <div className="sm:col-span-2">
            <Champ libelle="Objet">{partenariat.objet ?? 'Non renseigné'}</Champ>
          </div>
        </dl>
      </Section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Section titre="Établissements concernés">
          {partenariat.etablissements.length === 0 ? (
            <p className="text-[13px] text-[var(--color-text-secondary)]">Aucun établissement associé.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-[13.5px]">
              {partenariat.etablissements.map((etablissement) => (
                <li key={etablissement.id} className="flex items-center gap-2.5">
                  <LogoMedia
                    src={etablissement.logo_url}
                    nom={etablissement.nom}
                    className="h-8 w-8 shrink-0 rounded-md border border-[var(--color-border)] bg-white object-contain p-0.5 text-[10px]"
                    loading="lazy"
                  />
                  <span>
                    <span className="font-semibold">{etablissement.sigle ?? etablissement.nom}</span>
                    {etablissement.sigle ? (
                      <span className="text-[var(--color-text-secondary)]">{` ${etablissement.nom}`}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section titre="Partenaires concernés">
          {partenariat.partenaires.length === 0 ? (
            <p className="text-[13px] text-[var(--color-text-secondary)]">Aucun partenaire associé.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-[13.5px]">
              {partenariat.partenaires.map((partenaire) => (
                <li key={partenaire.id}>
                  <LienDetailContextuel
                    to={`${cheminBase}/partenaires-partenariats/partenaires/${partenaire.id}`}
                    className="flex items-center gap-2.5 font-semibold text-[var(--color-brand)] hover:underline"
                  >
                    <LogoMedia
                      src={partenaire.logo_url}
                      nom={partenaire.nom}
                      className="h-8 w-8 shrink-0 rounded-md border border-[var(--color-border)] bg-white object-contain p-0.5 text-[10px]"
                      loading="lazy"
                    />
                    {partenaire.nom}
                  </LienDetailContextuel>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {champsSuiviRenseignes.length > 0 ? (
        <Section titre="Suivi">
          <dl className="flex flex-col gap-4">
            {champsSuiviRenseignes.map((champ) => (
              <Champ key={champ.cle} libelle={champ.libelle}>
                {partenariat[champ.cle]}
              </Champ>
            ))}
          </dl>
        </Section>
      ) : null}
    </div>
  );
}
