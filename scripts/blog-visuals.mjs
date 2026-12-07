// Illustraties bij blogartikelen: de isometrische bouwstenen uit het logo, als code getekend.
// Geen AI-beeld (CLAUDE.md). Zelfde projectie en kleuren als src/components/IsoBlocks.astro.
//
// Per artikel staat hieronder een compositie van blokken. Het script schrijft:
//   public/images/blog/<slug>.svg  (in het artikel)
//   public/images/blog/<slug>.png  (1200x630, deelbeeld en BlogPosting-image)
//
// Draaien na een nieuwe of gewijzigde compositie:
//   node scripts/blog-visuals.mjs
// Zet daarna in het artikel: image: "/images/blog/<slug>.svg" en imageAlt: "…".

import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const W = 1200, H = 630, PAD = 48;
const BG = "#F1F2F0"; // --bg
// Kleuren per vlak: boven, links, rechts (uit IsoBlocks.astro, gemeten uit het logo).
const COLORS = {
  blue: ["#2E96C8", "#0A74A6", "#075B83"],
  orange: ["#F2804D", "#DB521C", "#AE3F13"],
  charcoal: ["#4B4B4B", "#2F2F2F", "#1C1C1C"],
};
const GHOST = "#9da19e"; // zelfde stippellijn als de werkwijze-sectie

/**
 * Composities. Een blok: [x, y, z, dx, dy, dz, kleur]. kleur "ghost" = gestippelde contour
 * achter of naast blokken (eerst getekend); "ghost-top" = gestippelde contour die óp of vóór
 * een blok staat (als laatste getekend, zodat hij zichtbaar blijft).
 * x loopt naar rechtsonder, y naar linksonder, z omhoog.
 */
const VISUALS = {
  // Eenmalig tegenover terugkerend: één blauw blok (de bouw, één keer betaald). Daarnaast
  // oranje blokken die per jaar hoger worden: terugkerende kosten tellen op. De laatste is
  // een gestippelde contour: waar het naartoe kan groeien als je blijft betalen voor niets.
  "wat-kost-een-website-laten-maken": [
    // De rij loopt over -y: op het scherm van linksvoor naar rechtsachter, dus oplopend.
    [0, 2.2, 0, 1.6, 1.6, 1.6, "blue"],
    [0.3, 0.6, 0, 1, 1, 0.6, "orange"],
    [0.3, -0.9, 0, 1, 1, 1.2, "orange"],
    [0.3, -2.4, 0, 1, 1, 1.8, "orange"],
    [0.3, -3.9, 0, 1, 1, 2.8, "ghost"],
  ],
  // Gevonden worden in de buurt: een raster van lage gestippelde blokjes (andere bedrijven),
  // met in het midden één blauw blok dat eruit springt (een volledig ingevuld profiel).
  "google-bedrijfsprofiel-aanmaken": [
    ...[0, 1.5, 3].flatMap((x) => [0, 1.5, 3].filter((y) => !(x === 1.5 && y === 1.5))
      .map((y) => [x, y, 0, 1, 1, 0.5, "ghost"])),
    [1.5, 1.5, 0, 1, 1, 2.2, "blue"],
  ],
  // Onderhoud: een site van twee blokken (antraciet onder, blauw boven). Bovenop een
  // gestippelde contour: daar komt de aanpassing. Het kleine oranje blok ernaast is die
  // aanpassing, klaar om erop te zetten.
  "website-onderhoud": [
    [0, 0, 0, 1.6, 1.6, 1.2, "charcoal"],
    [0, 0, 1.2, 1.6, 1.6, 1.2, "blue"],
    [0.3, 0.3, 2.4, 1, 1, 0.6, "ghost-top"],
    [2.4, 0.3, 0, 1, 1, 0.6, "orange"],
  ],
  // Domeinnaam en hosting: een brede antraciet plaat is de hosting (de grond waarop je
  // site staat), het blauwe blok erop is de website, het lage oranje blok ervoor is het
  // naambordje: de domeinnaam.
  "domeinnaam-en-hosting": [
    [0, 0, 0, 3.2, 3.2, 0.4, "charcoal"],
    [0.7, 0.7, 0.4, 1.6, 1.6, 1.6, "blue"],
    [3.6, 1.1, 0, 0.9, 0.9, 0.35, "orange"],
  ],
  // Zzp'er: één compacte site die op zichzelf staat. Antraciet fundament (de verplichte
  // gegevens), één blauw blok (de one-pager), een klein oranje blok bovenop (contact).
  "website-laten-maken-zzp": [
    [0, 0, 0, 2.4, 2.4, 0.4, "charcoal"],
    [0.4, 0.4, 0.4, 1.6, 1.6, 1.6, "blue"],
    [0.7, 0.7, 2, 1, 1, 0.6, "orange"],
  ],
  // Goedkoop: de site (blauw met oranje) is zo groot als nodig. De grote gestippelde
  // contour eromheen is wat je niet hoeft te bouwen of te betalen.
  "goedkope-website-laten-maken": [
    [0, 0, 0, 3.2, 3.2, 3.2, "ghost"],
    [0.8, 0.8, 0, 1.6, 1.6, 1.4, "blue"],
    [1.1, 1.1, 1.4, 1, 1, 0.6, "orange"],
  ],
  // Lokale SEO: één blauw blok (jouw bedrijf) midden in een ring van gestippelde contouren,
  // het gebied waarin klanten zoeken. Het kleine oranje blok ernaast is de klant in de buurt.
  "lokale-seo": [
    ...[0, 1.6, 3.2, 4.8].flatMap((x) => [0, 1.6, 3.2, 4.8]
      .filter((y) => (x === 0 || x === 4.8 || y === 0 || y === 4.8))
      .map((y) => [x, y, 0, 0.9, 0.9, 0.3, "ghost"])),
    [2, 2, 0, 1.6, 1.6, 1.8, "blue"],
    [1.5, 4.2, 0, 0.8, 0.8, 0.5, "orange"],
  ],
  // Pijler: de drie blokken van het logo, in elkaar gezet. Antraciet onderaan, blauw erop,
  // oranje ernaast: een website bouw je uit een paar onderdelen die bij elkaar horen.
  "website-laten-maken": [
    [0, 0, 0, 2.4, 2.4, 1.2, "charcoal"],
    [0, 0, 1.2, 2.4, 2.4, 1.2, "blue"],
    [2.4, 0.4, 0, 1.4, 1.4, 1.8, "orange"],
  ],
  // SEO uitbesteden: jij zet de basis neer (blauw), een ander zet er iets op (oranje),
  // de gestippelde contour erboven is wat er nog kan komen.
  "seo-uitbesteden": [
    [0, 0, 0, 1.6, 1.6, 1.2, "blue"],
    [0.3, 0.3, 1.2, 1, 1, 0.8, "orange"],
    [0.3, 0.3, 2, 1, 1, 0.8, "ghost-top"],
  ],
  // Technische SEO: de brede antraciet onderlaag is de techniek waar de rest op staat.
  "technische-seo": [
    [0, 0, 0, 3.2, 3.2, 0.5, "charcoal"],
    [0.4, 0.4, 0.5, 1.4, 1.4, 1.4, "blue"],
    [1.9, 1.9, 0.5, 1, 1, 0.9, "orange"],
  ],
  // SEO-teksten: platte blauwe lagen als regels tekst, oranje bovenop als de kop.
  "seo-teksten": [
    [0, 0, 0, 2.6, 1.6, 0.35, "blue"],
    [0, 0, 0.35, 2.2, 1.6, 0.35, "blue"],
    [0, 0, 0.7, 1.8, 1.6, 0.35, "blue"],
    [0, 0, 1.05, 1.2, 1.6, 0.45, "orange"],
  ],
  // Hoger in Google: een oplopende rij, van een lage contour naar een hoog oranje blok.
  "hoger-in-google-komen": [
    [0.3, 1.5, 0, 1, 1, 0.6, "ghost"],
    [0.3, 0, 0, 1, 1, 1.2, "blue"],
    [0.3, -1.5, 0, 1, 1, 1.8, "blue"],
    [0.3, -3, 0, 1, 1, 2.6, "orange"],
  ],
  // Privacyverklaring: een laag antraciet blok schermt het blauwe blok af.
  "privacyverklaring-website": [
    [0, 0, 0, 1.6, 1.6, 1.8, "blue"],
    [1.9, 0, 0, 0.4, 1.6, 0.9, "charcoal"],
    [0, 2, 0, 0.8, 0.8, 0.5, "orange"],
  ],
  // Websiteteksten: wat jij aanlevert (oranje) wordt een rij pagina's tekst (blauw, staand).
  "website-teksten-laten-schrijven": [
    [0, 0, 0, 1.4, 0.25, 1.8, "blue"],
    [0, 0.55, 0, 1.4, 0.25, 1.8, "blue"],
    [0, 1.1, 0, 1.4, 0.25, 1.8, "blue"],
    [0.25, 2, 0, 0.9, 0.9, 0.9, "orange"],
  ],
  // SSL-certificaat: een gestippelde beschermlaag rond de site, het oranje slot ervoor.
  "ssl-certificaat": [
    [0, 0, 0, 2.8, 2.8, 2.4, "ghost"],
    [0.6, 0.6, 0, 1.6, 1.6, 1.6, "blue"],
    [3.1, 1.05, 0, 0.7, 0.7, 0.7, "orange"],
  ],
  // Meta description: de pagina (blauw) met de korte beschrijving ervoor (lang plat oranje).
  "meta-description": [
    [0, 0, 0, 1.8, 1.8, 1.8, "blue"],
    [2.1, 0, 0, 0.5, 1.8, 0.3, "orange"],
  ],
  // Offerte: een hoog blauw blok met een rij kleine oranje blokken (de onderdelen).
  "website-offerte": [
    [0, 0, 0, 1.4, 1.4, 2.6, "blue"],
    [1.8, 0, 0, 0.5, 0.5, 0.5, "orange"],
    [1.8, 0.7, 0, 0.5, 0.5, 0.5, "orange"],
    [1.8, 1.4, 0, 0.5, 0.5, 0.5, "orange"],
  ],
  // Zelf maken of laten maken: losse kleine blokken links, een af blok rechts.
  "zelf-website-maken-of-laten-maken": [
    [0, 0, 0, 0.6, 0.6, 0.6, "ghost"],
    [0.8, 0, 0, 0.6, 0.6, 0.6, "ghost"],
    [0, 0.8, 0, 0.6, 0.6, 0.6, "ghost"],
    [2.4, 0, 0, 1.4, 1.4, 1.4, "blue"],
    [2.85, 0.45, 1.4, 0.5, 0.5, 0.5, "orange"],
  ],
  // Webdesigner kiezen: een los blok, een hoge stapel en een groepje van drie.
  "webdesigner-kiezen": [
    [0, 0, 0, 0.7, 0.7, 0.7, "charcoal"],
    [1.3, 0, 0, 0.9, 0.9, 2.4, "charcoal"],
    [2.8, 0, 0, 0.6, 0.6, 0.6, "blue"],
    [2.8, 0.75, 0, 0.6, 0.6, 0.6, "blue"],
    [2.8, 0, 0.6, 0.6, 0.6, 0.6, "orange"],
  ],
  // Bouwbedrijf: brede fundering, blauwe muren, oranje dak.
  "website-bouwbedrijf": [
    [0, 0, 0, 2.8, 2.0, 0.3, "charcoal"],
    [0.3, 0.3, 0.3, 0.6, 1.4, 1.4, "blue"],
    [1.9, 0.3, 0.3, 0.6, 1.4, 1.4, "blue"],
    [0.3, 0.3, 1.7, 2.2, 1.4, 0.4, "orange"],
  ],
  // Landingspagina: groot blauw blok (de site) met los oranje blok ervoor (de ene pagina).
  "wat-is-een-landingspagina": [
    [0, 0, 0, 2.0, 2.0, 1.6, "blue"],
    [2.4, 0.6, 0, 0.8, 0.8, 0.8, "orange"],
  ],
  // Zakelijk e-mailadres: plat blauw blok (envelop) met klein oranje blok (domeinnaam).
  "zakelijk-e-mailadres": [
    [0, 0, 0, 2.4, 1.6, 0.4, "blue"],
    [0.9, 0.55, 0.4, 0.6, 0.5, 0.4, "orange"],
  ],
  // Cms: blauw blok (site) met plat antraciet paneel ervoor en oranje knop.
  "wat-is-een-cms": [
    [0, 0, 0, 1.8, 1.8, 1.8, "blue"],
    [2.2, 0, 0, 0.9, 1.8, 0.25, "charcoal"],
    [2.4, 0.6, 0.25, 0.4, 0.4, 0.3, "orange"],
  ],
  // Drie manieren van bouwen, van linksvoor naar rechtsachter. WordPress: een antraciet basis
  // met losse oranje blokjes erop (plug-ins). Sjabloon: een antraciet blok dat zijn vaste mal
  // (gestippeld) niet vult. Maatwerk: één blauw blok dat precies past.
  "maatwerk-website": [
    [0, 4.0, 0, 1.4, 1.4, 0.7, "charcoal"],
    [0.1, 4.1, 0.7, 0.5, 0.5, 0.4, "orange"],
    [0.8, 4.1, 0.7, 0.5, 0.5, 0.6, "orange"],
    [0.1, 4.8, 0.7, 0.5, 0.5, 0.3, "orange"],
    [0, 1.6, 0, 1.4, 1.4, 1.4, "ghost"],
    [0.25, 1.85, 0, 0.9, 0.9, 0.9, "charcoal"],
    [0, -0.8, 0, 1.4, 1.4, 1.4, "blue"],
  ],
  // Sitemap: een plat antraciet blok als lijst, met een rij blauwe pagina's en vooraan oranje.
  "wat-is-een-sitemap": [
    [0, 0, 0, 1.2, 4.2, 0.3, "charcoal"],
    [0.25, 0.2, 0.3, 0.7, 0.7, 0.5, "orange"],
    [0.25, 1.2, 0.3, 0.7, 0.7, 0.5, "blue"],
    [0.25, 2.2, 0.3, 0.7, 0.7, 0.5, "blue"],
    [0.25, 3.2, 0.3, 0.7, 0.7, 0.5, "blue"],
  ],
  // Favicon: een groot plat venster met linksboven een klein oranje pictogram.
  "wat-is-een-favicon": [
    [0, 0, 0, 3.2, 2.4, 0.3, "charcoal"],
    [0.2, 1.7, 0.3, 0.5, 0.5, 0.35, "orange"],
  ],
  // Alt-tekst: een blauw blok als afbeelding met ervoor een smal plat oranje blok als tekst.
  "alt-tekst": [
    [0, 0, 0, 1.8, 1.8, 1.8, "blue"],
    [2.1, 0, 0, 0.5, 1.8, 0.25, "orange"],
  ],
  // Interne links: een groot blauw blok in het midden, drie kleinere blokken eromheen.
  "interne-links": [
    [1.2, 1.2, 0, 1.4, 1.4, 1.4, "blue"],
    [-0.6, 1.6, 0, 0.7, 0.7, 0.7, "charcoal"],
    [1.6, -0.6, 0, 0.7, 0.7, 0.7, "charcoal"],
    [3.2, 3.2, 0, 0.7, 0.7, 0.7, "orange"],
  ],
  // Verhuizen: links de oude site als contour, rechts de nieuwe in blauw, ertussen redirects.
  "website-migreren": [
    [0, 3.4, 0, 1.4, 1.4, 1.4, "ghost"],
    [0.45, 2.55, 0, 0.5, 0.5, 0.25, "orange"],
    [0.45, 1.85, 0, 0.5, 0.5, 0.25, "orange"],
    [0.45, 1.15, 0, 0.5, 0.5, 0.25, "orange"],
    [0, -0.6, 0, 1.4, 1.4, 1.4, "blue"],
  ],
  // Webshop: een blauw blok als winkel, vooraan drie oranje producten en een platte kassa.
  "webshop-laten-maken": [
    [0, 0.6, 0, 1.8, 1.8, 1.8, "blue"],
    [2.1, 2.0, 0, 0.45, 0.45, 0.45, "orange"],
    [2.1, 1.35, 0, 0.45, 0.45, 0.45, "orange"],
    [2.1, 0.7, 0, 0.45, 0.45, 0.45, "orange"],
    [2.1, -0.4, 0, 0.9, 0.8, 0.25, "charcoal"],
  ],
};

const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
const proj = (x, y, z) => [(x - y) * C30, (x + y) * S30 - z];

function render(blocks) {
  // Schaal en verschuiving zo kiezen dat alles met marge in 1200x630 past.
  const all = blocks.flatMap(([x, y, z, dx, dy, dz]) =>
    [0, dx].flatMap((a) => [0, dy].flatMap((b) => [0, dz].map((c) => proj(x + a, y + b, z + c)))));
  const minX = Math.min(...all.map((p) => p[0])), maxX = Math.max(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1])), maxY = Math.max(...all.map((p) => p[1]));
  const U = Math.min((W - 2 * PAD) / (maxX - minX), (H - 2 * PAD) / (maxY - minY));
  const ox = (W - (maxX - minX) * U) / 2 - minX * U, oy = (H - (maxY - minY) * U) / 2 - minY * U;
  const P = (x, y, z) => { const [a, b] = proj(x, y, z); return [ox + a * U, oy + b * U]; };
  const pts = (a) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

  // Contouren eerst (dan lopen er nooit stippellijnen over een massief blok), daarna de
  // massieve blokken in schildersvolgorde: verst weg eerst.
  const depth = (b) => b[0] + b[1] + b[2];
  const pass = (b) => (b[6] === "ghost" ? 0 : b[6] === "ghost-top" ? 2 : 1);
  const order = [...blocks].sort((a, b) => pass(a) - pass(b) || depth(a) - depth(b));
  const out = [];
  for (const [x, y, z, dx, dy, dz, color] of order) {
    const z1 = z + dz;
    if (color === "ghost" || color === "ghost-top") {
      const E = [
        [P(x, y, z1), P(x + dx, y, z1)], [P(x + dx, y, z1), P(x + dx, y + dy, z1)], [P(x + dx, y + dy, z1), P(x, y + dy, z1)], [P(x, y + dy, z1), P(x, y, z1)],
        [P(x, y + dy, z), P(x, y + dy, z1)], [P(x + dx, y + dy, z), P(x + dx, y + dy, z1)], [P(x + dx, y, z), P(x + dx, y, z1)],
        [P(x, y + dy, z), P(x + dx, y + dy, z)], [P(x + dx, y + dy, z), P(x + dx, y, z)],
      ];
      out.push(`<g fill="none" stroke="${GHOST}" stroke-width="2.5" stroke-dasharray="8 8" stroke-linecap="round">${E.map(([a, c]) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"/>`).join("")}</g>`);
      continue;
    }
    const c = COLORS[color];
    out.push(
      `<polygon fill="${c[0]}" points="${pts([P(x, y, z1), P(x + dx, y, z1), P(x + dx, y + dy, z1), P(x, y + dy, z1)])}"/>`,
      `<polygon fill="${c[1]}" points="${pts([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z1), P(x, y + dy, z1)])}"/>`,
      `<polygon fill="${c[2]}" points="${pts([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z1), P(x + dx, y, z1)])}"/>`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${out.join("")}</svg>\n`;
}

const DIR = path.resolve("public/images/blog");
fs.mkdirSync(DIR, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [slug, blocks] of Object.entries(VISUALS)) {
  const svg = render(blocks);
  fs.writeFileSync(path.join(DIR, `${slug}.svg`), svg);
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: path.join(DIR, `${slug}.png`), clip: { x: 0, y: 0, width: W, height: H } });
  console.log(`geschreven: public/images/blog/${slug}.svg en .png`);
}
await browser.close();
