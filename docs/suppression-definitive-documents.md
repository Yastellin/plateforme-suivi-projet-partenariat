# Suppression définitive depuis les fiches métier

## Interface et droits

Les fiches Projet, Partenariat, Convention et Partenaire activent la corbeille dans `ListeDocumentsEntite`. Elle est réservée à la Présidence, à côté du téléchargement, sur les documents actifs uniquement. Le décideur conserve le téléchargement en lecture seule et l'établissement ne reçoit aucun droit documentaire supplémentaire.

Une confirmation affiche le nom du fichier et avertit du caractère irréversible. Annuler ne lance aucune requête. Pendant l'opération, les actions de confirmation sont désactivées ; les doubles clics sont également bloqués. Un échec conserve le document et permet une nouvelle tentative ; un succès ferme la modale, affiche un toast et retire la ligne du cache TanStack Query. Les listes sont ensuite revalidées auprès du serveur ; aucun second état local divergent n'est maintenu.

## API et portée

- Nouvelle route authentifiée : `DELETE /api/documents/:id/definitif`, réservée au rôle `PRESIDENCE`.
- Supprime la ligne Document **et son fichier physique** pour un document actif rattaché à un projet, partenariat, convention ou partenaire non archivé.
- Seule la version sélectionnée est supprimée. Les anciennes versions déjà archivées, les fichiers d'autres documents et l'historique restent conservés. Une ancienne version n'est pas réactivée automatiquement.
- Le document supprimé ne peut plus être téléchargé ni restauré depuis les archives. Une nouvelle requête de suppression du même ID répond 404.
- Une référence de fichier partagée avec une autre ligne Document bloque la suppression (409), pour ne pas endommager l'autre document.
- Le stockage local refuse les chemins hors de `uploads`.
- L'ancienne route `DELETE /api/documents/:id` reste un **archivage restaurable**, désormais soumis au contrôle de propriété décrit ci-dessous. Les autres usages du composant partagé ne sont pas activés implicitement.

## Autorisation serveur par propriétaire

Les contrôles ne reposent ni sur les boutons React, ni sur le contexte de navigation, ni sur un rôle fourni dans le corps de la requête. Le contrôleur transmet au service l'utilisateur authentifié par JWT. Le rôle Présidence est revérifié dans le service.

Avant toute mutation, le service charge le parent non archivé et contrôle `cree_par_role` pour les projets, partenariats et partenaires. Seule l'origine `PRESIDENCE` autorise la gestion documentaire par la Présidence ; `ETABLISSEMENT`, tout autre rôle et une origine inconnue sont refusés avec **403 « Action non autorisée : donnée en lecture seule »**. Le rattachement à un établissement n'est pas une preuve de propriété : une donnée Présidence rattachée à un établissement reste administrable.

Ce contrôle couvre :
- `POST /api/documents`, y compris le remplacement par une nouvelle version ;
- `PATCH /api/documents/:id`, même sans changement effectif ;
- `DELETE /api/documents/:id` (archivage) ;
- `DELETE /api/documents/:id/definitif` ;
- `POST /api/archives/documents/:id/restaurer`, qui peut remplacer une version active.

Le refus précède toute écriture, archivage de version, action de stockage ou entrée d'audit de mutation. La consultation et le téléchargement autorisés restent inchangés. Aucun droit documentaire supplémentaire n'est accordé aux comptes Établissement ou Décideur.

**Schéma actuel :** les conventions et cotutelles n'ont pas de champ `cree_par_role` et leur création est réservée à la Présidence par leurs contrôleurs. Leur gestion documentaire officielle est conservée, sans déduire une propriété des données liées. Si leur création est ouverte à d'autres rôles à l'avenir, une provenance explicite devra être ajoutée au schéma et au contrôle. Aucune migration n'est requise pour ce correctif.

## Audit et gestion des échecs

La suppression prend un verrou sur le document et écrit une entrée `SUPPRESSION` avec auteur, nom, version et rattachement. La suppression en base et son audit partagent la même transaction. Les contrôles de parent et de propriété utilisent cette même connexion, y compris avec un pool limité à une connexion.

Le fichier est supprimé en dernier, avant validation de la transaction. Une erreur du stockage annule donc la suppression en base et l'entrée d'audit ; un échec d'audit laisse le fichier intact. Un fichier déjà absent du stockage n'empêche pas le retrait de sa ligne en base.

**Limite technique :** le système de fichiers et PostgreSQL ne constituent pas une transaction distribuée. Un arrêt brutal ou un échec de commit après l'effacement physique peut laisser une ligne dont le fichier est absent. Une atomicité garantie entre ces deux systèmes nécessiterait un protocole de stockage avec mise en quarantaine et reprise durable. Cette opération n'efface pas les copies éventuellement présentes dans les sauvegardes externes.

## Déploiement

Reconstruire/redémarrer backend et frontend ensemble. Aucune migration de schéma nécessaire. Le durcissement des autorisations décrit ci-dessus ne modifie que le backend : pour ce correctif seul, reconstruire/redémarrer le backend suffit.

## Couverture

- Frontend : quatre types de rattachement, confirmation/annulation, suppression serveur, mise à jour de liste et caches, erreurs, doubles clics, dernier document, droits en lecture seule et usages non activés.
- E2E : suppression physique et en base pour les quatre entités, droits, impossibilité de téléchargement/restauration, conservation des autres versions, audit, rollback après panne de stockage ou d'audit, maintien de l'archivage historique.
- Unitaire stockage : confinement des chemins, suppression dans uploads et fichier déjà absent.

### Tests du contrôle de propriété

`documents-propriete.spec.ts` couvre les origines Présidence/Établissement/Décideur/inconnues, les quatre mutations du service, l'absence d'acteur, les parents absents, ainsi que l'absence d'effet de bord lors d'un refus. `documents-propriete.e2e-spec.ts` exerce les véritables routes HTTP avec JWT et la base de test éphémère : refus 403 sur les trois types de parents à provenance, restauration comprise, fichiers/versions/audit inchangés, lecture maintenue et opérations officielles autorisées sur les cinq types de parents.
