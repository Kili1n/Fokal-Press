# Relais photos Instagram (Cloudflare Worker)

Pourquoi : l'API InstaGapi refuse les appels depuis un navigateur (pas de CORS) et sa clé ne doit jamais apparaître
dans le code du site. Ce petit relais appelle l'API à la place du navigateur, avec la clé gardée secrète chez Cloudflare.

## Méthode la plus simple : en ligne de commande (wrangler)

Depuis le dossier `worker/` (Node.js requis) :

```
npx wrangler login
npx wrangler deploy
npx wrangler secret put INSTAGAPI_KEY
```

`deploy` affiche l'adresse du Worker ; `secret put` demande la clé (elle n'est écrite nulle part). Puis étape 4 ci-dessous.
Attention : ne pas utiliser « Upload static files » (c'est Cloudflare Pages, un autre produit, qui refuse ce fichier).

## Méthode dans le tableau de bord (une fois, ~5 minutes, gratuit)

1. Compte gratuit sur <https://dash.cloudflare.com> → **Workers & Pages** → **Create** → **Create Worker** → nom : `fokalpress-insta`.
2. **Edit code** : remplacer tout le contenu par celui de `insta-proxy.js`, puis **Deploy**.
3. **Settings → Variables and Secrets → Add** : type **Secret**, nom `INSTAGAPI_KEY`, valeur = ta clé InstaGapi. **Deploy**.
4. Copier l'adresse du Worker (`https://fokalpress-insta.<ton-compte>.workers.dev`) dans `js/globals.js` :
   `const INSTA_PROXY_URL = 'https://fokalpress-insta.<ton-compte>.workers.dev';`
5. Test : ouvrir l'application, enregistrer un pseudo Instagram dans le profil : la photo apparaît.

## Quota

L'offre gratuite d'InstaGapi = **30 requêtes par mois**. Pour les économiser :
- un pseudo déjà demandé reste 30 jours en cache dans le Worker (0 requête) ;
- la photo est réduite puis stockée dans Firestore : elle n'expire plus, il n'y a plus de rafraîchissement ;
- chaque navigateur ne tente au plus qu'une conversion par semaine.

Au-delà d'environ 30 nouveaux pseudos par mois, passer à l'offre Pro (3 000 requêtes par mois).
