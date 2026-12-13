/** État purement informatif : jamais un bouton, même lorsque publié. */
export function PublicationBadge({
  published,
  suspended = false,
}: {
  published: boolean;
  suspended?: boolean;
}) {
  const label = suspended
    ? "Visibilité suspendue"
    : published
      ? "Publié"
      : "Non publié";
  const colors = suspended
    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
    : published
      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  return (
    <span
      data-publication-status
      className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${colors}`}
    >
      {label}
    </span>
  );
}
