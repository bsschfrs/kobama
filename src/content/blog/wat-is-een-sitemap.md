---
title: "Wat is een sitemap en heb je er een nodig?"
description: "Wat een sitemap is, wanneer je website er een nodig heeft en hoe je hem bij Google aanmeldt. Uitgelegd voor ondernemers, met wat Google er zelf over zegt."
date: 2026-12-08T09:00:00+01:00
image: "/images/blog/wat-is-een-sitemap.svg"
imageAlt: "Illustratie met bouwblokken: een plat antraciet blok als lijst, met daarop een rij van drie blauwe en één oranje blok als de pagina's die in de lijst staan."
---

Een sitemap is een bestand met een lijst van de pagina's op je website. Zoekmachines zoals Google gebruiken die lijst om je pagina's sneller te vinden. Een kleine website die goed is gelinkt, vindt Google meestal ook zonder sitemap, maar een sitemap kan geen kwaad.

Je leest hier wat een sitemap precies is, wanneer je er een nodig hebt en hoe je hem aanmeldt bij Google.

## Wat is een sitemap?

Een sitemap is een bestand waarin staat welke pagina's er op je website zijn. Google beschrijft het in zijn [uitleg over sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) als een bestand met de pagina's, video's en andere bestanden op een site, en hoe die met elkaar samenhangen.

In een sitemap kan ook staan wanneer een pagina voor het laatst is bijgewerkt. Heeft je site pagina's in meerdere talen, dan kan de sitemap aangeven welke versies bij elkaar horen.

Een sitemap is bedoeld voor zoekmachines, niet voor bezoekers. Bezoekers zien hem meestal nooit.

## Wat is een XML-sitemap?

Een XML-sitemap is de meest gebruikte vorm van een sitemap. XML is een bestandsformaat dat computers makkelijk lezen. Je vindt een XML-sitemap vaak op een adres als `jouwsite.nl/sitemap.xml`.

Google accepteert volgens zijn [handleiding voor het maken van een sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) drie vormen: een XML-sitemap, een RSS- of Atom-feed, en een gewoon tekstbestand met één adres per regel. Google heeft geen voorkeur voor een van de drie.

Een HTML-sitemap is iets anders. Dat is een gewone pagina op je site met links naar al je pagina's, bedoeld voor bezoekers. Die kun je niet als sitemap bij Google aanmelden.

## Heeft jouw website een sitemap nodig?

Een kleine website die goed is gelinkt, heeft niet per se een sitemap nodig. Google noemt een site klein bij ongeveer 500 pagina's of minder. Als al die pagina's via links vanaf je homepage te vinden zijn, ontdekt Google ze meestal vanzelf.

Een sitemap helpt wel in deze situaties:

- **Je site is groot**, met veel pagina's.
- **Je site is nieuw** en heeft nog weinig links vanaf andere websites.
- **Je site heeft veel video's of afbeeldingen** die je in Google wilt laten zien.

Ook voor een kleine site is een sitemap handig. Je helpt Google ermee om nieuwe pagina's sneller te vinden, zoals een nieuw blogartikel.

## Zorgt een sitemap ervoor dat je in Google komt?

Een sitemap zorgt er niet voor dat je pagina's in Google komen. Google schrijft dat een sitemap helpt bij het vinden van pagina's, maar dat het geen garantie is dat Google ze bezoekt of opneemt.

Of een pagina in de zoekresultaten komt, hangt vooral af van de inhoud. Wat Google belangrijk vindt, lees je in [hoger in Google komen](/blog/hoger-in-google-komen/).

Een pagina die niet in je sitemap staat, kan ook gewoon in Google komen. Wil je een pagina juist buiten Google houden, dan heb je een `noindex`-instelling op die pagina nodig.

## Hoe maak je een sitemap?

De meeste websitesystemen maken een sitemap automatisch. Google noemt WordPress, Wix en Blogger als voorbeelden van systemen die dat al doen. Kijk dus eerst of je site er al een heeft, bijvoorbeeld op `jouwsite.nl/sitemap.xml`.

Heb je een site met maar een paar pagina's en geen sitemap, dan kun je er met de hand een maken. Voor grotere sites laat je hem automatisch maken, zodat hij altijd klopt.

Let op deze punten:

- Zet alleen pagina's in de sitemap die je in Google wilt laten zien.
- Gebruik volledige adressen, zoals `https://www.jouwsite.nl/contact/`.
- Eén sitemap mag maximaal 50.000 adressen of 50 MB bevatten. Heb je meer, dan splits je hem op.

## Hoe meld je een sitemap aan bij Google?

Je meldt een sitemap aan via Google Search Console, de gratis tool van Google voor website-eigenaren. Daarin staat een rapport "Sitemaps" waar je het adres van je sitemap invult.

Een tweede manier is een regel in je `robots.txt`-bestand, het bestand dat zoekmachines vertelt wat ze mogen bezoeken. Die regel ziet er zo uit: `Sitemap: https://www.jouwsite.nl/sitemap.xml`. Google leest hem de volgende keer dat het je robots.txt bekijkt.

Google noemt het aanmelden van een sitemap een hint. Het is dus geen garantie dat Google hem meteen gebruikt.

## Hoe wij dit aanpakken

Op kobama.nl maakt de site bij elke nieuwe versie automatisch een nieuwe sitemap. Er staan alleen pagina's in die live zijn. Een blogartikel dat nog gepland staat, komt pas in de sitemap op de dag dat het verschijnt.

In ons robots.txt-bestand staat een verwijzing naar de sitemap. Zo vindt Google hem ook zonder dat we hem steeds opnieuw aanmelden.

Welke andere technische onderdelen je website nodig heeft, lees je in [wat is technische SEO](/blog/technische-seo/).

## Veelgestelde vragen

### Waar vind ik de sitemap van mijn website?

De sitemap van je website staat meestal op een vast adres, zoals `jouwsite.nl/sitemap.xml` of `jouwsite.nl/sitemap-index.xml`. Kijk ook in je `robots.txt`-bestand op `jouwsite.nl/robots.txt`: daar staat vaak een regel die naar de sitemap verwijst. Vind je niets, vraag het dan aan je webbouwer.

### Wat is een sitemapgenerator?

Een sitemapgenerator is een programma of online tool die automatisch een sitemap voor je website maakt. De tool loopt je site langs en zet alle gevonden pagina's in een bestand. Gebruik je een websitesysteem dat zelf al een sitemap maakt, dan heb je zo'n tool niet nodig.

### Gebruikt Google de prioriteit en wijzigingsfrequentie in een sitemap?

Google gebruikt de velden voor prioriteit en wijzigingsfrequentie in een sitemap niet. Dat staat in de handleiding van Google. De datum van de laatste wijziging gebruikt Google wel, als die klopt met de echte laatste inhoudelijke wijziging van de pagina.

### Hoe vaak moet ik mijn sitemap bijwerken?

Een sitemap werk je bij zodra er pagina's bijkomen of verdwijnen. Laat je websitesysteem dat automatisch doen, dan hoef je er niet naar om te kijken. Een sitemap die met de hand is gemaakt, moet je zelf aanpassen.

## Kort samengevat

Een sitemap is een lijst van je pagina's voor zoekmachines. Een kleine, goed gelinkte site vindt Google meestal ook zonder sitemap, maar een sitemap helpt om nieuwe pagina's sneller gevonden te laten worden. De meeste websitesystemen maken hem automatisch. Meld hem aan in Google Search Console of zet hem in je robots.txt.
