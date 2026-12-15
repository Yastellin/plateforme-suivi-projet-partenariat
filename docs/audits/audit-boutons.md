# Audit des boutons — Plateforme de suivi de projet et partenariat UF

**Date :** 11 décembre 2026. **Référence auditée :** `b60c1e4` (`develop`, base de la branche de travail).

**Statut : proposition à valider. Aucun bouton, composant de production ni feuille de style de l'application n'est modifié par cet audit.**

## 1. Périmètre et méthode

Lecture des composants partagés, formulaires, wizards, pages internes des trois rôles, authentification, compte, publications, documents, exports, synthèses et vitrine publique. Extraction syntaxique TypeScript de **400 fichiers** de `frontend/src`, complétée par la lecture des tokens et du CSS de la vitrine.

| Inventaire statique | Sites source |
|---|---:|
| `<button>` natifs | 161 |
| Appels `<Button>` | 74 |
| Liens `<Link>`, `<a>`, `<LienDetailContextuel>` | 117 |
| Contrôles / primitives : Trigger, Close, etc. | 34 |
| **Total** | **386 sites dans 134 fichiers** |

Ce ne sont **pas 386 boutons visibles** : les liens de menu, coordonnées, logos et cartes sont inclus pour ne pas omettre les liens visuellement traités comme boutons. Une boucle compte pour un site source ; un composant partagé et ses appels peuvent décrire le même contrôle rendu. Le relevé inclut aussi le code éventuellement non utilisé. Les props étalées et les expressions dynamiques ne sont pas évaluées.

**Inventaire complet des occurrences et de leurs classes exactes :** [inventaire-boutons.md](inventaire-boutons.md). Il contient les chemins, lignes, libellés sources, attributs accessibles, variantes, tailles, expressions `className`, constantes de styles et règles CSS associées. Les branches conditionnelles sont conservées telles quelles, et non présentées comme des classes simultanément actives.

Reproduction, depuis la racine :

```bash
npm --prefix frontend ci
node docs/audits/generate-button-inventory.cjs
```

L'extraction est statique, non une certification du DOM ou de la cascade CSS. Elle n'inventorie pas les contrôles natifs dessinés par le navigateur, par exemple le bouton interne d'un input fichier. Les primitives select, switch, tabs et accordion sont recensées à part : leur sémantique ne doit pas devenir celle d'un bouton d'enregistrement.

## 2. Diagnostic

### 2.1 Une centralisation existe déjà, mais elle est partielle

Le projet possède **déjà** [`frontend/src/components/ui/button.tsx`](../../frontend/src/components/ui/button.tsx), fondé sur **CVA**, `cn` et **Radix Slot**. Il expose `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`, plusieurs tailles et `asChild`.

Il faut **faire évoluer ce composant**, pas ajouter un second `<Button>` concurrent. Les 161 sites natifs, les constantes locales et le CSS `vt-*` expliquent la coexistence de plusieurs systèmes. Certains appels à `<Button>` surchargent eux-mêmes le fond, la couleur, les rayons et la taille : utiliser le composant ne suffit donc pas à garantir la cohérence.

Les actions des listes Projets, Partenaires, Partenariats et Conventions sont déjà mutualisées dans [`ActionsLigneTableau.tsx`](../../frontend/src/components/shared/ActionsLigneTableau.tsx). Conserver cette mutualisation et la séparation Voir / Modifier / Archiver ; le futur changement doit être visuel, pas fonctionnel.

### 2.2 Priorités constatées

| Priorité | Constat sourcé | Conséquence / recommandation |
|---|---|---|
| Haute | `text-white` sur `bg-[var(--color-brand)]` dans `TopbarInterne`, les listes, `PartenaireForm`, `PartenariatForm`, `PartenariatWizard`, les synthèses et les pages de mot de passe | En sombre le vert devient clair : utiliser **la paire** `--color-brand` / `--color-brand-text`. |
| Haute | `DestructiveConfirmDialog` et `ConfirmDialog` destructif utilisent `bg-[var(--status-expire-fg)] text-white` | Le texte de statut devient rose clair en sombre : ce token de **texte** ne doit pas servir de fond avec du blanc fixe. Utiliser une vraie paire danger fond / texte. |
| Haute | L'onglet actif de `EtablissementDetailPage` utilise `bg-emerald-600 text-white` | Contraste théorique du couple hex usuel emerald-600 / blanc ≈ 3,77:1, insuffisant pour du petit texte. Préférer la paire de marque existante ; mesurer ensuite le CSS calculé Tailwind v4. |
| Moyenne | Le `Button` actuel définit `destructive` avec `bg-destructive/10 text-destructive` ; `--color-destructive` est un rouge fixe dans `globals.css` | C'est une action **atténuée**, pas une confirmation rouge pleine. Le rouge fixe sur la surface sombre est également à vérifier. Distinguer `danger` et `dangerGhost`. |
| Moyenne | Le hover de `secondary` utilise `color-mix(...var(--secondary),var(--foreground)...)` | Ces deux variables non préfixées ne sont pas définies dans `frontend/src`. Les tokens exposés sont `--color-secondary` / `--color-foreground`. Remplacer cette formule par un hover utilisant les tokens existants. |
| Moyenne | Documents : corbeille grise devenant rouge ; listes : archive grise devenant rouge ; autres suppressions : texte rouge permanent ou bouton plein | Rendre le danger reconnaissable dès le repos, pas seulement au hover. Ne pas confondre retrait d'une sélection, archivage réversible et suppression définitive. |
| Moyenne | `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-[var(--radius-sm)]` ; tailles de texte 12 à 15 px, hauteurs 24 à 44+ px | Définir une échelle de tailles séparée de la couleur. Préserver une taille tactile confortable et un mode compact explicite. |
| Moyenne | Des styles natifs ne déclarent pas de focus visible ; `TablePagination` ne définit pas de hover ; certains contrôles sont très petits | Uniformiser focus, hover, disabled et chargement ; tester au clavier, pas seulement à la souris. |
| Séparée | La vitrine a ses propres verts `#2F7D5D` / `#245E46`, des fonds blancs et de nombreuses surcharges CSS ; son CSS ne contient pas de variante `.dark` | Décider explicitement si elle reste une surface claire ou devient thémable. Ne pas remplacer ses classes en masse avant de traiter sa cascade et ses CTA sur photo. |

**Absence de bleu généralisé :** les actions Voir / Modifier sont surtout neutres avec hover vert ou `ghost`. Le bleu ne constitue pas aujourd'hui une convention globale des boutons ; il s'agit d'une proposition pour les actions informatives, pas d'une règle déjà appliquée.

## 3. Tableau récapitulatif des familles

La colonne « actuelles » donne les classes de **couleur / bordure / hover** significatives réellement relevées. Les autres classes et toutes les variantes locales figurent dans l'annexe. La proposition s'ajoute à une base commune : `inline-flex items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors`, avec tailles, focus et disabled définis en section 6.

| Type de bouton | Contexte actuel / exemples | Classes Tailwind actuelles | Proposition de classes standardisées |
|---|---|---|---|
| **Primary — création** | Nouveau projet, Nouvelle convention, Nouvelle cotutelle ; liens d'action des listes et topbar | `bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-deep)]` ; topbar : `border-[var(--color-brand)] hover:bg-[var(--color-brand-hover)]` | `border-transparent bg-[var(--color-brand)] text-[var(--color-brand-text)] hover:bg-[var(--color-brand-hover)]` → `primary` |
| **Primary — enregistrement / étapes** | PartenaireForm, PartenariatForm, PartenariatWizard : Enregistrer, Créer, Suivant | `border border-[var(--color-brand)] bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)]` ; `disabled:opacity-50` ou `70` | Même paire de marque → `primary` ; `type="submit"` uniquement pour soumettre réellement le formulaire |
| **Primary — composant actuel** | ProjetForm, ProjetWizard, ConventionForm, CotutelleForm, ContactForm, Wizard, renouvellement | `bg-primary text-primary-foreground hover:bg-primary/80` (`default`) | Paire de marque + hover explicite ; alias temporaire `default` → `primary` |
| **Primary — authentification** | Connexion, envoi de lien, réinitialisation de mot de passe | `border-[var(--color-brand)] bg-[var(--color-brand)] text-white hover:border-[var(--color-brand-hover)] hover:bg-[var(--color-brand-hover)]` | `primary`, `w-full` pour le layout ; texte thémé et non blanc fixé |
| **Primary — compte** | ParametresCompte, FormulaireMotDePasse : Enregistrer, mise à jour | `bg-emerald-600 text-white hover:bg-emerald-700` | `primary` avec tokens UF ; supprimer le vert local après validation |
| **Primary — publication** | ModaleStatutPublication : Publier | `bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400` | `primary` ; garder le libellé explicite et sa confirmation |
| **Primary — export final** | ExportPreview : Générer / télécharger | `bg-[var(--color-brand)] text-[var(--color-brand-text)] hover:bg-[var(--color-brand-hover)]` | Déjà une bonne paire de couleurs : `primary`, taille `lg`, `w-full`. Un téléchargement peut être principal dans ce contexte. |
| **Secondary — annulation bordée** | PartenaireForm, PartenariatForm, wizards, dialogues de confirmation | `border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]` ; parfois `hover:border-[var(--color-brand)] hover:text-[var(--color-text-primary)]` | `border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-chrome-hover)]` → `secondary` |
| **Secondary — outline existant** | Annuler, Précédent, Exporter, filtres | `border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50` | `secondary` ; alias temporaire `outline` → `secondary` |
| **Secondary — rempli existant** | Flèches de HybridCarousel | `bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]` | `secondary`, conserver position/rayon circulaire dans le composant de carrousel ; corriger le hover non résolu |
| **Secondary — discrète** | Fermer, Réinitialiser, abandon d'une interaction locale | `ghost` : `hover:bg-muted hover:text-foreground dark:hover:bg-muted/50` ; `text-muted-foreground` local | `border-transparent bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-text-primary)]` → `ghost` |
| **Destructive — confirmation** | Supprimer définitivement / Archiver dans DestructiveConfirmDialog et ConfirmDialog | `border-[var(--status-expire-fg)] bg-[var(--status-expire-fg)] text-white hover:opacity-90` | `border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800 dark:border-red-300 dark:bg-red-300 dark:text-red-950 dark:hover:border-red-400 dark:hover:bg-red-400` → `danger` |
| **Destructive — retirer publication** | ModaleStatutPublication : Retirer | `bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400` | `danger`, avec texte sombre explicite sur le rouge clair du thème sombre |
| **Destructive — archive / suppression discrète** | Fiches Projet / Partenaire / Partenariat, synthèses | `border-[var(--color-chrome-border)] text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]` | `border-transparent bg-transparent text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40` → `dangerGhost` ; confirmation `danger` |
| **Destructive — variante définie** | `Button` actuel, variante `destructive` (définie, pas d'appel JSX explicite relevé) | `bg-destructive/10 text-destructive hover:bg-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30` | Alias temporaire `destructive` → `dangerGhost` pour ne pas convertir silencieusement un style atténué en bouton plein |
| **Destructive — lien / retrait local** | LogoUploader, retirer une adresse / un numéro / une sélection, Dropzone | `text-red-600 hover:underline dark:text-red-400` ; `text-[var(--status-expire-fg)] hover:bg-[var(--color-chrome-hover)]` ; `hover:text-destructive` ; parfois `ghost text-muted-foreground` | Retrait serveur : `dangerGhost` ; simple désélection réversible avant enregistrement : `ghost`. La fonction réelle prime sur le mot « Retirer ». |
| **Info / navigation — liens** | Retour à une liste, ouvrir une fiche, coordonnées, breadcrumb | `text-[var(--color-brand)] hover:underline` ; `hover:text-[var(--color-brand-hover)]` ; `text-[var(--color-text-primary)] hover:text-[var(--color-brand)]` | `border-transparent bg-transparent text-[var(--color-brand)] underline-offset-4 hover:underline` → `link` ; conserver les vrais liens |
| **Info — action visible non principale** | Modifier, Télécharger, Exporter, Rendre visible, Renouveler | `ghost`, `outline` ; ou `border-[var(--color-brand)] text-[var(--color-brand)]` ; ou texte secondaire avec hover vert | `border-transparent bg-transparent text-[var(--status-info-fg)] hover:bg-[var(--status-info-bg)]` → `info` ; `secondary` si besoin d'une bordure. Proposition de bleu à valider. |
| **Icon-only — tableaux** | ActionsLigneTableau : œil, crayon, archive | Base : `grid h-8 w-8 ... text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]` ; Voir/Modifier : `hover:text-[var(--color-brand)]` ; Archiver : `hover:text-[var(--status-expire-fg)]` | `size="icon"` + `info` pour Voir/Modifier, `dangerGhost` pour Archiver. **Icon-only est une taille / présentation, pas une couleur.** |
| **Icon-only — documents** | ListeDocumentsEntite : télécharger, modifier, corbeille | Télécharger / modifier : `Button ghost size=icon` ; corbeille : `text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40` | `info` pour télécharger/modifier ; `dangerGhost` pour supprimer, couleur danger au repos et confirmation nommée conservée |
| **Icon-only — navigation utilitaire** | Topbar, thème, mot de passe, fermer, pagination | `text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]` ; pagination : `border-[var(--color-border)]` sans hover local ; `ghost size=icon` | `ghost` ou `secondary`, `size="iconTouch"` sur mobile ; nom accessible obligatoire |
| **Sélection / filtre** | FilterChips, onglets établissement, vues compte, formats export, filtres publics | Actif : `border-[var(--color-brand)] bg-[var(--color-brand)] text-white` ou `bg-emerald-600 text-white shadow-sm` ; inactif : `border-[var(--color-chrome-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]` | Conserver un composant Toggle/Chip/Tabs avec `aria-pressed`, `aria-selected`, état actif ; paire de marque pour actif. Ne pas tout transformer en `primary`. |
| **Navigation structurelle** | Sidebar, menus, cartes cliquables, DataTable mobile, accordéons, sélecteurs | Exemples : `bg-[var(--color-active-zone)] text-[var(--color-brand-deep)]` ; `border-border bg-card` ; onglets Radix `data-[state=active]:bg-background data-[state=active]:text-foreground` ; sidebar sombre : couleurs inversées | Conserver composants dédiés et états `aria-current` / expanded / selected. Réutiliser les tokens, pas automatiquement la géométrie du Button. |
| **Vitrine — CTA principal** | Hero, collaboration, formulaire contact, état vide, 404 | **Pas des classes Tailwind** : `vt-btn vt-btn-primary`, `vt-empty-btn`, `vt-404-btn`. CSS : fond `#2F7D5D`, texte blanc, hover `#245E46` ; dimensions variables | Même sémantique `primary`, taille `lg`. Décider d'abord si le vert public rejoint `--color-brand` ; pas de suppression immédiate du CSS vitrine. |
| **Vitrine — secondaire / inverse** | Nous contacter sur photo, Tout voir, Retour, Réessayer | `vt-btn vt-btn-ghost` : transparent, `var(--brand-deep)`, bordure `var(--line)`, hover `var(--brand-tint)` ; hero `vt-btn-outline` : transparent/blanc, hover blanc/texte sombre ; `vt-btn-light` est aussi défini en CSS | `secondary` sur surface normale ; prévoir un traitement **inverse** dédié aux photos, pas un blanc fixe partout. Préserver le contraste avec le fond réel. |
| **Vitrine — contrôles / partage** | Menu mobile, points de carrousel, retour haut, contact flottant, partage social, filtres, flèche de section | `vt-menu-btn`, `vt-dot`, `vt-icon-btn`, `vt-totop`, `vt-contact-flottant`, `vt-filter-btn`, `vt-btn-circle-arrow` et sélecteurs `.vt-partage-social-actions > button` | `ghost` / `info` + tailles tactiles pour actions ; conserver composants spécialisés pour points, partage et boutons flottants. Règles exactes et surcharges dans l'annexe. |

**Règle de hiérarchie :** au maximum une action principale par zone de décision, pas nécessairement par page entière. « Télécharger » dans une ligne est `info` ; « Générer et télécharger le rapport » dans le pied du formulaire d'export est `primary`. « Modifier » qui navigue reste un lien ; « Modifier » qui ouvre une modale reste un bouton.

## 4. Thème clair / sombre : palette proposée

La meilleure base est la palette UF déjà présente dans [`design-tokens-uf.css`](../../frontend/src/styles/design-tokens-uf.css), exposée par [`globals.css`](../../frontend/src/styles/globals.css). `.dark` est appliqué à `<html>` par `ThemeProvider` ; utiliser `dark:` et les tokens, pas seulement `prefers-color-scheme`.

| Sémantique | Clair | Sombre | Décision |
|---|---|---|---|
| Primary | Fond `#047857`, hover `#065F46`, texte `#FFFFFF` | Fond `#34D399`, hover `#10B981`, texte `#052E1F` | Réutiliser les trois tokens brand / brand-hover / brand-text. |
| Secondary | Surface `#FFFFFF`, texte `#052E1F`, bordure `#D6E5DC`, hover `#F4FAF6` | Surface `#111816`, texte `#F3F6F5`, bordure `#1F2B28`, hover `#17201D` | Réutiliser surface / text-primary / border / chrome-hover. Vérifier la perception de la bordure sombre en situation. |
| Danger plein | `red-700`, hover `red-800`, texte blanc | `red-300`, hover `red-400`, texte `red-950` | Paire dédiée indépendante des textes de statut. Pas de `text-white` forcé en sombre. |
| Danger discret | Texte `red-700`, hover `red-50` | Texte `red-300`, hover `red-950/40` | Rouge visible dès le repos ; icône et libellé explicites. |
| Info | Texte `--status-info-fg` = `#1D4ED8`, hover `--status-info-bg` = `#DBEAFE` | Texte `#93B4F7`, hover `#1E2A50` | Si le bleu est validé, réutiliser ces valeurs ; à terme créer des alias `--action-info-*` plutôt que multiplier les couleurs. |
| Ghost | Texte secondaire, hover chrome-hover / texte principal | Mêmes tokens thémés | Pas de signification destructive implicite. |
| Link | Texte brand, soulignement au hover et focus visible | Texte brand clair | Ne pas différencier les liens par la seule couleur dans un paragraphe. |

### Mesures de contraste statiques

Calcul WCAG du contraste à partir des **hex explicites des tokens**, sur fond uniforme opaque (texte normal : cible ≥ 4,5:1) :

| Couple | Ratio approximatif | Lecture |
|---|---:|---|
| Blanc sur brand clair `#047857` | 5,48:1 | Adapté au petit texte normal. |
| Blanc sur brand sombre `#34D399` | **1,92:1** | Insuffisant : problème des `text-white` figés. |
| `brand-text` sombre `#052E1F` sur `#34D399` | 7,71:1 | La paire UF actuelle corrige ce problème. |
| Blanc sur danger clair actuel `#B91C1C` | 6,47:1 | Adapté au petit texte normal. |
| Blanc sur statut danger sombre `#FF9B9B` utilisé comme fond | **2,02:1** | Insuffisant : problème des dialogues destructifs actuels. |
| Rouge fixe `#B91C1C` sur surface sombre `#111816` | **2,78:1** | Insuffisant pour du texte normal : risque de la variante destructive atténuée. |

Ces mesures ne constituent pas une validation visuelle complète : les opacités, photos, surcharges CSS, couleurs OKLCH générées par Tailwind v4 et états focus/hover doivent être mesurés sur le rendu final. En particulier, ne pas recopier aveuglément `bg-emerald-600 text-white` comme standard : le contraste du couple hex usuel est insuffisant pour un petit libellé.

## 5. Stratégie de centralisation recommandée

1. **Étendre le Button existant** au même chemin, avec CVA déjà installé. Ajouter les variantes sémantiques, garder provisoirement les noms et tailles historiques. Aucun nouveau package nécessaire.
2. Garder `buttonVariants` exporté pour les vrais liens stylés ; conserver `asChild` pour les usages Radix existants. Ne jamais imbriquer `<button><a>…</a></button>`.
3. Séparer **sémantique** (`primary`, `secondary`, `danger`, `info`, `ghost`, `link`, `dangerGhost`) et **taille** (`md`, `sm`, `icon`, `iconTouch`). Le style d'un crayon ne devient pas primaire parce qu'il est une icône.
4. Ne pas recréer de `buttonStyles.ts` local par fonctionnalité : le dictionnaire CVA est déjà la source unique. `className` devrait principalement ajuster le layout (`w-full`, alignement), non redéfinir fond, texte, hover ou rayon.
5. `ActionsLigneTableau`, dialogues et pieds de formulaire restent des compositions métier. Ils conservent leurs permissions, confirmations, `stopPropagation()`, provenance React Router et traitements de chargement.
6. L'audit recommande des contrôles spécialisés pour Tabs/Select/Switch/Chip/Sidebar. Ils partagent les couleurs et le focus, pas nécessairement la forme ni le comportement de Button.

## 6. Code proposé — non appliqué

Exemple d'évolution de `frontend/src/components/ui/button.tsx`. Les classes sont statiques pour être détectables par Tailwind ; `cn` conserve la fusion actuelle. Le composant ne gère ni permissions ni confirmation métier.

- Les alias historiques évitent une rupture immédiate des appels existants.
- Le `destructive` historique reste atténué via `dangerGhost`. Utiliser explicitement `danger` pour les confirmations pleines.
- `type="button"` est la valeur par défaut proposée : les boutons de soumission doivent porter explicitement `type="submit"`. **Vérifier tous les formulaires avant adoption**, car le composant actuel laisse le comportement HTML implicite.
- `loading` bloque les doubles clics et expose `aria-busy` ; le consommateur conserve le libellé et peut afficher un spinner.
- `asChild` est réservé aux liens actifs. Ne pas passer `disabled` / `loading` à un lien ; rendre une alternative non interactive lorsqu'une navigation n'est pas disponible. `aria-disabled` seul ne bloque pas un lien.

```tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const palette = {
  primary:
    "border-transparent bg-[var(--color-brand)] text-[var(--color-brand-text)] hover:bg-[var(--color-brand-hover)]",
  secondary:
    "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-chrome-hover)]",
  danger:
    "border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800 dark:border-red-300 dark:bg-red-300 dark:text-red-950 dark:hover:border-red-400 dark:hover:bg-red-400",
  dangerGhost:
    "border-transparent bg-transparent text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40",
  info:
    "border-transparent bg-transparent text-[var(--status-info-fg)] hover:bg-[var(--status-info-bg)]",
  ghost:
    "border-transparent bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-text-primary)]",
  link:
    "border-transparent bg-transparent text-[var(--color-brand)] underline-offset-4 hover:underline",
} as const;

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        ...palette,
        // Compatibilité transitoire, à retirer après migration des usages.
        default: palette.primary,
        outline: palette.secondary,
        destructive: palette.dangerGhost,
      },
      size: {
        md: "min-h-10 px-4 py-2",
        lg: "min-h-11 px-5 py-2.5",
        sm: "min-h-8 px-3 py-1.5 text-xs",
        icon: "size-8 p-0",
        iconTouch: "size-11 p-0",
        // Tailles historiques conservées pour une migration progressive.
        default: "min-h-10 px-4 py-2",
        xs: "min-h-6 px-2 py-1 text-xs",
        "icon-xs": "size-6 p-0",
        "icon-sm": "size-7 p-0",
        "icon-lg": "size-9 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type StyleProps = VariantProps<typeof buttonVariants>;
type NativeProps = React.ComponentProps<"button"> & StyleProps & {
  asChild?: false;
  loading?: boolean;
};
type ChildProps = Omit<
  React.ComponentProps<"button">,
  "children" | "disabled" | "type"
> & StyleProps & {
  asChild: true;
  children: React.ReactElement;
  disabled?: never;
  type?: never;
  loading?: never;
};
type ButtonProps = NativeProps | ChildProps;

export function Button(props: ButtonProps) {
  if (props.asChild) {
    const { asChild, variant = "primary", size = "md", className, ...rest } = props;
    return (
      <Slot.Root
        {...rest}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size }), className)}
      />
    );
  }

  const {
    asChild,
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    disabled,
    className,
    children,
    ...rest
  } = props;

  return (
    <button
      {...rest}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || rest["aria-busy"]}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </button>
  );
}
```

### Exemples d'utilisation après validation

```tsx
<Button type="submit" variant="primary" loading={enCours}>
  {enCours ? "Enregistrement…" : "Enregistrer"}
</Button>
<Button variant="secondary" onClick={annuler}>Annuler</Button>
<Button variant="danger" onClick={confirmerSuppression}>Supprimer</Button>

<Button asChild variant="info" size="icon">
  <Link to={urlDetail} state={state} aria-label={`Voir ${nom}`} title="Voir">
    <Eye aria-hidden="true" />
  </Link>
</Button>
<Button variant="dangerGhost" size="icon" onClick={ouvrirConfirmation}
  aria-label={`Archiver ${nom}`} title="Archiver">
  <Archive aria-hidden="true" />
</Button>
```

Pour une nouvelle zone tactile, préférer `size="iconTouch"`. Les petits formats restent réservés aux contextes compacts explicitement testés ; respecter au moins les exigences de taille / espacement des cibles et viser 44 × 44 px pour le confort tactile. Le `<div>` Actions conserve les gestionnaires d'isolation des événements déjà présents.

## 7. Plan d'application après validation seulement

### Lot 1 — fondations

- Valider la palette, le choix bleu ou neutre/vert pour `info`, les tailles et l'exception « inverse sur photo ».
- Faire évoluer le composant existant, corriger le hover secondary, conserver les alias et les usages Radix.
- Vérifier les `type="submit"` explicites et la transmission des refs utilisées par les dialogues.
- Ajouter une page de démonstration / matrice visuelle clair-sombre avec repos, hover, focus, disabled, loading et icône seule.

### Lot 2 — composants à fort impact

- ConfirmDialog / DestructiveConfirmDialog, puis boutons de documents et ActionsLigneTableau.
- Pieds de formulaires / wizards, authentification, exports et renouvellements.
- Préserver les dialogues de suppression définitive nommés, le reset des wizards, le refus des mutations non autorisées et le contexte établissement.

### Lot 3 — usages locaux et vitrine

- Compte, publications, synthèse, filtres, pagination, topbar, puis contrôles de navigation spécialisés.
- Traiter la vitrine séparément : cascade `vt-*`, CTA sur image, boutons flottants, partage et tailles responsive. Définir explicitement son comportement avec le thème sombre avant migration.
- Supprimer les constantes locales redondantes seulement après remplacement de tous leurs usages.

### Critères de validation

- Contraste du texte normal ≥ 4,5:1 dans les deux thèmes ; focus et icônes essentiels perceptibles, pas uniquement différenciés par leur couleur.
- Navigation clavier, noms accessibles des icônes, focus initial / restauration des dialogues, `aria-current` / `aria-pressed` / `aria-selected` conservés.
- États disabled/loading bloquant réellement les mutations, et absence de soumission accidentelle depuis Annuler / Suivant / Fermer.
- Liens conservant navigation native, ouverture dans un nouvel onglet et `state` ; aucun bouton imbriqué dans un autre contrôle interactif.
- Vérifications responsive, densité compacte et animations réduites ; comparaison visuelle sur boutons en contexte, pas seulement sur une palette isolée.
- Tests frontend, build et lint ; tests des permissions et des confirmations métier maintenus.

## 8. Validation de cet audit et limites

- Inventaire généré avec le parseur TypeScript ; assertions de cohérence sur les totaux et la reproductibilité.
- Contrastes calculés sur les hex des tokens par la formule de luminance relative WCAG.
- Le composant proposé est un **exemple de code non intégré** : sa syntaxe et ses types sont vérifiés séparément ; rendu, comportement et régressions d'intégration restent à tester lors de l'application.
- Aucun test fonctionnel navigateur n'est revendiqué pour cet audit documentaire. Aucun changement dans `frontend/src`, aucune migration massive, aucune fusion.

**Décisions demandées :** valider (1) la palette UF pour les actions principales, (2) le danger rouge avec texte thémé, (3) le bleu ou le neutre/vert pour les actions info, (4) les tailles standard / compactes / tactiles et (5) le traitement indépendant de la vitrine.
