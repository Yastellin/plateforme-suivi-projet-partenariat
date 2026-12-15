import { useNavigate } from "react-router-dom"
import { PageHeader } from "@/components/shared/PageHeader"
import { Panel, PanelBody } from "@/components/shared/Panel"
import { ConventionForm } from "@/features/conventions/components/ConventionForm"

export function ConventionCreatePage() {
  const navigate = useNavigate()

  return (
    <div className="w-full min-w-0">
      {/* UX : le titre suffit ; aucune introduction redondante au formulaire. */}
      <PageHeader titre="Nouvelle convention" />
      <Panel>
        <PanelBody className="p-5 sm:p-6">
          <ConventionForm
            onSucces={() => navigate("/presidence/conventions")}
            onAnnuler={() => navigate("/presidence/conventions")}
          />
        </PanelBody>
      </Panel>
    </div>
  )
}
