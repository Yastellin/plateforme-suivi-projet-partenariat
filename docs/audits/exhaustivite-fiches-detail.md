# Audit — flux chronologiques et exhaustivité des fiches

## Décisions et sources de vérité

Audit réalisé sur les entités TypeORM, les DTO de réponse et les services backend, puis sur les types, hooks TanStack Query et composants des six fiches internes. Les pages publiques, les permissions et les workflows ne sont pas refondus.

Les identifiants de relations sont représentés par leur libellé métier lorsqu'il est disponible ; en repli, l'identifiant API reste visible. Les tableaux associés conservent leurs cartes dédiées lorsqu'elles existaient déjà. Les attributs techniques qui ne font pas partie du contrat de réponse ne sont pas exposés artificiellement.

## 1. Compteurs des flux

Suppression du compteur global sous le titre sur Notifications, Historique et Messages de contact. Aucun sous-titre vide n'est ajouté. Les compteurs des listes d'entités restent inchangés. Les contrôles de pagination et les indicateurs opérationnels de non-lus sont conservés : ils servent une autre fonction que le compteur global supprimé.

Les tests de présence du compteur ont été remplacés, pour ces trois flux seulement, par des tests interdisant sa réintroduction.

## 2. Audit par entité

| Entité | Déjà présent et conservé | Champs ajoutés ou rendus systématiques |
| --- | --- | --- |
| Projet | Nom en titre, intitulé officiel, type, domaine, budget, dates début/fin/création, statut latéral, documents | Nom et statut dans Informations générales ; porteur du projet, type de porteur, institution du porteur ; établissement de rattachement ; partenariat lié ; partenaires, bailleurs, bénéficiaires et sites ; retard ; identifiant, modification, archivage, renouvellements, origine de création, transmission et publication |
| Convention | Titre, référence, statut, établissement, dates signature/début/fin, liens partenariat/projet/cotutelle, description et documents | Titre explicite dans Informations générales ; identifiant, dates de création/modification, archivage et renouvellements ; champs absents des grilles affichés « Non renseigné » |
| Partenaire | Nom en titre, type, pays, adresse, visibilité, stratégique, description, logo, contacts et coordonnées principales | Nom et statut dans Informations générales ; identifiant d'établissement de rattachement (seul attribut disponible pour ce lien dans l'API Partenaire) ; identifiant de la fiche, création/modification, archivage, origine, transmission/publication ; toutes les adresses e-mail et tous les téléphones du partenaire, sans doublons, et emplacements permanents des coordonnées vides |
| Partenariat | Intitulé en titre, domaine, période, objet, établissements/partenaires concernés, statut latéral et documents | Intitulé et statut dans Informations générales ; identifiant, création/modification, archivage, renouvellements, origine, transmission/publication ; les six champs de suivi restent visibles même vides (actions réalisées/en cours/prévues, résultats, difficultés/contraintes, perspectives/recommandations) |
| Établissement | Nom, sigle et logo dans l'en-tête ; statistiques et listes associées | Carte Informations générales avec nom, sigle, description, état de présence du logo, identifiant et dates de création/modification ; les valeurs absentes restent explicites |
| Cotutelle | Doctorant/type/spécialité en en-tête, directeurs, financement, avancement, début ; soutenance et narratifs conditionnels ; documents | Doctorant, spécialité et type dans Informations générales ; établissement, université/organisme partenaire et convention ; mobilité réalisée ; soutenance toujours visible ; publications/difficultés/perspectives intégrées dans la carte même vides ; identifiant, archivage et création/modification |

### Projet : porteur, créateur et description

- `GET /projets/:id` charge déjà `porteur` et `porteur.etablissement`, ainsi que les autres relations affichées. Le hook `useProjet` fournit directement ces valeurs.
- Le porteur est un référentiel métier (`PERSONNE`, `ETABLISSEMENT`, `AUTRE`), pas nécessairement l'utilisateur qui a créé la fiche. La fiche affiche séparément le porteur et l'origine de création. Aucun nom de créateur n'est déduit du rôle.
- **Le Projet ne possède aucun attribut `description` dans l'entité, le DTO ou le contrat de réponse actuel.** Aucun champ fictif ni description publique de publication substituée n'a été ajouté. La création d'une description de projet persistée nécessiterait une évolution métier distincte : base, formulaires, DTO d'écriture et API.
- Correction d'un défaut de sérialisation découvert pendant l'audit : le budget `0` était converti en `null`. Le backend conserve maintenant zéro ; le frontend aussi.

### Cotutelle : complément API

`GET /cotutelles/:id` charge désormais les relations établissement, partenaire et convention, puis ne renvoie que des projections explicites (`id/nom/sigle`, `id/nom`, `id/titre/référence`). Le filtre établissement et le filtre `archive: false` restent en place. Aucun compte utilisateur ou contact lié n'est sérialisé par ces projections. Aucun changement de schéma de base ou migration n'est nécessaire.

## 3. Design System et valeurs absentes

`ChampInformation` réutilise `DataLabel` et `DataValue`. `MetadonneesEntite` centralise les champs de traçabilité communs. Les champs ajoutés sont commentés dans le code. Une valeur nulle, absente ou vide affiche « Non renseigné » ; zéro et les booléens faux ne sont pas considérés comme vides. Les dates absentes ne produisent pas « Invalid Date ».

Les logos existants restent dans leur en-tête ou carte d'édition ; les pièces et contacts restent dans leurs composants dédiés. La description de Convention et les rattachements déjà visibles ne sont pas dupliqués inutilement.

## 4. Vérifications effectuées

- Frontend : **612 tests / 84 fichiers réussis** (601 tests avant cette tâche).
- Backend : **236 tests / 28 suites réussis**, dont tests de projection Cotutelle, conservation du périmètre et budget zéro.
- Builds frontend (TypeScript/Vite) et backend (Nest) : succès.
- Lint frontend : **0 erreur, 21 avertissements**, niveau de référence inchangé.
- Lint ciblé des cinq fichiers backend modifiés : **0 erreur, 10 avertissements**.
- `git diff --check` : succès.
- Chromium : porteur rendu dans un `dd[data-typography="value"]` ; aucune erreur JavaScript ; largeur du document de 390 px pour une fenêtre de 390 px.
- Pas de test de bout en bout contre une base réelle dans cette session. L'aperçu utilise le véritable composant de page et des réponses API interceptées avec des données nommées « Démonstration ».

## 5. Aperçu Projet

![Fiche Projet avec porteur, institution et rattachements — données de démonstration](captures/fiche-projet-porteur.png)

## 6. Fichiers modifiés et ajoutés
- `backend/src/cotutelles/cotutelles.service.spec.ts`
- `backend/src/cotutelles/cotutelles.service.ts`
- `backend/src/cotutelles/dto/cotutelle-response.dto.ts`
- `backend/src/projets/projets.service.detail.spec.ts`
- `backend/src/projets/projets.service.ts`
- `docs/audits/captures/fiche-projet-porteur.png`
- `docs/audits/exhaustivite-fiches-detail.md`
- `frontend/src/components/shared/ChampInformation.tsx`
- `frontend/src/features/conventions/pages/ConventionDetailPage.tsx`
- `frontend/src/features/cotutelles/components/CotutelleInformations.tsx`
- `frontend/src/features/cotutelles/pages/CotutelleDetailPage.tsx`
- `frontend/src/features/etablissements/pages/EtablissementDetailPage.tsx`
- `frontend/src/features/historique/pages/HistoriquePage.tsx`
- `frontend/src/features/messages-contact/pages/MessagesContactPage.tsx`
- `frontend/src/features/notifications/pages/NotificationsPage.tsx`
- `frontend/src/features/partenaires/components/PartenaireCoordonnees.tsx`
- `frontend/src/features/partenaires/components/PartenaireInformations.tsx`
- `frontend/src/features/partenaires/pages/PartenaireDetailPage.tsx`
- `frontend/src/features/partenariats/components/PartenariatInformations.tsx`
- `frontend/src/features/partenariats/pages/PartenariatDetailPage.tsx`
- `frontend/src/features/projets/components/ProjetInformations.tsx`
- `frontend/src/features/projets/pages/ProjetDetailPage.tsx`
- `frontend/src/lib/detail-information.ts`
- `frontend/src/types/api-heritage.ts`
- `frontend/tests/compteur-liste.test.tsx`
- `frontend/tests/convention-detail.test.tsx`
- `frontend/tests/details-attributs.test.tsx`
- `frontend/tests/layout-pages-larges.test.tsx`
