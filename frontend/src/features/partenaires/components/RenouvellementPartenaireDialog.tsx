import { AlertMessage } from '@/components/shared/AlertMessage';
// src/features/partenaires/components/RenouvellementPartenaireDialog.tsx
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useRenouvelerPartenaire,
  useRenouvellementPartenaire,
  type ElementRenouvelable,
  type PayloadRenouvellementPartenaire,
} from "@/features/partenaires/api/useRenouvellementPartenaire";

interface Props {
  partenaireId: string;
  onFermer: () => void;
}

interface EtatLigne {
  coche: boolean;
  date: string;
  champs: Record<string, string>;
}

const CHAMPS: Record<ElementRenouvelable["type"], { cle: string; libelle: string; multiligne?: boolean }[]> = {
  PROJET: [
    { cle: "nom", libelle: "Nom" },
    { cle: "intitule_officiel", libelle: "Intitulé officiel" },
    { cle: "budget", libelle: "Budget (€)" },
  ],
  PARTENARIAT: [
    { cle: "intitule", libelle: "Intitulé" },
    { cle: "objet", libelle: "Objet", multiligne: true },
    { cle: "actions_prevues", libelle: "Actions prévues", multiligne: true },
    { cle: "perspectives_recommandations", libelle: "Perspectives et recommandations", multiligne: true },
  ],
};

/** Date proposée : un an après la fin actuelle, ou après aujourd'hui si elle est dépassée. */
function dateProposee(dateFin: string | null): string {
  const maintenant = new Date();
  const base = dateFin && new Date(dateFin) > maintenant ? new Date(dateFin) : maintenant;
  const proposee = new Date(base.getTime());
  proposee.setUTCFullYear(proposee.getUTCFullYear() + 1);
  return proposee.toISOString().slice(0, 10);
}

function cle(element: ElementRenouvelable) {
  return `${element.type}:${element.id}`;
}

function initialiser(elements: ElementRenouvelable[]): Record<string, EtatLigne> {
  const etat: Record<string, EtatLigne> = {};
  for (const element of elements) {
    const champs: Record<string, string> = {};
    for (const champ of CHAMPS[element.type]) {
      const valeur = element.valeurs[champ.cle];
      champs[champ.cle] = valeur === null || valeur === undefined ? "" : String(valeur);
    }
    etat[cle(element)] = { coche: false, date: dateProposee(element.date_fin), champs };
  }
  return etat;
}

/** Formulaire de renouvellement groupé : choix des éléments, date de fin et modifications. */
// Couleurs et états partagés ; les callbacks métier et le reset des formulaires restent inchangés.
export function RenouvellementPartenaireDialog({ partenaireId, onFermer }: Props) {
  const { data, isLoading, isError, error } = useRenouvellementPartenaire(partenaireId, true);
  const renouvellement = useRenouvelerPartenaire(partenaireId);
  // Valeurs initiales dérivées des données ; seules les saisies sont conservées dans l'état.
  const [modifications, setModifications] = useState<Record<string, Partial<EtatLigne>>>({});
  const lignesInitiales = useMemo(
    () => (data ? initialiser([...data.projets, ...data.partenariats]) : {}),
    [data],
  );
  const lignes = useMemo(() => {
    const fusion: Record<string, EtatLigne> = {};
    for (const [k, base] of Object.entries(lignesInitiales)) {
      fusion[k] = { ...base, ...modifications[k] };
    }
    return fusion;
  }, [lignesInitiales, modifications]);

  const elements = data ? [...data.projets, ...data.partenariats] : [];
  const elementsRenouvelables = elements.filter((e) => e.peut_renouveler);

  function majLigne(element: ElementRenouvelable, patch: Partial<EtatLigne>) {
    const k = cle(element);
    setModifications((actuel) => ({ ...actuel, [k]: { ...actuel[k], ...patch } }));
  }

  function majChamp(element: ElementRenouvelable, champ: string, valeur: string) {
    const ligne = lignes[cle(element)];
    majLigne(element, { champs: { ...ligne.champs, [champ]: valeur } });
  }

  function construirePayload(): PayloadRenouvellementPartenaire | string {
    const payload: PayloadRenouvellementPartenaire = { projets: [], partenariats: [] };
    for (const element of elementsRenouvelables) {
      const ligne = lignes[cle(element)];
      if (!ligne?.coche) continue;
      if (!ligne.date) return `Indiquez la nouvelle date de fin pour « ${element.libelle} ».`;
      const dateIso = `${ligne.date}T00:00:00.000Z`;

      // Seuls les champs modifiés sont envoyés.
      const modifies = (champ: string) => ligne.champs[champ] !== String(element.valeurs[champ] ?? "");

      if (element.type === "PROJET") {
        if (modifies("nom") && !ligne.champs.nom.trim()) return `Le nom de « ${element.libelle} » ne peut pas être vide.`;
        const item: NonNullable<PayloadRenouvellementPartenaire["projets"]>[number] = {
          id: element.id,
          date_fin_prevue: dateIso,
        };
        if (modifies("nom")) item.nom = ligne.champs.nom.trim();
        if (modifies("intitule_officiel")) item.intitule_officiel = ligne.champs.intitule_officiel;
        if (modifies("budget") && ligne.champs.budget !== "") item.budget = Number(ligne.champs.budget);
        payload.projets!.push(item);
      } else {
        if (modifies("intitule") && !ligne.champs.intitule.trim()) return `L’intitulé de « ${element.libelle} » ne peut pas être vide.`;
        const item: NonNullable<PayloadRenouvellementPartenaire["partenariats"]>[number] = {
          id: element.id,
          date_fin: dateIso,
        };
        if (modifies("intitule")) item.intitule = ligne.champs.intitule.trim();
        if (modifies("objet")) item.objet = ligne.champs.objet;
        if (modifies("actions_prevues")) item.actions_prevues = ligne.champs.actions_prevues;
        if (modifies("perspectives_recommandations")) item.perspectives_recommandations = ligne.champs.perspectives_recommandations;
        payload.partenariats!.push(item);
      }
    }
    if (!payload.projets!.length) delete payload.projets;
    if (!payload.partenariats!.length) delete payload.partenariats;
    return payload;
  }

  async function soumettre(evenement: React.FormEvent) {
    evenement.preventDefault();
    const payload = construirePayload();
    if (typeof payload === "string") {
      toast.error(payload);
      return;
    }
    if (!payload.projets && !payload.partenariats) {
      toast.warning("Sélectionnez au moins un projet ou un partenariat à renouveler.");
      return;
    }
    try {
      await renouvellement.mutateAsync(payload);
      toast.success("Renouvellement enregistré.");
      onFermer();
    } catch (erreur) {
      const message = (erreur as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message ?? "Le renouvellement n’a pas pu être enregistré.");
    }
  }

  return (
    <Dialog open onOpenChange={(ouvert) => !ouvert && onFermer()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={soumettre} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Renouveler les projets et partenariats</DialogTitle>
            <DialogDescription>
              Cochez les éléments à renouveler, choisissez leur nouvelle date de fin et modifiez-les si besoin.
            </DialogDescription>
          </DialogHeader>

          {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
          {isError ? (
            <AlertMessage variant="error" as="p">{(error as Error)?.message ?? "Impossible de charger les éléments."}</AlertMessage>
          ) : null}
          {data && elements.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun projet ni partenariat rattaché à ce partenaire.</p>
          ) : null}

          {elements.map((element) => {
            const ligne = lignes[cle(element)];
            const id = cle(element);
            return (
              <fieldset key={id} className="flex flex-col gap-3 rounded-md border border-border p-3" disabled={!element.peut_renouveler}>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`coche-${id}`}
                    checked={Boolean(ligne?.coche)}
                    disabled={!element.peut_renouveler}
                    onCheckedChange={(valeur) => ligne && majLigne(element, { coche: valeur === true })}
                    aria-label={`Renouveler ${element.libelle}`}
                  />
                  <div className="flex-1">
                    <Label htmlFor={`coche-${id}`} className="font-medium">
                      {element.type === "PROJET" ? "Projet" : "Partenariat"} — {element.libelle}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Statut : {element.statut}
                      {element.date_fin ? ` · fin actuelle : ${element.date_fin.slice(0, 10)}` : ""}
                    </p>
                    {!element.peut_renouveler ? (
                      <AlertMessage variant="info" as="p">Non renouvelable : {element.raison}</AlertMessage>
                    ) : null}
                  </div>
                </div>

                {element.peut_renouveler && ligne?.coche ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`date-${id}`}>Nouvelle date de fin</Label>
                      <Input
                        id={`date-${id}`}
                        type="date"
                        value={ligne.date}
                        onChange={(e) => majLigne(element, { date: e.target.value })}
                        required
                      />
                    </div>
                    {CHAMPS[element.type].map((champ) => (
                      <div key={champ.cle} className={`flex flex-col gap-1.5 ${champ.multiligne ? "sm:col-span-2" : ""}`}>
                        <Label htmlFor={`${champ.cle}-${id}`}>{champ.libelle}</Label>
                        {champ.multiligne ? (
                          <Textarea
                            id={`${champ.cle}-${id}`}
                            value={ligne.champs[champ.cle]}
                            onChange={(e) => majChamp(element, champ.cle, e.target.value)}
                            rows={2}
                          />
                        ) : (
                          <Input
                            id={`${champ.cle}-${id}`}
                            value={ligne.champs[champ.cle]}
                            onChange={(e) => majChamp(element, champ.cle, e.target.value)}
                            type={champ.cle === "budget" ? "number" : "text"}
                            min={champ.cle === "budget" ? 0 : undefined}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : null}
              </fieldset>
            );
          })}

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onFermer}>
              Annuler
            </Button>
            <Button variant="primary" type="submit" disabled={renouvellement.isPending || elementsRenouvelables.length === 0}>
              {renouvellement.isPending ? "Enregistrement…" : "Renouveler"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
