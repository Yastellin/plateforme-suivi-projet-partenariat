// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LoginForm } from '@/features/auth/components/LoginForm';

interface OptionsMutation {
  onSuccess?: (reponse: {
    access_token: string;
    refresh_token: string;
    utilisateur: { id: string; email: string; role: 'ETABLISSEMENT' };
  }) => void;
  onError?: (erreur: Error) => void;
}

const etat = vi.hoisted(() => ({
  mutate: vi.fn(),
  connecter: vi.fn(),
  erreurToast: vi.fn(),
  infoToast: vi.fn(),
  warningToast: vi.fn(),
}));

vi.mock('@/features/auth/api/useLogin', () => ({
  useLogin: () => ({ mutate: etat.mutate, isPending: false }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ connecter: etat.connecter }),
}));

vi.mock('@/hooks/useBlocageTemporaire', () => ({
  useBlocageTemporaire: () => ({
    secondesRestantes: 0,
    bloque: false,
    bloquer: vi.fn(),
    estTropDeRequetes: () => false,
  }),
}));

vi.mock('sonner', () => ({
  toast: { error: etat.erreurToast, info: etat.infoToast, warning: etat.warningToast },
}));

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let conteneur: HTMLDivElement;
let racine: Root;

async function monter() {
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);

  await act(async () => {
    racine.render(
      createElement(
        MemoryRouter,
        { initialEntries: ['/connexion'] },
        createElement(LoginForm),
      ),
    );
  });
}

async function saisir(nom: string, valeur: string) {
  const entree = conteneur.querySelector<HTMLInputElement>(`input[name="${nom}"]`);
  expect(entree).not.toBeNull();
  const definirValeur = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set;

  await act(async () => {
    definirValeur?.call(entree, valeur);
    entree?.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function cocherSouvenir() {
  const caseSouvenir = conteneur.querySelector<HTMLInputElement>(
    'input[name="seSouvenir"]',
  );
  expect(caseSouvenir).not.toBeNull();
  await act(async () => {
    caseSouvenir?.click();
  });
}

async function soumettre() {
  await act(async () => {
    conteneur
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

it('rétablit les labels flottants du login sans perdre leur association ni la casse normale', async () => {
  await monter();
  for (const [nom, label, placeholder] of [
    ['email', 'Adresse e-mail', 'prenom.nom@univ-fianarantsoa.mg'],
    ['motDePasse', 'Mot de passe', 'Mot de passe'],
  ]) {
    const input = conteneur.querySelector<HTMLInputElement>(`input[name="${nom}"]`)!;
    const libelle = Array.from(conteneur.querySelectorAll('label')).find((element) => element.htmlFor === input.id)!;
    expect(libelle.textContent).toContain(label);
    expect(libelle.className).toContain('normal-case');
    expect(libelle.className).not.toContain('uppercase');
    expect(libelle.classList.contains('top-[14px]')).toBe(true);
    expect(libelle.classList.contains('top-[-8px]')).toBe(false);
    expect(libelle.classList.contains('peer-focus:top-[-8px]')).toBe(true);
    expect(libelle.classList.contains('peer-[&:not(:placeholder-shown)]:top-[-8px]')).toBe(true);
    expect(input.classList.contains('placeholder:text-transparent')).toBe(true);
    expect(input.placeholder).toBe(placeholder);
    expect(input.className).toContain('placeholder:normal-case');
    await saisir(nom, nom === 'email' ? 'Test@univ-fianarantsoa.mg' : 'AbcD1234!');
    expect(libelle.isConnected).toBe(true);
    expect(input.value).toContain(nom === 'email' ? 'Test' : 'AbcD');
  }
});

beforeEach(() => {
  etat.mutate.mockReset();
  etat.connecter.mockReset();
  etat.erreurToast.mockReset();
  etat.infoToast.mockReset();
  etat.warningToast.mockReset();
});

afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('formulaire de connexion', () => {
  it('demande une session persistante lorsque « Se souvenir de moi » est coché', async () => {
    etat.mutate.mockImplementation(
      (_variables: unknown, options: OptionsMutation) => {
        options.onSuccess?.({
          access_token: 'access-token',
          refresh_token: 'refresh-token',
          utilisateur: {
            id: 'utilisateur-fds',
            email: 'fds@univ-fianarantsoa.mg',
            role: 'ETABLISSEMENT',
          },
        });
      },
    );
    await monter();

    await saisir('email', 'fds@univ-fianarantsoa.mg');
    await saisir('motDePasse', 'password123');
    await cocherSouvenir();
    await soumettre();

    expect(etat.connecter).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'fds@univ-fianarantsoa.mg' }),
      'access-token',
      'refresh-token',
      true,
    );
  });

  it('affiche le motif explicite envoyé pour un compte désactivé', async () => {
    const message =
      'Votre compte a été désactivé. Veuillez contacter la Présidence.';
    etat.mutate.mockImplementation(
      (_variables: unknown, options: OptionsMutation) => {
        options.onError?.(new Error(message));
      },
    );
    await monter();

    await saisir('email', 'fds@univ-fianarantsoa.mg');
    await saisir('motDePasse', 'password123');
    await soumettre();

    expect(etat.infoToast).toHaveBeenCalledWith('Compte désactivé', {
      description: message,
    });
    expect(etat.erreurToast).not.toHaveBeenCalledWith(
      'Identifiant ou mot de passe incorrect',
      expect.anything(),
    );
  });
});
