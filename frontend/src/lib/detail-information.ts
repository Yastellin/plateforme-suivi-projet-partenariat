import { formaterDate } from './format';

export function dateInformation(date?: string | null): string | undefined {
  return date && !Number.isNaN(Date.parse(date)) ? formaterDate(date) : undefined;
}

export function roleInformation(role?: string | null): string | undefined {
  return role ? ({ PRESIDENCE: 'Présidence', ETABLISSEMENT: 'Établissement', DECIDEUR: 'Décideur' }[role] ?? role) : undefined;
}

