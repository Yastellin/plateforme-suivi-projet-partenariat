# Audit — Allègement des textes de l’interface interne

## Recherche et périmètre

Recherche globale des chaînes exactes demandées dans le dépôt, puis contrôle des notices de transmission composées en JSX. Huit fichiers de production concernés. Les textes documentaires historiques restent inchangés : la suppression vise les textes affichés, pas les rapports d’audit.

## Modifications

| Fichier sous `frontend/src/features/` | Ajustement |
| --- | --- |
| `conventions/pages/ConventionCreatePage.tsx` | Introduction redondante retirée ; titre « Nouvelle convention » conservé. |
| `conventions/components/ConventionForm.tsx` | Paragraphe expliquant les rattachements facultatifs retiré. Labels « Partenariat lié (Optionnel) », « Projet lié (Optionnel) » et « Cotutelle liée (Optionnel) ». |
| `projets/pages/ProjetsListePage.tsx` | Long sous-titre de périmètre Présidence retiré. |
| `partenaires/pages/PartenairesListePage.tsx` | Long sous-titre de périmètre Présidence retiré. |
| `partenariats/pages/PartenariatsListePage.tsx` | Long sous-titre de périmètre Présidence retiré. |
| `projets/pages/ProjetDetailPage.tsx` | Sous-titre de Documents associés et notice technique de transmission retirés. |
| `partenaires/pages/PartenaireDetailPage.tsx` | Sous-titre « Fiche du partenaire » et notice technique de transmission/vitrine redondante retirés. |
| `partenariats/pages/PartenariatDetailPage.tsx` | Notice technique de transmission/vitrine redondante retirée. |

Des commentaires UX expliquent les retraits dans chacun des huit fichiers. Les imports devenus inutiles sont supprimés.

Les descriptions courtes destinées aux autres rôles restent présentes sur les listes. Aucun tooltip supplémentaire n’est ajouté : ces textes ne sont pas nécessaires pour réaliser les actions. Les badges de publication déjà visibles remplacent utilement les répétitions sur la vitrine.

La suppression de la notice de transmission est appliquée aux trois fiches pour garder une présentation cohérente. Les champs de transmission restent utilisés par le workflow ; aucune donnée n’est supprimée et aucun historique n’est créé ou déplacé.

## Éléments préservés

- Données affichées utiles : nom, type, statut et badge de publication.
- Filtres et périmètres de requête des listes, permissions et lecture seule.
- Publication, renouvellement, archivage et confirmations.
- Documents, téléversement, téléchargement et suppression autorisés.
- Erreurs de validation, avertissements de dates et indication du statut automatique de convention.
- Possibilité de créer une convention indépendante, sans rattachement.
- Grille responsive 2/3–1/3 et typographie existantes.
- Sources de la vitrine publique et CSS inchangées.

Les sous-titres des graphiques du tableau de bord précisant quelles données sont comptées sont conservés : ils ne correspondent pas aux longs sous-titres de liste ciblés et restent utiles à l’interprétation des indicateurs.

## Mise en page

Les composants partagés ne rendent déjà la description/le sous-titre que si le texte existe. La suppression des props évite donc un paragraphe vide ou une marge résiduelle. La prop `notice` n’est plus fournie par les trois fiches : son wrapper `mb-6` n’est plus monté.

Aperçu schématique du Projet, selon les droits du compte — pas une capture de navigateur :

```text
Projet de recherche                         [Non publié]
Recherche

┌ Informations générales ──────────┐  ┌ Statut & Publication ─────┐
│ Intitulé        Type             │  │ En cours                  │
│ Domaine         Budget           │  │ [Publier]                 │
│ Dates                            │  │ [Gérer la publication]    │
└──────────────────────────────────┘  └───────────────────────────┘
┌ Documents associés ──────────────┐  ┌ Actions ──────────────────┐
│ Téléverser des documents         │  │ [Archiver]                │
│ Zone de dépôt et fichiers        │  └───────────────────────────┘
└──────────────────────────────────┘
```

Il n’y a plus de phrase sous le titre Documents associés ni de notice de transmission au-dessus des cartes. Le type du projet reste affiché : c’est une donnée, pas une introduction d’aide.

## Tests et vérifications

- `npm --prefix frontend test` : **569 tests réussis dans 81 fichiers**.
- 14 tests supplémentaires : absence des sept chaînes redondantes dans les sources, suppression des trois notices sans suppression de la logique `soumis_le`, absence d’emplacements vides, labels optionnels explicites.
- Tests existants renforcés pour les documents du Projet, le périmètre Présidence de la liste Partenaires et les fiches en lecture seule.
- `npm --prefix frontend run build` : TypeScript et Vite réussis.
- `npm --prefix frontend run lint` : **0 erreur, 21 avertissements préexistants**.
- `git diff --check` : réussi.
- Tests DOM jsdom et contrats de source ; aucune vérification visuelle manuelle dans un navigateur revendiquée.

Fichiers de tests modifiés/ajoutés sous `frontend/tests/` :

- `textes-ux.test.tsx` (nouveau)
- `convention-form.test.tsx`
- `details-lecture-seule.test.tsx`
- `projet-detail.test.tsx`
- `partenaires-liste.test.tsx`
