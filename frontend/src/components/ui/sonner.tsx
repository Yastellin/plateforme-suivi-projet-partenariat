import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { feedbackClasses, feedbackIcons } from '@/lib/feedback';
import { cn } from '@/lib/utils';

const Toaster = ({ toastOptions, icons, className, ...props }: ToasterProps) => {
  // Utiliser le vrai thème de l'application, pas un provider next-themes absent.
  const { theme } = useTheme();
  const { success: Success, error: ErrorIcon, warning: Warning, info: Information } = feedbackIcons;
  return (
    <Sonner
      {...props}
      theme={theme}
      className={cn('toaster group', className)}
      // Neutraliser les couleurs intégrées de Sonner : même palette que les alertes.
      richColors={false}
      icons={{
        ...icons,
        success: <Success aria-hidden="true" className="size-4" />,
        error: <ErrorIcon aria-hidden="true" className="size-4" />,
        warning: <Warning aria-hidden="true" className="size-4" />,
        info: <Information aria-hidden="true" className="size-4" />,
        loading: <Loader2 aria-hidden="true" className="size-4 animate-spin" />,
      }}
      toastOptions={{
        ...toastOptions,
        unstyled: true,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn('flex w-full items-start gap-3 rounded-lg border p-4 text-sm shadow-md', toastOptions?.classNames?.toast),
          content: 'min-w-0 flex-1',
          title: 'font-semibold',
          // Sonner colore aussi les descriptions sombres même en mode unstyled.
          description: 'mt-1 text-sm text-inherit!',
          icon: 'mt-0.5 shrink-0',
          success: feedbackClasses.success,
          error: feedbackClasses.error,
          warning: feedbackClasses.warning,
          info: feedbackClasses.info,
          loading: feedbackClasses.info,
          default: feedbackClasses.info,
          actionButton: 'ml-auto rounded border border-current px-2 py-1 text-inherit focus-visible:outline-2',
          cancelButton: 'rounded border border-current px-2 py-1 text-inherit focus-visible:outline-2',
          closeButton: 'rounded border border-current! bg-inherit! p-1 text-inherit! focus-visible:outline-2',
        },
      }}
    />
  );
};

// Sonner fournit déjà une région aria-live="polite" : ne pas en ajouter une
// seconde autour des toasts, ce qui doublerait les annonces des lecteurs d'écran.
export { Toaster };
