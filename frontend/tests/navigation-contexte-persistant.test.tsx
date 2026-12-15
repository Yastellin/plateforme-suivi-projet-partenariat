// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Link, MemoryRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SidebarInterne } from '@/components/layout/SidebarInterne';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { LienDetailContextuel } from '@/components/shared/LienDetailContextuel';
import { PartenariatInformations } from '@/features/partenariats/components/PartenariatInformations';
import type { Partenariat } from '@/types/api';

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

vi.mock('@/components/shared/ImageMedia', () => ({ LogoMedia: () => null }));

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let cle = 0;
const provenance = { id: 'fds', name: 'FDS' };
const partenariat = {
  domaine: 'RECHERCHE', date_debut: '2026-01-01', date_fin: null,
  etablissements: [], partenaires: [{ id: 'partenaire-1', nom: 'Université partenaire', logo_url: null }],
} as unknown as Partenariat;
const fiches = [
  ['partenaires-partenariats/partenariats/accord-1', 'Détail du partenariat', 'partenaires-partenariats/partenariats'],
  ['partenaires-partenariats/partenaires/partenaire-1', 'Détail du partenaire', 'partenaires-partenariats/partenaires'],
  ['projets/projet-1', 'Détail du projet', 'projets'],
  ['conventions/convention-1', 'Détail de la convention', 'conventions'],
] as const;

// Le premier saut utilise le vrai lien « Partenaires concernés ». Les suivants
// exercent le même composant partagé entre tous les types de fiches, sans avoir
// à inventer de nouvelles relations métier sur les fiches de production.
function Parcours() {
  const location = useLocation();
  const navigate = useNavigate();
  const base = `/${location.pathname.split('/')[1]}`;
  const index = fiches.findIndex(([chemin]) => location.pathname === `${base}/${chemin}`);
  return createElement('main', null,
    createElement('output', { 'data-state': JSON.stringify(location.state) }, location.pathname),
    index === 0
      ? createElement(PartenariatInformations, { partenariat, cheminBase: base })
      : createElement(LienDetailContextuel, { to: `${base}/${fiches[(index + 1) % fiches.length][0]}`, 'data-suivant': true }, 'Fiche suivante'),
    createElement('button', { onClick: () => navigate(-1), 'data-retour': true }, 'Retour'),
  );
}

beforeEach(() => {
  window.localStorage.clear();
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });
const cliquer = async (element: Element) => act(async () => element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
async function afficher(role: string, contexte: boolean) {
  etat.utilisateur.role = role;
  const base = role === 'PRESIDENCE' ? '/presidence' : '/decideur';
  await act(async () => racine.render(createElement(MemoryRouter, {
    key: ++cle,
    initialEntries: [{ pathname: `${base}/${fiches[0][0]}`, state: contexte ? { fromEstablishment: provenance, etatPriveParent: 'à ne pas transmettre' } : undefined }],
  }, createElement(SidebarInterne), createElement(Breadcrumbs), createElement(Parcours))));
  return base;
}
function verifierEtape(base: string, index: number, contexte: boolean) {
  const [chemin, type, menu] = fiches[index];
  expect(conteneur.querySelector('output')?.textContent).toBe(`${base}/${chemin}`);
  const state = JSON.parse(conteneur.querySelector('output')!.getAttribute('data-state')!);
  expect(state?.fromEstablishment).toEqual(contexte ? provenance : undefined);
  const actifs = conteneur.querySelectorAll('aside nav a[aria-current="page"]');
  expect(actifs).toHaveLength(1);
  expect(actifs[0].getAttribute('href')).toBe(`${base}/${contexte ? 'etablissements' : menu}`);
  const fil = conteneur.querySelector('nav[aria-label="Fil d\'Ariane"]')!;
  expect(fil.querySelector('[aria-current="page"]')?.textContent).toBe(type);
  if (contexte) {
    expect(fil.textContent).toBe(`Tableau de bordÉtablissementsFDS${type}`);
    expect(fil.querySelector(`a[href="${base}/etablissements/fds"]`)).not.toBeNull();
  } else {
    expect(fil.textContent).not.toContain('FDS');
    expect(fil.textContent).not.toContain('Établissements');
  }
}

describe.each(['PRESIDENCE', 'DECIDEUR'])('persistance entre fiches pour %s', (role) => {
  it.each([true, false])('conserve la navigation après plusieurs sauts et retours (contexte : %s)', async (contexte) => {
    const base = await afficher(role, contexte);
    verifierEtape(base, 0, contexte);
    await cliquer(conteneur.querySelector('main a')!);
    verifierEtape(base, 1, contexte);
    if (contexte) {
      expect(JSON.parse(conteneur.querySelector('output')!.getAttribute('data-state')!)).toEqual({ fromEstablishment: provenance });
    }
    for (const index of [2, 3, 0]) {
      await cliquer(conteneur.querySelector('main a')!);
      verifierEtape(base, index, contexte);
    }
    await cliquer(conteneur.querySelector('[data-retour]')!);
    verifierEtape(base, 3, contexte);
    await cliquer(conteneur.querySelector('[data-retour]')!);
    verifierEtape(base, 2, contexte);
    // Revenir au menu latéral quitte explicitement la provenance établissement.
    await cliquer(conteneur.querySelector(`aside a[href="${base}/partenaires-partenariats/partenariats"]`)!);
    expect(conteneur.querySelector('aside a[aria-current="page"]')?.getAttribute('href'))
      .toBe(`${base}/partenaires-partenariats/partenariats`);
    expect(JSON.parse(conteneur.querySelector('output')!.getAttribute('data-state')!)).toBeNull();
  });
});

function LienIsole({ to }: { to: string }) {
  const location = useLocation();
  return createElement('main', null,
    createElement(LienDetailContextuel, { to, relative: 'path', state: { retour: 'conservé' } }, 'Destination'),
    createElement('output', null, JSON.stringify(location.state)),
    createElement(Link, { to: '/presidence/projets' }, 'Menu normal'),
  );
}

describe('pass-through limité à la navigation métier', () => {
  it.each([
    '/presidence/projets/projet-2',
    '../projet-2',
    '/presidence/partenaires-partenariats/partenaires/partenaire-2',
    '/presidence/partenaires-partenariats/partenariats/accord-2',
    '/presidence/conventions/convention-2',
  ])('transmet la provenance et préserve le state explicite du lien vers %s', async (to) => {
    await act(async () => racine.render(createElement(MemoryRouter, {
      initialEntries: [{ pathname: '/presidence/projets/projet-1', state: { fromEstablishment: provenance } }],
    }, createElement(Routes, null, createElement(Route, { path: '*', element: createElement(LienIsole, { to }) })))));
    await cliquer(conteneur.querySelector('main a')!);
    expect(JSON.parse(conteneur.querySelector('output')!.textContent!)).toEqual({ retour: 'conservé', fromEstablishment: provenance });
  });

  it.each([
    ['/presidence/projets', { fromEstablishment: provenance }],
    ['/presidence/projets/projet-1/modifier', { fromEstablishment: provenance }],
    ['/decideur/projets/projet-1', { fromEstablishment: provenance }],
    ['/presidence/projets/projet-2', { fromEstablishment: { id: 'fds' } }],
  ])('ne transmet pas un contexte invalide ou hors périmètre vers %s', async (to, state) => {
    await act(async () => racine.render(createElement(MemoryRouter, {
      initialEntries: [{ pathname: '/presidence/projets/projet-1', state }],
    }, createElement(Routes, null, createElement(Route, { path: '*', element: createElement(LienIsole, { to }) })))));
    await cliquer(conteneur.querySelector('main a')!);
    expect(JSON.parse(conteneur.querySelector('output')!.textContent!)).toEqual({ retour: 'conservé' });
  });
});
