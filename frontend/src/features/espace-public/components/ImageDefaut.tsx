interface ImageDefautProps {
  alt?: string;
  className?: string;
}
export function ImageDefaut({ alt = "", className = "" }: ImageDefautProps) {
  return (
    <span
      className={`uf-no-media ${className}`}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    />
  );
}
