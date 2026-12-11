# Transmission automatique et cohérence des indicateurs

## Politique

Périmètre du changement : projets, partenaires, partenariats.

- Un enregistrement par un établissement est immédiatement consultable par la Présidence **dans les vues dédiées aux établissements**, y compris au statut brouillon.
- Les listes principales et le dashboard Présidence ne contiennent que ses créations (`cree_par_role = PRESIDENCE`). Un rattachement à un établissement ne change pas l’origine d’une donnée Présidence.
- Une vue établissement utilise explicitement `vue=ETABLISSEMENT&etablissement_id=...`. Un simple filtre établissement dans la liste principale ne bascule jamais vers les données des établissements. Les compteurs comparatifs de ces vues portent sur les créations de l’établissement.
- La Présidence ne modifie pas les données métier des établissements (y compris contacts/logo, archivage, renouvellement et restauration). La publication vitrine reste la décision métier distincte conservée.
- Ajout établissement : notification interne Présidence. Modification établissement : aucune notification d’ajout. L’audit conserve l’auteur réel, sans alimenter l’activité propre Présidence. Voir `audit-notifications-presidence.md`.
- L'établissement continue de modifier directement ses propres données après transmission et publication. Le cloisonnement entre établissements est conservé.
- La transmission ne vaut ni validation métier ni publication sur la vitrine. Les décisions de publication et le pilotage des statuts des projets restent distincts.
- `soumis_le` est conservé dans le contrat historique, mais représente désormais la transmission automatique. La migration `1794300000000-AutoTransmissionEtablissements` renseigne les anciennes données d'origine établissement depuis leur date de création, sans changer leurs statuts ni leur publication.
- Les anciennes routes de soumission individuelle/en masse et de demande/approbation/rejet de modification répondent HTTP 410, sans changement métier. Les anciennes notifications de demande restent lisibles sans action de décision.

## Causes des écarts corrigés

1. Les tableaux de bord étaient globaux côté Présidence alors que les listes pouvaient appliquer un autre périmètre. La règle actuelle sépare explicitement son dashboard et ses listes de ses vues dédiées aux établissements.
2. Certains filtres de statut/retard étaient appliqués après pagination : une page ne représentait pas le total annoncé.
3. Les liens des cartes n'appliquaient pas toujours le critère du compteur.
4. Le comparatif étiquetait tous les partenaires comme actifs ; la synthèse assimilait les projets en attente aux projets en cours.
5. Les rattachements des conventions via un partenariat n'étaient pas utilisés partout.
6. Le pourcentage des conventions signées avait pour dénominateur les seules conventions actives ; le graphique regroupait certains statuts sous un libellé incorrect et présentait une catégorie fictive.
7. Les priorités des conventions étaient sélectionnées uniquement dans la première page de 100 lignes.
8. L'addition des synthèses locales pouvait doubler une convention partagée et omettre des données transversales : la synthèse globale expose maintenant ses propres compteurs distincts.
9. Le cache pouvait conserver une autre situation après une écriture ou entre deux comptes.

## Critères communs

Tous les compteurs ci-dessous excluent les archives.

| Indicateur | Critère |
| --- | --- |
| Projets en cours / ancienne clé `projets_actifs` | Statut `EN_COURS` uniquement |
| Partenaires actifs | Statut `ACTIF` uniquement |
| Conventions actives | Statut `ACTIVE` uniquement |
| Conventions signées | Statuts `SIGNEE` ou `ACTIVE` ; le graphique par statut les sépare |
| Conventions proches de l'échéance | Signées ou actives, fin comprise entre maintenant et dans 30 jours |
| Projets en retard | Fin prévue dépassée, statut autre que `BROUILLON`, `TERMINE`, `EXPIRE` |
| Données d'un établissement (trois modules) | Origine ÉTABLISSEMENT + rattachement à cet établissement ; pour les conventions, projet OU établissements du partenariat |
| Conventions du dashboard Présidence | Conventions autonomes ou rattachées uniquement à des projets/partenariats d’origine Présidence ; aucun parent d’origine établissement |
| Activité mensuelle Présidence | Créations de ses projets et signatures de ses conventions, pas les transmissions des établissements |
| Synthèse globale | Comptages distincts globaux, données transversales incluses ; pas une somme des conventions locales |

Les compteurs des synthèses décrivent la situation courante. Le sélecteur d'année porte sur les éléments narratifs et les partenaires stratégiques, pas sur un historique figé des compteurs. Une convention commune peut apparaître dans plusieurs synthèses locales, mais une seule fois dans le compteur global.

## Actualisation des écrans déjà ouverts

- Flux SSE authentifié : `GET /api/synchronisation/flux`, avec l'en-tête Authorization habituel (jamais de jeton dans l'URL).
- Après une écriture HTTP métier réussie, le serveur diffuse un signal d'invalidation sans contenu métier. Chaque client relit ses données selon ses droits.
- Une invalidation groupée de 150 ms rafraîchit les requêtes actives ; les autres sont marquées obsolètes. Les mutations du navigateur invalident également le cache.
- Heartbeat de 25 secondes, reconnexion après 3 secondes. La connexion/reconnexion demande un rafraîchissement pour récupérer les changements manqués.
- La création rapide de partenaire est disponible dans le wizard **et** dans la modification d’un partenariat, avec le formulaire complet et sélection automatique, sans soumettre le formulaire parent.
- Les formulaires non modifiés suivent les données reçues ; les saisies locales en cours sont préservées. Le cache est vidé à la connexion/déconnexion.

### Conditions de déploiement

1. Exécuter les migrations habituelles avant d'utiliser la nouvelle version (`cd backend && npm run migration:run`, avec les variables de connexion configurées).
2. Appliquer aussi `1794400000000-NotificationAjoutEtablissement` pour le nouveau type de notification (les anciennes notifications restent lisibles).
3. Le reverse proxy doit laisser passer le flux SSE sans buffering/cache ni compression différée, et garder la connexion ouverte au-delà du heartbeat. Exemple dans le proxy API existant : `proxy_buffering off; proxy_cache off; proxy_read_timeout 75s;`.
4. Le transport actuel est **in-process** : une seule instance/processus backend doit desservir les clients pour garantir la diffusion entre toutes les sessions. Avant un déploiement multi-réplicas/cluster, ajouter un bus partagé (Redis pub/sub ou PostgreSQL LISTEN/NOTIFY). L'affinité de session seule ne suffit pas.
5. Les changements effectués directement en SQL ne passent pas par l'intercepteur HTTP et ne sont pas diffusés. Un rechargement/reconnexion les récupère.

## Vérifications automatisées

- E2E : création/transmission des trois modules, séparation publication/validation, modification après publication, cloisonnement, contacts/logo, anciennes données, routes historiques HTTP 410, égalité listes/cartes/comparatif/synthèses, flux SSE authentifié après écriture.
- Frontend : authentification/lecture fragmentée/reconnexion du flux, heartbeat, regroupement des invalidations, actualisation du formulaire sans perte de saisie, priorités au-delà de 100 conventions, six vrais statuts, dénominateur des pourcentages.

Le fonctionnement du reverse proxy de production et un déploiement multi-instance ne sont pas validés par ces tests locaux.
