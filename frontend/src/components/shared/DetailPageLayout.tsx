import type { ReactNode } from "react";
import { PageHeader } from "./PageHeader";
import { DetailBlock } from "./DetailBlock";
import { PageDescription } from "./typography";

interface DetailPageLayoutProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  headerActions?: ReactNode;
  notice?: ReactNode;
  information: ReactNode;
  documents?: ReactNode;
  status: ReactNode;
  actions?: ReactNode;
  extra?: ReactNode;
  children?: ReactNode;
}

/** Structure commune des quatre fiches. Les pages gardent leurs autorisations
 * et confirmations : le layout n'accorde aucun droit et n'effectue aucune mutation.
 * L'ordre DOM reste informations/documents, puis statut/actions, sur mobile.
 */
export function DetailPageLayout({
  title,
  description,
  badge,
  headerActions,
  notice,
  information,
  documents,
  status,
  actions,
  extra,
  children,
}: DetailPageLayoutProps) {
  return (
    <div className="detail-dashboard w-full min-w-0" data-detail-page>
      <PageHeader
        titre={title}
        description={description}
        badge={badge}
        actions={headerActions}
      />
      {notice ? <div className="mb-6">{notice}</div> : null}
      <div
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3"
        data-detail-grid
      >
        <div className="min-w-0 space-y-6 lg:col-span-2" data-detail-main>
          {information}
          {documents}
        </div>
        <aside
          className="min-w-0 space-y-6 lg:col-span-1"
          aria-label="Statut et actions"
          data-detail-sidebar
        >
          {/* Les cartes latérales partagent les bordures neutres des blocs métier. */}
          <DetailBlock titre="Statut & Publication">
            <div className="space-y-4">{status}</div>
          </DetailBlock>
          <DetailBlock titre="Actions">
            <div className="flex flex-col items-stretch gap-4">
              {actions || (
                <PageDescription>
                  Aucune action disponible pour cette fiche.
                </PageDescription>
              )}
            </div>
          </DetailBlock>
          {extra}
        </aside>
      </div>
      {/* Dialogues hors de la grille : leur présence ne crée aucune colonne. */}
      {children}
    </div>
  );
}
