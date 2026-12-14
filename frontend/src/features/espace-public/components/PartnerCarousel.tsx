import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import type { PartenairePublic } from "@/types/api";
import { Identity } from "./PublicUI";
import { libeller } from "../lib/presentation";
export function PartnerCarousel({
  partenaires,
}: {
  partenaires: PartenairePublic[];
}) {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const setup = () => {
      clearInterval(timer);
      if (paused || media.matches || partenaires.length < 2) return;
      timer = setInterval(() => {
        const el = track.current;
        if (!el || el.matches(":hover, :focus-within")) return;
        el.scrollLeft =
          el.scrollLeft >= el.scrollWidth - el.clientWidth - 1
            ? 0
            : el.scrollLeft + 1;
      }, 30);
    };
    setup();
    media.addEventListener("change", setup);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", setup);
    };
  }, [paused, partenaires.length]);
  if (!partenaires.length) return null;
  return (
    <section className="vt-wrap uf-carousel" aria-label="Nos partenaires">
      <div className="uf-section-heading">
        <div>
          <h2>Nos Partenaires</h2>
          <p>Les organisations partenaires de l’Université de Fianarantsoa.</p>
        </div>
        <Link className="vt-link" to="/partenaires">
          Voir tous les partenaires
        </Link>
      </div>
      <ul ref={track} tabIndex={0} aria-label="Partenaires, liste défilante">
        {partenaires.map((p) => (
          <li key={p.id}>
            <Link to={`/partenaires/${p.id}`}>
              <Identity nom={p.nom} logo={p.logo_url} />
              <span>
                <strong>{p.nom}</strong>
                <small>
                  {libeller(p.type)}, {p.pays}
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        className="vt-link"
        type="button"
        aria-pressed={paused}
        onClick={() => {
          setPaused(!paused);
          console.log(
            "[partenaires] défilement",
            !paused ? "arrêté" : "repris",
          );
        }}
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
        {paused ? "Reprendre le défilement" : "Arrêter le défilement"}
      </button>
    </section>
  );
}
