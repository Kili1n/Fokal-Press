const puppeteer = require('puppeteer');
const fs = require('fs');

// --- CONFIGURATION ---
const FOOTBALL_URLS = [
    { name: "AFC COMPIEGNE", url: 'https://epreuves.fff.fr/competition/club/542781-a-f-c-compiegne/equipe/2026_22206_U17_5/saison'},
    { name: "AFC COMPIEGNE", url: 'https://epreuves.fff.fr/competition/club/542781-a-f-c-compiegne/equipe/2026_22206_SEM_1/saison'},
    { name: "FC VERSAILLES 78", url: 'https://epreuves.fff.fr/competition/club/500650-versailles-78-fc/equipe/2026_656_SEM_2/saison' },
    { name: "FC VERSAILLES 78", url: 'https://epreuves.fff.fr/competition/club/500650-versailles-78-fc-2/equipe/2026_656_SEM_4/saison' },
    { name: "FC VERSAILLES 78", url: 'https://epreuves.fff.fr/competition/club/500650-versailles-78-fc/equipe/2026_656_U19_1/saison' },
    { name: "FC VERSAILLES 78", url: 'https://epreuves.fff.fr/competition/club/500650-versailles-78-fc/equipe/2026_656_U17_3/saison' },
    { name: "RACING CLUB FRANCE", url: 'https://epreuves.fff.fr/competition/club/539013-racing-club-france/equipe/2026_19429_SEM_2/saison' },
    { name: "RACING CLUB FRANCE", url: 'https://epreuves.fff.fr/competition/club/539013-racing-club-france/equipe/2026_19429_U19_1/saison' },
    { name: "RACING CLUB FRANCE", url: 'https://epreuves.fff.fr/competition/club/539013-racing-club-france/equipe/2026_19429_U17_3/saison' },
    { name: "US LE PAYS DU VALOIS", url: 'https://epreuves.fff.fr/competition/club/560836-le-pays-du-valois-us/equipe/2026_199020_SEM_1/saison' },
    { name: "AMIENS SC", url: 'https://epreuves.fff.fr/competition/club/500240-amiens-scf/equipe/2026_358_SEM_4/saison' },
    { name: "QUEVILLY ROUEN METROPOLE", url: 'https://epreuves.fff.fr/competition/club/531562-qrm/equipe/2026_14293_SEM_1/saison' },
    { name: "QUEVILLY ROUEN METROPOLE", url: 'https://epreuves.fff.fr/competition/club/531562-quevilly-rm/equipe/2026_14293_U19_4/saison' },
    { name: "QUEVILLY ROUEN METROPOLE", url: 'https://epreuves.fff.fr/competition/club/531562-quevilly-rm/equipe/2026_14293_U17_13/saison' },
    { name: "U.S. ORLEANS LOIRET", url: 'https://epreuves.fff.fr/competition/club/504891-us-orleans-45/equipe/2026_2421_SEM_1/saison' },
    { name: "U.S. ORLEANS LOIRET", url: 'https://epreuves.fff.fr/competition/club/504891-us-orleans-loiret/equipe/2026_2421_U19_2/saison' },
    { name: "FC ROUEN", url: 'https://epreuves.fff.fr/competition/club/500037-fc-rouen-1899/equipe/2026_184_SEM_1/saison' },
    { name: "FC ROUEN", url: 'https://epreuves.fff.fr/competition/club/500037-fc-rouen-1899/equipe/2026_184_U19_4/saison' },
    { name: "FC SAINT PRYVE ST HILAIRE", url: 'https://epreuves.fff.fr/competition/club/548861-st-pryve-st-hilaire/equipe/2026_25783_SEM_1/saison' },
    { name: "ST MAUR LUSITANOS", url: 'https://epreuves.fff.fr/competition/club/526258-st-maur-lusitanos/equipe/2026_10744_SEM_2/saison' },
    { name: "US CRETEIL", url: 'https://epreuves.fff.fr/competition/club/500689-creteil-f/equipe/2026_667_SEM_2/saison' },
    { name: "FC CHAMBLY OISE", url: 'https://epreuves.fff.fr/competition/club/536772-chambly-oise-fc/equipe/2026_17767_SEM_1/saison' },
    { name: "US CHANTILLY", url: 'https://epreuves.fff.fr/competition/club/500260-chantilly-us/equipe/2026_374_SEM_1/saison' },
    { name: "FC FLEURY 91", url: 'https://epreuves.fff.fr/competition/club/524861-fc-fleury-91/equipe/2026_9753_SEM_2/saison' },
    { name: "FC FLEURY 91", url: 'https://epreuves.fff.fr/competition/club/524861-fc-fleury-91/equipe/2026_9753_U18F_4/saison' },
    { name: "FC FLEURY 91", url: 'https://epreuves.fff.fr/competition/club/524861-fc-fleury-91/equipe/2026_9753_SEF_3/saison' },
    { name: "PARIS 13 ATLETICO", url: 'https://epreuves.fff.fr/competition/club/523264-paris-13-atletico/equipe/2026_8738_SEM_2/saison' },
    { name: "C'CHARTRES FOOTBALL", url: 'https://epreuves.fff.fr/competition/club/582560-c-chartres-f/equipe/2026_191772_SEM_1/saison' },
    { name: "C'CHARTRES FOOTBALL", url: 'https://epreuves.fff.fr/competition/club/582560-c-chartres-f/equipe/2026_191772_U19_2/saison' },
    { name: "RED STAR", url: 'https://epreuves.fff.fr/competition/club/500002-red-star-fc-2/equipe/2026_154_SEM_3/saison' },
    { name: "RED STAR", url: 'https://epreuves.fff.fr/competition/club/500002-red-star-fc/equipe/2026_154_U17_4/saison' },
    { name: "OLYMPIQUE SAINT QUENTIN", url: 'https://epreuves.fff.fr/competition/club/500164-st-quentin-o/equipe/2026_295_SEM_1/saison' },
    { name: "LILLE LOSC", url: 'https://epreuves.fff.fr/competition/club/500054-losc-lille-2/equipe/2026_199_SEM_8/saison' },
    { name: "AS ST OUEN L'AUMONE", url: 'https://epreuves.fff.fr/competition/club/518488-st-ouen-l-aumone-as/equipe/2026_5883_SEM_2/saison' },
    { name: "JA DRANCY", url: 'https://epreuves.fff.fr/competition/club/523259-ja-drancy/equipe/2026_8734_SEM_2/saison' }, 
    { name: "JA DRANCY", url: 'https://epreuves.fff.fr/competition/club/523259-ja-drancy/equipe/2026_8734_U17_3/saison' }, 
    { name: "US TORCY", url: 'https://epreuves.fff.fr/competition/club/511876-us-torcy-pvm/equipe/2026_3896_SEM_2/saison' }, 
    { name: "FCM AUBERVILLIERS", url: 'https://epreuves.fff.fr/competition/club/527078-aubervilliers-fcm/equipe/2026_11270_SEM_2/saison' },
    { name: "JEUNES AUBERVILLIERS", url: 'https://epreuves.fff.fr/competition/club/544051-jeunes-aubervilliers/equipe/2026_22369_U17_2/saison' },
    { name: "IVRY US", url: 'https://epreuves.fff.fr/competition/club/523411-us-ivry-football/equipe/2026_8835_SEM_2/saison' },
    { name: "NEUILLY MARNE S.F.C.", url: 'https://epreuves.fff.fr/competition/club/508884-neuilly-marne-s-f-c/equipe/2026_3359_SEM_1/saison' },
    { name: "PARIS FC", url: 'https://epreuves.fff.fr/competition/club/500568-paris-fc-2/equipe/2026_616_SEM_4/saison' },
    { name: "PARIS FC", url: 'https://epreuves.fff.fr/competition/club/500568-paris-fc/equipe/2026_616_SEF_2/saison' },
    { name: "PARIS FC", url: 'https://epreuves.fff.fr/competition/club/500568-paris-fc/equipe/2026_616_U19_6/saison' },
    { name: "PARIS FC", url: 'https://epreuves.fff.fr/competition/club/500568-paris-fc/equipe/2026_616_U18F_5/saison' },
    { name: "PARIS FC", url: 'https://epreuves.fff.fr/competition/club/500568-paris-fc/equipe/2026_616_U17_7/saison' },
    { name: "CS BRETIGNY", url: 'https://epreuves.fff.fr/competition/club/500217-bretigny-fcs/equipe/2026_343_SEM_2/saison' },
    { name: "ESA LINAS MONTLHERY", url: 'https://epreuves.fff.fr/competition/club/518884-linas-montlhery-esa/equipe/2026_6071_SEM_2/saison' },
    { name: "LE MANS FC", url: 'https://epreuves.fff.fr/competition/club/537103-le-mans-fc-2/equipe/2026_18056_SEM_15/saison' },
    { name: "LE MANS FC", url: 'https://epreuves.fff.fr/competition/club/537103-le-mans-fc/equipe/2026_18056_U18F_2/saison' },
    { name: "LE MANS FC", url: 'https://epreuves.fff.fr/competition/club/537103-le-mans-fc/equipe/2026_18056_SEF_3/saison' },
    { name: "PARIS SAINT-GERMAIN", url: 'https://epreuves.fff.fr/competition/club/500247-paris-saint-germain/equipe/2026_364_SEF_3/saison' },
    { name: "PARIS SAINT-GERMAIN", url: 'https://epreuves.fff.fr/competition/club/500247-paris-saint-germain-fc/equipe/2026_364_SEM_2/saison' },
    { name: "PARIS SAINT-GERMAIN", url: 'https://epreuves.fff.fr/competition/club/500247-paris-saint-germain/equipe/2026_364_U19_1/saison' },
    { name: "PARIS SAINT-GERMAIN", url: 'https://epreuves.fff.fr/competition/club/500247-paris-saint-germain/equipe/2026_364_U18F_4/saison' },
    { name: "PARIS SAINT-GERMAIN", url: 'https://epreuves.fff.fr/competition/club/500247-paris-saint-germain/equipe/2026_364_U17_5/saison' },
    { name: "AMIENS SC", url: 'https://epreuves.fff.fr/competition/club/500240-amiens-sc/equipe/2026_358_U19_2/saison' },
    { name: "SARCELLES AAS", url: 'https://epreuves.fff.fr/competition/club/500695-aas-sarcelles/equipe/2026_670_U18F_3/saison' },
    { name: "SARCELLES AAS", url: 'https://epreuves.fff.fr/competition/club/500695-aas-sarcelles/equipe/2026_670_U17_5/saison' },
    { name: "FC MONTROUGE 92", url: 'https://epreuves.fff.fr/competition/club/550679-montrouge-fc-92/equipe/2026_105489_U17_3/saison' },
    { name: "FC MANTOIS 78", url: 'https://epreuves.fff.fr/competition/club/544913-mantois-78-fc/equipe/2026_23013_U17_3/saison' },
    { name: "CS MAINVILLIERS", url: 'https://epreuves.fff.fr/competition/club/516125-cs-mainvilliers/equipe/2026_4969_U17_3/saison' },
    { name: "EVREUX FC", url: 'https://epreuves.fff.fr/competition/club/554350-evreux-fc-27/equipe/2026_152041_U17_10/saison' },
    { name: "CS BRETIGNY", url: 'https://epreuves.fff.fr/competition/club/500217-cs-bretigny-football/equipe/2026_343_U17_3/saison' },
    { name: "FC MONTFERMEIL", url: 'https://epreuves.fff.fr/competition/club/548635-montfermeil-fc/equipe/2026_25590_U17_3/saison' },
    { name: "NANTERRE ES", url: 'https://epreuves.fff.fr/competition/club/500561-nanterre-es/equipe/2026_612_U17_2/saison' },
    { name: "THIONVILLE LUSITANOS", url: 'https://epreuves.fff.fr/competition/club/541471-thionville-lusitanos/equipe/2026_21305_U17_4/saison' },
    { name: "JOINVILLE R.C", url: 'https://epreuves.fff.fr/competition/club/537053-rc-joinville/equipe/2026_18023_U17_9/saison' },
    { name: "AS BEAUVAIS OISE", url: 'https://epreuves.fff.fr/competition/club/500108-beauvais-oise-as/equipe/2026_244_SEM_1/saison' },
    { name: "FC SAINTE GENEVIEVE", url: 'https://epreuves.fff.fr/competition/club/500710-sainte-genevieve-football-club/equipe/2026_675_SEM_2/saison' },
];

const BASKET_URLS = [
    { name: "C'CHARTRES METROPOLE BASKET", url: 'https://competitions.ffbb.com/ligues/cvl/comites/0028/clubs/cvl0028005/equipes/200000005334729' },
    { name: "C'CHARTRES METROPOLE BASKET", url: 'https://competitions.ffbb.com/ligues/cvl/comites/0028/clubs/cvl0028004/equipes/200000005334526' },
    { name: "POLE FRANCE BASKET", url: 'https://competitions.ffbb.com/ligues/idf/comites/0075/clubs/idf0075083/equipes/200000005334745' },
    { name: "POLE FRANCE BASKET", url: 'https://competitions.ffbb.com/ligues/idf/comites/0075/clubs/idf0075083/equipes/200000005334528' },
    { name: "VAL DE SEINE BASKET", url: 'https://competitions.ffbb.com/ligues/idf/comites/0092/clubs/idf0092056/equipes/200000005334545' },
    { name: "NANTERRE 92", url: 'https://competitions.ffbb.com/ligues/idf/comites/0092/clubs/idf0092031/equipes/200000005367092' },
    { name: "NANTERRE 92", url: 'https://competitions.ffbb.com/ligues/idf/comites/0092/clubs/idf0092031/equipes/200000005368245' },
    { name: "PARIS BASKETBALL", url: 'https://competitions.ffbb.com/ligues/idf/comites/0075/clubs/idf0075077/equipes/200000005368246' },
    { name: "PARIS BASKETBALL", url: 'https://competitions.ffbb.com/ligues/idf/comites/0075/clubs/idf0075077/equipes/200000005367093' },
    { name: "SAINT QUENTIN BASKET BALL", url: 'https://competitions.ffbb.com/ligues/hdf/comites/0002/clubs/hdf0002018/equipes/200000005368249' },
    { name: "SAINT QUENTIN BASKET BALL", url: 'https://competitions.ffbb.com/ligues/hdf/comites/0002/clubs/hdf0002018/equipes/200000005367096' },
    { name: "ALM EVREUX BASKET", url: 'https://competitions.ffbb.com/ligues/nor/comites/0027/clubs/nor0027002/equipes/200000005368356' },
    { name: "LEVALLOIS METROPOLITANS", url: 'https://competitions.ffbb.com/ligues/idf/comites/0092/clubs/idf0092051/equipes/200000005368362' }
];

const HANDBALL_URLS = [
    { name: "PARIS 92", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/ligue-butagaz-energie-2026-2027-30618/equipe-2118505/' },
    { name: "STELLA SAINT-MAUR HANDBALL", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/ligue-butagaz-energie-2026-2027-30618/equipe-2118508/' },
    { name: "PARIS SAINT-GERMAIN HANDBALL", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/daikin-starligue-2026-27-32372/equipe-2119699/' },
    { name: "PARIS SAINT-GERMAIN HANDBALL", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/nationale-1-masculine-2026-2027-32469/equipe-2121445/' },
    { name: "C'CHARTRES METROPOLE HANDBALL", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/daikin-starligue-2026-27-32372/equipe-2119693/' },
    { name: "SARAN LOIRET", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/daikin-starligue-2026-27-32372/equipe-2119701/' },
    { name: "SARAN LOIRET", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/nationale-1-masculine-2026-2027-32469/equipe-2121439/' },
    { name: "TREMBLAY-EN-FRANCE", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/daikin-starligue-2026-27-32372/equipe-2119704/' },
    { name: "TREMBLAY-EN-FRANCE", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/nationale-1-masculine-2026-2027-32469/equipe-2121447/' },
    { name: "ELITE VAL D'OISE", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/proligue-2026-27-32243/equipe-2118167/' },
    { name: "US CRETEIL", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/proligue-2026-27-32243/equipe-2118164/' },
    { name: "US IVRY", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/proligue-2026-27-32243/equipe-2118170/' },
    { name: "PONTAULT-COMBAULT", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/proligue-2026-27-32243/equipe-2118173/' },
    { name: "MASSY ESSONNE", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/proligue-2026-27-32243/equipe-2118171/' },
    { name: "SAINT CYR", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/nationale-1-masculine-2026-2027-32469/equipe-2121438/' },
    { name: "AC BOULOGNE-BILLANCOURT", url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/nationale-1-masculine-2026-2027-32469/equipe-2121446/' }
];

// Coupe de France masculine : une seule page "compétition" (la phase en cours, avec tous ses matchs).
// On y garde les matchs à domicile des clubs suivis ; "keys" = fragments du nom affiché par la FFHB (sans accents ni espaces).
const HANDBALL_CUP = {
    url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/coupe-de-france/coupe-de-france-caisse-d-epargne-nationale-masculine-2026-2027-30617/',
    clubs: [
        { name: "C'CHARTRES METROPOLE HANDBALL", keys: ["CHARTRESMETROPOLE"] },
        { name: "PARIS SAINT-GERMAIN HANDBALL", keys: ["PARISSAINTGERMAIN"] },
        { name: "SARAN LOIRET", keys: ["SARAN"] },
        { name: "ELITE VAL D'OISE", keys: ["VALDOISE"] },
        { name: "US CRETEIL", keys: ["CRETEIL"] },
        { name: "US IVRY", keys: ["IVRY"] },
        { name: "PONTAULT-COMBAULT", keys: ["PONTAULT"] },
        { name: "MASSY ESSONNE", keys: ["MASSY"] }
    ]
};

const EHF_URLS = [
    { name: "PARIS SAINT-GERMAIN", url: 'https://ehfcl.eurohandball.com/men/2026-27/clubs/details/hputODilVqNbBbAttPlUww/ParisSaintGermain/' }
];

const UEFA_URLS = [
    { name: "PARIS SAINT-GERMAIN", url: 'https://fr.uefa.com/uefachampionsleague/clubs/52747--paris/matches/' }
];

const OUTPUT_FILE = 'data/matchs.json';

// Pages dont les données n'ont pas pu être rafraîchies (accès refusé 403, ou arrêt après plusieurs refus) :
// on conserve alors leurs matchs à venir du fichier actuel au lieu de les perdre.
const blockedUrls = new Set();

// --- UTILS ---
const normalize = (str) => {
    if (!str) return '';
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Enlève les accents
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .replace(/FC$|SFC$|21$|23$|78FC$|92$|SC$/, '')
        .trim();
};

function parseFFBBDate(dateStr) {
    if (!dateStr) return null;
    const monthsMap = { 'janv.': 0, 'févr.': 1, 'mars': 2, 'avr.': 3, 'mai': 4, 'juin': 5, 'juil.': 6, 'août': 7, 'sept.': 8, 'oct.': 9, 'nov.': 10, 'déc.': 11 };
    const parts = dateStr.toLowerCase().split(' '); 
    if (parts.length < 3) return null;
    const day = parseInt(parts[0]);
    const month = monthsMap[parts[1]];
    
    // Calcul dynamique de la saison sportive
    const now = new Date();
    let year = now.getFullYear();
    
    // Si nous sommes en fin d'année (ex: oct 2026) et le match au début d'année civile (ex: fév), c'est l'année d'après (2027)
    if (now.getMonth() >= 7 && month <= 6) {
        year += 1;
    } 
    // Si nous sommes en début d'année (ex: mars 2027) et le match en fin d'année (ex: oct), c'était l'année d'avant (2026)
    else if (now.getMonth() <= 6 && month >= 7) {
        year -= 1;
    }

    const [hours, minutes] = parts[2].split('h').map(n => parseInt(n) || 0);
    return new Date(year, month, day, hours+2, minutes);
}

function parseFFHBDate(dateStr) {
    if (!dateStr) return null;
    const months = { 
        "janvier": 0, "fevrier": 1, "mars": 2, "avril": 3, "mai": 4, "juin": 5, 
        "juillet": 6, "aout": 7, "septembre": 8, "octobre": 9, "novembre": 10, "decembre": 11 
    };
    const match = dateStr.toLowerCase().match(/(\d+) ([a-zûéû]+) (\d{4}) à (\d+)h(\d+)/i);
    if (match) {
        const [ , day, monthName, year, hour, min] = match;
        const month = months[normalize(monthName).toLowerCase()];
        return new Date(year, month, day, hour, min);
    }
    return null;
}

function parseEHFDate(dateStr, timeStr) {
    if (!dateStr || !timeStr) return null;
    const months = { 
        'jan': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'may': 4, 'jun': 5, 
        'jul': 6, 'aug': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dec': 11 
    };

    const dateParts = dateStr.toLowerCase().replace(/,/g, '').split(' ');
    if (dateParts.length < 4) return null;
    
    const month = months[dateParts[1]];
    const day = parseInt(dateParts[2]);
    const year = parseInt(dateParts[3]);

    // Parse "20:45, Paris (FRA)"
    const timeMatch = timeStr.match(/(\d{2}):(\d{2})/);
    let hours = 0, minutes = 0;
    if (timeMatch) {
        hours = parseInt(timeMatch[1]);
        minutes = parseInt(timeMatch[2]);
    }
    
    return new Date(year, month, day, hours, minutes);
}

function parseUEFADate(dateStr, timeStr) {
    if (!dateStr || !timeStr) return null;
    
    // Nettoyage de la chaîne (ex: "mar. 3 nov." -> ["mar", "3", "nov"])
    const parts = dateStr.toLowerCase().replace(/\./g, '').split(' ');
    if (parts.length < 3) return null;
    
    const day = parseInt(parts[1]);
    const monthStr = parts[2];
    
    const monthsMap = {
        'janv': 0, 'janvier': 0, 'fevr': 1, 'fevrier': 1, 'mars': 2, 
        'avr': 3, 'avril': 3, 'mai': 4, 'juin': 5, 'juil': 6, 'juillet': 6,
        'aout': 7, 'sept': 8, 'oct': 9, 'nov': 10, 'dec': 11
    };
    
    const month = monthsMap[monthStr];
    if (month === undefined) return null;

    // Calcul dynamique de la saison sportive (identique à parseFFBBDate)
    const now = new Date();
    let year = now.getFullYear();
    
    if (now.getMonth() >= 7 && month <= 6) {
        year += 1;
    } else if (now.getMonth() <= 6 && month >= 7) {
        year -= 1;
    }

    const [hours, minutes] = timeStr.split(':').map(n => parseInt(n) || 0);
    return new Date(year, month, day, hours, minutes);
}

// --- SCRAPERS ---

// --- FOOTBALL, REPLI : ancienne méthode par sélecteurs CSS ---
// Utilisée quand les appels par mois (JSON) sont refusés : on fait défiler la page, qui charge elle-même les mois suivants,
// puis on lit les blocs affichés. Renvoie les matchs à domicile entre aujourd'hui et +2 mois.
function parseFFFDate(dateStr) {
    if (!dateStr) return null;
    const monthsMap = {
        'jan': 0, 'janv': 0,
        'fév': 1, 'fev': 1, 'févr': 1,
        'mar': 2, 'mars': 2,
        'avr': 3, 'avril': 3,
        'mai': 4,
        'juin': 5, 'jun': 5,
        'jui': 6, 'juil': 6, 'juillet': 6,
        'aoû': 7, 'aou': 7, 'août': 7,
        'sep': 8, 'sept': 8,
        'oct': 9,
        'nov': 10,
        'déc': 11, 'dec': 11
    };
    const parts = dateStr.toLowerCase().split(' ');
    if (parts.length < 4) return null;
    const day = parseInt(parts[1]);
    const monthStr = parts[2].replace('.', '').trim();
    const month = monthsMap[monthStr];
    if (month === undefined) return null;
    const year = parseInt(parts[3]);
    const time = parts[5] ? parts[5].split('h') : [0, 0];
    return new Date(year, month, day, parseInt(time[0] || 0), parseInt(time[1] || 0));
}

async function scrapeFFFDom(page, teamConfig, now, limitDate) {
    // Défilement : la page charge les mois suivants au fur et à mesure
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 100;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= scrollHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 100);
        });
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.waitForNetworkIdle({ idleTime: 1000, timeout: 8000 }).catch(() => {});

    // Identification du club : l'équipe qui apparaît le plus souvent sur la page
    let targetTeam = await page.evaluate(() => {
        const blocks = Array.from(document.querySelectorAll('app-match-score'));
        if (blocks.length === 0) return null;
        const counts = {};
        blocks.forEach(b => {
            const home = b.querySelector('.recevant .equipe-name')?.innerText.trim();
            const away = b.querySelector('.visiteur .equipe-name')?.innerText.trim();
            if (home) counts[home] = (counts[home] || 0) + 1;
            if (away) counts[away] = (counts[away] || 0) + 1;
        });
        return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b, null);
    });
    if (!targetTeam) targetTeam = teamConfig.name;
    const targetNorm = normalize(targetTeam);

    const data = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('app-match-score')).map(block => {
            const compLink = block.querySelector('.match-score-competition a');
            return {
                dateRaw: block.querySelector('.schedule-match')?.innerText.trim() || "",
                home: block.querySelector('.recevant .equipe-name')?.innerText.trim() || "N/A",
                away: block.querySelector('.visiteur .equipe-name')?.innerText.trim() || "N/A",
                competition: compLink?.childNodes[0]?.textContent.trim() || "Football",
                round: compLink?.querySelector('.text-xs')?.innerText.trim() || "N/A"
            };
        });
    });

    const out = [];
    data.forEach(m => {
        const matchDate = parseFFFDate(m.dateRaw);
        if (matchDate && matchDate >= now && matchDate <= limitDate && normalize(m.home) === targetNorm) {
            out.push({
                sport: "football",
                sourceUrl: teamConfig.url,
                isoDate: matchDate.toISOString(),
                date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }),
                home: teamConfig.name,
                away: m.away,
                competition: m.competition,
                round: m.round,
                location: "N/A",
                timestamp: matchDate.getTime()
            });
        }
    });
    return out;
}

// --- FOOTBALL : lecture des données JSON de epreuves.fff.fr (plus aucun sélecteur CSS) ---
// Les matchs d'une page viennent de deux endroits : l'état JSON embarqué dans la page (<script id="ng-state">)
// et les réponses /api/data/matches chargées par la page quand on défile jusqu'aux mois suivants.

// "…/equipe/2026_22206_SEM_1/saison" -> "2026_22206_SEM_1"
function fffTeamIdFromUrl(url) {
    const m = url.match(/\/equipe\/([^/]+)\//);
    return m ? m[1] : null;
}

function collectFFFMatches(payload, into) {
    if (!payload || typeof payload !== 'object') return;
    const add = (item) => {
        const d = item && item.donneesFormatees;
        if (d && d.recevant && d.visiteur && d.date && item.id) into.set(String(item.id), d);
    };
    if (Array.isArray(payload['hydra:member'])) payload['hydra:member'].forEach(add);
    add(payload.prochainMatch);
    add(payload.dernierMatch);
}

async function scrapeFootball(page) {
    console.log("\n⚽ DEBUT SCRAPING FOOTBALL");
    let futureMatchesMap = new Map();
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const limitDate = new Date();
    limitDate.setMonth(now.getMonth() + 2); // Filtre à 2 mois

    // Options de test : SCRAPE_LIMIT=N (N premières équipes) ou SCRAPE_ONLY=BEAUVAIS (équipes dont le nom contient ce texte)
    let teams = process.env.SCRAPE_LIMIT ? FOOTBALL_URLS.slice(0, Number(process.env.SCRAPE_LIMIT)) : FOOTBALL_URLS;
    if (process.env.SCRAPE_ONLY) teams = FOOTBALL_URLS.filter(t => t.name.toUpperCase().includes(process.env.SCRAPE_ONLY.toUpperCase()));

    let blocked = 0;          // pages refusées (403) consécutives
    let blockedMonths = 0;    // équipes consécutives dont les appels par mois ont été refusés
    let cssTried = 0, cssAdded = 0, cssUseless = false;   // repli par sélecteurs CSS : abandonné s'il n'apporte rien
    let monthApiBlocked = false;   // une fois les appels par mois refusés, on n'insiste plus : on lit seulement les données déjà dans chaque page
    for (const [teamIdx, teamConfig] of teams.entries()) {
        const idEquipe = fffTeamIdFromUrl(teamConfig.url);
        const found = new Map();   // id du match -> données JSON du match

        // Réponses JSON chargées par la page (mois suivants, au défilement)
        const onResponse = async (res) => {
            try {
                if (!res.url().includes('/api/data/matches?') || !res.ok()) return;
                collectFFFMatches(await res.json(), found);
            } catch (e) { /* réponse illisible : ignorée */ }
        };
        page.on('response', onResponse);

        try {
            await page.evaluate(() => document.body.innerHTML = '').catch(() => {});
            const resp = await page.goto(teamConfig.url, { waitUntil: 'networkidle2', timeout: 45000 });
            if (resp && resp.status() === 403) {
                blocked++;
                blockedUrls.add(teamConfig.url);
                console.log(`⛔ ${teamConfig.name} : accès refusé (403), équipe ignorée.`);
                if (blocked >= 3) {
                    console.log("⛔ 3 refus de suite : arrêt du football (les matchs actuels des équipes restantes sont conservés).");
                    teams.slice(teamIdx + 1).forEach(t => blockedUrls.add(t.url));
                    break;
                }
                continue;
            }
            blocked = 0;
            await page.waitForSelector('script#ng-state', { timeout: 10000 });

            // 1. Gestion des cookies
            try {
                await page.waitForSelector('#didomi-notice-agree-button', { timeout: 2000 });
                await page.click('#didomi-notice-agree-button');
            } catch (e) {}

            // 2. Matchs déjà présents dans l'état JSON de la page
            const state = await page.evaluate(() => {
                const el = document.getElementById('ng-state');
                return el ? el.textContent : null;
            });
            if (state) {
                try {
                    Object.values(JSON.parse(state)).forEach(v => collectFFFMatches(v && v.body, found));
                } catch (e) { console.error(`   ⚠️ État JSON illisible pour ${teamConfig.name} :`, e.message); }
            }

            // 3. Mois suivants : un appel par mois, fait depuis la page avec la même requête que celle du site
            //    (forme exacte : mois entier, 20 par page). Si le serveur les refuse (403), on se limite aux données
            //    déjà présentes dans la page ; les matchs plus lointains déjà connus sont conservés (voir run()).
            const pad = (n) => String(n).padStart(2, '0');
            let monthsFailed = false;
            if (!monthApiBlocked) {
                for (let d = new Date(now.getFullYear(), now.getMonth(), 1); d <= limitDate; d.setMonth(d.getMonth() + 1)) {
                    const y = d.getFullYear(), mo = d.getMonth() + 1;
                    const last = new Date(y, mo, 0).getDate();
                    const url = `/api/data/matches?idEquipe=${idEquipe}&dateDebut=${y}-${pad(mo)}-01T00:00:00%2B00:00&dateFin=${y}-${pad(mo)}-${pad(last)}T00:00:00%2B00:00&itemsPerPage=20&pagination=true`;
                    const res = await page.evaluate(async (u) => {
                        try {
                            const r = await fetch(u, { headers: { Accept: 'application/json' } });
                            return { status: r.status, body: r.ok ? await r.json() : null };
                        } catch (e) { return { status: 0, body: null }; }
                    }, url);
                    if (res.status === 200 && res.body) {
                        collectFFFMatches(res.body, found);
                        if (res.body['hydra:totalItems'] > 20) console.log(`   ⚠️ ${teamConfig.name} ${pad(mo)}/${y} : ${res.body['hydra:totalItems']} matchs, seuls les 20 premiers sont lus.`);
                    } else {
                        monthsFailed = true;   // refus ou erreur : aucun autre appel pour cette équipe
                        console.log(`   ⚠️ ${teamConfig.name} ${pad(mo)}/${y} : réponse ${res.status} (mois suivants non lus).`);
                        break;
                    }
                    await new Promise(r => setTimeout(r, 400));
                }
                if (monthsFailed) {
                    blockedMonths++;
                    if (blockedMonths >= 2) {
                        monthApiBlocked = true;
                        console.log("⛔ Appels par mois refusés pour 2 équipes de suite : on ne les demande plus, lecture des données déjà présentes dans chaque page.");
                    }
                } else {
                    blockedMonths = 0;
                }
            }
            // Données incomplètes (mois non lus) : les matchs déjà connus de cette équipe seront complétés depuis le fichier actuel
            if (monthsFailed || monthApiBlocked) blockedUrls.add(teamConfig.url);

            // 4. Filtrage : matchs à domicile de l'équipe, entre aujourd'hui et +2 mois
            let debugReasons = [];
            let filteredCount = 0;

            for (const [id, d] of found) {
                const matchDate = new Date(d.date);                       // ISO avec fuseau : "2026-12-05T16:30:00+01:00"
                const validDate = !isNaN(matchDate.getTime());
                const isHome = !!(d.recevant.equipe && d.recevant.equipe.id === idEquipe);
                const isWithinRange = validDate && matchDate >= now && matchDate <= limitDate;
                const cp = (d.competition && d.competition.donneesFormatees) || {};
                const homeName = d.recevant.club && d.recevant.club.nom;
                const awayName = (d.visiteur.club && d.visiteur.club.nom) || "N/A";

                if (isHome && isWithinRange && !futureMatchesMap.has(id)) {
                    futureMatchesMap.set(id, {
                        sport: "football",
                        sourceUrl: teamConfig.url,
                        isoDate: matchDate.toISOString(),
                        date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }),
                        home: teamConfig.name,
                        away: awayName,
                        competition: cp.nom ? (cp.lcLib ? `${cp.nom} - ${cp.lcLib}` : cp.nom) : "Football",
                        round: (d.journee && (d.journee.tourNom || (d.journee.pjNo && `Journée ${d.journee.pjNo}`))) || "N/A",
                        location: "N/A",
                        timestamp: matchDate.getTime()
                    });
                    filteredCount++;
                } else {
                    let reasons = [];
                    if (!isHome) reasons.push(`Pas à domicile (${homeName} vs ${awayName}, équipe visée : ${idEquipe})`);
                    if (!validDate) reasons.push(`Date invalide ("${d.date}")`);
                    else if (!isWithinRange) reasons.push(`Date hors limite (${matchDate.toLocaleDateString()} n'est pas entre aujourd'hui et +2 mois)`);
                    debugReasons.push(`Match ${id} (${homeName} vs ${awayName}) -> REJETÉ : ${reasons.join(' | ')}`);
                }
            }

            // 4 bis. Mois suivants non lus par l'API : repli sur l'ancienne méthode (défilement + sélecteurs CSS)
            if ((monthsFailed || monthApiBlocked) && !cssUseless) {
                try {
                    const domMatches = await scrapeFFFDom(page, teamConfig, now, limitDate);
                    let added = 0;
                    domMatches.forEach(m => {
                        const dup = Array.from(futureMatchesMap.values()).some(x =>
                            x.sourceUrl === m.sourceUrl && x.isoDate === m.isoDate && normalize(x.away) === normalize(m.away));
                        if (!dup) { futureMatchesMap.set(`dom:${m.sourceUrl}|${m.isoDate}|${m.away}`, m); added++; }
                    });
                    filteredCount += added;
                    cssTried++;
                    cssAdded += added;
                    if (added > 0) console.log(`   ↪ ${teamConfig.name} : +${added} match(s) lus par défilement de la page (sélecteurs CSS).`);
                    if (cssTried >= 3 && cssAdded === 0) {
                        cssUseless = true;
                        console.log("ℹ️ Le défilement n'apporte aucun match de plus sur 3 équipes : repli abandonné pour la suite (mois suivants refusés par le site).");
                    }
                } catch (e) {
                    console.error(`   ⚠️ Repli CSS impossible pour ${teamConfig.name} :`, e.message);
                }
            }

            // 5. Affichage classique ou affichage DEBUG si 0 match
            if (filteredCount === 0) {
                if (found.size === 0) {
                    // Vraie anomalie : aucune donnée lue (page bloquée ou structure modifiée)
                    console.log(`❌ ${teamConfig.name} : aucune donnée de match dans la page (page bloquée ou structure modifiée).`);
                } else if (monthsFailed || monthApiBlocked) {
                    // Normal quand les mois suivants n'ont pas pu être lus : les matchs actuels de l'équipe sont conservés
                    console.log(`ℹ️ ${teamConfig.name} : rien de nouveau (mois suivants non lus, matchs actuels conservés).`);
                } else {
                    console.log(`ℹ️ ${teamConfig.name} : aucun match à domicile dans les 2 prochains mois (${found.size} matchs lus).`);
                }
                if (process.env.SCRAPE_DEBUG) debugReasons.forEach(reason => console.log(`   👉 ${reason}`));   // détail : SCRAPE_DEBUG=1
            } else {
                console.log(`✅ ${teamConfig.name} : ${filteredCount} matchs trouvés.`);
            }

        } catch (error) {
            console.error(`❌ Erreur Football sur ${teamConfig.url} :`, error.message);
        } finally {
            page.off('response', onResponse);
        }
        await new Promise(r => setTimeout(r, 1000));   // pause entre deux équipes
    }
    return Array.from(futureMatchesMap.values());
}

// --- BASKET : lecture des données JSON de competitions.ffbb.com (plus aucun sélecteur CSS) ---
// La page est générée par Next.js : la liste des matchs de l'équipe est dans les données embarquées dans le HTML (self.__next_f.push).

// "…/equipes/200000005334729" -> "200000005334729"
function ffbbTeamIdFromUrl(url) {
    const m = url.match(/\/equipes\/(\d+)/);
    return m ? m[1] : null;
}

// Extrait le tableau "data":[{ "id":…, "date_rencontre":…, … }] du texte des données embarquées.
function extractFFBBMatches(flight) {
    const idx = flight.indexOf('"date_rencontre"');
    if (idx < 0) return [];
    const start = flight.lastIndexOf('"data":[', idx);
    if (start < 0) return [];
    const open = flight.indexOf('[', start);
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let j = open; j < flight.length; j++) {
        const c = flight[j];
        if (inStr) {
            if (esc) esc = false;
            else if (c === '\\') esc = true;
            else if (c === '"') inStr = false;
            continue;
        }
        if (c === '"') inStr = true;
        else if (c === '[') depth++;
        else if (c === ']') { depth--; if (depth === 0) { end = j; break; } }
    }
    if (end < 0) return [];
    try {
        const arr = JSON.parse(flight.slice(open, end + 1));
        return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
}

async function scrapeBasketball(page) {
    console.log("\n🏀 DEBUT SCRAPING BASKETBALL");
    let allBasketMatches = [];
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const limitDate = new Date();
    limitDate.setMonth(now.getMonth() + 2);

    const teams = process.env.SCRAPE_LIMIT ? BASKET_URLS.slice(0, Number(process.env.SCRAPE_LIMIT)) : BASKET_URLS;
    let blocked = 0;   // refus 403 consécutifs

    for (const [teamIdx, teamConfig] of teams.entries()) {
        const teamId = ffbbTeamIdFromUrl(teamConfig.url);
        try {
            const resp = await page.goto(teamConfig.url, { waitUntil: 'networkidle2', timeout: 30000 });
            if (resp && resp.status() === 403) {
                blocked++;
                blockedUrls.add(teamConfig.url);
                console.log(`⛔ ${teamConfig.name} : accès refusé (403), équipe ignorée.`);
                if (blocked >= 3) {
                    console.log("⛔ 3 refus de suite : arrêt du basket (les matchs actuels des équipes restantes sont conservés).");
                    teams.slice(teamIdx + 1).forEach(t => blockedUrls.add(t.url));
                    break;
                }
                continue;
            }
            blocked = 0;
            // Une page sans calendrier (équipe sans match publié) n'est pas une erreur : on continue et le rapport l'indiquera
            await page.waitForFunction(() => document.documentElement.innerHTML.includes('date_rencontre'), { timeout: 8000, polling: 500 }).catch(() => {});

            // Les données sont dans les balises <script> : self.__next_f.push([1,"…"]). Next.js vide ensuite self.__next_f, on lit donc le texte des scripts.
            const flight = await page.evaluate(() => {
                const re = /self\.__next_f\.push\(\[1,\s*("(?:[^"\\]|\\.)*")\s*\]\)/g;
                let out = '';
                for (const sc of document.scripts) {
                    const t = sc.textContent || '';
                    if (!t.includes('self.__next_f.push([1')) continue;
                    let m;
                    while ((m = re.exec(t)) !== null) {
                        try { out += JSON.parse(m[1]); } catch (e) { /* morceau illisible : ignoré */ }
                    }
                }
                return out;
            });
            const rows = extractFFBBMatches(flight);
            // Seule la 1re ligne contient l'objet compétition complet, les suivantes y renvoient par référence ("$62:…") :
            // toutes les lignes d'une page d'équipe appartiennent à la même compétition.
            const compCode = (rows.map(r => r.competitionId).find(c => c && typeof c === 'object' && c.code) || {}).code || "N/A";
            const compLabel = compCode.replace(/\s+/g, '');   // même format qu'avant : "BETCLIC E" -> "BETCLICE"

            let debugReasons = [];
            let filtered = [];

            rows.forEach((m) => {
                const home = m.idEngagementEquipe1 && m.idEngagementEquipe1.nom;
                // Pas d'adversaire dans les données = journée d'exempt (l'application filtre ces lignes)
                const away = ((m.idEngagementEquipe2 && m.idEngagementEquipe2.nom) || m.nomEquipe2 || "EXEMPT").trim();
                const isHome = !!(m.idEngagementEquipe1 && m.idEngagementEquipe1.id === teamId);
                const matchDate = m.date_rencontre ? new Date(m.date_rencontre + 'Z') : null;   // heure UTC, sans suffixe dans les données
                const validDate = matchDate && !isNaN(matchDate.getTime());
                const isWithinRange = validDate && matchDate >= now && matchDate <= limitDate;

                if (isHome && isWithinRange) {
                    const comp = compLabel;
                    filtered.push({
                        sport: "basketball",
                        sourceUrl: teamConfig.url,
                        isoDate: matchDate.toISOString(),
                        date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }),
                        home: teamConfig.name,
                        away: away,
                        competition: comp,
                        round: m.numeroJournee ? `J${m.numeroJournee}` : "N/A",
                        location: "N/A",
                        timestamp: matchDate.getTime()
                    });
                } else {
                    let reasons = [];
                    if (!isHome) reasons.push(`Pas à domicile (${home} vs ${away}, équipe visée : ${teamId})`);
                    if (!validDate) reasons.push(`Date invalide ("${m.date_rencontre}")`);
                    else if (!isWithinRange) reasons.push(`Date hors limite (${matchDate.toLocaleDateString()} n'est pas entre aujourd'hui et +2 mois)`);
                    debugReasons.push(`Match ${m.id} (${home} vs ${away}) -> REJETÉ : ${reasons.join(' | ')}`);
                }
            });

            if (filtered.length === 0) {
                console.log(`❌ ${teamConfig.name} : 0 match trouvé !`);
                console.log(`   🔍 --- RAPPORT DE DÉBUG (${rows.length} matchs lus dans les données JSON) ---`);
                if (rows.length === 0) {
                    console.log(`   👉 Aucun match dans les données de la page (page bloquée ou structure modifiée).`);
                } else {
                    debugReasons.forEach(reason => console.log(`   👉 ${reason}`));
                }
                console.log(`   ------------------------------------------------------------------`);
            } else {
                console.log(`✅ ${teamConfig.name} : ${filtered.length} matchs trouvés.`);
            }

            allBasketMatches.push(...filtered);

        } catch (e) {
            console.error(`❌ Erreur FFBB sur ${teamConfig.url} :`, e.message);
        }
    }
    return allBasketMatches;
}

async function scrapeHandball(page) {
    console.log("\n🤾 DEBUT SCRAPING HANDBALL");
    let allHBMatches = [];
    const now = new Date();
    const limitDate = new Date();
    limitDate.setMonth(now.getMonth() + 2);

    const hbTeams = process.env.SCRAPE_LIMIT ? HANDBALL_URLS.slice(0, Number(process.env.SCRAPE_LIMIT)) : HANDBALL_URLS;
    for (let teamConfig of hbTeams) {
        try {
            await page.goto(teamConfig.url, { waitUntil: 'networkidle2', timeout: 45000 });
            await page.waitForSelector('[class*="block_component__"]', { timeout: 15000 });

            let targetTeam = null;

            if (teamConfig.url.includes('coupe-de-france')) {
                targetTeam = teamConfig.name;
            } else {
                targetTeam = await page.evaluate(() => {
                    const blocks = Array.from(document.querySelectorAll('div[class*="block_component__"]'));
                    if (blocks.length < 2) return null;
                    const getTeams = (block) => ({
                        h: block.querySelector('div[class*="styles_left__"] [class*="styles_teamName__"]')?.innerText.trim(),
                        a: block.querySelector('div[class*="styles_right__"] [class*="styles_teamName__"]')?.innerText.trim()
                    });
                    const m1 = getTeams(blocks[0]);
                    const m2 = getTeams(blocks[1]);
                    const m1Set = [m1.h, m1.a];
                    const m2Set = [m2.h, m2.a];
                    return m1Set.find(team => m2Set.includes(team));
                });
            }

            if (!targetTeam) {
                console.log(`⚠️ Impossible d'identifier le club HB sur ${teamConfig.url}.`);
                continue;
            }

            const targetNorm = normalize(targetTeam);

            const data = await page.evaluate(() => {
                const title = document.querySelector('h1[class*="style_title"]')?.innerText.trim() || "Handball";
                return Array.from(document.querySelectorAll('div[class*="block_component__"]')).map(block => ({
                    dateRaw: block.querySelector('[class*="block_date"]')?.innerText.trim() || "",
                    round: block.querySelector('[class*="block_title"]')?.innerText.trim() || "N/A",
                    home: block.querySelector('div[class*="styles_left__"] [class*="styles_teamName__"]')?.innerText.trim() || "N/A",
                    away: block.querySelector('div[class*="styles_right__"] [class*="styles_teamName__"]')?.innerText.trim() || "N/A",
                    competition: title
                }));
            });

            const filtered = data.map(m => {
                const matchDate = parseFFHBDate(m.dateRaw);
                const isHome = normalize(m.home) === targetNorm;
                const isWithinRange = matchDate && matchDate >= now && matchDate <= limitDate;

                if (isHome && isWithinRange) {
                    return {
                        sport: "handball",
                        sourceUrl: teamConfig.url,
                        isoDate: matchDate.toISOString(),
                        date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
                        home: teamConfig.name,
                        away: m.away,
                        competition: m.competition,
                        round: m.round,
                        location: "N/A",
                        timestamp: matchDate.getTime()
                    };
                }
                return null;
            }).filter(m => m !== null);

            allHBMatches.push(...filtered);
            console.log(`✅ ${teamConfig.name} : ${filtered.length} matchs.`);

        } catch (error) {
            console.error(`❌ Erreur FFHB sur ${teamConfig.url} :`, error.message);
        }
    }

    // --- Coupe de France : page compétition (phase en cours) ---
    try {
        await page.goto(HANDBALL_CUP.url, { waitUntil: 'networkidle2', timeout: 45000 });
        await page.waitForSelector('[class*="block_component__"]', { timeout: 15000 });
        const cup = await page.evaluate(() => {
            const title = document.querySelector('h1')?.innerText.trim() || "COUPE DE FRANCE";
            const phaseBtn = Array.from(document.querySelectorAll('button, div')).find(e => /^S.lectionner une phase/i.test((e.innerText || '').trim()));
            const phaseLabel = phaseBtn ? (phaseBtn.innerText.split('\n').map(t => t.trim()).filter(Boolean)[1] || '') : '';
            const rows = Array.from(document.querySelectorAll('div[class*="block_component__"]')).map(block => ({
                dateRaw: block.querySelector('[class*="block_date"]')?.innerText.trim() || "",
                home: block.querySelector('div[class*="styles_left__"] [class*="styles_teamName__"]')?.innerText.trim() || "N/A",
                away: block.querySelector('div[class*="styles_right__"] [class*="styles_teamName__"]')?.innerText.trim() || "N/A"
            }));
            return { title, phaseLabel, rows };
        });
        // "CDF NAT MAS (1/4)" -> "1/4 DE FINALE"
        const frac = (cup.phaseLabel.match(/\((\d+\/\d+)\)/) || [])[1];
        const round = frac ? `${frac} DE FINALE` : (cup.phaseLabel || "N/A");
        let found = 0;
        cup.rows.forEach(m => {
            const matchDate = parseFFHBDate(m.dateRaw);
            const homeNorm = normalize(m.home);
            const club = HANDBALL_CUP.clubs.find(c => c.keys.some(k => homeNorm.includes(k)));
            if (club && matchDate && matchDate >= now && matchDate <= limitDate) {
                allHBMatches.push({
                    sport: "handball",
                    sourceUrl: HANDBALL_CUP.url,
                    isoDate: matchDate.toISOString(),
                    date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
                    home: club.name,
                    away: m.away,
                    competition: cup.title,
                    round: round,
                    location: "N/A",
                    timestamp: matchDate.getTime()
                });
                found++;
            }
        });
        console.log(`✅ Coupe de France (${cup.rows.length} matchs sur la page) : ${found} match(s) à domicile pour les clubs suivis.`);
    } catch (error) {
        console.error(`❌ Erreur FFHB (coupe de France) sur ${HANDBALL_CUP.url} :`, error.message);
        blockedUrls.add(HANDBALL_CUP.url);   // on garde les matchs actuels de la coupe
    }

    return allHBMatches;
}

async function scrapeEHF(page) {
    console.log("\n🇪🇺 DEBUT SCRAPING EHF (HANDBALL LDC)");
    let allEHFMatches = [];
    const now = new Date();
    const limitDate = new Date();
    limitDate.setMonth(now.getMonth() + 2); // Filtre à 2 mois

    for (let teamConfig of EHF_URLS) {
        try {
            await page.goto(teamConfig.url, { waitUntil: 'networkidle2', timeout: 45000 });
            await page.waitForSelector('.table-row--results', { timeout: 15000 });

            // On utilise la fonction de normalisation pour correspondre au format exact
            const targetNorm = normalize(teamConfig.name);

            const data = await page.evaluate(() => {
                return Array.from(document.querySelectorAll('.table-row--results')).map(row => ({
                    dateRaw: row.querySelector('.date')?.innerText.trim() || "",
                    timeRaw: row.querySelector('.time-and-location')?.innerText.trim() || "",
                    home: row.querySelector('.team-block--first .name')?.innerText.trim() || "N/A",
                    away: row.querySelector('.team-block--second .name')?.innerText.trim() || "N/A",
                    round: row.querySelector('.round-block')?.innerText.trim() || "N/A"
                }));
            });

            const filtered = data.map(m => {
                const matchDate = parseEHFDate(m.dateRaw, m.timeRaw);
                const homeNorm = normalize(m.home);
                const isHome = homeNorm === targetNorm;
                const isWithinRange = matchDate && matchDate >= now && matchDate <= limitDate;

                if (isHome && isWithinRange) {
                    return {
                        sport: "handball",
                        sourceUrl: teamConfig.url,
                        isoDate: matchDate.toISOString(),
                        date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
                        home: teamConfig.name,
                        away: m.away,
                        competition: "EHF Champions League",
                        round: m.round,
                        location: m.timeRaw.split(',')[1]?.trim() || "N/A",
                        timestamp: matchDate.getTime()
                    };
                }
                return null;
            }).filter(m => m !== null);

            allEHFMatches.push(...filtered);
            console.log(`✅ ${teamConfig.name} (EHF) : ${filtered.length} matchs trouvés.`);

        } catch (error) {
            console.error(`❌ Erreur EHF sur ${teamConfig.url} :`, error.message);
        }
    }
    return allEHFMatches;
}

async function scrapeUEFA(page) {
    console.log("\n⭐️ DEBUT SCRAPING LIGUE DES CHAMPIONS (UEFA)");
    let allUEFAMatches = [];
    const now = new Date();
    const limitDate = new Date();
    limitDate.setMonth(now.getMonth() + 2);

    for (let teamConfig of UEFA_URLS) {
        try {
            await page.goto(teamConfig.url, { waitUntil: 'networkidle2', timeout: 45000 });
            await page.waitForSelector('pk-match-unit, .pk-match-unit', { timeout: 15000 });
            await new Promise(r => setTimeout(r, 2000)); // Hydratation

            const targetNorm = normalize(teamConfig.name);

            const data = await page.evaluate(() => {
                const matches = Array.from(document.querySelectorAll('pk-match-unit, .pk-match-unit'));
                
                return matches.map((match) => {
                    let home = "N/A", away = "N/A", dateRaw = "", timeRaw = "";
                    let exactDate = null;

                    // 1. Essai de lecture via le Shadow DOM
                    const shadow = match.shadowRoot || match;
                    const homeNameEl = shadow.querySelector('[part="team-home-name"]');
                    const awayNameEl = shadow.querySelector('[part="team-away-name"]');
                    const dateEl = shadow.querySelector('[part="match-date"]');
                    const timeEl = shadow.querySelector('[part="match-time"]');

                    if (homeNameEl) home = homeNameEl.textContent.trim();
                    if (awayNameEl) away = awayNameEl.textContent.trim();
                    if (dateEl) dateRaw = dateEl.textContent.trim();
                    if (timeEl) timeRaw = timeEl.textContent.trim();

                    // 2. Récupération infaillible via les attributs JSON (data-tracking & data-options)
                    const btn = match.querySelector('[data-tracking], [data-options]');
                    if (btn) {
                        try {
                            const trackingStr = btn.getAttribute('data-tracking');
                            if (trackingStr) {
                                const tracking = JSON.parse(trackingStr);
                                if (tracking.name && tracking.name.includes(' vs ')) {
                                    const teams = tracking.name.split(' vs ');
                                    home = teams[0].trim();
                                    away = teams[1].trim();
                                }
                            }
                            const optionsStr = btn.getAttribute('data-options');
                            if (optionsStr) {
                                const options = JSON.parse(optionsStr);
                                const dateTime = options?.matchOptions?.match?.kickOffTime?.dateTime;
                                if (dateTime) {
                                    exactDate = dateTime; // ex: "2026-11-03T20:00:00+00:00"
                                }
                            }
                        } catch (e) {}
                    }

                    return { home, away, dateRaw, timeRaw, exactDate };
                });
            });

            let debugReasons = [];
            let filtered = [];

            data.forEach((m, index) => {
                // Utilisation de la date exacte du JSON si dispo, sinon fallback sur la fonction d'analyse
                const matchDate = m.exactDate ? new Date(m.exactDate) : parseUEFADate(m.dateRaw, m.timeRaw);
                const homeNorm = normalize(m.home);
                
                // Tolérance : si le site affiche juste "Paris", on le valide pour "PARIS SAINT-GERMAIN"
                const isHome = homeNorm === targetNorm || homeNorm === normalize("Paris") || homeNorm === normalize("Paris SG");
                const isWithinRange = matchDate && matchDate >= now && matchDate <= limitDate;

                if (isHome && isWithinRange) {
                    filtered.push({
                        sport: "football",
                        sourceUrl: teamConfig.url,
                        isoDate: matchDate.toISOString(),
                        date: matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
                        home: teamConfig.name,
                        away: m.away,
                        competition: "Ligue des Champions",
                        round: "N/A",
                        location: "N/A",
                        timestamp: matchDate.getTime()
                    });
                } else {
                    let reasons = [];
                    if (!isHome) reasons.push(`Pas à domicile (Lu: "${m.home}" [norm: ${homeNorm}] ≠ Cible: "${teamConfig.name}")`);
                    if (!matchDate) reasons.push(`Date introuvable`);
                    else if (!isWithinRange) reasons.push(`Date hors limite (${matchDate.toLocaleDateString()})`);
                    
                    debugReasons.push(`Match #${index + 1} (${m.home} vs ${m.away}) -> REJETÉ : ${reasons.join(' | ')}`);
                }
            });

            if (filtered.length === 0) {
                console.log(`❌ ${teamConfig.name} (UEFA) : 0 match trouvé !`);
                console.log(`   🔍 --- RAPPORT DE DÉBUG (${data.length} matchs analysés sur la page) ---`);
                debugReasons.forEach(reason => console.log(`   👉 ${reason}`));
                console.log(`   ------------------------------------------------------------------`);
            } else {
                console.log(`✅ ${teamConfig.name} (UEFA) : ${filtered.length} matchs trouvés.`);
            }

            allUEFAMatches.push(...filtered);

        } catch (error) {
            console.error(`❌ Erreur UEFA sur ${teamConfig.url} :`, error.message);
        }
    }
    return allUEFAMatches;
}

// --- MAIN ---

async function run() {
    const browser = await puppeteer.launch({ headless: "new", args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 1000 });
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    // Exécution dans l'ordre demandé
    const footballMatches = await scrapeFootball(page);
    const basketMatches = await scrapeBasketball(page);
    const ehfMatches = await scrapeEHF(page);
    const uefaMatches = await scrapeUEFA(page);
    const handballMatches = await scrapeHandball(page);

    // Équipes refusées (403) ou lues partiellement : on complète avec leurs matchs à venir du fichier actuel.
    // Un match déjà relu (même adversaire, compétition et journée) remplace l'ancien : cela met à jour date et heure.
    const fresh = [...footballMatches, ...basketMatches, ...handballMatches, ...ehfMatches, ...uefaMatches];
    const keyOf = (m) => [m.sourceUrl, m.away, m.competition, m.round].join('|');
    const freshKeys = new Set(fresh.map(keyOf));
    const kept = [];
    if (blockedUrls.size > 0 && fs.existsSync(OUTPUT_FILE)) {
        try {
            const previous = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
            const today = new Date(); today.setHours(0, 0, 0, 0);
            previous.forEach(m => {
                if (blockedUrls.has(m.sourceUrl) && new Date(m.isoDate) >= today && !freshKeys.has(keyOf(m))) {
                    kept.push({ ...m, timestamp: Date.parse(m.isoDate) });
                }
            });
            console.log(`\n⛔ ${blockedUrls.size} page(s) refusée(s) ou lue(s) partiellement : ${kept.length} match(s) conservé(s) depuis le fichier actuel.`);
        } catch (e) { /* fichier actuel illisible : rien à conserver */ }
    }

    // Fusion et tri par date
    const allMatches = [...fresh, ...kept]
        .sort((a, b) => a.timestamp - b.timestamp)
        .map(({ timestamp, ...rest }) => rest);

    // Garde-fou : si le scraping a presque tout perdu (site en panne, sélecteur cassé), on garde le fichier actuel
    if (fs.existsSync(OUTPUT_FILE)) {
        try {
            const previous = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
            if (Array.isArray(previous) && previous.length >= 20 && allMatches.length < previous.length * 0.5) {
                console.error(`❌ Seulement ${allMatches.length} matchs récupérés (contre ${previous.length} dans le fichier actuel). ${OUTPUT_FILE} n'est PAS modifié.`);
                await browser.close();
                process.exit(1);
            }
        } catch (e) { /* fichier actuel illisible : on l'écrase */ }
    }

    // Sauvegarde
    if (!fs.existsSync('data')) fs.mkdirSync('data');
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allMatches, null, 4));
    
    console.log(`\n====================================`);
    console.log(`✨ FIN DU SCRAPING GLOBAL`);
    console.log(`🤾 Handball (EHF inclus) : ${handballMatches.length + ehfMatches.length}`);
    console.log(`🏀 Basketball : ${basketMatches.length}`);
    console.log(`⚽ Football (UEFA inclus) : ${footballMatches.length + uefaMatches.length}`);
    console.log(`📂 Fichier ${OUTPUT_FILE} mis à jour (${allMatches.length} matchs).`);
    console.log(`====================================`);

    await browser.close();
}

module.exports = { scrapeFootball, scrapeBasketball, scrapeHandball, extractFFBBMatches };

if (require.main === module) {
    run().catch(err => { console.error(err); process.exit(1); });
}
