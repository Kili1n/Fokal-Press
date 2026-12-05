// globals.js
let allMatches        = [];
let searchTeamsList   = [];
let currentlyFiltered = [];
let currentFilters    = { week: "", comp: "all", sport: "all", accredOnly: false, sortBy: "date", search: "", maxDist: 300 };
let userPosition      = null;
let matchToDelete     = null;
let isCalculating     = false;
let myFriends         = [];
let myFriendRequests  = [];
let mySavedFilters    = [];
let unsubUserListener = null;
let manualTeamsData = []; 
let manualCompsData = [];
let editingMatchId = null; 
let deferredPrompt = null;
let mapInstance = null;
let markersLayer = null;
let mapModal = null;
let advancedFilters = null;
let advFiltersBtn = null;
let mainHeader = null;

// Recherche multi-clubs : « compiegne, amiens » = compiegne OU amiens. L'état reste une simple chaîne
// (compatible avec les recherches déjà enregistrées) ; l'URL porte un paramètre search par club.
function parseSearchTerms(value) {
    return String(value || '').split(/[,;]/).map(t => t.trim().toLowerCase()).filter(Boolean);
}
function lastSearchTerm(value) {
    const parts = String(value || '').split(/[,;]/);
    return parts[parts.length - 1].trim();
}

const travelCache = new Map();
const logoCache   = new Map();
const usersCache  = new Map();

let matchStatuses = JSON.parse(localStorage.getItem('matchStatuses') || '{}');
let matchArchives = JSON.parse(localStorage.getItem('matchArchives') || '{}');

// ---- Sécurité : tout texte venant de Firestore (pseudo, nom, photo) est une donnée non fiable ----
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

// Pseudo Instagram valide : lettres minuscules, chiffres, point, underscore (30 caractères max)
function sanitizeInstagram(value) {
    return String(value ?? '').toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30);
}

// Initiale sûre pour un attribut onerror (une seule lettre ou un seul chiffre, sinon "U")
function avatarInitial(name) {
    const ch = Array.from(String(name || '').trim())[0] || '';
    return /^[\p{L}\p{N}]$/u.test(ch) ? ch.toUpperCase() : 'U';
}

// Adresse du relais Cloudflare qui interroge l'API Instagram (InstaGapi) sans exposer la clé. Voir worker/README.md.
// Tant qu'elle est vide, la récupération des photos Instagram est désactivée (on garde photo Google / initiale).
const INSTA_PROXY_URL = 'https://fokalpress-insta.lentzkilian.workers.dev';

// Photo enregistrée en data-URL (réduite, jamais expirée) : c'est le format produit par fetchInstaProfilePic.
function isPersistentAvatar(url) {
    return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(url || ''));
}

// URL d'avatar : uniquement http(s) ou data-URL image, passée par le proxy wsrv.nl sauf si elle y est déjà. Chaîne vide sinon.
function proxiedAvatarUrl(photoURL) {
    const raw = String(photoURL || '').trim();
    if (isPersistentAvatar(raw)) return raw;
    if (!/^https?:\/\//i.test(raw)) return '';
    if (/^https:\/\/(wsrv\.nl|ui-avatars\.com)\//i.test(raw)) return raw;
    return `https://wsrv.nl/?url=${encodeURIComponent(raw)}&maxage=1d`;
}
