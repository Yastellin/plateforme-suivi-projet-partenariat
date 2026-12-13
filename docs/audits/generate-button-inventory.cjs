// Audit statique uniquement : aucune modification de frontend/src.
// Depuis la racine : npm --prefix frontend ci && node docs/audits/generate-button-inventory.cjs
const fs = require('node:fs');
const path = require('node:path');
const ts = require('../../frontend/node_modules/typescript');
const root = path.resolve(__dirname, '../..');
const src = path.join(root, 'frontend/src');
const files = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const name = path.join(dir, item.name);
    if (item.isDirectory()) walk(name);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(name);
  }
}
walk(src);
const entries = [];
const definitions = [];
function compact(text) { return text.replace(/\s+/g, ' ').trim(); }
function escape(text) { return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\|/g, '&#124;'); }
for (const file of files) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const sf = ts.createSourceFile(relative, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.initializer && /class|classe|style|config|variant/i.test(node.name.getText(sf))) {
      const value = node.initializer.getText(sf);
      // Les dictionnaires et chaînes de styles sont aussi des sources de classes.
      if (/bg-|text-|border-|vt-|cva\(/.test(value)) definitions.push({ file: relative, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, name: node.name.getText(sf), value });
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const attributes = Object.fromEntries(node.attributes.properties.filter(ts.isJsxAttribute).map((p) => [p.name.getText(sf), p.initializer ? compact(p.initializer.getText(sf)) : 'true']));
      const kind = tag === 'button' || tag === 'Button' || tag === 'motion.button' || (tag === 'input' && /["'](?:button|submit|reset)["']/.test(attributes.type || '')) ? 'Bouton'
        : /^(?:a|Link|NavLink|LienDetailContextuel)$/.test(tag) ? 'Lien (action ou navigation)'
        : /(?:Trigger|Close|Action|Next|Previous)$/.test(tag) ? 'Contrôle / primitive'
        : /["']button["']/.test(attributes.role || '') ? 'Rôle button' : null;
      if (kind) {
        let text = '';
        function collect(n) {
          if (ts.isJsxText(n)) text += ' ' + n.getText(sf);
          else if (ts.isJsxExpression(n)) text += ' {' + compact(n.expression?.getText(sf) || '') + '}';
          else if (ts.isJsxElement(n) || ts.isJsxFragment(n)) for (const child of n.children) collect(child);
          // Ignorer les attributs et icônes autofermantes dans le libellé.
        }
        if (ts.isJsxOpeningElement(node)) for (const c of node.parent.children) collect(c);
        entries.push({ file: relative, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, tag, kind, label: compact(text), attributes });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
}
const counts = {};
for (const entry of entries) counts[entry.kind] = (counts[entry.kind] || 0) + 1;
let output = `# Annexe — inventaire statique des boutons et liens\n\nGénéré par \`node docs/audits/generate-button-inventory.cjs\`.\n\nPérimètre : tous les fichiers JS/TS/JSX/TSX de \`frontend/src\` (${files.length} fichiers analysés). Les liens incluent volontairement les menus, logos, cartes et liens textuels : ce n'est **pas** un décompte de boutons affichés. Les primitives et leurs appels peuvent décrire le même contrôle rendu ; les boucles sont comptées une fois par site source. Les composants inutilisés restent inclus. Aucun rendu navigateur ni évaluation des expressions. Les contrôles select/tabs/accordion sont séparés des actions métier.\n\n`;
output += Object.entries(counts).map(([kind, count]) => `- ${kind} : **${count}** sites source.`).join('\n');
output += `\n- Total : **${entries.length}** sites, dans **${new Set(entries.map((e) => e.file)).size}** fichiers.\n\nLes classes sont les expressions **exactes du code**, non des styles calculés. Pour Button sans className, ajouter les variantes de \`frontend/src/components/ui/button.tsx\` (section Définitions). Pour les classes vt-*, consulter \`frontend/src/styles/vitrine.css\` : leurs règles de surcharge sont cumulatives. Les props étalées, le contenu transmis par children et les branches dynamiques ne sont pas résolus. La catégorisation sémantique validée par lecture est dans [le rapport](audit-boutons.md), non inférée d'une couleur.\n`;
for (const file of [...new Set(entries.map((e) => e.file))]) {
  output += `\n## ${file}\n\n| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |\n|---|---|---|---|\n`;
  for (const e of entries.filter((e) => e.file === file)) {
    const a = e.attributes;
    const label = [e.label, a['aria-label'] && `aria-label=${a['aria-label']}`, a.title && `title=${a.title}`].filter(Boolean).join(' ; ');
    const variant = [a.variant && `variant=${a.variant}`, a.size && `size=${a.size}`, a.asChild && `asChild=${a.asChild}`].filter(Boolean).join(' ; ');
    output += `| ${e.line} / ${e.tag} | ${escape(label || 'Dynamique / transmis par props')} | ${escape(variant || (e.tag === 'Button' ? 'default / default implicites' : '—'))} | <code>${escape(a.className || 'Aucune classe locale ; héritage / composant / CSS')}</code> |\n`;
  }
}
output += '\n## Définitions des classes, variantes et configurations\n\nCes initialisations sont conservées sans évaluer le JavaScript. Elles complètent les références CLASSE_ACTION, CLASSES_BOUTON_*, buttonVariants, CONFIGURATION, etc.\n';
for (const d of definitions) output += `\n### ${d.file}:${d.line} — ${d.name}\n\n\`\`\`tsx\n${d.value}\n\`\`\`\n`;
output += '\n## CSS associé (vitrine et règles globales)\n\nRègles sources dont le sélecteur correspond aux classes vt-* relevées ou à une famille de contrôles. Ce relevé ne résout ni cascade, ni héritage, ni media queries ; consulter le fichier source pour le contexte des règles imbriquées. Les tokens sont détaillés dans le rapport.\n';
const cssNames = new Set(entries.flatMap((e) => (e.attributes.className || '').match(/vt-[a-z0-9-]+/g) || []));
for (const cssFile of ['globals.css', 'vitrine.css']) {
  const relative = 'frontend/src/styles/' + cssFile;
  const css = fs.readFileSync(path.join(root, relative), 'utf8');
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1].replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const tokens = selector.match(/vt-[a-z0-9-]+/g) || [];
    if (!tokens.some((token) => cssNames.has(token)) && !/(?:button|vt-nav|vt-.*(?:btn|dot|toggle|pagination|partage-social-actions))/.test(selector)) continue;
    const start = match.index + match[1].lastIndexOf(selector);
    const line = css.slice(0, start).split('\n').length;
    output += `\n### ${relative}:${line}\n\n\`\`\`css\n${selector} {${match[2]}}\n\`\`\`\n`;
  }
}
fs.writeFileSync(path.join(__dirname, 'inventaire-boutons.md'), output);
console.log(JSON.stringify({ files: files.length, sites: entries.length, filesWithSites: new Set(entries.map((e) => e.file)).size, counts, definitions: definitions.length }, null, 2));
