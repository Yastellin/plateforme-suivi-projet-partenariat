import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { feedbackClasses, feedbackIcons, validationVariant, type FeedbackVariant } from '@/lib/feedback';

type AlertMessageProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  variant?: FeedbackVariant;
  title?: ReactNode;
  as?: 'div' | 'p' | 'span';
  compact?: boolean;
  announce?: boolean;
};

/** Même palette pour les bannières et messages de champ ; l'icône décorative
 * évite de dépendre de la couleur seule. Les ids/aria-describedby restent intacts.
 * announce=false évite une deuxième région live si le parent annonce déjà le retour.
 */
export function AlertMessage({ variant = 'info', title, as: Tag = 'div', compact = false, announce = true, children, className, ...props }: AlertMessageProps) {
  const Icon = feedbackIcons[variant];
  const Content = Tag === 'div' ? 'div' : 'span';
  const urgent = variant === 'error' || variant === 'warning';
  return (
    <Tag
      role={announce ? (urgent ? 'alert' : 'status') : undefined}
      aria-live={announce ? (urgent ? 'assertive' : 'polite') : undefined}
      aria-atomic={announce ? true : undefined}
      {...props}
      data-feedback={variant}
      className={cn('flex items-start gap-2 rounded-lg border text-sm', compact ? 'px-2 py-1.5' : 'p-3', feedbackClasses[variant], className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <Content className="min-w-0 flex-1">
        {title ? <strong className="mb-1 block font-semibold">{title}</strong> : null}
        {children}
      </Content>
    </Tag>
  );
}

/** Les textes issus des validateurs déterminent warning (requis) ou error
 * (format, valeur invalide), sans modifier les règles de validation existantes.
 */
export function FieldMessage({ children, ...props }: Omit<AlertMessageProps, 'variant'>) {
  return <AlertMessage as="p" compact {...props} variant={validationVariant(children)}>{children}</AlertMessage>;
}
