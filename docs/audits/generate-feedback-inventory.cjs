// Depuis la racine : node docs/audits/generate-feedback-inventory.cjs
// Inventaire AST reproductible : ne dépend ni de git diff ni d'une regex JSX.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('../../frontend/node_modules/typescript');
const root = path.resolve(__dirname, '../..');
const rows = [];
function scan(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { scan(file); continue; }
    if (!/\.tsx?$/.test(file) || /\.test\./.test(file)) continue;
    const relative = path.relative(root, file).split(path.sep).join('/');
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const add = (node, kind, variant, text) => rows.push({ file: relative, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, kind, variant, text: (text || '').replace(/\s+/g, ' ').slice(0, 200) });
    function visit(node) {
      if (ts.isCallExpression(node) && /^toast\.(success|error|warning|info|loading|promise|custom)$/.test(node.expression.getText(source))) {
        add(node, 'Sonner', node.expression.getText(source).split('.')[1], node.arguments[0]?.getText(source));
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
        const attr = (name) => attrs.find((a) => a.name.getText(source) === name)?.initializer?.getText(source);
        if (['AlertMessage', 'FieldMessage'].includes(tag) || (tag === 'EmptyState' && attr('variant'))) {
          // Exclure l'implémentation du composant, conserver ses utilisations métier.
          if (!relative.endsWith('/shared/AlertMessage.tsx')) {
            const body = ts.isJsxOpeningElement(node) ? node.parent.children.map((c) => c.getText(source)).join(' ') : attr('titre');
            add(node, tag, tag === 'FieldMessage' ? 'validation (warning/error)' : attr('variant') || 'info', body);
          }
        } else if (attr('role') === '"alert"' || attr('role') === '"status"') {
          add(node, 'Annonce locale à examiner', attr('role'), node.parent.getText(source));
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
scan(path.join(root, 'frontend/src'));
const counts = rows.reduce((result, row) => { result[row.kind] = (result[row.kind] || 0) + 1; return result; }, {});
const escape = (value) => value.replaceAll('|', '\\|').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('`', '&#96;');
const lines = [
  '# Inventaire des retours utilisateur', '',
  'Généré par `node docs/audits/generate-feedback-inventory.cjs`. Sources : `frontend/src`, hors tests.', '',
  `Comptage des sites statiques : ${Object.entries(counts).map(([kind, count]) => `${kind} : **${count}**`).join(' ; ')}.`, '',
  'Les appels Sonner de la vitrine héritent du Toaster global ; ses messages inline restent hors migration. Les annonces locales résiduelles sont documentées dans [l’audit](./standardisation-feedback.md). Cet inventaire ne remplace pas la revue sémantique des états vides, des indicateurs et des textes dynamiques.', '',
  '| Source | Mécanisme | Variante | Texte / expression (200 caractères maximum) |',
  '| --- | --- | --- | --- |',
  ...rows.map((row) => `| [${row.file}:${row.line}](../../${row.file}#L${row.line}) | ${row.kind} | ${escape(row.variant)} | ${escape(row.text)} |`), '',
];
fs.writeFileSync(path.join(__dirname, 'inventaire-feedback.md'), lines.join('\n'));
console.log(counts);
