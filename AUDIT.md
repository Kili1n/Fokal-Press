# Audit du dashboard Fokal Press — 30 novembre 2026

Périmètre : dépôt `Dashboard_presse` (site statique GitHub Pages : hub `index.html`, `photographes.html`, `app.html` + `js/`, `css/`, `data/matchs.json`, notifications push GitHub Actions, scraper `script/update_matchs.js`).
Méthode : lecture du code, recherche de secrets dans les fichiers suivis **et dans l'historique git**, tests dans un navigateur (bureau et 375 px, console, réseau, DOM), test de l'injection en conditions réelles, test des scripts avec des faux modules.

## À faire en priorité (action de ta part)

| # | Sujet | Pourquoi | Quoi faire |
| :- | :- | :- | :- |
| 1 | **Clé RapidAPI en clair** dans `js/friends.js` (`fetchInstaProfilePic`, en-tête `x-rapidapi-key`, clé `cc89b1…`) | Elle est publique sur le site **et dans l'historique git**. N'importe qui peut consommer ton quota (et ta facture). La retirer du code ne la révoque pas. | **La révoquer / régénérer sur RapidAPI maintenant.** Ensuite choisir : supprimer la fonctionnalité (repli sur l'initiale, déjà géré) ou passer par une Cloud Function Firebase qui garde la clé côté serveur. Sur un hébergement statique, il n'existe pas de moyen de cacher une clé appelée depuis le navigateur. |
| 2 | **Règles Firestore non vérifiables** | Aucun `firestore.rules` dans le dépôt. La config Firebase du site est publique par conception : c'est uniquement les règles qui protègent les données (profils, amis, abonnements push). | Versionner `firestore.rules` dans le dépôt et me les passer : vérifier qu'un utilisateur ne peut lire/écrire que son propre document, que `friendRequests` n'accepte que l'ajout de son propre uid, et que `users` n'est pas listable publiquement. |
| 3 | **Google Analytics sans consentement** | Constaté en test : dès la première visite, requêtes vers `googletagmanager.com` et `region1.google-analytics.com`, sans bandeau. Non conforme CNIL (sauf configuration exemptée, ce qui n'est pas le cas avec Firebase Analytics par défaut). | Décision : soit un bandeau de consentement (Analytics ne démarre qu'après acceptation, `firebase.analytics()` dans `js/app.js` ~l. 556), soit retirer Analytics. J'ai seulement complété `legal.html` (voir plus bas), pas touché au comportement. |
| 4 | **Clé Geoapify publique** (`js/config.js`) | Visible par tous, normal pour une clé navigateur. | La restreindre par domaine (fokalpress.fr) dans la console Geoapify, sinon quiconque peut l'utiliser. |
| 5 | **Adresses e-mail de tiers dans le dépôt public** (`ACCRED_LIST`, `js/config.js` : adresses de contacts de clubs) | Données personnelles de tiers publiées, y compris dans l'historique. L'onglet existe pour permettre les demandes d'accréditation, mais ça pose une question RGPD (droit de retrait mentionné dans `legal.html`). | À toi de juger : garder (adresses professionnelles de clubs), ou déplacer dans Firestore avec lecture réservée aux connectés. |
| 6 | `matchs.json` **n'est pas mis à jour automatiquement** | Dernière mise à jour le 24 nov. (6 jours) ; 33 des 243 matchs sont déjà passés. Le scraper (`script/update_matchs.js`, Puppeteer) ne tourne qu'à la main. | Ajouter un workflow planifié (comme celui du site LNH) : Puppeteer tourne bien sur GitHub Actions. Le garde-fou ajouté plus bas évite qu'une panne n'écrase le fichier. |

## Corrigé dans cet audit (4 commits, rien de poussé)

**Sécurité : XSS stocké (commit `8dd72bd`).** Confirmé en test réel : `getAvatarHTML` laissait une URL de photo `https://wsrv.nl/x.png" onerror="…"` injecter un attribut `onerror` exécutable, et `cleanInstagramInput` renvoyait un pseudo contenant du HTML tel quel. Ces valeurs viennent de Firestore (champ qu'un autre utilisateur peut contrôler : pseudo Instagram d'un ami ou d'une demande d'ami) et étaient insérées en `innerHTML` dans les listes d'amis, pastilles de match, profil et invitations. Une demande d'ami piégée aurait exécuté du code chez la victime.
- Nouveaux utilitaires dans `js/globals.js` : `escapeHtml`, `sanitizeInstagram` (`[a-z0-9._]`, 30 caractères), `avatarInitial`, `proxiedAvatarUrl` (http(s) uniquement).
- Appliqués à tous les points d'insertion de pseudo/photo (friends.js, ui.js). Un balayage final ne trouve plus aucune insertion `${…instagram|displayName|photoURL…}` non protégée.
- Re-testé après correctif : l'attribut `onerror` injecté disparaît, `javascript:…` donne une `src` vide, un pseudo piégé devient `ximgsrcxonerrorwindow.__x2`, un vrai pseudo (`https://www.instagram.com/Kili_1n/?hl=fr` → `kili_1n`) est inchangé.
- Limite : les profils déjà enregistrés avec un pseudo piégé restent en base ; l'affichage les neutralise (échappement à l'insertion), donc pas besoin de nettoyer.

**Notifications push (commit `2164c2d`).** `send-notifs.js` : (1) un seul abonnement corrompu faisait planter tout l'envoi du jour pour tous les utilisateurs (`JSON.parse` hors `try`) ; (2) les abonnements expirés (404/410) n'étaient jamais supprimés ; (3) l'envoi n'était pas attendu ; (4) le clic sur la notification ouvrait `fokalpress.fr`, donc le nouveau hub et non l'appli ; (5) échec fatal sans code de sortie. Corrigé, testé avec de faux modules Firebase/web-push : abonnement corrompu ignoré, expiré supprimé, normal envoyé. Workflow : Node 18 (fin de vie) → 20, `checkout`/`setup-node` v3 → v4, commentaire d'horaire faux corrigé (le cron `0 9` est à 09:00 UTC).

**Scraper (commit `2164c2d`).** `update_matchs.js` réécrivait `data/matchs.json` quoi qu'il arrive : un site en panne ou un sélecteur cassé aurait vidé l'application. Garde-fou ajouté : si le nouveau fichier contient moins de la moitié des matchs de l'ancien, il n'est pas écrit et le script sort en erreur. Les erreurs non gérées font aussi échouer le script (code ≠ 0). Non exécuté pour de vrai (il interroge ~100 sites en direct).

**PWA.** `manifest.json` : `id`, `scope`, `lang`, `description` ajoutés ; les deux icônes pointaient sur le même fichier déclaré 192 et 512 px, alors qu'il fait 1024 px.

**Accessibilité, mentions légales (dernier commit).** 421 images sans `alt` → 0 (logos et avatars décoratifs `alt=""`, avatar du compte « Mon profil »). 16 boutons sans nom (tous les boutons de fermeture de modales et le menu) et 6 champs sans étiquette (filtres, curseur de distance, date et heure d'un match manuel) : `aria-label` ajoutés.

**RGPD / mentions légales.** `legal.html`, section 4 : liste factuelle des services tiers réellement contactés (Firebase Analytics, Google Fonts/Identity, cdnjs, unpkg, OpenStreetMap, Geoapify, Open-Meteo, wsrv.nl, RapidAPI, sites de clubs pour les logos). Le texte décrit l'existant ; il n'annonce pas de bandeau de consentement qui n'existe pas.

## Constats non corrigés (par gravité)

**Moyen**
- ~120 usages de `innerHTML` au total (app.js 36, friends.js 37, ui.js 25, filters.js 12, history.js 8). Les champs utilisateur sont maintenant protégés, mais l'architecture (gabarits HTML en chaînes) reste fragile : toute future donnée externe ajoutée sans `escapeHtml` rouvre la faille. Un passage à `textContent` / éléments DOM serait le vrai remède, à planifier.
- **Aucun `Content-Security-Policy`** (GitHub Pages ne permet pas d'en-têtes ; une balise `<meta http-equiv>` est possible mais le code est plein de `onclick=` / `onerror=` en ligne, il faudrait `'unsafe-inline'`, ce qui limite l'intérêt).
- **Pas de SRI** sur html2canvas, Font Awesome (cdnjs) et les scripts Firebase (gstatic). Leaflet en a une. Un CDN compromis exécuterait du code dans l'appli authentifiée.
- **Notification « demande d'ami » envoyée chaque jour** tant que la demande n'est pas traitée (`send-notifs.js`, bloc 4) : relance quotidienne sans limite.
- Dates des notifications calculées en **UTC** (`toISOString`) alors que les matchs sont en heure de Paris : décalage possible d'un jour pour un match tôt le matin ou tard le soir.
- `update_matchs.js` : `scrapeLNB` est exécuté mais son résultat n'entre pas dans le fichier ; heures basket décalées par un `hours+2` en dur (faux à l'heure d'hiver / selon le fuseau de la machine) ; dates construites en heure locale du serveur (en UTC sur GitHub Actions les horaires seraient décalés d'une à deux heures).

**Performance** (mesures navigateur, test local)
- 180 requêtes, **~10,7 Mo** transférés, ~9 450 nœuds DOM, chargement complet 4,2 s ; DOMContentLoaded 0,4 s.
- **~35 hôtes tiers** dont ~25 sites de clubs pour les logos : lent, fragile (les logos de ASPTT Mulhouse, Neuilly-Marne, Torcy, Bully-les-Mines, Nantes, Vierzon, etc. échouent au chargement, d'où ~70 avertissements console) et transmet l'IP du visiteur à chacun. Remède durable : copier les logos dans `data/logos/` (sources déjà connues dans `config.js`).
- Aucune image en `loading="lazy"` ; la liste affiche tout d'un coup. Les captures de la page photographes pèsent 0,2 à 1,1 Mo (`screen_maps.png` 1,08 Mo) : passer en WebP ou JPEG divise par 3 à 5.
- `sw.js` ne sert qu'aux notifications push : pas de mise en cache ni de mode hors-ligne, alors que le site est déclaré PWA installable.

**Accessibilité / SEO**
- Aucun `<h1>` dans `app.html` (le titre « Fokal Press » est un `div`).
- Cibles tactiles : de nombreux boutons font moins de 32 px de côté sur mobile (recommandation 44 px).
- Pas de contraste vérifié (non mesuré, thème clair/sombre à passer à un outil dédié).
- `app.html` : `canonical` correct (`/app.html`), `robots` ok. Le hub `index.html` et `photographes.html` ont leur propre titre, description et JSON-LD.

**Faible**
- `.gitignore` ne contient que `node_modules/` ; un dossier `.dist` non suivi traîne ; `data/package-lock.json` en double du lockfile racine.
- `package.json` : `"main": "update_matchs.js"` pointe vers un chemin inexistant (le script est dans `script/`), description en Markdown brut.
- `matchs.json` : 241 matchs sur 243 ont `location: "N/A"` et 1 a `round: "N/A"` (la salle n'est donc quasiment jamais renseignée par le scraper). Aucun doublon, aucun match domicile = extérieur. Les dates `date` sont des chaînes françaises ; `isoDate` est la seule date exploitable.
- Lien « accueil » de `app.html` → `index.html` (désormais le hub, accepté).

## Vérifié et sans problème
- **Secrets** : aucun fichier de compte de service, jeton GitHub (`ghp_`), clé privée ou `.env` dans les fichiers suivis ni dans l'historique (hormis la clé RapidAPI ci-dessus). Les secrets Firebase/VAPID du workflow sont bien lus depuis les secrets GitHub.
- **Navigateur** : `app.html` se charge sans erreur JavaScript (seules erreurs console : logos tiers qui échouent, 403 d'un service tiers et messages de Google Sign-In/FedCM sans compte connecté) ; aucun débordement horizontal à 375 px ; la liste des matchs s'affiche (243 matchs).
- `node --check` passe sur tous les JS modifiés.

## Limites de cet audit
- **Aucun test connecté** : la connexion Google/Firebase n'est pas utilisable ici, donc ni amis, ni accréditations, ni paramètres, ni envoi réel de notification n'ont été exercés. Le correctif XSS est testé sur les fonctions de rendu, pas sur un vrai flux d'amitié.
- Règles Firestore, console Firebase, quotas RapidAPI/Geoapify : inaccessibles.
- `update_matchs.js` non lancé (sites en direct).
- Contrastes de couleurs, lecteurs d'écran, navigation clavier complète : non testés.
- Les mesures de performance viennent d'un serveur local, pas de GitHub Pages ; l'ordre de grandeur (nombre de requêtes, poids, hôtes tiers) reste valable, pas les temps.
