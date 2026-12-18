# SexQuébec — Site swipe (Next.js)

Site de rencontres pour la **Québec**, avec un **swipe** façon Tinder sur la page d'accueil.
L'internaute peut **filtrer** les profils par **genre**, par **ville** et par **tranche d'âge** : il ne voit que les profils qui correspondent.

Le contenu (profils, villes, catégories, blog, réglages et tous les textes) se gère dans le **Studio Sanity** (dépôt `sexquebec-swipe-backend`).

## Fonctions

- **Accueil** : swipe (← passer, → voir le profil, ↑ discuter) + filtres « Je veux voir » (femmes par défaut), « Ville », « Âge min » et « Âge max ».
- **Annonces** : tous les profils, avec filtres par ville et par catégorie, et recherche.
- **Villes** : la liste des villes avec le nombre de profils.
- **Catégories**, **Tags**, **Blog**, **Profil** (page détaillée), **Informations légales**, **Conditions**, **Confidentialité** (Loi 25, Québec).
- Email de déverrouillage (leads) enregistré dans Sanity.

## Installation en local

```bash
cp .env.example .env.local
```

Mettez l'ID du projet Sanity dans `.env.local`, puis :

```bash
npm install
npm run dev
```

Le site est sur http://localhost:3000.

## Mise en ligne (GitHub + Netlify)

1. Créez un dépôt GitHub vide (par exemple `sexquebec-swipe-frontend`) et envoyez le contenu de ce dossier à la racine.
2. Sur **netlify.com** : **Add new site → Import from Git**, choisissez le dépôt.
3. **Build settings** : Build command `npm run build` (déjà dans `netlify.toml`), **Publish directory** `.next`.
4. **Environment variables** (Site configuration → Environment variables) :

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | votre Project ID Sanity |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `NEXT_PUBLIC_SITE_URL` | l'adresse Netlify (puis `https://sexquebec.com`) |
| `SANITY_API_TOKEN` | jeton Sanity Editor, en **Secret** |

5. **Deploys → Clear cache and deploy site**.

Dans Sanity (sanity.io/manage), ajoutez l'URL Netlify et `https://sexquebec.com` dans **API → CORS origins**.

## Structure

- `app/page.tsx` : accueil (charge les profils, les villes et les réglages).
- `components/SwipeHome.tsx` : filtres + logique de sélection des profils.
- `components/SwipeDeck.tsx` : le swipe (souris, tactile, boutons et flèches du clavier).
- `lib/sanity.ts` : requêtes Sanity. `lib/texts.ts` et `lib/texts-defaults.ts` : tous les textes.
- `lib/legal-defaults.json` : textes par défaut des pages légales (remplaçables dans Sanity).
