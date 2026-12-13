# Audit — Harmonisation des fiches détail et de la typographie interne

## Périmètre

Les quatre fiches Projet, Convention, Partenaire et Partenariat utilisent maintenant `DetailPageLayout`. La demande actuelle de grille 2/3–1/3 remplace l’ancienne présentation en une seule colonne du Projet.

Aucun changement des API, des données ou des règles d’autorisation. Aucun bouton Modifier réintroduit : édition des informations depuis le crayon des listes. Les actions métier et documentaires précédemment autorisées restent disponibles.

## Fil d’Ariane

Dernier maillon, rendu en texte `span` avec `aria-current="page"`, jamais en lien :

- Détail du projet ;
- Détail de la convention ;
- Détail du partenaire ;
- Détail du partenariat.

La détection du type de fiche reste indépendante des données chargées. Les listes, créations et formulaires d’édition conservent leurs libellés. La provenance établissement est conservée : `Tableau de bord > Établissements > Nom de l’établissement > Détail…`, avec lien de retour vers l’établissement. Les tests de sauts/retours entre fiches et de sélection de la sidebar restent actifs.

## Layout commun

`frontend/src/components/shared/DetailPageLayout.tsx` :

- grille `grid grid-cols-1 items-start gap-6 lg:grid-cols-3` ;
- gauche `lg:col-span-2` : informations puis documents ;
- droite `lg:col-span-1` : carte **Statut & Publication**, puis carte **Actions** ;
- cartes empilées avec `space-y-6`, actions espacées de `gap-4` ;
- ordre DOM identique sur mobile : informations, documents, statut, actions ;
- titres longs autorisés à revenir à la ligne, colonnes `min-w-0` ;
- dialogues hors de la grille ;
- aucun droit accordé par le layout ; message neutre si aucune action n’est disponible.

Les informations générales utilisent une grille interne responsive à deux colonnes. Les dates, rattachements et descriptions de la Convention restent consultables dans la colonne principale. Les cartes propres au Partenaire — Identité visuelle, Coordonnées, Contacts — restent dans la colonne droite, après les cartes communes. Les documents ne débordent plus sur les trois colonnes de la fiche Partenaire.

## Statut, publication et actions

- Statut métier affiché avec `StatusBadge` dans la carte dédiée.
- État de publication affiché en **badge non interactif**, jamais en bouton : Publié, Non publié ou Visibilité suspendue pour le partenaire concerné.
- Bouton **Publier** en `primary`, uniquement lorsque l’action existante est autorisée.
- Bouton **Voir la page publique** en `secondary` vers les routes existantes `/projets/:id`, `/partenaires/:id`, `/partenariats/:id`.
- Aucun lien public proposé pour un partenaire à visibilité suspendue.
- Boutons **Renouveler** en `secondary` et **Archiver** en `danger`, regroupés dans Actions ; confirmations conservées.
- Boutons de mutation explicitement `type="button"` ; liens rendus avec `Button asChild`.
- L’éditeur de publication d’un Projet reste accessible au compte autorisé, distinct de la mise en ligne.

**Limite métier explicite :** aucune route publique ni API de publication de Convention n’existe actuellement. Sa carte Statut & Publication l’indique ; aucun faux bouton Publier ou lien public n’a été ajouté.

## Typographie centralisée

Classes dans `frontend/src/lib/typography.ts`, composants dans `frontend/src/components/shared/typography.tsx` :

| Composant | Élément | Classes |
| --- | --- | --- |
| PageTitle | h1 | `text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight` |
| CardTitle | h2 | `text-lg font-semibold text-gray-900 dark:text-gray-100` |
| DataLabel | dt / label / span | `text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider` |
| DataValue | dd | `text-sm font-medium text-gray-900 dark:text-gray-100` |
| PageDescription | p | `text-sm text-gray-600 dark:text-gray-400 leading-relaxed` |

Intégration :

- `PageHeader` utilise PageTitle/PageDescription : cohérence automatique des pages de liste qui l’utilisent ; titre et actions alignés à partir de `sm`, empilés sur mobile.
- `PanelHeader` utilise CardTitle/PageDescription ; titres de cartes sémantiques h2.
- ProjetInformations, PartenaireInformations, PartenariatInformations et les champs de Convention utilisent DataLabel/DataValue.
- Les labels Radix et flottants réutilisent la palette typographique commune.
- Les anciens titres, libellés, valeurs et paragraphes internes bénéficient du socle `typography-interne.css`, limité au `main.typographie-interne` du shell authentifié.
- Les retours utilisateur, régions alert/status, graphiques, titres/valeurs KPI et métriques explicitement marquées sont préservés : ne pas écraser leurs couleurs sémantiques ou leur échelle d’indicateur.

**Vitrine publique :** aucune source de `features/espace-public` ni `styles/vitrine.css` modifiée. Le socle CSS ajouté ne cible que le shell authentifié. Cette harmonisation globale concerne l’espace interne, pas une refonte des pages publiques ni de la mise en page d’authentification.

## Contraste clair / sombre

Contrôle reproductible sur les couleurs réelles de Tailwind installé (`theme.css`, conversion OKLCH → sRGB linéaire D65), et les fonds configurés dans `design-tokens-uf.css` :

```sh
node docs/audits/verify-typography-contrast.cjs
```

| Texte | Fond | Ratio |
| --- | --- | --- |
| gray-900 | blanc | 17,75:1 |
| gray-600 | blanc | 7,56:1 |
| gray-500 | blanc | 4,84:1 |
| gray-500 | fond clair #F4FAF6 | 4,57:1 |
| blanc | surface sombre #111816 | 18,01:1 |
| gray-100 | surface sombre #111816 | 16,37:1 |
| gray-400 | surface sombre #111816 | 6,92:1 |
| gray-400 | fond sombre #0A0F0D | 7,42:1 |

Les 12 combinaisons de texte/fond testées dépassent 4,5:1. Ce contrôle porte sur la nouvelle palette typographique, pas sur une certification globale de tous les boutons, graphiques ou composants de l’application.

## Vérifications

- Suite frontend : **555 tests dans 80 fichiers**.
- 28 tests supplémentaires : layout commun et typographie, contraste, état de publication, emplacement des actions, Convention sans publication et partenaire suspendu.
- Contrats existants adaptés : H2 pour les cartes, nouvelle grille et nouveaux libellés du fil d’Ariane.
- Permissions documentaires, lecture seule Présidence sur données d’établissement, absence de bouton Modifier et persistance du contexte établissement vérifiées.
- Build TypeScript/Vite et lint exécutés ; lint : **0 erreur, 21 avertissements préexistants**.
- `git diff --check` et absence de modification des sources publiques contrôlés.
- Inventaire des feedbacks régénéré pour conserver des liens de lignes à jour.

Les tests de structure sont des tests DOM jsdom et de classes responsive ; aucune validation visuelle manuelle dans un navigateur ni certification WCAG globale n’est revendiquée.
