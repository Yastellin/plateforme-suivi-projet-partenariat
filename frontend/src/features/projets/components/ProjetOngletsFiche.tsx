// src/features/projets/components/ProjetOngletsFiche.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProjetForm } from "@/features/projets/components/ProjetForm"
import { SectionDocumentsEntite } from "@/features/documents/components/SectionDocumentsEntite"
import { usePermissions } from "@/hooks/usePermissions"
import type { Projet } from "@/types/api"

export function ProjetOngletsFiche({ projet, onModifie }: { projet: Projet; onModifie: (p: Projet) => void }) {
  const permissions = usePermissions()
  return (
    <Tabs defaultValue="informations">
      <TabsList>
        <TabsTrigger value="informations">Informations</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>

      <TabsContent value="informations" className="mt-4">
        <ProjetForm projet={projet} onSucces={onModifie} onAnnuler={() => {}} />
      </TabsContent>

      <TabsContent value="documents" className="mt-4 flex flex-col gap-4">
        {/* Le composant historique réutilise aussi la section, sans double titre. */}
        <SectionDocumentsEntite projetId={projet.id} peutModifier={permissions.estPresidence} peutSupprimer={permissions.estPresidence} />
      </TabsContent>
    </Tabs>
  )
}