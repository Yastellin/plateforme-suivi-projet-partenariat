# Frontend — Plateforme de suivi des projets et partenariats

Interface React 19 + Vite (TypeScript, Tailwind CSS 4) de l'Université de
Fianarantsoa. Elle consomme l'API NestJS du dossier `../backend`.

## Démarrage

```bash
npm install
cp .env.example .env        # /api est relayé vers http://localhost:3000
npm run dev                 # http://localhost:5173
```

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript (`tsc -b`) puis build de production |
| `npm run preview` | Sert le build de production |
| `npm run lint` | Oxlint |
| `npm test` | Tests unitaires Vitest (`tests/`) |
| `npm run test:watch` | Tests en mode surveillance |

## Tests

Les tests unitaires couvrent la logique pure : normalisation des payloads
(`src/lib/payload.ts`) et règles de validation des formulaires
(`src/lib/validators/*.schema.ts`). Ils s'exécutent sans navigateur et sans API.

Les scénarios de bout en bout (contrat HTTP, permissions) sont couverts côté
API par `npm run test:e2e` dans `../backend`.

## Vitrine publique UF

La vitrine utilise exclusivement les endpoints `/api/public/*`. Les projets,
partenaires, coopérations, publications et compteurs proviennent du backend.
Les listes vides et les erreurs réseau sont traitées séparément ; aucun jeu
fictif de remplacement n'est intégré au frontend.

La bannière utilise temporairement la photo locale `public/images/Bureau_presidence_copy.jpeg`.
Pour la remplacer, placer la nouvelle photo validée dans `public/images/` et
définir avant le build :

```env
VITE_UF_HERO_IMAGE=/images/photo-universite-validee.jpg
```

Sans cette variable, la photo du bureau de la présidence est utilisée. Si le fichier est inaccessible,
le fond reste neutre.
Les couvertures et galeries des fiches proviennent des publications autorisées.
Les tokens `uf-*` sont déclarés dans le `@theme static` de `globals.css`, et les
règles de mise en page sont isolées dans `vitrine.css` et le layout public.
La taille racine de 90 % est activée uniquement pendant la visite de la vitrine.

Le panneau de contact envoie les informations au backend ; la référence affichée
et copiée est celle de sa réponse, jamais une valeur créée dans le navigateur.
Les journaux d'action du frontend ne contiennent ni coordonnées ni corps de message.

### Photos adaptées au conteneur

Utiliser `ImageMedia` pour les photos et `LogoMedia` pour les logos. Le composant
occupe par défaut 100 % de la largeur et de la hauteur du cadre, sans dépasser
sa largeur. Les photos utilisent par défaut `object-fit: cover` : elles remplissent
tout le cadre sans déformation ni bandes vides, avec un recadrage si les proportions
diffèrent. Les logos utilisent `contain` et restent entièrement visibles.

Le conteneur définit les dimensions, pas la résolution du fichier téléversé :

```tsx
<div className="aspect-video w-full overflow-hidden">
  <ImageMedia src={urlPhoto} alt="Description de la photo" />
</div>
```

Les classes de dimensions explicites des vignettes restent prioritaires.
Le Hero, les couvertures, les galeries et les aperçus utilisent aussi `cover`.
Le fond de connexion utilise `background-size: cover`.
La vitrine utilise le même principe : le cadre `.uf-media-frame` porte le ratio,
et les légendes restent à l’extérieur de ce cadre, sans être recadrées.
