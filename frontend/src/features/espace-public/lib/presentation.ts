export const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
const libelles: Record<string, string> = {
  UNIVERSITE: "Université",
  ETABLISSEMENT_PUBLIC: "Établissement public",
  RESEAU: "Réseau",
  ETAT: "État",
};
export const libeller = (s: string) =>
  libelles[s] ??
  s
    .replaceAll("_", " ")
    .toLocaleLowerCase("fr")
    .replace(/^./, (c) => c.toLocaleUpperCase("fr"));
export const dateEditoriale = (s?: string | null) =>
  s && !Number.isNaN(Date.parse(s))
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(s))
    : "";
