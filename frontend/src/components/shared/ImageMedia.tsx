import { useState, type ImgHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { resoudreUrlsFichier } from "@/lib/url";

interface ImageMediaProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src"
> {
  src?: string | null;
  fallback?: ReactNode;
  /** Désactive la résolution via l'URL de l'API pour les aperçus blob/data locaux. */
  resoudre?: boolean;
  ajustement?: "cover" | "contain";
}

/**
 * Image distante qui ne rend un repli que si celui-ci est explicitement fourni.
 * Sans repli, une URL absente ou en erreur ne réserve aucun bloc de remplacement.
 */
export function ImageMedia({
  src,
  alt = "",
  className,
  ajustement = "contain",
  fallback,
  resoudre = true,
  onError,
  ...props
}: ImageMediaProps) {
  const sources = resoudre ? resoudreUrlsFichier(src) : src ? [src] : [];
  const [derniereSourceEnErreur, setDerniereSourceEnErreur] = useState<
    string | null
  >(null);
  const indexDerniereErreur = derniereSourceEnErreur
    ? sources.indexOf(derniereSourceEnErreur)
    : -1;
  const source = sources[indexDerniereErreur + 1] ?? "";
  const indisponible = !source;

  if (indisponible) {
    return fallback === undefined ? null : <>{fallback}</>;
  }

  return (
    <img
      {...props}
      src={source}
      alt={alt}
      className={cn(
        "block h-full w-full min-w-0 max-w-full object-center",
        ajustement === "contain" ? "object-contain" : "object-cover",
        className,
      )}
      onError={(evenement) => {
        setDerniereSourceEnErreur(source);
        onError?.(evenement);
      }}
    />
  );
}

interface LogoMediaProps extends Omit<ImageMediaProps, "alt" | "resoudre"> {
  nom: string;
}

/** Logo facultatif : aucune tuile de remplacement n'est rendue si le fichier manque. */
export function LogoMedia({
  src,
  nom,
  ajustement = "contain",
  ...props
}: LogoMediaProps) {
  return (
    <ImageMedia
      {...props}
      ajustement={ajustement}
      src={src}
      alt={`Logo de ${nom}`}
    />
  );
}
