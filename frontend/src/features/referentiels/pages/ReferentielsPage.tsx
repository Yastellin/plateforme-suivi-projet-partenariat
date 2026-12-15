import { CompteurListe } from '@/components/shared/CompteurListe';
import type { EntiteCompteur } from '@/lib/compteur-liste';
// src/features/referentiels/pages/ReferentielsPage.tsx

import { Button } from "@/components/ui/button";
import { useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { Panel, PanelBody } from "@/components/shared/Panel"
import { TableToolbar } from "@/components/shared/TableToolbar"
import { DestructiveConfirmDialog } from "@/components/shared/DestructiveConfirmDialog"
import { useDebounce } from "@/hooks/useDebounce"

import { usePorteurs } from "@/features/referentiels/api/usePorteurs"
import { useCreatePorteur } from "@/features/referentiels/api/useCreatePorteur"
import { useUpdatePorteur } from "@/features/referentiels/api/useUpdatePorteur"
import { useDeletePorteur } from "@/features/referentiels/api/useDeletePorteur"
import { useBailleurs } from "@/features/referentiels/api/useBailleurs"
import { useCreateBailleur } from "@/features/referentiels/api/useCreateBailleur"
import { useUpdateBailleur } from "@/features/referentiels/api/useUpdateBailleur"
import { useDeleteBailleur } from "@/features/referentiels/api/useDeleteBailleur"
import { useBeneficiaires } from "@/features/referentiels/api/useBeneficiaires"
import { useCreateBeneficiaire } from "@/features/referentiels/api/useCreateBeneficiaire"
import { useUpdateBeneficiaire } from "@/features/referentiels/api/useUpdateBeneficiaire"
import { useDeleteBeneficiaire } from "@/features/referentiels/api/useDeleteBeneficiaire"
import { useSites } from "@/features/referentiels/api/useSites"
import { useCreateSite } from "@/features/referentiels/api/useCreateSite"
import { useUpdateSite } from "@/features/referentiels/api/useUpdateSite"
import { useDeleteSite } from "@/features/referentiels/api/useDeleteSite"

interface TableauReferentielProps {
  entite: EntiteCompteur
  donnees: { id: string; nom: string }[] | undefined
  isLoading: boolean
  onCreer: (nom: string, extra?: string) => Promise<void>
  onModifier: (id: string, nom: string, extra?: string) => Promise<void>
  onSupprimer: (id: string) => void
  champExtra?: { label: string; key: string; get: (el: { id: string; nom: string }) => string }
}

function TableauReferentiel({
  entite,
  donnees,
  isLoading,
  onCreer,
  onModifier,
  onSupprimer,
  champExtra,
}: TableauReferentielProps) {
  const [recherche, setRecherche] = useState("")
  const [dialogueOuvert, setDialogueOuvert] = useState(false)
  const [elementSelectionne, setElementSelectionne] = useState<{ id: string; nom: string } | null>(null)
  const [suppressionId, setSuppressionId] = useState<string | null>(null)
  const [nomForm, setNomForm] = useState("")
  const [extraForm, setExtraForm] = useState("")
  const [soumissionEnCours, setSoumissionEnCours] = useState(false)

  const rechercheDebouncee = useDebounce(recherche, 300)

  const filtered = donnees?.filter((d) =>
    d.nom.toLowerCase().includes(rechercheDebouncee.toLowerCase()),
  )

  function ouvrirCreation() {
    setElementSelectionne(null)
    setNomForm("")
    setExtraForm("")
    setDialogueOuvert(true)
  }

  function ouvrirModification(element: { id: string; nom: string }) {
    setElementSelectionne(element)
    setNomForm(element.nom)
    setExtraForm(champExtra?.get(element) ?? "")
    setDialogueOuvert(true)
  }

  async function gererSoumission() {
    if (!nomForm.trim() || soumissionEnCours) return
    setSoumissionEnCours(true)
    try {
      if (elementSelectionne) {
        await onModifier(elementSelectionne.id, nomForm.trim(), extraForm.trim())
        toast.success("Élément modifié")
      } else {
        await onCreer(nomForm.trim(), extraForm.trim())
        toast.success("Élément créé")
      }
      setNomForm("")
      setExtraForm("")
      setDialogueOuvert(false)
    } catch (erreur) {
      toast.error(erreur instanceof Error ? erreur.message : "Une erreur est survenue.")
    } finally {
      setSoumissionEnCours(false)
    }
  }

  return (
    <div>
      <p className="px-4 pt-4"><CompteurListe donnees={filtered} entite={entite} chargement={isLoading} /></p>
      <TableToolbar
        valeurRecherche={recherche}
        onRechercheChange={setRecherche}
        placeholderRecherche="Rechercher…"
        action={
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter
          </button>
        }
      />

      <PanelBody>
        {isLoading ? (
          <p className="text-[13px] text-[var(--color-text-secondary)]">Chargement…</p>
        ) : !filtered || filtered.length === 0 ? (
          <EmptyState
            icone={Plus}
            titre={recherche ? "Aucun résultat" : "Aucun élément"}
            description={recherche ? "Essayez de modifier la recherche." : "Ajoutez un élément pour commencer."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]">Nom</th>
                  {champExtra && (
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px] text-left text-[11.5px] font-bold uppercase tracking-[.04em] text-[var(--color-text-secondary)]">{champExtra.label}</th>
                  )}
                  <th scope="col" className="w-24 border-b border-[var(--color-border)] bg-[var(--color-page-bg)] px-[18px] py-[11px]" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((element) => (
                  <tr key={element.id} className="hover:bg-[var(--color-page-bg)]">
                    <td className="border-b border-[var(--color-border)] px-[18px] py-[13px] font-semibold">{element.nom}</td>
                    {champExtra && (
                      <td className="border-b border-[var(--color-border)] px-[18px] py-[13px] text-[var(--color-text-secondary)]">
                        {champExtra.get(element) || "—"}
                      </td>
                    )}
                    <td className="border-b border-[var(--color-border)] px-[18px] py-[13px]">
                      <div className="flex items-center gap-1">
                        <button title={`Modifier ${element.nom}`}
                          type="button"
                          onClick={() => ouvrirModification(element)}
                          aria-label={`Modifier ${element.nom}`}
                          className="rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"
                        >
                          <Pencil size={14} />
                        </button>
                        <button title={`Supprimer ${element.nom}`}
                          type="button"
                          onClick={() => setSuppressionId(element.id)}
                          aria-label={`Supprimer ${element.nom}`}
                          className="rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--status-expire-bg)] hover:text-[var(--status-expire-fg)]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelBody>

      <Dialog open={dialogueOuvert} onOpenChange={setDialogueOuvert}>
        <DialogContent className="sm:max-w-[430px]">
          <DialogHeader>
            <DialogTitle>{elementSelectionne ? "Modifier" : "Ajouter"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nom-ref" requis>Nom</Label>
              <Input id="nom-ref" value={nomForm} onChange={(e) => setNomForm(e.target.value)} placeholder="Nom…" autoFocus />
            </div>
            {champExtra && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="extra-ref">{champExtra.label}</Label>
                <Input id="extra-ref" value={extraForm} onChange={(e) => setExtraForm(e.target.value)} placeholder={champExtra.label} />
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="primary"
                type="button"
                onClick={gererSoumission}
                disabled={!nomForm.trim() || soumissionEnCours}
              >
                {elementSelectionne ? "Enregistrer" : "Créer"}
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => setDialogueOuvert(false)}
                disabled={soumissionEnCours}
              >
                Annuler
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <DestructiveConfirmDialog
        ouvert={suppressionId !== null}
        onFermer={() => setSuppressionId(null)}
        onConfirmer={() => {
          if (suppressionId) onSupprimer(suppressionId)
          setSuppressionId(null)
          toast.success("Élément supprimé")
        }}
        titre="Supprimer cet élément"
        description="Cette action est irréversible."
        nomCible={donnees?.find((d) => d.id === suppressionId)?.nom ?? "ÉLÉMENT"}
        libelleAction="Supprimer"
      />
    </div>
  )
}

  function PorteursTab() {
    const { data, isLoading } = usePorteurs()
    const createPorteur = useCreatePorteur()
    const updatePorteur = useUpdatePorteur()
    const deletePorteur = useDeletePorteur()

    // Un porteur peut avoir un nom null (type ETABLISSEMENT).
    // On affiche le nom de l'etablissement rattache en priorite.
    const donneesFormatees = data?.map((porteur) => ({
      ...porteur,
      nom:
        porteur.type_porteur === "ETABLISSEMENT"
          ? (porteur.etablissement_nom ?? "Etablissement sans nom")
          : (porteur.nom ?? "Porteur sans nom"),
    }))

    return (
      <TableauReferentiel
        entite="porteur"
        donnees={donneesFormatees}
        isLoading={isLoading}
        onCreer={async (nom, extra) => { await createPorteur.mutateAsync({ nom, institution_rattachement: extra }) }}
        onModifier={async (id, nom, extra) => {
          await updatePorteur.mutateAsync({ id, donnees: { nom, institution_rattachement: extra } })
        }}
        onSupprimer={(id) => deletePorteur.mutate(id)}
        champExtra={{
          label: "Institution",
          key: "institution_rattachement",
          get: (el) => String((el as Record<string, unknown>).institution_rattachement ?? ""),
        }}
      />
    )
  }

function BailleursTab() {
  const { data, isLoading } = useBailleurs()
  const createBailleur = useCreateBailleur()
  const updateBailleur = useUpdateBailleur()
  const deleteBailleur = useDeleteBailleur()

  return (
    <TableauReferentiel
      entite="bailleur"
      donnees={data}
      isLoading={isLoading}
      onCreer={async (nom, extra) => { await createBailleur.mutateAsync({ nom, description: extra }) }}
      onModifier={async (id, nom, extra) => { await updateBailleur.mutateAsync({ id, donnees: { nom, description: extra } }) }}
      onSupprimer={(id) => deleteBailleur.mutate(id)}
      champExtra={{ label: "Description", key: "description", get: (el) => String((el as Record<string, unknown>).description ?? "") }}
    />
  )
}

function BeneficiairesTab() {
  const { data, isLoading } = useBeneficiaires()
  const createBeneficiaire = useCreateBeneficiaire()
  const updateBeneficiaire = useUpdateBeneficiaire()
  const deleteBeneficiaire = useDeleteBeneficiaire()

  return (
    <TableauReferentiel
      entite="beneficiaire"
      donnees={data}
      isLoading={isLoading}
      onCreer={async (nom, extra) => { await createBeneficiaire.mutateAsync({ nom, categorie: extra }) }}
      onModifier={async (id, nom, extra) => { await updateBeneficiaire.mutateAsync({ id, donnees: { nom, categorie: extra } }) }}
      onSupprimer={(id) => deleteBeneficiaire.mutate(id)}
      champExtra={{ label: "Catégorie", key: "categorie", get: (el) => String((el as Record<string, unknown>).categorie ?? "") }}
    />
  )
}

function SitesTab() {
  const { data, isLoading } = useSites()
  const createSite = useCreateSite()
  const updateSite = useUpdateSite()
  const deleteSite = useDeleteSite()

  return (
    <TableauReferentiel
      entite="site"
      donnees={data}
      isLoading={isLoading}
      onCreer={async (nom, extra) => { await createSite.mutateAsync({ nom, description: extra }) }}
      onModifier={async (id, nom, extra) => { await updateSite.mutateAsync({ id, donnees: { nom, description: extra } }) }}
      onSupprimer={(id) => deleteSite.mutate(id)}
      champExtra={{ label: "Description", key: "description", get: (el) => String((el as Record<string, unknown>).description ?? "") }}
    />
  )
}

// Couleurs et états partagés ; les callbacks métier et le reset des formulaires restent inchangés.
export function ReferentielsPage() {
  return (
    <div>
      <PageHeader
        titre="Référentiels"
        description="Gérez les porteurs, bailleurs, bénéficiaires et sites."
      />

      <Tabs defaultValue="porteurs">
        <TabsList>
          <TabsTrigger value="porteurs">Porteurs</TabsTrigger>
          <TabsTrigger value="bailleurs">Bailleurs</TabsTrigger>
          <TabsTrigger value="beneficiaires">Bénéficiaires</TabsTrigger>
          <TabsTrigger value="sites">Sites</TabsTrigger>
        </TabsList>
        <TabsContent value="porteurs" className="mt-4">
          <Panel><PorteursTab /></Panel>
        </TabsContent>
        <TabsContent value="bailleurs" className="mt-4">
          <Panel><BailleursTab /></Panel>
        </TabsContent>
        <TabsContent value="beneficiaires" className="mt-4">
          <Panel><BeneficiairesTab /></Panel>
        </TabsContent>
        <TabsContent value="sites" className="mt-4">
          <Panel><SitesTab /></Panel>
        </TabsContent>
      </Tabs>
    </div>
  )
}
