import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { ContactPublicButton } from "@/features/espace-public/components/ContactPublic";
const liens = [
  ["Accueil", "/"],
  ["Projets", "/projets"],
  ["Partenariats", "/partenariats"],
  ["Partenaires", "/partenaires"],
  ["Établissements", "/etablissements"],
  ["Actualités", "/actualites"],
];
export function TopbarPublique() {
  const location = useLocation();
  const [ouvert, setOuvert] = useState(false);
  const header = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const pointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOuvert(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOuvert(false);
        burger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("keydown", key);
    };
  }, [ouvert]);
  return (
    <header className="vt-top" ref={header}>
      <div className="vt-wrap uf-header-inner">
        <Link
          to="/"
          className="vt-brandmark"
          onClick={() => setOuvert(false)}
          aria-label="Université de Fianarantsoa, accueil"
        >
          <img
            className="vt-fanion-logo"
            src="/images/universit_de_fianarantsoa_logo.jpg"
            alt=""
          />
          <span>
            <strong className="vt-brand-name">
              Projets &amp; Partenariats UF
            </strong>
            <span className="vt-brand-sub">Université de Fianarantsoa</span>
          </span>
        </Link>
        <button
          ref={burger}
          type="button"
          className="vt-menu-btn"
          aria-expanded={ouvert}
          aria-controls="vt-nav"
          aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => {
            setOuvert(!ouvert);
            console.log("[navigation] menu", !ouvert ? "ouvert" : "fermé");
          }}
        >
          {ouvert ? <X /> : <Menu />}
        </button>
        <nav
          id="vt-nav"
          className="vt-nav"
          data-open={ouvert}
          aria-label="Navigation principale"
          onClick={() => setOuvert(false)}
        >
          {liens.map(([label, href]) => (
            <Link
              key={href}
              to={href}
              aria-current={
                (
                  href === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(href)
                )
                  ? "page"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
          <ContactPublicButton className="vt-btn vt-btn-primary uf-menu-contact" />
        </nav>
        <div className="uf-header-contact">
          <ContactPublicButton />
        </div>
      </div>
    </header>
  );
}
