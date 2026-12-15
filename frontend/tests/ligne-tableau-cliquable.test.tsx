// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Link, MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LigneTableauCliquable } from '@/components/shared/LigneTableauCliquable';

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
let ouvrir: ReturnType<typeof vi.spyOn>;
function Position() { return createElement('output', null, useLocation().pathname); }
const cible = () => conteneur.querySelector('[data-contenu]')!;
const position = () => conteneur.querySelector('output')?.textContent;
async function clic(element: Element, options: MouseEventInit = {}) {
  await act(async () => element.dispatchEvent(new MouseEvent(options.button === 1 ? 'auxclick' : 'click', { bubbles: true, cancelable: true, ...options })));
}
beforeEach(async () => {
  ouvrir = vi.spyOn(window, 'open').mockImplementation(() => null);
  conteneur = document.createElement('div'); document.body.appendChild(conteneur); racine = createRoot(conteneur);
  await act(async () => racine.render(createElement(MemoryRouter, { basename: '/app', initialEntries: ['/app/liste'] },
    createElement('table', null, createElement('tbody', null,
      createElement(LigneTableauCliquable, { vers: '/detail', libelle: 'Voir la fiche' },
        createElement('td', null,
          createElement('span', { 'data-contenu': true }, 'Libellé sélectionnable'),
          createElement(Link, { to: '/autre' }, 'Autre lien'),
          createElement('button', { onClick: (e) => e.preventDefault() }, 'Action locale'),
          createElement('input', { type: 'checkbox', 'aria-label': 'Sélection' })),
        createElement('td', { 'data-actions': true }, createElement('span', null, 'Actions'))))),
    createElement(Position))));
});
afterEach(async () => {
  window.getSelection()?.removeAllRanges();
  await act(async () => racine.unmount()); conteneur.remove(); ouvrir.mockRestore();
});

describe('ligne de tableau navigable réutilisable', () => {
  it('navigue depuis un descendant non interactif', async () => {
    await clic(cible());
    expect(position()).toBe('/detail');
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }])('ouvre une nouvelle page sans changer de route pour %j', async (options) => {
    await clic(cible(), options);
    expect(ouvrir).toHaveBeenCalledExactlyOnceWith('/app/detail', '_blank', 'noopener,noreferrer');
    expect(position()).toBe('/liste');
  });

  it('préserve les liens enfants, les boutons et les cases à cocher', async () => {
    await clic(conteneur.querySelector('button')!);
    await clic(conteneur.querySelector('input')!);
    expect(position()).toBe('/liste');
    await clic(conteneur.querySelector('a')!);
    expect(position()).toBe('/autre');
  });

  it('ignore aussi les descendants de la cellule Actions', async () => {
    await clic(conteneur.querySelector('[data-actions] span')!);
    expect(position()).toBe('/liste');
    expect(ouvrir).not.toHaveBeenCalled();
  });

  it('permet la sélection de texte sans ouvrir la fiche', async () => {
    const selection = window.getSelection()!;
    const range = document.createRange(); range.selectNodeContents(cible()); selection.addRange(range);
    await clic(cible());
    expect(position()).toBe('/liste');
  });

  it('n’intercepte pas les touches des enfants interactifs ni les autres touches de la ligne', async () => {
    await act(async () => {
      conteneur.querySelector('button')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      conteneur.querySelector('tr')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(position()).toBe('/liste');
  });
});
