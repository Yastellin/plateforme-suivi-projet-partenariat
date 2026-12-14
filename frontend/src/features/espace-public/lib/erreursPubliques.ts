export function erreurPublique(erreur: unknown): string {
  const e = erreur as {
    status?: number;
    response?: { status?: number; data?: { message?: unknown } };
    message?: string;
  };
  const statut = e?.response?.status ?? e?.status;
  if (statut === 429)
    return "Trop de tentatives. Veuillez patienter avant de réessayer.";
  if (statut === 400 || statut === 422)
    return "Certaines informations sont invalides. Vérifiez les champs du formulaire.";
  if (statut === 413) return "Le contenu envoyé est trop volumineux.";
  if (statut && statut >= 500)
    return "Le service est momentanément indisponible. Veuillez réessayer plus tard.";
  return "Envoi impossible. Vérifiez votre connexion puis réessayez.";
}
