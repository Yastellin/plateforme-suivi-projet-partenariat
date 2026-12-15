import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Complète les tests DOM : évite de réintroduire un submit implicite ou une
// icône muette dans les espaces internes, sans imposer une migration à la vitrine.
const root = path.resolve(import.meta.dirname, '../src');
function fichiers(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const chemin = path.join(dir, item.name);
    return item.isDirectory() ? fichiers(chemin) : chemin.endsWith('.tsx') ? [chemin] : [];
  });
}
const internes = fichiers(root).filter((file) => !/espace-public|Publiqu|BoutonHaut|BoutonContact/.test(file));
const problemesType: string[] = [];
const problemesIcone: string[] = [];
const problemesSubmit: string[] = [];
for (const file of internes) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visiter(node: ts.Node) {
    if (ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(source);
      if (tag === 'button' || tag === 'Button') {
        const attrs = new Map(node.attributes.properties.filter(ts.isJsxAttribute).map((a) => [a.name.getText(source), a.initializer?.getText(source)]));
        const position = `${path.relative(root, file)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
        if (!attrs.has('asChild') && !attrs.has('type')) problemesType.push(position);
        if (attrs.get('type') === '"submit"' && attrs.get('variant') !== '"primary"') problemesSubmit.push(position);
        // Pour Slot, le nom accessible et le title sont portés par le vrai lien enfant.
        if (/^"icon/.test(attrs.get('size') ?? '') && !attrs.has('asChild') && (!attrs.has('aria-label') || !attrs.has('title'))) problemesIcone.push(position);
      }
    }
    ts.forEachChild(node, visiter);
  }
  visiter(source);
}

describe('contrats des boutons internes', () => {
  it('explicite le type de tous les boutons hors Slot', () => { expect(problemesType).toEqual([]); });
  it('réserve primary aux soumissions de formulaires migrées', () => { expect(problemesSubmit).toEqual([]); });
  it('nomme les boutons de taille icon et fournit une infobulle', () => { expect(problemesIcone).toEqual([]); });
});
