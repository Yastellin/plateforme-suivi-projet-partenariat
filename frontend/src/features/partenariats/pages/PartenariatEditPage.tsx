import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { usePartenariat } from '../api/usePartenariat';
import { useUpdatePartenariat } from '../api/useUpdatePartenariat';
import { PartenariatForm } from '../components/PartenariatForm';
import { PageHeader } from '@/components/shared/PageHeader';
import { Panel, PanelBody } from '@/components/shared/Panel';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useTitreBreadcrumb } from '@/contexts/TitreBreadcrumbContext';
import type { PartenariatFormValues } from '@/lib/validators/partenariat.schema';

/** Route d'édition distincte : ouvrir la fiche ne doit jamais activer un formulaire.
 * La provenance de navigation ne donne aucun droit ; l'origine API reste requise.
 */
export function PartenariatEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { utilisateur } = useAuth();
  const role = utilisateur?.role;
  const { data: donnee, isLoading } = usePartenariat(id ?? '');
  const { mutate, isPending } = useUpdatePartenariat();
  useTitreBreadcrumb(donnee?.intitule);
  const cheminBase = role === 'PRESIDENCE' ? '/presidence' : '/etablissement';
  const retour = () => navigate(`${cheminBase}/partenaires-partenariats/partenariats/${id}`, { state });
  const peutModifier = (role === 'PRESIDENCE' || role === 'ETABLISSEMENT') && donnee?.cree_par_role === role;

  function onSoumettre(valeurs: PartenariatFormValues, apresSucces: () => void) {
    // Même garde pour la soumission et le rendu, y compris accès URL direct.
    if (!id || !peutModifier) return;
    mutate({ id, valeurs }, {
      onSuccess: () => { toast.success('Partenariat mis à jour'); apresSucces(); retour(); },
      onError: (erreur) => toast.error(erreur.message),
    });
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (!donnee) return <p>Partenariat introuvable.</p>;
  if (!peutModifier) return <p role="alert">Modification non autorisée : cette donnée est en lecture seule.</p>;

  return (
    <div className="w-full min-w-0">
      <PageHeader titre={`Modifier — ${donnee.intitule}`} />
      <Panel><PanelBody>
        <PartenariatForm partenariat={donnee} estPresidence={role === 'PRESIDENCE'} onSoumettre={onSoumettre} onAnnuler={retour} enCours={isPending} />
      </PanelBody></Panel>
    </div>
  );
}
