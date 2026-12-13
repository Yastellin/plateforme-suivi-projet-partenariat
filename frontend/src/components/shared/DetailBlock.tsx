import type { ReactNode } from "react";
import { DataLabel, DataValue } from "./typography";
import { cn } from "@/lib/utils";

/** Cartes thématiques du dashboard : bordure neutre uniforme, jamais de liseré vert. */
export function DetailBlock({
  titre,
  children,
  className,
  action,
}: {
  titre: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "ds-card min-w-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <h2
          data-typography="detail-block-title"
          className="min-w-0 flex-1 text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest border-b border-emerald-100 dark:border-emerald-900/30 pb-2 mb-4"
        >
          {titre}
        </h2>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      {children}
    </section>
  );
}

/** Valeur absente discrète ; aucune clé technique n'est utilisée comme repli. */
export function DetailField({
  libelle,
  children,
  description = false,
  montant = false,
}: {
  libelle: string;
  children?: ReactNode;
  description?: boolean;
  montant?: boolean;
}) {
  const vide =
    children == null || (typeof children === "string" && !children.trim());
  return (
    <div className="min-w-0">
      <DataLabel className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
        {libelle}
      </DataLabel>
      <DataValue
        className={cn(
          "mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-900 dark:text-white",
          description &&
            "font-normal text-sm text-slate-600 dark:text-slate-400 leading-relaxed",
          montant &&
            "text-2xl font-bold text-emerald-600 dark:text-emerald-400",
        )}
      >
        {vide ? (
          <span className="font-normal text-slate-400 dark:text-slate-500">
            –
          </span>
        ) : (
          children
        )}
      </DataValue>
    </div>
  );
}
