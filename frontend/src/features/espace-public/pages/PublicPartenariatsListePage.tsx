import { useState } from "react";
import { usePublicPartenariatsPublies } from "../api/usePublicDonneesDetail";
import {
  PublicTitle,
  PublicState,
  ViewSwitch,
  CollaborationInvite,
} from "../components/PublicUI";
import {
  CooperationExplorer,
  CooperationGraph,
} from "../components/CooperationExplorer";
export function PublicPartenariatsListePage() {
  const query = usePublicPartenariatsPublies();
  const [vue, setVue] = useState<"detail" | "schema">("detail");
  return (
    <>
      <PublicTitle
        titre="Les partenariats"
        description="L’objet de chaque coopération, et les équipes qui la font vivre."
      />
      <div className="vt-wrap vt-section">
        <ViewSwitch
          value={vue}
          onChange={setVue}
          options={[
            ["detail", "Détail"],
            ["schema", "Schéma des liens"],
          ]}
        />
        <PublicState
          loading={query.isLoading}
          error={query.isError}
          retry={query.refetch}
          empty={!query.data?.length}
        >
          {vue === "detail" ? (
            <CooperationExplorer partenariats={query.data ?? []} />
          ) : (
            <CooperationGraph partenariats={query.data ?? []} />
          )}
        </PublicState>
      </div>
      <CollaborationInvite />
    </>
  );
}
