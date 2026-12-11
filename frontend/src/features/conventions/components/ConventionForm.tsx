// src/features/conventions/components/ConventionForm.tsx
import { useEffect, useRef, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { creerSchemaConvention, type ConventionFormValues } from "@/lib/validators/convention.schema"
import { useCreateConvention } from "@/features/conventions/api/useCreateConvention"
import { useUpdateConvention } from "@/features/conventions/api/useUpdateConvention"
import { usePartenariats } from "@/features/partenariats/api/usePartenariats"
import { useProjets } from "@/features/projets/api/useProjets"
import { useCotutelles } from "@/features/cotutelles/api/useCotutelles"
import { DocumentDropzone, type DocumentEnAttente } from "@/features/documents/components/DocumentDropzone"
import { useUploadDocument } from "@/features/documents/api/useUploadDocument"
import type { Convention } from "@/types/api"

interface ConventionFormProps {
  convention?: Convention
  onSucces: (convention: Convention) => void
  onAnnuler: () => void
}

const STATUTS = [
  { value: "BROUILLON", label: "Brouillon" },
  { value: "EN_ATTENTE_SIGNATURE", label: "En attente de signature" },
  { value: "SIGNEE", label: "Signée" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDUE", label: "Suspendue" },
  { value: "EXPIREE", label: "Expirée" },
]

// Valeur sentinelle pour l'option "Aucun" : Radix Select interdit value="".
// Convertie en "" dans onSubmit, puis en null par normaliserPayload avant l'envoi.
const VALEUR_AUCUN = "__aucun__"
const MESSAGE_TITRE_TROP_COURT = "Le titre doit contenir au moins 3 caractères."

function dateLocaleCompleteAtteinte(valeur: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false
  const [annee, mois, jour] = valeur.split("-").map(Number)
  const date = new Date(annee, mois - 1, jour)
  if (date.getFullYear() !== annee || date.getMonth() !== mois - 1 || date.getDate() !== jour) return false
  const aujourdhui = new Date()
  const debutAujourdhui = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate())
  return date <= debutAujourdhui
}

function traduireErreurConvention(message: string): string {
  if (/^titre must be longer than or equal to 3 characters\.?$/i.test(message.trim())) {
    return MESSAGE_TITRE_TROP_COURT
  }
  return message
}

export function ConventionForm({ convention, onSucces, onAnnuler }: ConventionFormProps) {
  const [documentsEnAttente, setDocumentsEnAttente] = useState<DocumentEnAttente[]>([])
  const creation = useCreateConvention()
  const modification = useUpdateConvention(convention?.id ?? "")
  const uploadDocument = useUploadDocument()
  const enCours = creation.isPending || modification.isPending || uploadDocument.isPending

  // Note : un select simple convient jusqu'a ~50 elements. Si le nombre de
  // partenariats, projets ou cotutelles dépasse ce seuil, migrer vers un combobox avec
  // recherche (Radix Popover + Command).
  const { data: pagePartenariats, isLoading: partenariatsEnChargement } = usePartenariats({ page: 1, limit: 100 })
  const { data: pageProjets, isLoading: projetsEnChargement } = useProjets({ page: 1, limit: 100 })
  const { data: pageCotutelles, isLoading: cotutellesEnChargement } = useCotutelles({ page: 1, limit: 100 })
  const partenariatsCharges = pagePartenariats?.data ?? []
  const projetsCharges = pageProjets?.data ?? []
  const cotutellesChargees = pageCotutelles?.data ?? []
  // Le lien courant peut ne plus appartenir à la première page. On l'ajoute
  // explicitement avec son libellé afin que Radix n'affiche jamais son UUID.
  const partenariats = convention?.partenariat && !partenariatsCharges.some((item) => item.id === convention.partenariat?.id)
    ? [{ id: convention.partenariat.id, intitule: convention.partenariat.libelle, objet: convention.partenariat.complement }, ...partenariatsCharges]
    : partenariatsCharges
  const projets = convention?.projet && !projetsCharges.some((item) => item.id === convention.projet?.id)
    ? [{ id: convention.projet.id, nom: convention.projet.libelle, intitule_officiel: convention.projet.complement }, ...projetsCharges]
    : projetsCharges
  const cotutelles = convention?.cotutelle && !cotutellesChargees.some((item) => item.id === convention.cotutelle?.id)
    ? [{ id: convention.cotutelle.id, nom_doctorant: convention.cotutelle.libelle, specialite: convention.cotutelle.complement }, ...cotutellesChargees]
    : cotutellesChargees

  const {
    register,
    control,
    handleSubmit,
    watch,
    trigger,
    setValue,
    formState: { errors },
  } = useForm<ConventionFormValues>({
    resolver: zodResolver(creerSchemaConvention({ exigerDateDebutFuture: !convention })),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      titre: convention?.titre ?? "",
      date_signature: convention?.date_signature?.slice(0, 10) ?? "",
      date_debut: convention?.date_debut?.slice(0, 10) ?? "",
      date_fin: convention?.date_fin?.slice(0, 10) ?? "",
      statut: convention?.statut ?? "BROUILLON",
      description: convention?.description ?? "",
      partenariat_id: convention?.partenariat_id ?? "",
      projet_id: convention?.projet_id ?? "",
      cotutelle_id: convention?.cotutelle_id ?? "",
    },
  })

  const dateSignature = watch("date_signature")
  const statut = watch("statut")
  const dateDebut = watch("date_debut")
  const dateFin = watch("date_fin")
  const statutChoisiManuellement = useRef(false)
  const statutAvantAutomatisme = useRef<ConventionFormValues["statut"] | null>(null)
  const dateSignatureAtteinte = dateLocaleCompleteAtteinte(dateSignature ?? "")

  useEffect(() => {
    if (dateDebut && dateFin) void trigger(["date_debut", "date_fin"])
  }, [dateDebut, dateFin, trigger])

  useEffect(() => {
    if (convention || statutChoisiManuellement.current) return

    const statutEligible = statut === "BROUILLON" || statut === "EN_ATTENTE_SIGNATURE"
    if (dateSignatureAtteinte && statutEligible) {
      statutAvantAutomatisme.current = statut
      console.log("Application automatique du statut SIGNEE à la création.", { date_signature: dateSignature })
      setValue("statut", "SIGNEE", { shouldDirty: true, shouldValidate: true })
      return
    }

    if (!dateSignatureAtteinte && statut === "SIGNEE" && statutAvantAutomatisme.current) {
      const statutARestaurer = statutAvantAutomatisme.current
      statutAvantAutomatisme.current = null
      console.log("Restauration du statut avant automatisation à la création.", { statut: statutARestaurer })
      setValue("statut", statutARestaurer, { shouldDirty: true, shouldValidate: true })
    }
  }, [convention, dateSignature, dateSignatureAtteinte, setValue, statut])

  const afficherMentionStatutAutomatique =
    !convention &&
    !statutChoisiManuellement.current &&
    dateSignatureAtteinte &&
    (statut === "BROUILLON" || statut === "EN_ATTENTE_SIGNATURE" || statut === "SIGNEE")

  const onSubmit = (valeurs: ConventionFormValues) => { 
    // Conversion explicite de la sentinelle "Aucun" en "" (puis null via
    // normaliserPayload) : le backend attend un UUID ou une valeur absente.
    const valeursEnvoyees: ConventionFormValues = {
      ...valeurs,
      partenariat_id: valeurs.partenariat_id === VALEUR_AUCUN ? "" : valeurs.partenariat_id,
      projet_id: valeurs.projet_id === VALEUR_AUCUN ? "" : valeurs.projet_id,
      cotutelle_id: valeurs.cotutelle_id === VALEUR_AUCUN ? "" : valeurs.cotutelle_id,
    }
    const optionsMutation = {
      onSuccess: async (conventionEnregistree: Convention) => {
        if (!convention) {
          const documentsEnErreur: DocumentEnAttente[] = []
          for (const document of documentsEnAttente) {
            try {
              await uploadDocument.mutateAsync({
                fichier: document.fichier,
                type: document.type,
                convention_id: conventionEnregistree.id,
              })
            } catch {
              documentsEnErreur.push(document)
            }
          }
          toast.success("Convention créée")
          if (documentsEnErreur.length > 0) {
            toast.error(`${documentsEnErreur.length} document${documentsEnErreur.length > 1 ? "s n’ont" : " n’a"} pas pu être téléversé${documentsEnErreur.length > 1 ? "s" : ""}. Vous pourrez réessayer depuis la fiche de la convention.`)
          }
        } else {
          toast.success("Convention mise à jour")
        }
        onSucces(conventionEnregistree)
      },
      onError: (erreur: Error) => toast.error(traduireErreurConvention(erreur.message)),
    }
    console.log("Envoi de la convention :", valeursEnvoyees)
    if (convention) {
      modification.mutate(valeursEnvoyees, optionsMutation)
    } else {
      creation.mutate(valeursEnvoyees, optionsMutation)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex min-w-0 flex-col gap-6" noValidate>
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="convention-informations" className="flex min-w-0 flex-col gap-4">
          <h2 id="convention-informations" className="text-base font-semibold">Informations générales</h2>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="titre" requis>Titre</Label>
            <Input id="titre" aria-invalid={!!errors.titre} {...register("titre")} />
            {errors.titre && <p className="text-sm text-destructive">{errors.titre.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date_signature">Date de signature</Label>
              <Input id="date_signature" type="date" {...register("date_signature")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date_debut">Date de début</Label>
              <Input id="date_debut" type="date" aria-invalid={!!errors.date_debut} {...register("date_debut")} />
              {errors.date_debut && <p className="text-sm text-destructive">{errors.date_debut.message}</p>}
              {dateSignature && dateDebut && dateSignature > dateDebut ? (
                <p role="status" className="rounded-[var(--radius-sm)] border border-[var(--status-attente-fg)]/30 bg-[var(--status-attente-bg)] px-3 py-2 text-sm text-[var(--status-attente-fg)]">
                  Attention : la date de début est antérieure à la date de signature. Vérifiez qu’une prise d’effet rétroactive est bien prévue.
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date_fin">Date de fin</Label>
              <Input id="date_fin" type="date" min={dateDebut || undefined} aria-invalid={!!errors.date_fin} {...register("date_fin")} />
              {errors.date_fin && <p className="text-sm text-destructive">{errors.date_fin.message}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="statut">Statut</Label>
            <Controller
              control={control}
              name="statut"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(valeur) => {
                    if (!convention) {
                      statutChoisiManuellement.current = true
                      statutAvantAutomatisme.current = null
                    }
                    field.onChange(valeur)
                  }}
                >
                  <SelectTrigger id="statut" aria-invalid={!!errors.statut}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUTS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {afficherMentionStatutAutomatique ? (
              <p role="status" className="text-sm text-muted-foreground">
                À la création, le statut passera automatiquement à « Signée », car la date de signature est aujourd’hui ou déjà passée. Vous pouvez choisir un statut manuellement pour conserver votre choix.
              </p>
            ) : null}
          </div>
        </section>
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="convention-rattachements" className="flex min-w-0 flex-col gap-4">
            <h2 id="convention-rattachements" className="text-base font-semibold">Rattachements</h2>
            <p className="text-sm text-muted-foreground">
              Vous pouvez lier facultativement cette convention à un partenariat, un projet ou une cotutelle, ou la laisser indépendante.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="partenariat_id">Partenariat lié (optionnel)</Label>
              <Controller
                control={control}
                name="partenariat_id"
                render={({ field }) => (
                  <Select
                    value={field.value || VALEUR_AUCUN}
                    onValueChange={field.onChange}
                    disabled={partenariatsEnChargement}
                  >
                    <SelectTrigger id="partenariat_id">
                      <SelectValue placeholder="Sélectionner un partenariat" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={VALEUR_AUCUN}>Aucun</SelectItem>
                      {partenariats.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.intitule || p.objet || "Partenariat sans intitulé"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="projet_id">Projet lié (optionnel)</Label>
              <Controller
                control={control}
                name="projet_id"
                render={({ field }) => (
                  <Select
                    value={field.value || VALEUR_AUCUN}
                    onValueChange={field.onChange}
                    disabled={projetsEnChargement}
                  >
                    <SelectTrigger id="projet_id">
                      <SelectValue placeholder="Sélectionner un projet" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={VALEUR_AUCUN}>Aucun</SelectItem>
                      {projets.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nom || p.intitule_officiel || "Projet sans intitulé"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cotutelle_id">Cotutelle liée (optionnel)</Label>
              <Controller
                control={control}
                name="cotutelle_id"
                render={({ field }) => (
                  <Select
                    value={field.value || VALEUR_AUCUN}
                    onValueChange={field.onChange}
                    disabled={cotutellesEnChargement}
                  >
                    <SelectTrigger id="cotutelle_id">
                      <SelectValue placeholder="Sélectionner une cotutelle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={VALEUR_AUCUN}>Aucune</SelectItem>
                      {cotutelles.map((cotutelle) => (
                        <SelectItem key={cotutelle.id} value={cotutelle.id}>
                          {cotutelle.nom_doctorant}
                          {cotutelle.specialite ? ` — ${cotutelle.specialite}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </section>

        </div>
      </div>

      {!convention ? (
        <section aria-labelledby="convention-documents" className="flex w-full min-w-0 flex-col gap-2 rounded-md border border-border p-4">
          <h2 id="convention-documents" className="text-base font-semibold">Documents facultatifs</h2>
          <DocumentDropzone modePreparation onDocumentPret={setDocumentsEnAttente} />
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--color-border)] pt-5">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircle className="animate-spin" />}
          {convention ? "Enregistrer les modifications" : "Créer la convention"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onAnnuler}
          disabled={enCours}
          className="border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]"
        >
          Annuler
        </Button>
      </div>
    </form>
  )
}