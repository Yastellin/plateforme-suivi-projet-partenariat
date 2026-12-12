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
- L'ancienne route `DELETE /api/documents/:id` reste un **archivage restaurable**. Aucun changement pour les archives, les nouvelles versions ou les autres usages du composant partagé.

## Audit et gestion des échecs

La suppression prend un verrou sur le document et écrit une entrée `SUPPRESSION` avec auteur, nom, version et rattachement. La suppression en base et son audit partagent la même transaction. Les contrôles de parent utilisent cette même connexion, y compris avec un pool limité à une connexion.

Le fichier est supprimé en dernier, avant validation de la transaction. Une erreur du stockage annule donc la suppression en base et l'entrée d'audit ; un échec d'audit laisse le fichier intact. Un fichier déjà absent du stockage n'empêche pas le retrait de sa ligne en base.

**Limite technique :** le système de fichiers et PostgreSQL ne constituent pas une transaction distribuée. Un arrêt brutal ou un échec de commit après l'effacement physique peut laisser une ligne dont le fichier est absent. Une atomicité garantie entre ces deux systèmes nécessiterait un protocole de stockage avec mise en quarantaine et reprise durable. Cette opération n'efface pas les copies éventuellement présentes dans les sauvegardes externes.

## Déploiement

Reconstruire/redémarrer backend et frontend ensemble. Aucune migration de schéma nécessaire.

## Couverture

- Frontend : quatre types de rattachement, confirmation/annulation, suppression serveur, mise à jour de liste et caches, erreurs, doubles clics, dernier document, droits en lecture seule et usages non activés.
- E2E : suppression physique et en base pour les quatre entités, droits, impossibilité de téléchargement/restauration, conservation des autres versions, audit, rollback après panne de stockage ou d'audit, maintien de l'archivage historique.
- Unitaire stockage : confinement des chemins, suppression dans uploads et fichier déjà absent.
