// Diagnostic : que voit réellement Puppeteer sur chaque source depuis la machine qui l'exécute ?
// (statut HTTP, titre, début du texte, capture d'écran). Utile pour comprendre un blocage anti-bot.
const puppeteer = require('puppeteer');
const fs = require('fs');

const TARGETS = [
    { id: 'fff-football', url: 'https://epreuves.fff.fr/competition/club/542781-a-f-c-compiegne/equipe/2026_22206_SEM_1/saison', selector: 'app-match-score' },
    { id: 'ffbb-basket', url: 'https://competitions.ffbb.com/ligues/cvl/comites/0028/clubs/cvl0028005/equipes/200000005334729', selector: 'h1.font-AgencyFBBlackComp' },
    { id: 'ffhandball', url: 'https://www.ffhandball.fr/competitions/saison-2026-2027-22/national/ligue-butagaz-energie-2026-2027-30618/equipe-2118505/', selector: '[class*="block_component__"]' },
    { id: 'ehf', url: 'https://ehfcl.eurohandball.com/men/2026-27/clubs/details/hputODilVqNbBbAttPlUww/ParisSaintGermain/', selector: '.table-row--results' },
    { id: 'uefa', url: 'https://fr.uefa.com/uefachampionsleague/clubs/52747--paris/matches/', selector: 'pk-match-unit, .pk-match-unit' },
];

(async () => {
    fs.mkdirSync('diag', { recursive: true });
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 1000 });
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    for (const t of TARGETS) {
        const out = { id: t.id };
        try {
            const resp = await page.goto(t.url, { waitUntil: 'networkidle2', timeout: 45000 });
            out.status = resp && resp.status();
            out.title = await page.title();
            out.selectorFound = !!(await page.waitForSelector(t.selector, { timeout: 12000 }).catch(() => null));
            out.body = (await page.evaluate(() => document.body ? document.body.innerText : '')).replace(/\s+/g, ' ').slice(0, 200);
            await page.screenshot({ path: `diag/${t.id}.png` });
        } catch (e) {
            out.error = e.message;
        }
        console.log(JSON.stringify(out));
    }
    await browser.close();
})();
