import { typographyClasses } from '@/lib/typography';
import { FieldMessage } from '@/components/shared/AlertMessage';
// src/components/forms/inputs/FloatingLabelInput.tsx

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FloatingLabelInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  aide?: string;
  erreur?: string;
  icone?: ReactNode;
  suffixe?: ReactNode;
  libelleRemonte?: boolean;
  requis?: boolean;
  /** Regex des caracteres interdits, supprimes a la frappe (validation temps reel). */
  caracteresInterdits?: RegExp;
}

function nettoyer(valeur: string, interdits?: RegExp, maxLength?: number) {
  if (!interdits) return valeur;
  let resultat = valeur.replace(interdits, "");
  if (maxLength !== undefined && resultat.length > maxLength) {
    resultat = resultat.slice(0, maxLength);
  }
  return resultat;
}

export const FloatingLabelInput = forwardRef<HTMLInputElement, FloatingLabelInputProps>(
  ({ label, aide, erreur, icone, suffixe, libelleRemonte = true, requis = false, className, id, placeholder, caracteresInterdits, ...props }, ref) => {
    const idGenere = useId();
    const inputId = id ?? idGenere;

    return (
      <div className="mb-4">
        <div className="relative">
          {icone ? (
            <span className="pointer-events-none absolute left-[13px] top-[15px] text-[var(--color-text-secondary)] [&>svg]:h-4 [&>svg]:w-4">
              {icone}
            </span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            placeholder={placeholder ?? (libelleRemonte ? label : ' ')}
            className={cn(
              'peer w-full rounded-[var(--radius-sm)] border bg-[var(--color-surface)] pb-2 pt-4 text-[13.5px]',
              'text-[var(--color-text-primary)] outline-none transition-[border-color,box-shadow]',
              // UX : un vrai label reste au-dessus ; le placeholder n'est plus un titre en capitales.
              'normal-case placeholder:normal-case',
              libelleRemonte ? 'placeholder:text-[var(--color-text-secondary)]' : 'placeholder:text-transparent focus:placeholder:text-[var(--color-text-secondary)]',
              'border-[var(--color-border)] focus:border-[var(--color-brand)]',
              'focus:shadow-[0_0_0_3px_rgba(54,125,86,0.16)]',
              icone ? 'pl-10' : 'pl-[13px]',
              suffixe ? 'pr-10' : 'pr-[13px]',
              erreur && 'border-[var(--status-expire-fg)]',
              className,
            )}
            aria-invalid={Boolean(erreur)}
            aria-describedby={aide || erreur ? `${inputId}-aide` : undefined}
            {...props}
            onChange={(evenement) => {
              const entree = evenement.target;
              const propre = nettoyer(entree.value, caracteresInterdits, props.maxLength as number | undefined);
              if (propre !== entree.value) {
                entree.value = propre;
              }
              props.onChange?.(evenement);
            }}
          />

          <label
            htmlFor={inputId}
            data-typography="form-label"
            className={cn(
              'cursor-text absolute left-[13px] top-[14px] bg-[var(--color-surface)] px-1',
              typographyClasses.formLabel, 'transition-all',
              icone && 'left-10',
              'peer-focus:left-[11px] peer-focus:top-[-8px]',
              'peer-[&:not(:placeholder-shown)]:left-[11px] peer-[&:not(:placeholder-shown)]:top-[-8px]',
              libelleRemonte && 'left-[11px] top-[-8px]',
            )}
          >
            {label}
            {requis ? (
              <span className="text-[var(--status-expire-fg)]" aria-hidden="true">
                {' *'}
              </span>
            ) : null}
          </label>

          {suffixe ? <span className="absolute right-2 top-[10px]">{suffixe}</span> : null}
        </div>

        {erreur ? (
          <FieldMessage as="p" id={`${inputId}-aide`} className="mt-1">
            {erreur}
          </FieldMessage>
        ) : aide ? (
          <p id={`${inputId}-aide`} className="mt-1 px-0.5 text-[11.5px] text-[var(--color-text-secondary)]">
            {aide}
          </p>
        ) : null}
      </div>
    );
  },
);

FloatingLabelInput.displayName = 'FloatingLabelInput';
