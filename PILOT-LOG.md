# Pilot 1: KOBAMA.nl (eigen site)

Playbook *Websites with Claude*, Phase 0 stap 0.6: de volledige pipeline eerst op de eigen
site draaien, frictie opschrijven en de house kit verbeteren vóór de eerste klant.

## Meten (playbook §10.3)

Vul per stap in. Schat niet achteraf: noteer het meteen.

| Pipelinestap | Uren (wie) | AI-kosten / gebruik | Build-loop-rondes tot QA groen | Opmerkingen |
|---|---|---|---|---|
| 1. Intake | | | | |
| 2. Beeldaudit en route | | | | |
| 3. Pagina-opzet en copy | | | | |
| 4. Brief | | | | |
| 5. Homepage-richtingen | | | | v1 "Hollands licht" en v2 "Bouwstenen" |
| 6. Homepage bouwen | | | | |
| 7. Overige pagina's | | | | privacy + 404 |
| 8. Klantronde | | | | |
| 9. Livegang | | | | |

Wat moest met de hand worden hersteld, en welke regel in CLAUDE.md had dat voorkomen?

- 2026-09-24: een regelafbreking in JSX slikte de spatie vóór een link ("deAutoriteit").
  Alleen zichtbaar in de screenshot, niet in een automatische check. Regel: bij tekst met
  inline links altijd de screenshot lezen, niet alleen de QA-uitslag.
- 2026-09-24: de playbook-uitlijning werd eerst op de oude codebase
  (`~/Documents/Private/KOBAMA`, v1) gedaan in plaats van op kv2. Regel voor de house kit:
  noteer per klant in één bestand welke map de actuele is.

## Blokkeert livegang

`npm run qa -- --launch` faalt tot deze punten zijn opgelost:

- [x] Bio en portret van Koen vervangen, `isPlaceholder` in `copy.ts` staat op `false`.
- [ ] KvK-nummer, btw-nummer en adres in `src/content/site.ts` (verschijnen op `/bedrijfsgegevens/`).
- [x] Bewaartermijn in het privacybeleid (12 maanden voor leads, 6 oktober 2026).
- [ ] Privacybeleid één keer laten checken door een
      adviseur (playbook §9), ook op het Meta-leadformulier.
- [x] Domein bevestigd: `https://www.kobama.nl` is de hoofdversie, kobama.nl stuurt met een
      308 door (10 november 2026). Staat in `site.ts` en `astro.config.mjs`.
- [ ] Bas en Mats bevestigen hun eigen bio (feiten over opleiding en ervaring).
- [ ] Eerste echte blogartikel schrijven en de placeholder in `src/content/blog/` vervangen.
- [ ] Na livegang: sitemap indienen in Google Search Console, en `npm run qa -- --launch --external`.

## Bewuste afwijkingen van het playbook

Het playbook is de standaard; deze keuzes wijken af. Beslis per punt of het zo blijft,
en werk dan het brief of het playbook bij.

1. **Twee bewegingsmomenten in plaats van één signature-element.** Het brief kiest bewust
   voor logo-opbouw in de hero én in Werkwijze, plus het naamkaartje in het voorbeeld.
   Het playbook zegt: één signature-element, één georkestreerd bewegingsmoment.
2. **Verzonnen voorbeeldbedrijf zonder label.** De transformatie toont loodgieter
   "Voorbeeld" met monteur "Tim" en "24/7". Het playbook wil verzonnen inhoud duidelijk
   gemarkeerd zien. Overweeg een klein zichtbaar label ("verzonnen voorbeeld").
3. **Mailto in plaats van een contactformulier.** Het playbook vraagt een werkend
   formulier; de formulierdienst is nog open beslissing 4. Mailto is nu de CTA-regel.
4. **Eén pagina in plaats van 5-12.** Bewust gekozen voor de eigen site (2026-09-24).
   Privacy en 404 zijn wel losse pagina's. Sinds 2026-11-10 is er ook een blog (`/blog/`),
   met nu alleen een placeholder-artikel tot de founders het eerste artikel schrijven.
5. **Geen git-repository.** Het playbook gaat uit van Git + een privé GitHub-repo per site.

## Tools

- Playwright MCP en Anthropic's `frontend-design`-plugin zijn geïnstalleerd (user scope,
  2026-09-24). Test uit playbook stap 0.2: laat Claude een site openen met Playwright en
  een screenshot maken op 390px.
- QA-gate: `npm run qa` (zie de kop van `scripts/qa.mjs` voor de opties).

## Geleerd over de QA-gate (10 november 2026)

- **De QA-server moet comprimeren zoals de host.** `scripts/qa.mjs` serveerde `dist/`
  zonder gzip. Lighthouse (gesimuleerd 4G) zag daardoor 50 KB HTML en 117 KB JS
  ongecomprimeerd en gaf de homepage 88-93. Met gzip, zoals Vercel live doet: 97-98.
  CSS inlinen hielp zonder compressie niets en met compressie ook niet, dus teruggedraaid.
  Les voor de house kit: meet altijd tegen dezelfde compressie als productie.
- **Nieuwe Playwright-browser, nieuwe QA-fout.** Na `npx playwright install chromium` telde
  QA de `<img>`-tags zonder `src` in de track-record-preview als kapot beeld. Die hebben nu
  het eerste screenshot als lazy `src` tot de hover het echte beeld zet.

## Geleerd over inplannen (12 november 2026)

- **GitHub-cron is niet op tijd.** `*/15 * * * *` werd in de praktijk ongeveer elke 6 à 7 uur
  uitgevoerd. Het artikel van 09:00 bleef daardoor offline tot iemand handmatig een run startte.
  GitHub garandeert geen tijdstip voor geplande workflows, zeker niet bij kleine repo's.
- **Oplossing:** een Vercel Cron (`vercel.json` + `api/publish.js`) die de deploy hook elke
  ochtend aanroept, met de GitHub-workflow als reserve. Op het Hobby-plan draait een cron één
  keer per dag ergens binnen het ingestelde uur; twee crons (07:00 en 08:00 UTC) dekken
  winter- en zomertijd. Les voor de house kit: geplande publicatie hoort bij de host, niet bij CI.
- **Vervolg (14 november 2026): de Vercel Cron bleek ook niet te werken.** De run van de ochtend
  startte geen build, en "Run" in het dashboard bereikte `/api/publish` niet (geen aanroep in de
  runtime-logs). Vermoeden: `kobama.nl` staat op een 308-doorverwijzing naar `www.kobama.nl` en een
  cron volgt geen doorverwijzingen. De deploy hook zelf werkt wel. Oplossing: een geplande
  cloud-routine van Claude (09:05 en 12:05 Europe/Amsterdam, in UTC `5 8,11 * * *`, alleen de
  Vercel-koppeling) start via de Vercel-tools een redeploy van de laatste productie-build en meldt
  READY. Getest op 14 november: build binnen 40 seconden klaar. De routine draait in UTC: na de
  overgang naar zomertijd schuiven de tijden een uur op. De Vercel Cron en de GitHub-workflow blijven
  staan als reserve.
  Les voor de house kit: test een geplande publicatie met een echt proefartikel op de echte
  hostnaam voordat je erop vertrouwt, en controleer of de cron zijn doel zonder doorverwijzing bereikt.

## SEO-groeiopdracht (13 november 2026)

- **Een rapport kan buiten de feiten van het project schrijven.** De opdracht vroeg om casepagina's
  en landingspagina's met inhoud die nergens bevestigd staat (wat KOBAMA per project deed,
  doorlooptijd, redirectdienst). Oplossing: copy alleen uit FOUNDER-INPUT.md en wat de klantsite
  zelf toont; de casepagina's staan op `noindex` en buiten de sitemap via `src/content/cases.ts`
  tot een founder de projectinformatie bevestigt.
- **Zoekintentie-overlap.** De landingspagina `/website-laten-maken-zzp/` en het geplande artikel
  `/blog/website-laten-maken-zzp/` mikken op dezelfde zoekterm. Blog is informatief, landing is
  commercieel en ze linken naar elkaar; volg in Search Console of ze elkaar verdringen.
- **De loodgietersdemo blijft staan** (zie rapport): HTML met `aria-hidden`, een paar KB, scherp op
  elke breedte. Twee afbeeldingen zijn zwaarder en minder scherp, voor onzekere SEO-winst.

## Koopintentie en GEO (24 november 2026)

- Search Console liet na twee weken vooral vertoningen op informatieve termen zien, op positie 30 tot 70. Daarom twee dienstpagina's met koopintentie toegevoegd: /website-laten-maken-amsterdam/ (1.000 per maand, zwakke concurrentie) en /professionele-website-laten-maken/ (1.500 per maand). Plus een reeks artikelen dichter bij de keuze voor een webbouwer (zie CONTENT-ROADMAP, derde tak).
- De "Gemaakt door KOBAMA"-links op de klantsites staan er wel, maar alleen na JavaScript (Vite-apps). Ahrefs ziet ze daarom niet; Google rendert JavaScript en vindt ze later wel. Les: controleer een footerlink in een echte browser, niet met curl.
- GEO: volgens Google is optimaliseren voor AI-antwoorden gewoon SEO. Geen llms.txt. Wel: Bing Webmaster Tools (ChatGPT en Copilot leunen op Bing), antwoord-eerst schrijven, eigen ervaring, en vermeldingen op andere sites.

## Geleerd van sites die klanten via AI-assistenten krijgen (24 november 2026)

Bekeken: esdoorndevries.nl (B2B-afspraken) en dealerpilot.nl (AI-assistent voor autobedrijven). Volgens Bas krijgen
beide veel klanten via ChatGPT of Claude. Dat konden we niet zelf controleren. Wat wel te zien is:

- Beide scoren bijna niet in Google (Ahrefs: 3 en 0 zoekwoorden). AI-zichtbaarheid komt hier dus niet uit Google-posities.
- Een smalle, precieze positionering in één zin ("AI-assistent voor autobedrijven"). Een AI-assistent die een
  specifieke vraag krijgt, heeft dan weinig andere kandidaten.
- Harde, overneembare feiten: exacte prijzen met "excl. btw", rechtsvorm, KvK, adres, telefoon. Zowel zichtbaar als in
  structured data (Offer met prijs, Organization met legalName en adres).
- Een prijzenpagina. Kobama.nl heeft die nog niet.
- Bewijs van buiten: Google-reviews (4,7) en een opleidingspartner (IVA Driebergen).
- Weinig pagina's is genoeg: dealerpilot heeft er tien, zonder blog. Esdoorn heeft wel llms.txt, dealerpilot niet.

Voor KOBAMA blokkeert vooral het ontbreken van bevestigde feiten (btw, adres, KvK, telefoon, doorlooptijd, reviews).

## 7 december 2026: de artikelwachtrij liep leeg

Na 2 december verscheen er geen nieuw artikel. De techniek werkte; er stond gewoon niets meer
ingepland, en niemand kreeg daar een seintje van. Les: plan altijd een nieuwe reeks voordat de
vorige op is, en laat Claude bij elke inplanbeurt melden tot welke datum de wachtrij loopt.
Artikel 2 (maatwerk, WordPress of sjabloon) bleef liggen omdat de bouwwijze niet bevestigd was.
Met vier meerkeuzevragen via de vragenkaart was het interview in een paar minuten rond.
