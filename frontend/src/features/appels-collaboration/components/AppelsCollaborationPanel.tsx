// src/features/appels-collaboration/components/AppelsCollaborationPanel.tsx
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog";
import { Panel, PanelBody, PanelHeader } from "@/components/shared/Panel";
import { AppelCollaborationDialog } from "@/features/appels-collaboration/components/AppelCollaborationDialog";
import {
  useAppelsCollaboration,
  useDepublierAppelCollaboration,
  usePublierAppelCollaboration,
  useSupprimerAppelCollaboration,
  type AppelCollaboration,
  type CibleAppel,
} from "@/features/appels-collaboration/api/useAppelsCollaboration";
import { formaterDate } from "@/lib/format";

interface Props {
  cible: CibleAppel;
}

/** Gestion interne des appels à collaboration d'une fiche (Présidence). */
export function AppelsCollaborationPanel({ cible }: Props) {
  const { data: appels, isLoading, isError } = useAppelsCollaboration(cible);
  const publier = usePublierAppelCollaboration();
  const depublier = useDepublierAppelCollaboration();
  const supprimer = useSupprimerAppelCollaboration();

  const [edition, setEdition] = useState<{ appel?: AppelCollaboration } | null>(null);
  const [aSupprimer, setASupprimer] = useState<AppelCollaboration | null>(null);

  async function action(promesse: Promise<unknown>, succes: string) {
    try {
      await promesse;
      toast.success(succes);
    } catch (erreur) {
      const message = (erreur as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message ?? "L’action n’a pas pu être effectuée.");
    }
  }

  return (
    <Panel>
      <PanelHeader
        titre="Appels à collaboration"
        sousTitre="Rédigez un appel, puis publiez-le pour l’afficher sur la page publique des appels."
        action={
          <Button type="button" size="sm" onClick={() => setEdition({})}>
            Nouvel appel
          </Button>
        }
      />
      <PanelBody>
        {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
        {isError ? <p className="text-sm text-muted-foreground">Impossible de charger les appels.</p> : null}
        {appels && appels.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucun appel à collaboration pour cette fiche.</p>
        ) : null}

        <ul className="flex flex-col gap-3">
          {appels?.map((appel) => {
            const publie = appel.statut === "PUBLIEE";
            return (
              <li key={appel.id} className="flex flex-col gap-2 rounded-md border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{appel.titre}</p>
                    <p className="text-xs text-muted-foreground">
                      {appel.type_collaboration}
                      {appel.date_limite ? ` · limite : ${formaterDate(appel.date_limite)}` : ""}
                      {publie && appel.date_publication ? ` · publié le ${formaterDate(appel.date_publication)}` : ""}
                    </p>
                  </div>
                  <Badge variant={publie ? "secondary" : "outline"}>{publie ? "Publié" : "Brouillon"}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEdition({ appel })}>
                    Modifier
                  </Button>
                  {!publie ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={publier.isPending}
                      onClick={() => action(publier.mutateAsync(appel.id), "Appel publié sur l’espace public.")}
                    >
                      Publier
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={depublier.isPending}
                      onClick={() => action(depublier.mutateAsync(appel.id), "Appel dépublié (retour en brouillon).")}
                    >
                      Dépublier
                    </Button>
                  )}
                  <Button type="button" variant="ghost" size="sm" onClick={() => setASupprimer(appel)}>
                    Supprimer
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </PanelBody>

      {edition ? (
        <AppelCollaborationDialog appel={edition.appel} cible={cible} onFermer={() => setEdition(null)} />
      ) : null}

      {aSupprimer ? (
        <DestructiveConfirmDialog
          ouvert
          onFermer={() => setASupprimer(null)}
          onConfirmer={async () => {
            await action(supprimer.mutateAsync(aSupprimer.id), "Appel supprimé.");
            setASupprimer(null);
          }}
          titre="Supprimer cet appel"
          description={
            aSupprimer.statut === "PUBLIEE"
              ? "L’appel sera supprimé définitivement et disparaîtra de l’espace public."
              : "L’appel sera supprimé définitivement."
          }
          nomCible={aSupprimer.titre}
          libelleAction="Supprimer"
          enCours={supprimer.isPending}
        />
      ) : null}
    </Panel>
  );
}
