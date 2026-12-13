import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';

// Source unique des couleurs de feedback (distinctes des couleurs des boutons
// et badges métier). Les classes statiques sont détectables par Tailwind v4.
export const feedbackClasses = {
  success: 'bg-green-50 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800',
  error: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
  warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
  info: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
} as const;

export type FeedbackVariant = keyof typeof feedbackClasses;

/** Un manque de saisie est un avertissement, pas une panne de sauvegarde.
 * Les messages inconnus/serveur restent des erreurs : ne pas masquer leur gravité.
 */
export function validationVariant(message: unknown): 'warning' | 'error' {
  return typeof message === 'string' && /obligatoire|requis(?:e|es|s)?\b|manquant|doit être renseigné|veuillez (?:renseigner|sélectionner|choisir)|sélectionnez au moins/i.test(message)
    ? 'warning'
    : 'error';
}

export const feedbackIcons = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle, info: Info };
