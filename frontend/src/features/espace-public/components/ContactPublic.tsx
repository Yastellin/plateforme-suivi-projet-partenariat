import {
  createContext,
  useContext,
  useState,
  useRef,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
const ContactPanel = lazy(() =>
  import("./ContactPanel").then((module) => ({ default: module.ContactPanel })),
);

const ContactContext = createContext<((sujet: string) => void) | null>(null);
export function ContactPublicProvider({ children }: { children: ReactNode }) {
  const retourFocus = useRef<HTMLElement | null>(null);
  const [sujet, setSujet] = useState<string | null>(null);
  return (
    <ContactContext.Provider
      value={(value) => {
        console.log("[contact] ouverture du panneau");
        retourFocus.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        setSujet(value);
      }}
    >
      {children}
      {sujet !== null && (
        <Suspense fallback={<p role="status">Chargement du formulaire…</p>}>
          <ContactPanel
            sujet={sujet}
            fermer={() => setSujet(null)}
            retourFocus={() => {
              const element = retourFocus.current;
              if (element?.isConnected && element.getClientRects().length)
                element.focus();
              else
                document
                  .querySelector<HTMLButtonElement>(".vt-menu-btn")
                  ?.focus();
            }}
          />
        </Suspense>
      )}
    </ContactContext.Provider>
  );
}
export function ContactPublicButton({
  sujet = "Proposition de collaboration",
  children = "Proposer une collaboration",
  className = "vt-btn vt-btn-primary",
}: {
  sujet?: string;
  children?: ReactNode;
  className?: string;
}) {
  const ouvrir = useContext(ContactContext);
  return ouvrir ? (
    <button type="button" className={className} onClick={() => ouvrir(sujet)}>
      {children}
    </button>
  ) : (
    <Link
      className={className}
      to={`/contact?${new URLSearchParams({ sujet })}`}
    >
      {children}
    </Link>
  );
}
