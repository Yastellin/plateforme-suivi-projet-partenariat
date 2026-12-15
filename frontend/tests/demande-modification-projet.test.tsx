// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationItem } from '@/features/notifications/components/NotificationItem';
import type { Notification, RoleUtilisateur } from '@/types/api';

const etat = vi.hoisted(() => ({
  role: 'PRESIDENCE' as RoleUtilisateur,
  demander: vi.fn(),
  traiter: vi.fn(),
  marquerLue: vi.fn(),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    utilisateur: {
      id: 'rakoto',
      email: 'rakoto@presidence.mg',
      role: etat.role,
      etablissement_nom: null,
    },
  }),
}));

vi.mock('@/features/notifications/api/useMarquerLue', () => ({
  useMarquerLue: () => ({ mutate: etat.marquerLue }),
}));

vi.mock('@/features/messages-contact/api/useMessagesContact', () => ({
  useSupprimerMessageContact: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let conteneur: HTMLDivElement;
let racine: Root;

function bouton(libelle: string, position = 0): HTMLButtonElement | undefined {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('button'))
    .filter((element) => element.textContent?.includes(libelle))
    .at(position);
}

beforeEach(() => {
  etat.role = 'PRESIDENCE';
  etat.demander.mockReset();
  etat.traiter.mockReset();
  etat.marquerLue.mockReset();
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});

afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('demande de modification d’un projet', () => {
  it('conserve les anciennes notifications sans action de réouverture', async () => {
    const notification: Notification = {
      id: 'notification-1',
      titre: 'Demande de modification : Projet Toliara',
      message: 'Université de Toliara demande une correction du budget.',
      type: 'CHANGEMENT_STATUT',
      priorite: 'HAUTE',
      date_creation: '2026-10-23T08:00:00.000Z',
      est_lue: false,
      reference_type: 'DEMANDE_MODIFICATION_PROJET',
      reference_id: 'projet-toliara',
    };
    etat.traiter.mockImplementation(
      (
        _variables: unknown,
        options: { onSuccess: () => void },
      ) => options.onSuccess(),
    );

    await act(async () => {
      racine.render(createElement(NotificationItem, { notification }));
    });

    expect(bouton('Approuver')).toBeUndefined();
    expect(bouton('Rejeter')).toBeUndefined();
    expect(etat.traiter).not.toHaveBeenCalled();
  });

  it('ne présente pas les décisions à un établissement', async () => {
    etat.role = 'ETABLISSEMENT';
    const notification: Notification = {
      id: 'notification-2',
      titre: 'Demande de modification : Projet Toliara',
      message: 'Motif de la demande.',
      type: 'CHANGEMENT_STATUT',
      priorite: 'HAUTE',
      date_creation: '2026-10-23T08:00:00.000Z',
      est_lue: false,
      reference_type: 'DEMANDE_MODIFICATION_PROJET',
      reference_id: 'projet-toliara',
    };

    await act(async () => {
      racine.render(createElement(NotificationItem, { notification }));
    });

    expect(bouton('Approuver')).toBeUndefined();
    expect(bouton('Rejeter')).toBeUndefined();
  });
});
