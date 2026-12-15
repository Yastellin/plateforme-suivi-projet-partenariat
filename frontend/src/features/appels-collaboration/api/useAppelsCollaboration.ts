// src/features/appels-collaboration/api/useAppelsCollaboration.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export type StatutAppel = "BROUILLON" | "PUBLIEE";

export interface CibleAppel {
  projet_id?: string;
  partenariat_id?: string;
  partenaire_id?: string;
}

export interface AppelCollaboration {
  id: string;
  titre: string;
  description: string;
  type_collaboration: string;
  date_limite: string | null;
  contact_nom: string;
  contact_email: string;
  contact_telephone: string | null;
  statut: StatutAppel;
  date_publication: string | null;
}

export interface PayloadAppel {
  titre: string;
  description: string;
  type_collaboration: string;
  date_limite?: string;
  contact_nom: string;
  contact_email: string;
  contact_telephone?: string;
}

function cleCible(cible: CibleAppel) {
  return [cible.projet_id ?? null, cible.partenariat_id ?? null, cible.partenaire_id ?? null];
}

/** Appels d'une fiche, brouillons compris (Présidence). */
export function useAppelsCollaboration(cible: CibleAppel, actif = true) {
  return useQuery({
    queryKey: ["appels-collaboration", "internes", cleCible(cible)],
    queryFn: async () => {
      const reponse = await apiClient.get<AppelCollaboration[]>("/appels-collaboration", { params: cible });
      return reponse.data;
    },
    enabled: actif && Boolean(cible.projet_id || cible.partenariat_id || cible.partenaire_id),
  });
}

/** Champs publics d'un appel publié. */
export type AppelCollaborationPublic = Omit<AppelCollaboration, "statut">;

export type CibleAppelPublique = "projet" | "partenariat" | "partenaire";

/** Ligne de la liste publique : l'appel et la fiche qu'il vise. */
export interface AppelCollaborationListePublic extends AppelCollaborationPublic {
  cible_type: CibleAppelPublique;
  cible_id: string;
  cible_nom: string;
}

export interface ProjetDetailPublic {
  id: string;
  nom: string;
  intitule_officiel: string | null;
  type: string;
  domaine: string | null;
  statut: string;
  date_debut: string;
  date_fin_prevue: string;
  description: string | null;
  etablissement: { id: string; nom: string; sigle: string | null; logo_url: string | null } | null;
  partenaires: PartenaireRefPublic[];
}

export interface PartenaireRefPublic {
  id: string;
  nom: string;
  type?: string;
  pays?: string;
  description?: string | null;
  logo_url?: string | null;
  site_web?: string | null;
}

export interface PartenariatDetailPublic {
  id: string;
  intitule: string;
  objet: string | null;
  domaine: string;
  date_debut: string;
  date_fin: string | null;
  etablissements: { id: string; nom: string; sigle: string | null; logo_url: string | null }[];
  partenaires: { id: string; nom: string; logo_url: string | null }[];
}

/** Page publique d'un appel : l'appel et les détails de la fiche visée. */
export interface AppelCollaborationDetailPublic {
  appel: AppelCollaborationPublic;
  cible_type: CibleAppelPublique;
  projet: ProjetDetailPublic | null;
  partenaire: (PartenaireRefPublic & { est_strategique?: boolean }) | null;
  partenariats: PartenariatDetailPublic[];
  projets: ProjetDetailPublic[];
}

/** Appels publiés dont la fiche visée est publique (espace public). */
export function usePublicAppelsCollaboration() {
  return useQuery({
    queryKey: ["appels-collaboration", "publics"],
    queryFn: async () => {
      const reponse = await apiClient.get<AppelCollaborationListePublic[]>("/public/appels-collaboration");
      return reponse.data;
    },
  });
}

/** Détail public d'un appel publié, avec la fiche visée. */
export function usePublicAppelCollaboration(id: string | undefined) {
  return useQuery({
    queryKey: ["appels-collaboration", "publics", id],
    queryFn: async () => {
      const reponse = await apiClient.get<AppelCollaborationDetailPublic>(`/public/appels-collaboration/${id}`);
      return reponse.data;
    },
    enabled: Boolean(id),
    retry: false,
  });
}

function useInvalider() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["appels-collaboration"] });
}

export function useCreerAppelCollaboration() {
  const invalider = useInvalider();
  return useMutation({
    mutationFn: async (payload: PayloadAppel & CibleAppel) => {
      const reponse = await apiClient.post<AppelCollaboration>("/appels-collaboration", payload);
      return reponse.data;
    },
    onSuccess: invalider,
  });
}

export function useModifierAppelCollaboration() {
  const invalider = useInvalider();
  return useMutation({
    mutationFn: async ({ id, ...payload }: PayloadAppel & { id: string }) => {
      const reponse = await apiClient.patch<AppelCollaboration>(`/appels-collaboration/${id}`, payload);
      return reponse.data;
    },
    onSuccess: invalider,
  });
}

export function usePublierAppelCollaboration() {
  const invalider = useInvalider();
  return useMutation({
    mutationFn: async (id: string) => {
      const reponse = await apiClient.post<AppelCollaboration>(`/appels-collaboration/${id}/publier`);
      return reponse.data;
    },
    onSuccess: invalider,
  });
}

export function useDepublierAppelCollaboration() {
  const invalider = useInvalider();
  return useMutation({
    mutationFn: async (id: string) => {
      const reponse = await apiClient.post<AppelCollaboration>(`/appels-collaboration/${id}/depublier`);
      return reponse.data;
    },
    onSuccess: invalider,
  });
}

export function useSupprimerAppelCollaboration() {
  const invalider = useInvalider();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/appels-collaboration/${id}`);
    },
    onSuccess: invalider,
  });
}
