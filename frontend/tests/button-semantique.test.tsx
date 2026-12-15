// @vitest-environment jsdom
import { act, createElement, createRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Link } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DestructiveConfirmDialog } from '@/components/shared/DestructiveConfirmDialog';

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
beforeEach(() => {
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
});
afterEach(async () => { await act(async () => racine.unmount()); conteneur.remove(); });

describe('palette sémantique multicolore', () => {
  it.each([
    ['primary', 'bg-[#047857]', 'hover:bg-[#065F46]', 'dark:bg-[#34D399]', 'dark:text-[#052E1F]', 'dark:hover:bg-[#10B981]'],
    ['secondary', 'bg-white', 'border-gray-300', 'hover:bg-gray-50', 'dark:bg-[#111816]', 'dark:border-gray-700', 'dark:hover:bg-[#17201D]'],
    ['danger', 'bg-red-600', 'text-white', 'hover:bg-red-700', 'dark:bg-red-500', 'dark:text-white', 'dark:hover:bg-red-600'],
    ['dangerGhost', 'text-red-600', 'bg-transparent', 'hover:bg-red-50', 'dark:text-red-400', 'dark:bg-transparent', 'dark:hover:bg-red-950/40'],
    ['info', 'text-[#1D4ED8]', 'hover:bg-[#DBEAFE]', 'dark:text-[#93B4F7]', 'dark:hover:bg-[#1E2A50]'],
    ['ghost', 'text-gray-500', 'hover:bg-gray-100', 'hover:text-gray-900', 'dark:text-gray-400', 'dark:hover:bg-gray-800', 'dark:hover:text-white'],
    ['link', 'text-[#047857]', 'hover:underline', 'underline-offset-4', 'dark:text-[#34D399]'],
  ] as const)('déclare les couleurs validées pour %s dans les deux thèmes', (variant, ...classes) => {
    const tokens = buttonVariants({ variant }).split(' ');
    for (const classe of classes) expect(tokens).toContain(classe);
  });

  it.each([['default', 'primary'], ['outline', 'secondary'], ['destructive', 'dangerGhost']] as const)('préserve l’alias %s → %s', (alias, variant) => {
    expect(buttonVariants({ variant: alias })).toBe(buttonVariants({ variant }));
  });

  it.each(['md', 'lg', 'sm', 'icon'] as const)('supporte la taille %s et un focus visible commun', (size) => {
    expect(buttonVariants({ size })).toContain('focus-visible:ring-2');
    expect(buttonVariants({ size })).toContain('disabled:opacity-50');
    expect(buttonVariants({ size })).toContain('motion-reduce:transition-none');
    if (size === 'icon') expect(buttonVariants({ size })).toContain('size-8 p-0');
  });
});

it('ne soumet pas par défaut et conserve une soumission explicitement demandée', async () => {
  const soumettre = vi.fn((event) => event.preventDefault());
  await act(async () => racine.render(createElement('form', { onSubmit: soumettre },
    createElement(Button, { variant: 'secondary' }, 'Annuler'),
    createElement(Button, { type: 'submit' }, 'Enregistrer'))));
  const [annuler, enregistrer] = conteneur.querySelectorAll('button');
  expect(annuler.type).toBe('button');
  expect(enregistrer.type).toBe('submit');
  await act(async () => annuler.click());
  expect(soumettre).not.toHaveBeenCalled();
  await act(async () => enregistrer.click());
  expect(soumettre).toHaveBeenCalledOnce();
});

it.each([{ disabled: true }, { loading: true }])('bloque les clics pendant un état indisponible %j', async (props) => {
  const action = vi.fn();
  await act(async () => racine.render(createElement(Button, { ...props, onClick: action }, 'Enregistrer')));
  const bouton = conteneur.querySelector('button')!;
  expect(bouton.disabled).toBe(true);
  if ('loading' in props) expect(bouton.getAttribute('aria-busy')).toBe('true');
  await act(async () => bouton.click());
  expect(action).not.toHaveBeenCalled();
});

it('préserve la ref native utilisée par les dialogues', async () => {
  const ref = createRef<HTMLButtonElement>();
  await act(async () => racine.render(createElement(Button, { ref }, 'Annuler')));
  expect(ref.current).toBe(conteneur.querySelector('button'));
});

it('rend un vrai lien accessible et bleu sans bouton imbriqué ni type implicite', async () => {
  await act(async () => racine.render(createElement(MemoryRouter, null,
    createElement(Button, { asChild: true, variant: 'info', size: 'icon' },
      createElement(Link, { to: '/fiche', 'aria-label': 'Voir la fiche', title: 'Voir' }, createElement('svg', { 'aria-hidden': true }))))));
  const lien = conteneur.querySelector('a')!;
  expect(conteneur.querySelector('button')).toBeNull();
  expect(lien.getAttribute('href')).toBe('/fiche');
  expect(lien.hasAttribute('type')).toBe(false);
  expect(lien.getAttribute('aria-label')).toBe('Voir la fiche');
  expect(lien.getAttribute('title')).toBe('Voir');
  expect(lien.dataset.variant).toBe('info');
  expect(lien.classList.contains('text-[#1D4ED8]')).toBe(true);
});

it.each([true, false])('réserve le rouge à la confirmation destructive : %s', async (destructif) => {
  await act(async () => racine.render(createElement(ConfirmDialog, {
    ouvert: true, onFermer: vi.fn(), onConfirmer: vi.fn(), destructif,
    titre: 'Confirmer', description: 'Description', libelleAction: 'Continuer',
  })));
  const dialogue = document.querySelector('[role="dialog"]')!;
  const boutons = Array.from(dialogue.querySelectorAll('button'));
  expect(boutons.find((b) => b.textContent === 'Annuler')?.dataset.variant).toBe('secondary');
  expect(boutons.find((b) => b.textContent === 'Continuer')?.dataset.variant).toBe(destructif ? 'danger' : 'primary');
});

it('conserve le verrou de saisie du dialogue destructif et l’annulation sans mutation', async () => {
  const confirmer = vi.fn(); const annuler = vi.fn();
  await act(async () => racine.render(createElement(DestructiveConfirmDialog, {
    ouvert: true, onFermer: annuler, onConfirmer: confirmer,
    titre: 'Archiver', description: 'Archivage', nomCible: 'Projet UF', libelleAction: 'Archiver',
  })));
  const dialogue = document.querySelector('[role="dialog"]')!;
  const boutons = Array.from(dialogue.querySelectorAll('button'));
  const danger = boutons.find((b) => b.textContent === 'Archiver')!;
  expect(danger.dataset.variant).toBe('danger');
  expect(danger.disabled).toBe(true);
  await act(async () => danger.click());
  expect(confirmer).not.toHaveBeenCalled();
  await act(async () => boutons.find((b) => b.textContent === 'Annuler')!.click());
  expect(annuler).toHaveBeenCalledOnce();
  expect(confirmer).not.toHaveBeenCalled();
});
