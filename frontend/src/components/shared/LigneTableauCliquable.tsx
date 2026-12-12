import type { ComponentPropsWithoutRef, MouseEvent, SyntheticEvent } from 'react';
import { useHref, useNavigate, type To, type NavigateOptions } from 'react-router-dom';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentPropsWithoutRef<'tr'>, 'onClick' | 'onAuxClick' | 'onKeyDown' | 'tabIndex'> & {
  vers: To;
  state?: NavigateOptions['state'];
  libelle: string;
};

/** Ligne navigable conservant la sémantique du tableau et les vrais liens.
 * Marquer la cellule Actions avec data-actions pour exclure aussi ses espaces vides.
 */
export function LigneTableauCliquable({ vers, state, libelle, className, children, ...props }: Props) {
  const navigate = useNavigate();
  const href = useHref(vers);

  function interactionIndependante(event: SyntheticEvent<HTMLTableRowElement>) {
    const cible = event.target;
    if (!(cible instanceof Element) || !event.currentTarget.contains(cible)) return true;
    return event.defaultPrevented || Boolean(cible.closest(
      'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"]), [data-actions], [data-row-click-ignore]',
    ));
  }

  function naviguer(event: MouseEvent<HTMLTableRowElement>) {
    if (interactionIndependante(event) || event.altKey) return;
    if (window.getSelection()?.toString()) return;
    if (event.button === 1 || event.ctrlKey || event.metaKey || event.shiftKey) {
      event.preventDefault();
      window.open(href, '_blank', 'noopener,noreferrer');
    } else if (event.button === 0) {
      navigate(vers, { state });
    }
  }

  return (
    <tr
      {...props}
      tabIndex={0}
      aria-label={libelle}
      className={cn(
        'cursor-pointer transition-colors hover:bg-[var(--color-page-bg)] focus-visible:bg-[var(--color-page-bg)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-brand)] [&>[data-actions]]:cursor-default',
        className,
      )}
      onClick={naviguer}
      onAuxClick={(event) => { if (event.button === 1) naviguer(event); }}
      onKeyDown={(event) => {
        // Ne pas intercepter Entrée sur un lien ou un bouton enfant.
        if (event.key !== 'Enter' || event.target !== event.currentTarget || event.defaultPrevented || event.altKey) return;
        event.preventDefault();
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          navigate(vers, { state });
        }
      }}
    >
      {children}
    </tr>
  );
}
