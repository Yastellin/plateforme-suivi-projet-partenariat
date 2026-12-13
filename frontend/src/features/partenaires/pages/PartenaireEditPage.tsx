import { AlertMessage } from '@/components/shared/AlertMessage';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { usePartenaire } from '../api/usePartenaire';
import { useUpdatePartenaire } from '../api/useUpdatePartenaire';
import { PartenaireForm } from '../components/PartenaireForm';
import { PageHeader } from '@/components/shared/PageHeader';
import { Panel, PanelBody } from '@/components/shared/Panel';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useTitreBreadcrumb } from '@/contexts/TitreBreadcrumbContext';
import type { PartenaireFormValues } from '@/lib/validators/partenaire.schema';

/** Route d'édition distincte : ouvrir la fiche ne doit jamais activer un formulaire.
 * La provenance de navigation ne donne aucun droit ; l'origine API reste requise.
 */
export function PartenaireEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { utilisateur } = useAuth();
  const role = utilisateur?.role;
  const { data: donnee, isLoading } = usePartenaire(id ?? '');
  const { mutate, isPending } = useUpdatePartenaire();
  useTitreBreadcrumb(donnee?.nom);
  const cheminBase = role === 'PRESIDENCE' ? '/presidence' : '/etablissement';
  const retour = () => navigate(`${cheminBase}/partenaires-partenariats/partenaires/${id}`, { state });
  const peutModifier = (role === 'PRESIDENCE' || role === 'ETABLISSEMENT') && donnee?.cree_par_role === role;

  function onSoumettre(valeurs: PartenaireFormValues) {
    // Même garde pour la soumission et le rendu, y compris accès URL direct.
    if (!id || !peutModifier) return;
    mutate({ id, valeurs }, {
      onSuccess: () => { toast.success('Partenaire mis à jour'); retour(); },
      onError: (erreur) => toast.error(erreur.message),
    });
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (!donnee) return <AlertMessage variant="error" as="p">Partenaire introuvable.</AlertMessage>;
  if (!peutModifier) return <AlertMessage variant="info" as="p">Modification non autorisée : cette donnée est en lecture seule.</AlertMessage>;

  return (
    <div className="w-full min-w-0">
      <PageHeader titre={`Modifier — ${donnee.nom}`} />
      <Panel><PanelBody>
        <PartenaireForm partenaire={donnee} peutGererVisibilite={role === 'PRESIDENCE'} onSoumettre={onSoumettre} onAnnuler={retour} enCours={isPending} />
      </PanelBody></Panel>
    </div>
  );
}
