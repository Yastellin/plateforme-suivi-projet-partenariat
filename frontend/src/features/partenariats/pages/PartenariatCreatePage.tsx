// src/features/partenariats/pages/PartenariatCreatePage.tsx

import { PartenariatWizard } from '../components/PartenariatWizard';
import { PageHeader } from '@/components/shared/PageHeader';

export function PartenariatCreatePage() {
  return (
    <div className="flex w-full min-w-0 flex-1 flex-col">
      <PageHeader
        titre="Nouveau partenariat"
        description="Créez un partenariat en suivant les étapes du formulaire."
      />

      <PartenariatWizard />
    </div>
  );
}
