import { PageTitle, PageDescription } from './typography';
// src/components/shared/PageHeader.tsx

import type { ReactNode } from 'react';

interface PageHeaderProps {
  titre: string;
  description?: ReactNode;
  actions?: ReactNode;
  badge?: ReactNode;
}

export function PageHeader({ titre, description, actions, badge }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <PageTitle>{titre}</PageTitle>
          {badge ?? null}
        </div>
        {description ? (
          <PageDescription className="mt-2">{description}</PageDescription>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
