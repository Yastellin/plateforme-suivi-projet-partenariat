# Audit — suppression des identifiants et dates système dans les fiches

## Périmètre vérifié

Recherche globale des libellés Identifiant/ID, Créé le, Modifié le, Dernière modification et du texte de présence du logo dans les composants des six entités et le composant partagé de champs. Les identifiants utilisés pour les liens, clés React, formulaires et appels API ne sont pas des champs d'affichage et restent inchangés.

| Fiche | Résultat |
| --- | --- |
| Établissement | Retrait du bloc partagé qui affichait identifiant et dates techniques. Suppression de la ligne Logo et du texte « Renseigné (affiché dans l'en-tête) ». Image de logo réelle conservée dans l'en-tête, ainsi que son repli visuel existant. |
| Cotutelle | Suppression des identifiants et dates système dans le composant partagé. Suppression des replis sur les UUID des rattachements établissement, partenaire et convention : afficher le nom ou le placeholder existant, jamais la clé technique. |
| Projet | Aucun champ technique résiduel dans l'affichage de la fiche ; aucun changement nécessaire. |
| Partenaire | Aucun champ technique ni texte redondant de présence du logo ; logo et outils existants conservés. |
| Partenariat | Aucun champ technique résiduel dans l'affichage de la fiche ; aucun changement nécessaire. |
| Convention | Aucun champ technique résiduel dans l'affichage de la fiche ; aucun changement nécessaire. |

Le composant partagé `MetadonneesEntite` ne sait plus afficher identifiant, création ou modification, ce qui évite leur réintroduction par un consommateur existant. Le statut métier d'archivage reste inchangé. Les dates métier (début, fin, signature, soutenance) sont préservées. Aucune donnée API ou base de données n'est supprimée.

## Vérifications

- Frontend : **638 tests réussis / 86 fichiers** (636 tests avant cette tâche).
- Build TypeScript/Vite : succès.
- Lint : **0 erreur / 21 avertissements**, inchangé.
- `git diff --check` : succès.
- Régression Établissement : réponse simulée contenant UUID, dates techniques et logo ; absence des champs techniques et de la ligne Logo ; présence de l'image réelle vérifiée.
- Régression Cotutelle : UUID de fiche et de relations absents du texte rendu même lorsque les relations sont nulles ; date de début métier conservée.
- Régression composant partagé : aucun identifiant ni date technique malgré leur présence dans l'objet de données.
- Tests existants des quatre fiches structurées toujours valides.
- Aucun changement backend, contrat API, permissions ou workflow. Pas de nouvelle validation navigateur pour cette correction ciblée ; validation du rendu via tests DOM.

## Fichiers concernés

- `frontend/src/components/shared/ChampInformation.tsx`
- `frontend/src/features/etablissements/pages/EtablissementDetailPage.tsx`
- `frontend/src/features/cotutelles/components/CotutelleInformations.tsx`
- `frontend/tests/layout-pages-larges.test.tsx`
- `frontend/tests/details-attributs.test.tsx`
- `docs/audits/nettoyage-identifiants-fiches.md`
