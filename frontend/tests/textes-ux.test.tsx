// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { PageHeader } from '@/components/shared/PageHeader';
import { Panel, PanelHeader } from '@/components/shared/Panel';
import { DetailPageLayout } from '@/components/shared/DetailPageLayout';

const sourceRoot = path.resolve(import.meta.dirname, '../src');
function sources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sources(file) : /\.tsx?$/.test(file) && !/\.test\./.test(file) ? [file] : [];
  });
}
const contents = sources(sourceRoot).map((file) => ({ file, text: readFileSync(file, 'utf8').replace(/\s+/g, ' ') }));

it.each([
  'Vos données Présidence uniquement. Les données des établissements sont accessibles dans leurs vues dédiées.',
  'Données de la Présidence',
  'Consultable dans les vues dédiées',
  'Renseignez les informations et, si nécessaire, ajoutez un document.',
  'Vous pouvez lier facultativement cette convention à un partenariat, un projet ou une cotutelle, ou la laisser indépendante.',
  'Projets créés par la Présidence. Les données des établissements se consultent dans leurs vues dédiées.',
  'Partenariats créés par la Présidence. Les données des établissements se consultent dans leurs vues dédiées.',
  'Partenaires créés par la Présidence. Les données des établissements se consultent dans leurs vues dédiées.',
  'Fichiers liés au projet, téléchargeables depuis cette fiche',
  'Fiche du partenaire',
])('ne réintroduit pas le texte redondant : %s', (text) => {
  expect(contents.filter((source) => source.text.includes(text)).map((source) => path.relative(sourceRoot, source.file))).toEqual([]);
});

it.each([
  ['projets', 'Projet'], ['partenaires', 'Partenaire'], ['partenariats', 'Partenariat'],
])('retire la notice technique de la fiche %s, pas les règles de workflow', (feature, name) => {
  const source = readFileSync(path.join(sourceRoot, `features/${feature}/pages/${name}DetailPage.tsx`), 'utf8');
  expect(source).not.toMatch(/\bnotice=\{/);
  expect(source).toContain('.soumis_le');
  expect(source).toContain('PublicationBadge');
});

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

it('ne laisse aucun paragraphe ni emplacement de description sous un titre seul', async () => {
  await act(async () => root.render(createElement(PageHeader, { titre: 'Nouvelle convention', description: undefined })));
  expect(container.querySelector('h1')?.textContent).toBe('Nouvelle convention');
  expect(container.querySelector('p')).toBeNull();
  const titleContainer = container.querySelector('h1')!.parentElement!.parentElement!;
  expect(titleContainer.children).toHaveLength(1);
});

it('rend la carte Documents associés sans sous-titre vide', async () => {
  await act(async () => root.render(createElement(Panel, null, createElement(PanelHeader, { titre: 'Documents associés' }))));
  const header = container.querySelector('header')!;
  expect(header.querySelector('h2')?.textContent).toBe('Documents associés');
  expect(header.querySelector('p')).toBeNull();
  expect(header.firstElementChild?.children).toHaveLength(1);
});

it('place la grille immédiatement après l’en-tête quand la notice est retirée', async () => {
  await act(async () => root.render(createElement(DetailPageLayout, {
    title: 'Projet de recherche', information: 'Informations générales', documents: 'Documents associés', status: 'En cours',
  })));
  const page = container.querySelector('[data-detail-page]')!;
  const grid = page.querySelector('[data-detail-grid]')!;
  expect(grid.previousElementSibling).toBe(page.firstElementChild);
  expect(page.children).toHaveLength(2);
  expect(grid.classList.contains('lg:grid-cols-3')).toBe(true);
});
