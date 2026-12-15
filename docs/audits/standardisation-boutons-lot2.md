# Standardisation des boutons — palette validée et lot 2

## Décision appliquée

La validation utilisateur remplace la proposition initiale de l'audit pour les couleurs : palette multicolore (vert création/validation, bleu consultation/navigation, rouge danger), avec les classes clair/sombre demandées dans `frontend/src/components/ui/button.tsx`.

Variantes : `primary`, `secondary`, `danger`, `dangerGhost`, `info`, `ghost`, `link`.
Alias conservés : `default` → `primary`, `outline` → `secondary`, `destructive` → `dangerGhost`.
Tailles : `md`, `lg`, `sm`, `icon` et noms historiques pour compatibilité.

## Périmètre livré

- Confirmations destructives : `danger` ; annulations : `secondary`. Le dialogue générique conserve `primary` pour les confirmations non destructives (publier/valider), conformément au sens des couleurs.
- ActionsLigneTableau : Voir/Modifier bleus avec de vrais liens, Archiver rouge discret ; taille icon, provenance et isolation des événements conservées.
- ListeDocumentsEntite et versions : Modifier/Télécharger bleus ; Supprimer rouge discret. Permissions et confirmation de suppression définitive inchangées.
- Pieds de formulaires et wizards : `primary` pour soumettre/enregistrer/suivant, `secondary` pour annuler/précédent ; retrait des anciennes surcharges de couleurs sur ces actions.
- Authentification, compte, publications, contacts, référentiels, synthèse et exports : actions de formulaire concernées migrées sans changement des callbacks métier.
- Accessibilité interne : types de boutons explicites, noms accessibles et titres sur les actions iconographiques. Fermeture Radix, références de focus et composants partagés préservés.
- Aucun fichier sous `features/espace-public`, aucun composant de layout public et aucun CSS vitrine modifié. Les consommateurs du Button partagé héritent naturellement de ses nouvelles variantes ; aucune migration de leurs sources n'a été effectuée.

`type="button"` est désormais le défaut du composant natif ; les véritables soumissions déclarent `type="submit"`. Les wizards qui utilisent un callback `handleSubmit`/une validation par étapes conservent leur fonctionnement existant et leurs boutons de type button.

## Validation

- Frontend : **507 tests réussis dans 76 fichiers**.
- Build TypeScript/Vite : réussi.
- Lint : **0 erreur, 21 avertissements préexistants**.
- Contrôle des espaces Git : réussi.
- Tests ajoutés : palette et alias, tailles, focus déclaré, type par défaut, soumission explicite, disabled/loading, ref, lien Radix, variantes des dialogues et verrou de confirmation, contrats source des boutons internes.
- Tests de suppression documentaire et actions de ligne enrichis ; tests existants de navigation, permissions et reset des wizards conservés.

## Limites et vigilance

La palette demandée est appliquée à l'identique, y compris `danger` sombre rouge-500 avec texte blanc ; ce choix ne constitue pas une certification automatique du contraste WCAG pour les petits libellés. Les vérifications visuelles des contrastes calculés, du hover et du focus sur les fonds réels restent à réaliser dans le navigateur.

Aucun test visuel navigateur ni modification backend n'est revendiqué. L'inventaire de l'audit initial reste une photographie de la référence `b60c1e4`, pas un relevé du code après migration.
