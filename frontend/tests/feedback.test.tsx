// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AlertMessage, FieldMessage } from '@/components/shared/AlertMessage';
import { FloatingLabelInput } from '@/components/forms/inputs/FloatingLabelInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { feedbackClasses, validationVariant } from '@/lib/feedback';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

describe('feedback partagé', () => {
  it.each([
    ['success', 'green', 'circle-check-big', 'status', 'polite'],
    ['error', 'red', 'circle-alert', 'alert', 'assertive'],
    ['warning', 'amber', 'triangle-alert', 'alert', 'assertive'],
    ['info', 'blue', 'info', 'status', 'polite'],
  ] as const)('rend %s avec la palette exacte, son icône et une annonce accessible', async (variant, color, icon, role, live) => {
    await act(async () => root.render(createElement(AlertMessage, { variant, title: 'Résultat' }, 'Message visible')));
    const message = container.querySelector(`[data-feedback="${variant}"]`)!;
    for (const token of [`bg-${color}-50`, `text-${color}-800`, `border-${color}-200`, `dark:bg-${color}-900/30`, `dark:text-${color}-400`]) {
      expect(message.classList.contains(token)).toBe(true);
      expect(feedbackClasses[variant].split(' ')).toContain(token);
    }
    expect(message.getAttribute('role')).toBe(role);
    expect(message.getAttribute('aria-live')).toBe(live);
    expect(message.querySelector(`svg.lucide-${icon}`)?.getAttribute('aria-hidden')).toBe('true');
    expect(message.querySelector('strong')?.textContent).toBe('Résultat');
    expect(message.textContent).toContain('Message visible');
  });

  it.each(['Ce champ est obligatoire.', 'Une date est requise', 'Veuillez choisir un partenaire', 'Sélectionnez au moins un élément'])('classe un manque de saisie en avertissement : %s', (message) => {
    expect(validationVariant(message)).toBe('warning');
  });
  it.each(['Adresse invalide', 'Les dates sont incohérentes', 'Échec du serveur', undefined, { message: 'inconnu' }])('ne dégrade pas une erreur de format/serveur ou un message inconnu : %j', (message) => {
    expect(validationVariant(message)).toBe('error');
  });

  it('préserve les attributs de champ et leur association au message visible', async () => {
    await act(async () => root.render(createElement(FloatingLabelInput, { id: 'nom', label: 'Nom', erreur: 'Ce champ est obligatoire' })));
    const input = container.querySelector('input')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const message = container.querySelector(`#${input.getAttribute('aria-describedby')}`)!;
    expect(message.getAttribute('data-feedback')).toBe('warning');
    expect(message.getAttribute('role')).toBe('alert');
    expect(message.querySelector('svg')).not.toBeNull();
  });

  it('préserve les tags span/p, ids, et classes de disposition sans couleurs concurrentes', async () => {
    await act(async () => root.render(createElement(FieldMessage, { as: 'span', id: 'erreur', className: 'mt-2' }, 'Adresse invalide')));
    const message = container.querySelector('#erreur')!;
    expect(message.tagName).toBe('SPAN');
    expect(message.classList.contains('mt-2')).toBe(true);
    expect(message.getAttribute('data-feedback')).toBe('error');
    expect(message.querySelector('div')).toBeNull();
  });

  it('permet au parent de fournir l’unique région live', async () => {
    await act(async () => root.render(createElement('div', { 'aria-live': 'polite' }, createElement(AlertMessage, { variant: 'success', announce: false }, 'Enregistré'))));
    expect(container.querySelectorAll('[aria-live]')).toHaveLength(1);
    expect(container.querySelector('[data-feedback]')?.getAttribute('role')).toBeNull();
  });

  it('distingue une liste vide neutre d’un échec de chargement explicite', async () => {
    await act(async () => root.render(createElement(EmptyState, { titre: 'Aucune donnée' })));
    expect(container.querySelector('[data-feedback]')).toBeNull();
    await act(async () => root.render(createElement(EmptyState, { variant: 'error', titre: 'Chargement impossible' })));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('Chargement impossible');
    expect(container.textContent).not.toContain('Aucune donnée disponible');
  });
});
