// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GraphiqueStatuts } from '@/features/tableau-de-bord/components/GraphiqueStatuts';
import { BandeauEtat } from '@/features/tableau-de-bord/components/BandeauEtat';
import type { CompteursTableauDeBord } from '@/types/api';

;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let conteneur: HTMLDivElement;
let racine: Root;
const compteurs: CompteursTableauDeBord = {
  conventions_actives: 1,
  repartition_conventions: { BROUILLON: 1, EN_ATTENTE_SIGNATURE: 1, SIGNEE: 1, ACTIVE: 1, SUSPENDUE: 1, EXPIREE: 1 },
};
beforeEach(() => {
  conteneur = document.createElement('div');
  document.body.appendChild(conteneur);
  racine = createRoot(conteneur);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  conteneur.remove();
});

describe('cohérence des indicateurs de conventions', () => {
  it('affiche les six vrais statuts séparément sans compteur fictif en circuit', async () => {
    await act(async () => racine.render(createElement(GraphiqueStatuts, { compteurs, chargement: false })));
    for (const libelle of ['Brouillons', 'En attente de signature', 'Signées', 'Actives', 'Suspendues', 'Expirées']) {
      expect(conteneur.textContent).toContain(libelle);
    }
    expect(conteneur.textContent).not.toContain('En circuit');
    expect(conteneur.textContent?.match(/1 \(17%\)/g)).toHaveLength(6);
  });

  it('calcule la proportion signées ou actives sur toutes les conventions, jamais sur les seules actives', async () => {
    await act(async () => racine.render(createElement(BandeauEtat, { compteurs, chargement: false })));
    expect(conteneur.textContent).toContain('33 %');
    expect(conteneur.textContent).not.toContain('200 %');
  });
});
