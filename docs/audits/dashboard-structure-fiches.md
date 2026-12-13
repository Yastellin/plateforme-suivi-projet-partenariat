# Audit — Dashboard structuré des fiches

## Périmètre et résultat

Les fiches internes Projet, Partenaire, Partenariat et Convention partagent `DetailPageLayout`, leurs blocs thématiques `DetailBlock` et leurs valeurs `DetailField`. Les cartes utilisent une bordure neutre uniforme, les classes `ds-card`, le fond blanc/gris sombre et les titres/labels émeraude demandés. Aucun `border-t-4` ou liseré vert supérieur n'est ajouté.

### 1. Fil d'Ariane sticky

- Wrapper avec les classes demandées : `sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm py-4 px-4 md:px-8 border-b border-gray-200 dark:border-gray-800`.
- Implantation dans le `main` réellement défilant du layout interne (`router.tsx`), pas dans un petit parent empêchant le sticky.
- Les espacements du contenu ont été déplacés autour de l'Outlet pour que le fil se fixe au bord du main sans bande vide. La topbar demeure à l'extérieur de cette zone.
- Les pages publiques ne sont pas modifiées.

### 2. Blocs thématiques

| Fiche | Blocs métier |
| --- | --- |
| Projet | Informations générales ; Financement ; Période ; Porteur du projet ; Relations du projet |
| Partenaire | Informations générales ; Profil du partenaire ; Coordonnées ; Identité visuelle ; Contacts |
| Partenariat | Informations générales ; Période ; Établissements concernés ; Partenaires concernés ; Suivi |
| Convention | Informations générales ; Période (dont signature) ; Rattachements |

- Projet : Financement et Période côte à côte à partir de `md` ; budget en `text-2xl font-bold text-emerald-600`, y compris la valeur zéro.
- Porteur : la relation métier API reste utilisée, sans la confondre avec un utilisateur créateur.
- Les libellés et compléments métier des rattachements de convention sont conservés.
- Aucune carte fictive Financement ou Porteur n'est créée sur les entités qui ne possèdent pas ces attributs.
- Le contrat API Projet ne possède toujours pas de champ description. Le bloc affiche donc « – » pour cet emplacement demandé, sans inventer de texte ni réutiliser la description publique d'une publication.

### 3. Suppression des informations système

Les quatre fiches n'affichent plus les identifiants, dates de création/modification, compteurs techniques de renouvellement ni bloc « Informations système ». Les UUID des relations ne servent plus de valeur de remplacement lorsqu'un nom est indisponible. La transmission du partenariat est un état métier textuel, pas un horodatage technique.

Les dates de début, fin et signature restent présentes : ce sont les dates métier demandées. Les identifiants restent utilisés en interne pour les liens, clés React et appels API, sans apparaître comme données de fiche. Aucune donnée n'est supprimée du backend.

### 4. Documents

- `SectionDocumentsEntite` accepte les cinq types de rattachement et place en haut « Téléverser un nouveau document », puis la dropzone grise, puis une séparation avec marge/padding et « Documents existants (X) ».
- Le compteur est calculé dans la liste à partir des documents réellement reçus ; aucun faux zéro pendant le chargement ou l'erreur et aucun appel supplémentaire dans le parent.
- `ActionsDocument` centralise les quatre actions et leurs modales/callbacks : Pencil/info, UploadCloud/info, Download/info, Trash2/dangerGhost.
- Cette barre est utilisée dans les listes rattachées, la liste globale Documents et la liste des versions. Les anciennes versions archivées restent uniquement téléchargeables.
- Crayon/nouvelle version désormais activés pour les comptes autorisés sur Convention et Partenariat ; cohérence également appliquée aux documents de Cotutelle et à l'édition de Projet. Le composant historique d'onglets Projet réutilise la section partagée pour éviter un double titre.
- Les mutations restent réservées à la Présidence et aux contextes explicitement modifiables. Les restrictions d'origine sur les quatre fiches, la confirmation destructive, le verrou anti-double suppression, les erreurs serveur et l'invalidation TanStack Query sont conservés. Le backend reste le contrôle final d'accès et de propriété.
- Renommage et nouvelle version utilisent les hooks existants ; la nouvelle version conserve nom, type et rattachement pour que le serveur archive la version précédente. Aucun changement d'endpoint.

### 5. Colonne latérale

Les cartes « Statut & Publication » et « Actions » sont centralisées dans `DetailPageLayout` et utilisent aussi les bordures neutres. Les badges de statut restent non cliquables. Boutons Primary/Secondary/Danger et autorisations existantes conservés.

Limites fonctionnelles respectées :
- Projet : Publier, Voir la page publique, Gérer la publication selon statut et autorisations.
- Partenaire et Partenariat : mise en vitrine/page publique existantes ; pas de lien « Gérer la publication » vers un éditeur inexistant.
- Convention : pas de publication/page publique disponible dans l'application ; aucune fonctionnalité fictive ajoutée.
- Renouveler/Archiver apparaissent uniquement lorsque les règles métier le permettent.

### 6. Valeurs absentes

Les champs des quatre fiches utilisent un tiret « – » discret pour `null`, `undefined`, chaîne vide ou blanche. Zéro n'est pas considéré vide. Les autres modules (Établissement, Cotutelle hors section documentaire) ne sont pas refondus.

## Validation

- `npm --prefix frontend test` : **636 tests réussis / 86 fichiers** (612 / 84 avant cette tâche).
- `npm --prefix frontend run build` : succès TypeScript/Vite.
- `npm --prefix frontend run lint` : **0 erreur / 21 avertissements**, niveau inchangé.
- `git diff --check` : succès.
- Tests adaptés aux nouveaux critères : suppression de traçabilité au lieu d'exiger sa présence ; tirets au lieu de « Non renseigné » ; blocs thématiques au lieu d'une seule carte ; ordre Télécharger puis Supprimer. Les vérifications des droits et confirmations restent actives.
- Nouveaux tests : absence d'UUID/dates techniques sur les quatre composants, cartes neutres, valeurs vides, budget zéro, structure sticky, quatre actions/variantes/icônes, vraie modale de renommage, payload nouvelle version sur les quatre entités, lecture seule et archives.
- Chromium : sticky mesuré à `top: 58px`, exactement le bord supérieur du main (topbar extérieure de 58px), après 500px de scroll ; z-index 50 ; ouverture de la modale réelle de renommage ; largeur du document et du main de 390px pour une fenêtre de 390px ; aucune erreur JavaScript.
- Captures réelles du frontend avec données/API de démonstration interceptées, pas une validation de bout en bout contre une base réelle. Modes clair et sombre vérifiés visuellement.
- Backend et schéma de données non modifiés.

## Aperçus

![Projet — dashboard structuré](captures/dashboard-projet-structure.png)

![Documents — ajout distinct de la liste et quatre actions](captures/dashboard-documents-actions.png)

![Projet — mode sombre](captures/dashboard-projet-sombre.png)

## Fichiers modifiés et ajoutés
- `docs/audits/captures/dashboard-documents-actions.png`
- `docs/audits/captures/dashboard-projet-sombre.png`
- `docs/audits/captures/dashboard-projet-structure.png`
- `docs/audits/dashboard-structure-fiches.md`
- `frontend/src/components/shared/DetailBlock.tsx`
- `frontend/src/components/shared/DetailPageLayout.tsx`
- `frontend/src/features/conventions/components/ConventionInformations.tsx`
- `frontend/src/features/conventions/pages/ConventionDetailPage.tsx`
- `frontend/src/features/cotutelles/pages/CotutelleDetailPage.tsx`
- `frontend/src/features/documents/components/ActionsDocument.tsx`
- `frontend/src/features/documents/components/DocumentDropzone.tsx`
- `frontend/src/features/documents/components/DocumentVersionsListe.tsx`
- `frontend/src/features/documents/components/ListeDocumentsEntite.tsx`
- `frontend/src/features/documents/components/SectionDocumentsEntite.tsx`
- `frontend/src/features/documents/pages/DocumentsListePage.tsx`
- `frontend/src/features/partenaires/components/ContactsSection.tsx`
- `frontend/src/features/partenaires/components/PartenaireCoordonnees.tsx`
- `frontend/src/features/partenaires/components/PartenaireInformations.tsx`
- `frontend/src/features/partenaires/pages/PartenaireDetailPage.tsx`
- `frontend/src/features/partenariats/components/PartenariatInformations.tsx`
- `frontend/src/features/partenariats/pages/PartenariatDetailPage.tsx`
- `frontend/src/features/projets/components/ProjetInformations.tsx`
- `frontend/src/features/projets/components/ProjetOngletsFiche.tsx`
- `frontend/src/features/projets/pages/ProjetDetailPage.tsx`
- `frontend/src/features/projets/pages/ProjetEditPage.tsx`
- `frontend/src/router.tsx`
- `frontend/tests/actions-documentaires.test.tsx`
- `frontend/tests/convention-detail.test.tsx`
- `frontend/tests/dashboard-structure.test.tsx`
- `frontend/tests/details-attributs.test.tsx`
- `frontend/tests/documents-suppression.test.tsx`
- `frontend/tests/partenaire-detail-layout.test.tsx`
- `frontend/tests/projet-detail.test.tsx`
