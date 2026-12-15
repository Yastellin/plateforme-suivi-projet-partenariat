// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DetailPageLayout } from '@/components/shared/DetailPageLayout';
import { PublicationBadge } from '@/components/shared/PublicationBadge';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageTitle, CardTitle, DataLabel, DataValue, PageDescription } from '@/components/shared/typography';
import { typographyClasses } from '@/lib/typography';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

it('dispose les contenus dans deux colonnes 2/3 et 1/3 avec les mêmes cartes, sans droits implicites', async () => {
  await act(async () => root.render(createElement(DetailPageLayout, {
    title: 'Projet long', information: createElement('section', { id: 'informations' }, 'Informations'),
    documents: createElement('section', { id: 'documents' }, 'Documents'), status: 'Brouillon',
    extra: createElement('section', { id: 'extra' }, 'Coordonnées'),
  }, createElement('div', { id: 'dialogue' }))));
  const grid = container.querySelector('[data-detail-grid]')!;
  expect(grid.classList.contains('grid-cols-1')).toBe(true);
  expect(grid.classList.contains('lg:grid-cols-3')).toBe(true);
  expect(grid.classList.contains('gap-6')).toBe(true);
  const main = container.querySelector('[data-detail-main]')!;
  const aside = container.querySelector('[data-detail-sidebar]')!;
  expect(main.classList.contains('lg:col-span-2')).toBe(true);
  expect(aside.classList.contains('lg:col-span-1')).toBe(true);
  expect(Array.from(main.children).map((node) => node.id)).toEqual(['informations', 'documents']);
  expect(Array.from(aside.querySelectorAll('h2')).map((h) => h.textContent)).toEqual(['Statut & Publication', 'Actions']);
  expect(aside.querySelector('#extra')).not.toBeNull();
  expect(aside.textContent).toContain('Aucune action disponible');
  expect(container.querySelector('button')).toBeNull();
  expect(grid.contains(container.querySelector('#dialogue'))).toBe(false);
});

it.each([
  [PageTitle, 'h1', 'pageTitle'], [CardTitle, 'h2', 'cardTitle'],
  [DataLabel, 'dt', 'label'], [DataValue, 'dd', 'value'], [PageDescription, 'p', 'description'],
] as const)('centralise les styles et préserve les attributs natifs pour %s', async (Component, tag, key) => {
  const element = createElement(Component, { id: 'texte', className: 'mb-2' }, 'Contenu');
  await act(async () => root.render(tag === 'dt' || tag === 'dd' ? createElement('dl', null, element) : element));
  const node = container.querySelector(tag)!;
  expect(node.id).toBe('texte');
  expect(node.textContent).toBe('Contenu');
  for (const token of typographyClasses[key].split(' ')) expect(node.classList.contains(token)).toBe(true);
  expect(node.classList.contains('mb-2')).toBe(true);
});

it('conserve htmlFor lorsque DataLabel est utilisé pour un formulaire', async () => {
  await act(async () => root.render(createElement(DataLabel, { as: 'label', htmlFor: 'nom' }, 'Nom')));
  expect(container.querySelector('label')?.htmlFor).toBe('nom');
});

it.each([
  [true, false, 'Publié', 'bg-green-100'], [false, false, 'Non publié', 'bg-gray-100'],
  [true, true, 'Visibilité suspendue', 'bg-amber-100'],
] as const)('représente la publication par un badge non interactif (%s, %s)', async (published, suspended, label, color) => {
  await act(async () => root.render(createElement(PublicationBadge, { published, suspended })));
  const badge = container.querySelector('[data-publication-status]')!;
  expect(badge.tagName).toBe('SPAN');
  expect(badge.textContent).toBe(label);
  expect(badge.classList.contains('rounded-full')).toBe(true);
  expect(badge.classList.contains(color)).toBe(true);
  expect(container.querySelector('button, a, [role="button"]')).toBeNull();
});

it('partage le titre et la description avec les listes, tout en permettant les actions alignées', async () => {
  await act(async () => root.render(createElement(MemoryRouter, null, createElement(PageHeader, {
    titre: 'Projets', description: 'Tous les projets', actions: createElement('button', { type: 'button' }, 'Nouveau'),
  }))));
  expect(container.querySelector('h1')?.getAttribute('data-typography')).toBe('page-title');
  expect(container.querySelector('p')?.getAttribute('data-typography')).toBe('description');
  expect(container.querySelector('button')?.textContent).toBe('Nouveau');
  expect(container.firstElementChild?.classList.contains('sm:flex-row')).toBe(true);
});

it('applique le même layout aux quatre fiches et garde la typographie globale hors vitrine', () => {
  for (const [feature, name] of [['projets', 'Projet'], ['conventions', 'Convention'], ['partenaires', 'Partenaire'], ['partenariats', 'Partenariat']]) {
    const source = readFileSync(path.resolve(import.meta.dirname, `../src/features/${feature}/pages/${name}DetailPage.tsx`), 'utf8');
    expect(source).toContain('<DetailPageLayout');
  }
  const router = readFileSync(path.resolve(import.meta.dirname, '../src/router.tsx'), 'utf8');
  expect(router).toContain('<main className="typographie-interne');
  const css = readFileSync(path.resolve(import.meta.dirname, '../src/styles/typography-interne.css'), 'utf8');
  expect(css).toContain('[data-feedback] *');
  expect(css).toContain('.recharts-wrapper *');
  expect(css).not.toContain('.vitrine');
});
