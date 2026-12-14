import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Copy, Loader2, Send } from "lucide-react";
import apiClient from "@/lib/api-client";
import {
  LIMITES_CONTACT,
  VALEURS_CONTACT_VIDES,
  filtrerSaisie,
  validerChampContact,
  type ValeursContact,
  type ChampContact,
} from "@/lib/validators/message-contact";
import {
  sanitizedRegister,
  sanitizeName,
  sanitizePhone,
} from "@/shared/utils/inputSanitizers";
import { erreurPublique } from "../lib/erreursPubliques";

export function FormulaireContact({ sujet: sujetInitial }: { sujet?: string }) {
  const [params] = useSearchParams();
  const formId = useId();
  const [reference, setReference] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const [erreurCopie, setErreurCopie] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ValeursContact>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      ...VALEURS_CONTACT_VIDES,
      sujet: filtrerSaisie(
        "sujet",
        sujetInitial ?? params.get("sujet") ?? "",
      ).slice(0, LIMITES_CONTACT.sujet.max),
    },
  });
  const mutation = useMutation({
    mutationFn: async (values: ValeursContact) => {
      console.log("[contact] envoi demandé");
      const { data } = await apiClient.post<{ reference: string }>(
        "/public/contact",
        {
          nom: values.nom.trim(),
          email: values.email.trim(),
          telephone: values.telephone.trim() || undefined,
          sujet:
            values.sujet.trim() || "Message depuis le formulaire de contact",
          message: values.message.trim(),
          etablissement_id: null,
        },
      );
      if (!data?.reference)
        throw new Error("Confirmation du serveur indisponible.");
      return data;
    },
    onSuccess: (data) => {
      setReference(data.reference);
      console.log("[contact] envoi confirmé par le serveur");
    },
    onError: () => console.log("[contact] échec de l’envoi"),
  });
  const labels: Record<ChampContact, string> = {
    nom: "Nom",
    email: "Adresse e-mail",
    telephone: "Téléphone (facultatif)",
    sujet: "Sujet",
    message: "Message",
  };
  if (reference)
    return (
      <div role="status" className="uf-confirmation">
        <CheckCircle2 aria-hidden="true" />
        <h3>Message bien reçu</h3>
        <p>
          Votre message a été transmis à la Présidence. Conservez cette
          référence pour toute relance.
        </p>
        <p className="uf-reference" tabIndex={0}>
          {reference}
        </p>
        <button
          type="button"
          className="vt-btn vt-btn-primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(reference);
              setCopie(true);
              setErreurCopie(false);
              console.log("[contact] référence copiée");
            } catch {
              setErreurCopie(true);
              console.log("[contact] copie indisponible");
            }
          }}
        >
          <Copy size={16} />
          {copie ? "Référence copiée" : "Copier la référence"}
        </button>
        {erreurCopie && (
          <p role="alert">
            Copie impossible. Sélectionnez la référence et copiez-la
            manuellement.
          </p>
        )}
      </div>
    );
  return (
    <form
      className="uf-contact-form"
      noValidate
      onSubmit={handleSubmit((v) => {
        if (!mutation.isPending) mutation.mutate(v);
      })}
    >
      <p className="vt-muted">
        Les champs sont obligatoires, sauf le téléphone.
      </p>
      {(Object.keys(labels) as ChampContact[]).map((champ) => {
        const validation = {
          validate: (value: string) =>
            champ === "sujet" && !value.trim()
              ? "Le sujet est obligatoire."
              : (validerChampContact(champ, value) ?? true),
        };
        const props = sanitizedRegister(
          register(champ, validation),
          champ === "nom"
            ? sanitizeName
            : champ === "telephone"
              ? sanitizePhone
              : (v) => filtrerSaisie(champ, v),
        );
        return (
          <div className="uf-field" key={champ}>
            <label htmlFor={`contact-${champ}-${formId}`}>
              {labels[champ]}
            </label>
            {champ === "message" ? (
              <textarea
                {...props}
                id={`contact-${champ}-${formId}`}
                rows={5}
                maxLength={LIMITES_CONTACT[champ].max}
                required
                aria-invalid={!!errors[champ]}
                aria-describedby={
                  errors[champ] ? `erreur-${champ}-${formId}` : undefined
                }
              />
            ) : (
              <input
                {...props}
                id={`contact-${champ}-${formId}`}
                type={
                  champ === "email"
                    ? "email"
                    : champ === "telephone"
                      ? "tel"
                      : "text"
                }
                autoComplete={
                  champ === "nom"
                    ? "name"
                    : champ === "telephone"
                      ? "tel"
                      : champ === "email"
                        ? "email"
                        : "off"
                }
                maxLength={LIMITES_CONTACT[champ].max}
                required={champ !== "telephone"}
                aria-invalid={!!errors[champ]}
                aria-describedby={
                  errors[champ] ? `erreur-${champ}-${formId}` : undefined
                }
              />
            )}
            {errors[champ] && (
              <p
                id={`erreur-${champ}-${formId}`}
                role="alert"
                className="uf-error"
              >
                {errors[champ]?.message}
              </p>
            )}
          </div>
        );
      })}
      {mutation.isError && (
        <p role="alert" className="uf-error">
          {erreurPublique(mutation.error)}
        </p>
      )}
      <button
        type="submit"
        className="vt-btn vt-btn-primary"
        disabled={!isValid || mutation.isPending}
        aria-busy={mutation.isPending}
      >
        {mutation.isPending ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <Send size={17} />
        )}{" "}
        {mutation.isPending ? "Envoi en cours…" : "Envoyer le message"}
      </button>
    </form>
  );
}
