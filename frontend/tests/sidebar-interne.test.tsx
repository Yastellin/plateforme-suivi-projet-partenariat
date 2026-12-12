// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SidebarInterne } from '@/components/layout/SidebarInterne';

const etat = vi.hoisted(() => ({
  deconnecter: vi.fn(),
  utilisateur: {
    id: 'rakoto',
    email: 'rakoto@univ-fianarantsoa.mg',
    role: 'PRESIDENCE',
    etablissement_id: null as string | null,
    etablissement_nom: null as string | null,
  },
  compte: undefined as { logo_url: string | null } | undefined,
  etablissement: undefined as
    | { id: string; nom: string; logo_url: string | null }
    | undefined,
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    utilisateur: etat.utilisateur,
    deconnecter: etat.deconnecter,
  }),
}));

vi.mock('@/features/comptes/api/useCompte', () => ({
  useCompte: () => ({ data: etat.compte }),
}));

vi.mock('@/features/etablissements/api/useEtablissement', () => ({
  useEtablissement: () => ({ data: etat.etablissement }),
}));

vi.mock('@/router', () => ({
  cheminTableauDeBord: (role: string) => role === 'DECIDEUR' ? '/decideur' : role === 'ETABLISSEMENT' ? '/etablissement' : '/presidence',
}));

vi.mock('@/features/notifications/api/useNombreNotificationsNonLues', () => ({
  useNombreNotificationsNonLues: () => ({ data: 27 }),
}));

vi.mock('@/features/messages-contact/api/useMessagesContact', () => ({
  useNombreMessagesNonLus: () => ({ data: 3 }),
}));

vi.mock('@/contexts/identite-visuelle-context', () => ({
  NOM_INSTITUTION: 'Université de Fianarantsoa',
  useIdentiteVisuelle: () => ({
    logoUrl: '/uploads/logos/presidence/logo-universite.png',
  }),
}));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let conteneur: HTMLDivElement;
let racine: Root;

beforeEach(() => {
  etat.deconnecter.mockReset();
  Object.assign(etat.utilisateur, {
    id: 'rakoto',
    email: 'rakoto@univ-fianarantsoa.mg',
    role: 'PRESIDENCE',
    etablissement_id: null,
    etablissement_nom: null,
  });
  etat.etablissement = undefined;
  etat.compte = undefined;
  window.localStorage.clear();
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});

afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('barre latérale interne', () => {
  it('garde le compte visible sous une navigation défilable et expose la déconnexion', async () => {
    await act(async () => {
      racine.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/presidence'] },
          createElement(SidebarInterne),
        ),
      );
    });

    expect(conteneur.querySelector('nav')?.className).toContain('overflow-y-auto');

    const lienNotifications = conteneur.querySelector<HTMLAnchorElement>(
      'a[href="/presidence/notifications"]',
    );
    expect(lienNotifications?.textContent).toContain('Notifications');
    expect(lienNotifications?.textContent).toContain('27');

    // Logo de la Présidence en haut et en pied de page (logo fixe pour tous les comptes)
    const logosPresidence = Array.from(conteneur.querySelectorAll('aside img'));
    expect(logosPresidence).toHaveLength(2);
    expect(logosPresidence.every((img) => img.getAttribute('src')?.includes('logo-universite'))).toBe(true);

    const boutonDeconnexion = conteneur.querySelector<HTMLButtonElement>(
      'button[aria-label="Se déconnecter"]',
    );
    expect(boutonDeconnexion).not.toBeNull();

    await act(async () => {
      boutonDeconnexion?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(etat.deconnecter).toHaveBeenCalledOnce();
  });

  it("affiche le nom de l'établissement dans le pied de page", async () => {
    Object.assign(etat.utilisateur, {
      id: 'compte-fds',
      email: 'direction@univ-fianarantsoa.mg',
      role: 'ETABLISSEMENT',
      etablissement_id: 'fds',
      etablissement_nom: 'Faculté des Sciences',
    });
    etat.etablissement = {
      id: 'fds',
      nom: 'Faculté des Sciences',
      logo_url: '/uploads/logos/etablissements/fds/logo-fds.png',
    };

    await act(async () => {
      racine.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/etablissement'] },
          createElement(SidebarInterne),
        ),
      );
    });

    const pied = conteneur.querySelector('aside')?.textContent ?? '';
    expect(pied).toContain('Faculté des Sciences');
    expect(pied).toContain('direction');

    // Haut : logo de la Présidence ; bas : logo de l'établissement
    const sources = Array.from(conteneur.querySelectorAll('aside img')).map((img) => img.getAttribute('src') ?? '');
    expect(sources.some((src) => src.includes('logo-universite'))).toBe(true);
    expect(sources.some((src) => src.includes('logo-fds'))).toBe(true);
  });

  it('affiche le logo propre du compte décideur dans le pied de page', async () => {
    Object.assign(etat.utilisateur, {
      id: 'compte-decideur',
      email: 'decideur@univ-fianarantsoa.mg',
      role: 'DECIDEUR',
      etablissement_id: null,
      etablissement_nom: null,
    });
    etat.compte = { logo_url: '/uploads/logos/comptes/compte-decideur/logo-decideur.png' };

    await act(async () => {
      racine.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/decideur'] },
          createElement(SidebarInterne),
        ),
      );
    });

    const sources = Array.from(conteneur.querySelectorAll('aside img')).map((img) => img.getAttribute('src') ?? '');
    expect(sources.some((src) => src.includes('logo-decideur'))).toBe(true);
    expect(sources.some((src) => src.includes('logo-universite'))).toBe(true);
  });
});

const fichesMetier = ['projets/projet-1', 'partenaires-partenariats/partenaires/partenaire-1', 'partenaires-partenariats/partenariats/partenariat-1'];
describe.each(['PRESIDENCE', 'DECIDEUR'])('contexte du menu pour %s', (role) => {
  it.each(fichesMetier)('garde uniquement Établissements actif depuis %s, puis revient au menu classique', async (fiche) => {
    etat.utilisateur.role = role;
    const base = role === 'PRESIDENCE' ? '/presidence' : '/decideur';
    await act(async () => racine.render(createElement(MemoryRouter, {
      initialEntries: [{ pathname: `${base}/${fiche}`, state: { fromEstablishment: { id: 'fds', name: 'FDS' } } }],
    }, createElement(SidebarInterne))));
    let actifs = conteneur.querySelectorAll('nav a[aria-current="page"]');
    expect(actifs).toHaveLength(1);
    expect(actifs[0].getAttribute('href')).toBe(`${base}/etablissements`);
    const projets = conteneur.querySelector<HTMLAnchorElement>(`a[href="${base}/projets"]`)!;
    await act(async () => projets.click());
    actifs = conteneur.querySelectorAll('nav a[aria-current="page"]');
    expect(actifs).toHaveLength(1);
    expect(actifs[0].getAttribute('href')).toBe(`${base}/projets`);
  });

  it.each(fichesMetier)('conserve la rubrique URL sans contexte pour %s', async (fiche) => {
    etat.utilisateur.role = role;
    const base = role === 'PRESIDENCE' ? '/presidence' : '/decideur';
    window.localStorage.setItem('uf_sidebar_reduit', 'true');
    await act(async () => racine.render(createElement(MemoryRouter, {
      initialEntries: [`${base}/${fiche}`],
    }, createElement(SidebarInterne))));
    const actifs = conteneur.querySelectorAll('nav a[aria-current="page"]');
    expect(actifs).toHaveLength(1);
    expect(actifs[0].getAttribute('href')).toBe(`${base}/${fiche.substring(0, fiche.lastIndexOf('/'))}`);
  });
});

describe('priorité absolue de la provenance dans le menu', () => {
  it.each(['/presidence/projets', '/presidence/projets/projet-1/modifier', '/presidence/partenaires-partenariats/partenaires'])('garde uniquement Établissements actif si le state accompagne %s', async (pathname) => {
    await act(async () => racine.render(createElement(MemoryRouter, {
      initialEntries: [{ pathname, state: { fromEstablishment: { id: 'fds', name: 'FDS' } } }],
    }, createElement(SidebarInterne))));
    const actifs = conteneur.querySelectorAll('nav a[aria-current="page"]');
    expect(actifs).toHaveLength(1);
    expect(actifs[0].getAttribute('href')).toBe('/presidence/etablissements');
  });
});
