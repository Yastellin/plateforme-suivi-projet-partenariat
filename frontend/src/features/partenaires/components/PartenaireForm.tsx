// src/features/partenaires/components/PartenaireForm.tsx

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Loader2, Plus, Save, TriangleAlert, X } from 'lucide-react';
import { creerSchemaPartenaire, type PartenaireFormValues } from '@/lib/validators/partenaire.schema';
import { FloatingLabelInput } from '@/components/forms/inputs/FloatingLabelInput';
import { PhoneInputSanitized } from '@/components/forms/inputs/PhoneInputSanitized';
import { LogoMedia } from '@/components/shared/ImageMedia';
import { useRechercheDoublon, useRechercheDoublonsPartenaireCoordonnees } from '../api/useRechercheDoublon';
import { useDebounce } from '@/hooks/useDebounce';
import type { Partenaire } from '@/types/api';

interface PartenaireFormProps {
  partenaire?: Partenaire;
  nomInitial?: string;
  peutGererVisibilite?: boolean;
  onAnnuler?: () => void;
  onSoumettre: (valeurs: PartenaireFormValues, logo?: File) => void;
  enCours: boolean;
}

// Groupe visuel du formulaire : titre de section et filet horizontal.
function normaliserNomPartenaire(valeur: string): string {
  return valeur
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('fr');
}

function SectionFormulaire({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="flex items-center gap-3 text-[11.5px] font-bold uppercase tracking-[.06em] text-[var(--color-text-secondary)]">
        {titre}
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--color-border)]" />
      </h3>
      {children}
    </section>
  );
}

function valeursFormulaire(partenaire?: Partenaire, nomInitial?: string): PartenaireFormValues {
  return {
      nom: partenaire?.nom ?? nomInitial ?? '',
      type: partenaire?.type ?? '',
      pays: partenaire?.pays ?? '',
      adresse: partenaire?.adresse ?? '',
      telephone: partenaire?.telephone ?? partenaire?.telephones?.[0] ?? '',
      telephones: (partenaire?.telephones ?? []).filter((telephone) => telephone !== partenaire?.telephone),
      email: partenaire?.email ?? partenaire?.emails?.[0] ?? '',
      emails: (partenaire?.emails ?? []).filter((email) => email !== partenaire?.email),
      site_web: partenaire?.site_web ?? '',
      description: partenaire?.description ?? '',
      visibilite: partenaire?.visibilite ?? 'PRIVE',
      est_strategique: partenaire?.est_strategique ?? false,
    };
}

export function PartenaireForm({
  partenaire,
  nomInitial,
  peutGererVisibilite = false,
  onAnnuler,
  onSoumettre,
  enCours,
}: PartenaireFormProps) {
  const champLogoRef = useRef<HTMLInputElement>(null);
  const [logoFichier, setLogoFichier] = useState<File | null>(null);
  const [logoApercu, setLogoApercu] = useState<string | null>(null);
  const [erreurLogo, setErreurLogo] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (logoApercu) URL.revokeObjectURL(logoApercu);
    },
    [logoApercu],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<PartenaireFormValues>({
    resolver: zodResolver(creerSchemaPartenaire()),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: valeursFormulaire(partenaire, nomInitial),
  });

  useEffect(() => {
    if (partenaire && !isDirty) reset(valeursFormulaire(partenaire));
  }, [partenaire, isDirty, reset]);

  const nom = watch('nom') ?? '';
  const pays = watch('pays') ?? '';
  const type = watch('type') ?? '';
  const email = watch('email') ?? '';
  const emailsSupplementaires = watch('emails') ?? [];
  const telephone = watch('telephone') ?? '';
  const telephonesSupplementaires = watch('telephones') ?? [];
  const nomDiffere = useDebounce(nom, 400);
  const emailDifferee = useDebounce(email, 400);
  const telephoneDiffere = useDebounce(telephone, 400);
  const emailsSupplementairesDifferes = useDebounce(emailsSupplementaires, 400);
  const telephonesSupplementairesDifferes = useDebounce(telephonesSupplementaires, 400);
  const { data: doublonsIdentite } = useRechercheDoublon('nom', nomDiffere, {
    pays,
    type,
    etablissement_id: partenaire?.etablissement_id ?? undefined,
  });
  const { data: doublonsEmail } = useRechercheDoublon('email', emailDifferee);
  const { data: doublonsTelephone } = useRechercheDoublon('telephone', telephoneDiffere);
  const { data: doublonsSupplementaires } = useRechercheDoublonsPartenaireCoordonnees(
    emailsSupplementairesDifferes,
    telephonesSupplementairesDifferes,
  );
  const listeDoublonsIdentite = Array.isArray(doublonsIdentite) ? doublonsIdentite : [];
  const listeDoublonsEmail = Array.isArray(doublonsEmail) ? doublonsEmail : [];
  const listeDoublonsTelephone = Array.isArray(doublonsTelephone) ? doublonsTelephone : [];
  const listeDoublonsSupplementaires = Array.isArray(doublonsSupplementaires) ? doublonsSupplementaires : [];
  const idProprietaire = (doublon: { id: string; proprietaire_id?: string }) => doublon.proprietaire_id ?? doublon.id;
  const nomModifie =
    !partenaire || normaliserNomPartenaire(nom) !== normaliserNomPartenaire(partenaire.nom);
  const doublonIdentite = nomModifie
    ? listeDoublonsIdentite.find((doublon) =>
        idProprietaire(doublon) !== partenaire?.id &&
        'raisons_doublon' in doublon &&
        doublon.raisons_doublon?.includes('nom identique'),
      )
    : undefined;
  const doublonEmail = listeDoublonsEmail.find((doublon) => idProprietaire(doublon) !== partenaire?.id);
  const doublonTelephone = listeDoublonsTelephone.find((doublon) => idProprietaire(doublon) !== partenaire?.id);
  const doublonSupplementaire = listeDoublonsSupplementaires.find((doublon) => idProprietaire(doublon) !== partenaire?.id);

  function retirerLogoSelectionne() {
    setLogoFichier(null);
    setLogoApercu(null);
    setErreurLogo(null);
    if (champLogoRef.current) champLogoRef.current.value = '';
  }

  function choisirLogo(fichier?: File) {
    if (!fichier) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(fichier.type)) {
      setLogoFichier(null);
      setLogoApercu(null);
      setErreurLogo('Choisissez une image JPEG, PNG ou WebP.');
      return;
    }
    if (fichier.size > 2 * 1024 * 1024) {
      setLogoFichier(null);
      setLogoApercu(null);
      setErreurLogo('Le logo ne doit pas dépasser 2 Mo.');
      return;
    }
    setErreurLogo(null);
    setLogoFichier(fichier);
    setLogoApercu(URL.createObjectURL(fichier));
  }

  return (
    <form
      onSubmit={handleSubmit((valeurs) => onSoumettre({
        ...valeurs,
        emails: valeurs.emails?.map((item) => item.trim()).filter(Boolean),
        telephones: valeurs.telephones?.map((item) => item.trim()).filter(Boolean),
      }, logoFichier ?? undefined))} noValidate className="flex flex-col gap-8">
      <SectionFormulaire titre="Identité">
      {!partenaire ? (
        <div className="mb-2">
          <p className="mb-2 text-[12.5px] font-medium text-[var(--color-text-secondary)]">
            Logo du partenaire (facultatif)
          </p>
          <div className="flex items-center gap-4">
            <LogoMedia
              src={logoApercu}
              nom={nom || nomInitial || 'Partenaire'}
              className="h-20 w-20 flex-shrink-0 rounded-lg border border-[var(--color-border)] bg-white object-contain p-1 text-lg"
            />
            <div>
              <input
                ref={champLogoRef}
                type="file"
                className="sr-only"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  choisirLogo(event.currentTarget.files?.[0]);
                  event.currentTarget.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => champLogoRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:border-[var(--color-brand)]"
              >
                <ImagePlus className="h-4 w-4" />
                {logoFichier ? 'Remplacer le logo' : 'Ajouter un logo'}
              </button>
              {logoFichier ? (
                <button
                  type="button"
                  onClick={retirerLogoSelectionne}
                  className="ml-2 inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-2 text-xs font-semibold text-[var(--status-expire-fg)] hover:bg-[var(--color-chrome-hover)]"
                >
                  <X className="h-3.5 w-3.5" /> Retirer
                </button>
              ) : null}
              <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">
                JPEG, PNG ou WebP — 2 Mo maximum
              </p>
              {erreurLogo ? (
                <p role="alert" className="mt-1 text-xs text-[var(--status-expire-fg)]">
                  {erreurLogo}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FloatingLabelInput
          label="Nom"
          requis
          autoFocus
          placeholder="Ex : Airtel Madagascar"
          aide="Les noms identiques sont vérifiés sans tenir compte de la casse, des accents ou des espaces superflus."
          erreur={errors.nom?.message}
          {...register('nom')}
        />
        <FloatingLabelInput
          label="Type"
          requis
          placeholder="Ex : Opérateur télécom, ONG, Université"
          erreur={errors.type?.message}
          {...register('type')}
        />
      </div>
      {doublonIdentite ? (
        <div className="mb-4 -mt-2 flex items-center gap-2 px-0.5 text-[11.5px] font-medium text-[var(--status-attente-fg)]">
          <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
          Une fiche avec le même nom existe déjà.
        </div>
      ) : null}

      </SectionFormulaire>

      <SectionFormulaire titre="Coordonnées">
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FloatingLabelInput
          label="Pays"
          requis
          placeholder="Ex : Madagascar"
          erreur={errors.pays?.message}
          {...register('pays')}
        />
        <FloatingLabelInput
          label="Adresse"
          placeholder="Ex : Lot II M 12, Antananarivo"
          erreur={errors.adresse?.message}
          {...register('adresse')}
        />
      </div>

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div>
          <PhoneInputSanitized erreur={errors.telephone?.message} {...register('telephone')} />
          {doublonTelephone ? (
            <div className="mb-4 -mt-3 flex items-center gap-2 px-0.5 text-[11.5px] font-medium text-[var(--status-attente-fg)]">
              <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
              Ce numéro appartient déjà à une autre personne ou un autre partenaire.
            </div>
          ) : null}
        </div>
        <div>
          <FloatingLabelInput
            label="Adresse e-mail"
            type="email"
            placeholder="contact@univ-fianarantsoa.mg"
            erreur={errors.email?.message}
            {...register('email')}
          />
          {doublonEmail ? (
            <div className="mb-4 -mt-3 flex items-center gap-2 px-0.5 text-[11.5px] font-medium text-[var(--status-attente-fg)]">
              <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
              Cet e-mail appartient déjà à une autre personne ou un autre partenaire.
            </div>
          ) : null}
        </div>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {telephonesSupplementaires.map((_, index) => (
            <div key={`telephone-${index}`} className="flex items-start gap-2">
              <div className="flex-1"><PhoneInputSanitized erreur={errors.telephones?.[index]?.message} {...register(`telephones.${index}`)} /></div>
              <button type="button" className="mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive" aria-label={`Retirer le numéro ${index + 2}`} onClick={() => setValue('telephones', telephonesSupplementaires.filter((__, position) => position !== index), { shouldDirty: true, shouldValidate: true })}><X className="h-4 w-4" /></button>
            </div>
          ))}
          {telephonesSupplementaires.length < 9 ? <button type="button" className="inline-flex items-center gap-1 self-start text-xs font-semibold text-[var(--color-brand)]" onClick={() => setValue('telephones', [...telephonesSupplementaires, ''], { shouldDirty: true })}><Plus className="h-3.5 w-3.5" /> Ajouter un numéro</button> : null}
        </div>
        <div className="flex flex-col gap-2">
          {emailsSupplementaires.map((_, index) => (
            <div key={`email-${index}`} className="flex items-start gap-2">
              <div className="flex-1"><FloatingLabelInput label={`Adresse e-mail ${index + 2}`} type="email" placeholder="autre.contact@univ-fianarantsoa.mg" erreur={errors.emails?.[index]?.message} {...register(`emails.${index}`)} /></div>
              <button type="button" className="mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive" aria-label={`Retirer l'adresse e-mail ${index + 2}`} onClick={() => setValue('emails', emailsSupplementaires.filter((__, position) => position !== index), { shouldDirty: true, shouldValidate: true })}><X className="h-4 w-4" /></button>
            </div>
          ))}
          {emailsSupplementaires.length < 9 ? <button type="button" className="inline-flex items-center gap-1 self-start text-xs font-semibold text-[var(--color-brand)]" onClick={() => setValue('emails', [...emailsSupplementaires, ''], { shouldDirty: true })}><Plus className="h-3.5 w-3.5" /> Ajouter une adresse e-mail</button> : null}
        </div>
      </div>
      {doublonSupplementaire ? (
        <div className="mb-4 flex items-center gap-2 text-[11.5px] font-medium text-[var(--status-attente-fg)]"><TriangleAlert className="h-3.5 w-3.5 shrink-0" /> Une coordonnée additionnelle appartient déjà à une autre personne ou un autre partenaire.</div>
      ) : null}

      </SectionFormulaire>

      <SectionFormulaire titre="Présentation">
      <FloatingLabelInput
        label="Site web"
        placeholder="https://www.exemple.mg"
        erreur={errors.site_web?.message}
        {...register('site_web')}
      />

      <div className="mb-4">
        <label htmlFor="description" className="mb-1.5 block text-[12.5px] font-medium text-[var(--color-text-secondary)]">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="Décrivez brièvement l'activité du partenaire"
          className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[13.5px] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-brand)]"
          {...register('description')}
        />
      </div>

      </SectionFormulaire>

      <SectionFormulaire titre="Paramètres">
      {peutGererVisibilite ? (
        <div className="mb-5 flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] px-4 py-3">
          <div>
            <span className="block text-[12.5px] font-semibold">
              Présence sur la vitrine
            </span>
            <span className="block text-xs text-[var(--color-text-secondary)]">
              Un partenaire public et actif apparaît sur la vitrine
            </span>
          </div>
          <select
            className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[12.5px]"
            {...register('visibilite')}
          >
            <option value="PRIVE">Privée</option>
            <option value="PUBLIC">Visible</option>
          </select>
        </div>
      ) : null}

      <label className="mb-6 flex items-center gap-2.5 text-[12.5px] font-medium">
        <input type="checkbox" className="h-[15px] w-[15px] accent-[var(--color-brand)]" {...register('est_strategique')} />
        Partenaire stratégique
      </label>

      </SectionFormulaire>

      <div className="-mx-[18px] flex flex-wrap items-center justify-end gap-3 border-t border-[var(--color-border)] px-[18px] pt-5">
        <button
          type="submit"
          disabled={enCours || !isValid || Boolean(doublonIdentite) || Boolean(doublonEmail) || Boolean(doublonTelephone) || Boolean(doublonSupplementaire)}
          className="flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {enCours ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Enregistrer
        </button>
        {onAnnuler ? (
          <button
            type="button"
            onClick={onAnnuler}
            className="inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text-primary)]"
          >
            Annuler
          </button>
        ) : null}
      </div>
    </form>
  );
}
