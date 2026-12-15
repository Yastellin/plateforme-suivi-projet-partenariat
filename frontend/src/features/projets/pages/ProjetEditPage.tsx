import { AlertMessage } from '@/components/shared/AlertMessage';
// src/features/projets/pages/ProjetEditPage.tsx

import { useNavigate, useParams } from 'react-router-dom';
import { ProjetForm } from '../components/ProjetForm';
import { useProjet } from '../api/useProjet';
import { PageHeader } from '@/components/shared/PageHeader';
import { Panel, PanelBody, PanelHeader } from '@/components/shared/Panel';
import { SectionDocumentsEntite } from '@/features/documents/components/SectionDocumentsEntite';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { peutModifierProjet } from '@/features/projets/lib/permissions-projet';
import type { Projet } from '@/types/api';

export function ProjetEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();

  const cheminBase = utilisateur?.role === 'PRESIDENCE' ? '/presidence' : '/etablissement';

  const { data: projet, isLoading } = useProjet(id ?? '');

  function onSucces(projetModifie: Projet) {
    navigate(`${cheminBase}/projets/${projetModifie.id}`);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-[var(--radius)]" />
      </div>
    );
  }

  if (!projet) {
    return <AlertMessage variant="error" as="p">Projet introuvable.</AlertMessage>;
  }

  if (!peutModifierProjet(projet, utilisateur?.role)) {
    return (
      <div>
        <PageHeader
          titre={projet.nom}
          description="Modification non autorisée"
        />
        <Panel>
          <PanelBody>
            <AlertMessage variant="info" as="p">
              {utilisateur?.role === 'PRESIDENCE'
                ? "La Présidence ne peut modifier que les projets qu'elle a créés. Les données transmises par un établissement restent protégées."
                : "Vous ne pouvez modifier que les projets de votre établissement."}
            </AlertMessage>
          </PanelBody>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        titre={`Modifier — ${projet.nom}`}
        description="Mettez à jour les informations du projet."
      />

      <Panel>
        <PanelBody>
          <ProjetForm projet={projet} onSucces={onSucces} onAnnuler={() => navigate(`${cheminBase}/projets/${projet.id}`)} />
        </PanelBody>
      </Panel>

      {utilisateur?.role === 'PRESIDENCE' ? (
        <Panel className="mt-6">
          <PanelHeader titre="Documents" sousTitre="Ajoutez de nouveaux documents, modifiez leur nom ou leur type, ou téléversez une nouvelle version." />
          <PanelBody>
            <SectionDocumentsEntite projetId={projet.id} peutModifier peutSupprimer />
          </PanelBody>
        </Panel>
      ) : null}
    </div>
  );
}
