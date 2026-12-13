# Audit — compteurs de listes et casse des formulaires

## Périmètre

Interface interne et composants communs des formulaires, dont la connexion. Aucune modification des routes, des permissions, du backend ou des pages de la vitrine publique. Les composants de formulaire partagés bénéficient de la correction de casse.

## Modifications fonctionnelles

- Compteur partagé `CompteurListe`, affiché sous le titre des listes Projets, Partenaires, Partenariats, Conventions, Établissements, Documents, Cotutelles, Publications, Archives, Historique, Notifications et Messages de contact.
- Référentiels : compteur dans chacun des onglets Porteurs, Bailleurs, Bénéficiaires et Sites. Utilisateurs et accès : compteur de comptes. Recherche : nombre de résultats trouvés après saisie d'au moins deux caractères.
- Accord français centralisé : `0 projet enregistré`, `1 convention enregistrée`, `24 projets enregistrés`, etc.
- Données paginées : priorité au `meta.total` de la réponse API courante (avec ses filtres), pour ne pas présenter la taille d'une page comme le total des enregistrements. Tableaux simples : `.length`. Aucun compteur codé en dur.
- Aucun faux zéro pendant le chargement : `Chargement…`, ou `Nombre indisponible` sans données après erreur. Les pages qui avaient un squelette de chargement global le conservent.
- Publications : le compteur principal suit désormais les filtres de la liste ; les compteurs des segments de statut restent indépendants et inchangés.
- Archives « tous » : somme des six totaux serveur au lieu de la longueur des premières pages concaténées. Le chargement de la vue composite n'est pas refondu : elle continue d'afficher les pages reçues. Notifications : compteur des éléments retournés par le hook existant ; son contrat de tableau et son utilisation par le tiroir ne changent pas.
- Les trois formulations de périmètre demandées sont absentes de `frontend/src` après recherche globale, insensible à la casse. La dernière occurrence affichée était dans le tableau de bord Présidence ; elle a été retirée sans emplacement vide.
- Les informations métier utiles sont conservées : filtre actif et retour à la fiche dans Documents via `AlertMessage variant="info"`, visibilité/transmission par ligne, aides de validation, archivage et droits des actions.
- Formulaires : style `formLabel` en casse normale, séparé des libellés de données en lecture seule. Les labels flottants sont remontés par défaut, toujours visibles et cliquables, associés aux champs par `htmlFor`/`id` ; `aria-describedby`, erreurs et indication des champs requis restent présents.
- Placeholders sans transformation en majuscules. Les exemples d'adresse institutionnelle et les sigles légitimes sont préservés. Aucune conversion de la valeur saisie en minuscules.

## Validation

- `npm --prefix frontend test` : **601 tests réussis / 83 fichiers**, contre 569 tests / 81 fichiers avant cette tâche. L'ancienne assertion qui interdisait tout sous-titre sur Partenaires a été adaptée au nouveau compteur ; les vérifications de filtres et de droits sont conservées.
- `npm --prefix frontend run build` : succès (TypeScript + Vite).
- `npm --prefix frontend run lint` : **0 erreur, 21 avertissements**, niveau identique à la référence.
- `git diff --check` : succès.
- Chromium piloté par Playwright : styles calculés `text-transform: none` et position `top: -8px` sur les labels Adresse e-mail et Mot de passe ; recherche Partenaires faisant passer le compteur de 43 à 1 ; aucune erreur JavaScript relevée ; largeur du document de 390 px pour une fenêtre mobile de 390 px.
- Les captures sont de vrais rendus de l'application. La liste utilise des réponses API interceptées avec des données explicitement nommées « Démonstration » : ce n'est pas une validation d'intégration avec un backend ou une base réelle. Pour illustrer la pagination, la réponse simulée contient trois lignes et un total serveur de 43 (page de trois éléments).
- Aucun outil de capture ni dépendance navigateur ajouté aux dépendances du projet.

## Aperçus

### Connexion

![Connexion : vrais labels visibles et placeholders en casse normale](captures/compteurs-login.png)

### Liste Partenaires — données simulées

![Partenaires : compteur serveur sous le titre, sans notice de périmètre](captures/compteurs-partenaires.png)

## Fichiers concernés

### Composants et styles communs

- `frontend/src/components/shared/CompteurListe.tsx` (nouveau)
- `frontend/src/lib/compteur-liste.ts` (nouveau)
- `frontend/src/components/shared/PageHeader.tsx`
- `frontend/src/components/forms/inputs/FloatingLabelInput.tsx`
- `frontend/src/components/shared/typography.tsx`
- `frontend/src/components/ui/input.tsx`
- `frontend/src/components/ui/label.tsx`
- `frontend/src/components/ui/textarea.tsx`
- `frontend/src/lib/typography.ts`
- `frontend/src/styles/typography-interne.css`

### Pages et accès aux données

- `frontend/src/features/projets/pages/ProjetsListePage.tsx`
- `frontend/src/features/partenaires/pages/PartenairesListePage.tsx`
- `frontend/src/features/partenariats/pages/PartenariatsListePage.tsx`
- `frontend/src/features/conventions/pages/ConventionsListePage.tsx`
- `frontend/src/features/etablissements/pages/EtablissementsListePage.tsx`
- `frontend/src/features/documents/pages/DocumentsListePage.tsx`
- `frontend/src/features/cotutelles/pages/CotutellesListePage.tsx`
- `frontend/src/features/publications/pages/PublicationsListePage.tsx`
- `frontend/src/features/archives/pages/ArchivesPage.tsx`
- `frontend/src/features/archives/api/useArchives.ts`
- `frontend/src/features/historique/pages/HistoriquePage.tsx`
- `frontend/src/features/notifications/pages/NotificationsPage.tsx`
- `frontend/src/features/messages-contact/pages/MessagesContactPage.tsx`
- `frontend/src/features/referentiels/pages/ReferentielsPage.tsx`
- `frontend/src/features/comptes/pages/ParametresCompte.tsx`
- `frontend/src/features/recherche/pages/RecherchePage.tsx`
- `frontend/src/features/tableau-de-bord/pages/TableauDeBordPresidence.tsx`

### Tests et livrables

- `frontend/tests/compteur-liste.test.tsx` (nouveau)
- `frontend/tests/archives-compteur.test.tsx` (nouveau)
- `frontend/tests/login-form.test.tsx`
- `frontend/tests/partenaires-liste.test.tsx`
- `frontend/tests/textes-ux.test.tsx`
- `docs/audits/compteurs-listes-et-formulaires.md` (ce document)
- `docs/audits/captures/compteurs-login.png`
- `docs/audits/captures/compteurs-partenaires.png`
