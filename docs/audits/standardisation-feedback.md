# Audit et standardisation des retours utilisateur

## Périmètre et décisions

- **Projet / Convention** : suppression du bouton **Modifier** de l’en-tête. L’édition des informations passe par le crayon de la colonne Actions des listes, dont les routes et contrôles de propriété restent inchangés.
- **Partenaire / Partenariat** : en-têtes vérifiés, sans bouton Modifier. Les fiches ne montent pas les formulaires d’édition.
- Les autres actions métier déjà autorisées (publication, archivage, renouvellement et documents) restent inchangées : il ne s’agit pas d’une suppression de ces autorisations.
- Audit des appels Sonner, messages de validation, résultats de mutations, doublons, bannières d’information et écrans d’échec. Aucun changement des validateurs, de l’API, des permissions ou des données.
- **Sources de la vitrine publique et CSS non modifiées.** Ses toasts héritent cependant du Toaster global, comme tous les appels Sonner de l’application. Les composants partagés de champ/erreur peuvent aussi produire un effet indirect là où ils sont réutilisés.

## Source de vérité

- `frontend/src/lib/feedback.ts` : palettes statiques Tailwind et association des icônes Lucide ; bordures sombres ajoutées à la palette demandée.
- `frontend/src/components/shared/AlertMessage.tsx` : bannière avec icône décorative + texte ; `variant`, `title`, `compact`, `as` (`div`, `p`, `span`), attributs HTML et identifiants conservés.
- `FieldMessage` délègue à `AlertMessage`. Les libellés explicites de champ obligatoire/requis sont des avertissements ; format/valeur invalide et libellés inconnus restent des erreurs. Cette classification textuelle ne change **aucune règle de validation**. Pour un résultat serveur connu, utiliser directement `AlertMessage variant="error"`, sans heuristique.
- `frontend/src/components/ui/sonner.tsx` : même palette/icônes pour tous les toasts ; mode `unstyled` et `richColors=false` pour neutraliser les couleurs intégrées. Description et fermeture héritent explicitement de la couleur, y compris face aux sélecteurs sombres de Sonner.
- Correction du thème : utilisation de `@/hooks/useTheme`, dans le `ThemeProvider` existant ; suppression de l’utilisation du hook `next-themes` qui ne correspondait pas au provider de l’application. Aucun second provider ajouté.

| Variante | Icône | Clair | Sombre |
| --- | --- | --- | --- |
| success | CheckCircle | `bg-green-50 text-green-800 border-green-200` | `dark:bg-green-900/30 dark:text-green-400 dark:border-green-800` |
| error | AlertCircle | `bg-red-50 text-red-800 border-red-200` | `dark:bg-red-900/30 dark:text-red-400 dark:border-red-800` |
| warning | AlertTriangle | `bg-amber-50 text-amber-800 border-amber-200` | `dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800` |
| info | Info | `bg-blue-50 text-blue-800 border-blue-200` | `dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800` |

## Accessibilité

- Erreur/avertissement : `role="alert"`, `aria-live="assertive"`. Succès/information : `role="status"`, `aria-live="polite"`.
- Icônes `aria-hidden="true"`, texte explicite : la couleur n’est pas le seul indice.
- `announce={false}` uniquement si un parent fournit déjà la région live (résultats de vérification de nom), afin d’éviter des annonces doublées.
- Sonner garde son unique région live polie et ses mécanismes de fermeture/actions ; aucun wrapper live supplémentaire.
- `id`, `aria-describedby`, `aria-invalid` des champs existants conservés. `as="span"` garde un balisage valide dans les labels ; `p` ne contient que du contenu phrasing.
- Le titre principal des écrans de repli d’erreur reste un `h1`.

## Couverture

Inventaire reproductible : [inventaire-feedback.md](./inventaire-feedback.md).

```sh
npm --prefix frontend ci --ignore-scripts --no-audit --no-fund
node docs/audits/generate-feedback-inventory.cjs
```

À la livraison : **150 appels Sonner** (64 success, 75 error, 7 warning, 4 info), **40 usages FieldMessage**, **40 usages AlertMessage**, **10 états d’échec EmptyState explicitement typés**. Comptages de sites statiques, pas de messages affichés à l’exécution ; les wrappers partagés peuvent servir à plusieurs formulaires.

| Famille | Traitement |
| --- | --- |
| Authentification | Succès de demande/réinitialisation, lien invalide, messages des champs ; compte désactivé informatif, temporisation en avertissement ; identifiants invalides restent en erreur. |
| Compte / mots de passe | Erreurs de formulaire et de création de compte ; correspondance success/error/info ; associations aux champs préservées. |
| Projets / conventions / cotutelles | Formulaires et wizard, dates, mention de statut automatique, erreurs de chargement, refus de modification informatifs. |
| Partenaires / partenariats / contacts | Validations, mutations, recherche de doublons et coordonnées, création rapide, formulaires complets et wizards ; absence de droit bleue, doublons ambre. |
| Publications | Champs, rejets d’images, erreur de modale ; snackbar existante habillée par AlertMessage success (durée et déclenchement inchangés). |
| Documents / exports | Rejets et erreurs existants, échecs de chargement, filtre documentaire actif, notices de filtres et d’accès ; téléchargements et suppressions inchangés. |
| Synthèse / historique / archives / détails | Messages des champs, toasts partagés, états d’échec explicites ; listes vides ordinaires neutres. |

### Éléments examinés non convertis en alertes de résultat

- **6 annonces locales résiduelles** inventoriées : `Loader`, `SkeletonPage`, vérification de nom en cours (états de chargement), et 3 sites de vitrine publique (`EmptyStateSection`, confirmation contact, erreur de champ contact) exclus de migration.
- `StatusStrip` / `BandeauEtat`, cartes du tableau de bord, badges de statut, échéances/retards dans les tableaux : indicateurs métier persistants, **pas** des confirmations ou erreurs de formulaire ; couleurs et icônes métier conservées.
- Astérisques requis, bordures des champs invalides, checklist des règles et jauge de force de mot de passe, marqueurs d’état de compte : contrôles/indicateurs, pas des alertes ; conservés. Les messages textuels de validation sous les champs sont standardisés.
- Instructions statiques, placeholders, compteurs de sélection, données absentes et listes vides ordinaires : ne pas les transformer en erreurs serveur. Leurs composants/typographies restent neutres.
- Dialogues de confirmation destructive : confirmation préalable d’une action, pas son résultat ; composant existant conservé, résultats de suppression couverts par Sonner.

## Vérifications

- `npm --prefix frontend test` : **527 tests / 78 fichiers** réussis.
- 20 nouveaux tests de feedback/toaster : palettes exactes, icônes, régions live, attributs des champs, états vides/échecs distincts, vrais toasts Sonner, thème clair/sombre instantané, callback d’action.
- Contrats de détail mis à jour : aucun accès Modifier dans les fiches Projet et Convention ; permissions documentaires conservées ; refus de modification Partenaire/Partenariat toujours vérifiés.
- `npm --prefix frontend run build` : TypeScript + Vite réussis.
- `npm --prefix frontend run lint` : **0 erreur, 21 avertissements existants** (React Compiler/hooks).
- `git diff --check` et régénération de l’inventaire : vérifiés.
- Tests DOM automatisés (jsdom), **pas de validation visuelle manuelle dans un navigateur ni de certification WCAG** revendiquée.
