# Audit des notifications destinées à la Présidence

Audit du code réellement branché dans les modules Nest : événements émis, listeners enregistrés, règles planifiées et persistance des notifications. Les types d'enum seuls ne prouvent pas qu'un envoi existe.

## Règle appliquée aux données d'établissement

Périmètre : **projets, partenaires, partenariats**.

- Ajout réussi par un utilisateur ÉTABLISSEMENT : une notification interne par compte PRÉSIDENCE actif.
- Modification (y compris contacts ou logo) : aucune nouvelle notification d'ajout.
- Ajout par la Présidence : aucune notification d'ajout d'établissement.
- Aucune soumission manuelle : les anciens événements `projet.soumis`, `partenaire.soumis`, `partenariat.soumis` n'ont plus de listener.
- Nouveau type : `DONNEE_ETABLISSEMENT_AJOUTEE`. Les anciens types `*_SOUMIS` restent en base et lisibles, mais ne sont plus générés.
- Aucun e-mail pour ces ajouts. Pas d'écriture d'historique par le listener. La création métier reste tracée avec son auteur établissement ; l'historique principal Présidence ne présente que les actions dont l'acteur est Présidence.
- Le listener est attendu après l'enregistrement. Un échec de notification est journalisé, ne transforme pas l'ajout en erreur et n'empêche pas les envois aux autres destinataires.

Sources : services des trois modules ; `notifications/listeners/ajout-etablissement.listener.ts` ; `notifications/notifications.service.ts` ; `historique/historique.service.ts`.

## Matrice des événements réellement actifs

| Événement / condition | Notification interne à la Présidence | Autres destinataires / canal | Priorité / répétition |
| --- | --- | --- | --- |
| Ajout d'un projet, partenaire ou partenariat par un établissement | Oui, tous les comptes Présidence actifs | Aucun e-mail ni notification au décideur | Haute ; déduplication usuelle d'un jour |
| Modification de ces données par l'établissement | **Non** | Actualisation SSE des vues autorisées, distincte d'une notification | Aucun événement d'ajout |
| Ancienne soumission manuelle, demande d'autorisation de modification, approbation/rejet | **Non** | Routes historiques HTTP 410 | Aucun listener de soumission |
| Convention signée ou active, non archivée, dont la fin est à moins de 30 jours | Oui, tous les comptes Présidence actifs, y compris si rattachée à un établissement | Comptes Établissement actifs du projet associé, si un projet est renseigné ; pas d'e-mail | Haute ; paliers 30, 15, 7 jours ; déduplication 30 jours par palier/titre |
| Convention non archivée, date de fin dépassée, statut autre que EXPIREE | Oui, lors du passage automatique à EXPIREE | Comptes Établissement actifs du projet associé, si un projet est renseigné ; pas d'e-mail | Haute ; déduplication 30 jours ; plus éligible au passage suivant après mise à jour du statut |
| Projet non archivé en retard, statut hors BROUILLON / TERMINE / EXPIRE | Oui, même pour un projet d'établissement | Comptes Établissement actifs de son établissement ; pas d'e-mail | Haute pour Présidence, moyenne pour établissement ; répétition possible après 7 jours |
| Message reçu depuis le formulaire de contact général, sans établissement destinataire | Oui, comptes Présidence actifs | **E-mail** aux mêmes comptes, en plus de la notification interne | Haute ; traitement événementiel asynchrone |
| Message de contact adressé à un établissement | **Non** | Notification interne et e-mail uniquement aux comptes Établissement actifs concernés | Haute |
| Changement ou réinitialisation de mot de passe d'un compte Présidence | Pas de notification interne | E-mail de sécurité **au seul titulaire du compte**, pas à tous les comptes Présidence | Événement `mot-de-passe-modifie` |
| Modification de mot de passe d'un compte établissement | **Non** | E-mail de sécurité au titulaire uniquement | Pas d'information collective Présidence |

**Les alertes d'échéance/retard ne sont pas des notifications de modification.** Leur comportement est inventorié ici et conservé : elles ne dépendent pas du périmètre du dashboard principal Présidence.

Sources des autres règles :
- `notifications/rules/convention-expiration.rule.ts`
- `notifications/rules/convention-expiree.rule.ts`
- `notifications/rules/projet-retard.rule.ts`
- `notifications/notifications-scheduler.service.ts`
- `messages-contact/listeners/message-contact-recu.listener.ts`
- `auth/listeners/mot-de-passe-modifie.listener.ts`
- `auth/auth.service.ts` et `utilisateurs/utilisateurs.service.ts`

## Événements présents mais sans notification active

- `projet.publie`, `partenaire.publie`, `partenariat.publie` sont émis par les services, **sans listener enregistré** dans le dépôt : ils ne créent actuellement de notification ni pour la Présidence ni pour l'établissement.
- `ACTIVITE_ECHEANCE`, `ACTIVITE_RETARD`, `DOCUMENT_AJOUTE`, `DOCUMENT_MODIFIE`, `CHANGEMENT_STATUT` existent dans l'enum mais aucun producteur de notification actif ne les utilise actuellement. Le fichier `document.listener.ts` est vide.
- Pas de notification automatique détectée pour une création de compte, un archivage, une restauration, un renouvellement ou une modification générale de profil.
- La remise à zéro du mot de passe envoie également le lien de réinitialisation au demandeur ; ce n'est pas une notification collective de supervision.

## Ordonnancement et anti-doublons

- Les trois règles temporelles passent chaque jour à **06:00, fuseau du processus serveur**. Aucun fuseau explicite n'est donné au décorateur Cron ; `TZ_APPLICATION` n'est pas lu par ce scheduler.
- Ordre : expiration prochaine, expiration effective, retard des projets.
- Anti-doublon commun : utilisateur + type + type/ID de référence + **titre** + fenêtre temporelle. Fenêtre par défaut : un jour ; les règles temporelles fournissent leurs propres fenêtres.
- Le palier le plus urgent applicable est retenu : par exemple 10 jours restants déclenche le palier 15, pas le palier 30.
- Aucun réglage de seuil, de fréquence ou de désabonnement aux notifications n’est branché dans les préférences de compte (thème, densité, animations, aide contextuelle uniquement). Les seuils et horaires ci-dessus sont définis dans le code.
- Les notifications appartiennent à un utilisateur : liste, compteur et marquage lu sont filtrés par son identifiant.
- Le transport SSE d'actualisation n'est pas une notification métier : il ne crée aucune ligne Notification ou Historique.

## Points d'attention constatés, non modifiés hors du périmètre demandé

1. **Rattachement des conventions :** les alertes Établissement suivent seulement `convention.projet_id`. Une convention liée uniquement à un partenariat avertit la Présidence, mais pas les établissements du partenariat.
2. **Expiration large :** la règle d'expiration effective peut aussi faire passer un brouillon ou une convention suspendue à EXPIREE si sa date est dépassée. À confirmer fonctionnellement avant de restreindre ces statuts.
3. **Message du palier :** il annonce « dans 15 jours » au palier 15 même s'il reste réellement 10 jours. La valeur décrit le palier et non le nombre exact restant.
4. **Erreur de tâche planifiée :** un seul try/catch englobe les trois règles ; une erreur dans la première empêche les suivantes durant ce passage. Pas de reprise automatique au démarrage ni de file durable observée.
5. **Déduplication concurrente :** lecture puis insertion sans contrainte unique dédiée ; deux processus concurrents peuvent produire un doublon. Changer le titre permet aussi de contourner la déduplication.
6. **Envoi des messages de contact :** un échec dans la récupération des destinataires arrête le traitement ; les erreurs individuelles de notification/e-mail sont journalisées. Aucun mécanisme durable de renvoi observé.

Ces points sont signalés, sans activer de nouveaux envois non demandés.

## Contrôles ajoutés

- E2E : notification d'ajout des trois modules à chaque compte Présidence actif, nouveau type, absence d'envoi après modification et après anciens événements manuels.
- E2E : conservation de l'audit établissement, absence dans l'activité principale Présidence, visibilité des données dans les vues dédiées uniquement.
- E2E : dashboard Présidence inchangé après ajout établissement, y compris conventions, publications et échéancier associés ; lecture globale du décideur conservée.

Migration à déployer : `1794400000000-NotificationAjoutEtablissement` (ajout d'une valeur d'enum, sans suppression des anciennes notifications).
