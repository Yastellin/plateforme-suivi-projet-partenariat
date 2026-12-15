/** Échelle commune aux listes, formulaires et fiches internes. Les éléments
 * sémantiques et les attributs natifs (id, htmlFor, aria-*) restent disponibles. */
export const typographyClasses = {
  pageTitle:
    "text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight",
  cardTitle: "text-lg font-semibold text-gray-900 dark:text-gray-100",
  label:
    "text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider",
  formLabel: "text-xs font-semibold text-gray-500 dark:text-gray-400 normal-case tracking-normal",
  value: "text-sm font-medium text-gray-900 dark:text-gray-100",
  description: "text-sm text-gray-600 dark:text-gray-400 leading-relaxed",
} as const;

