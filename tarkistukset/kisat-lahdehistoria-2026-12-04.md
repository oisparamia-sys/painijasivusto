# Kisat-haun lähdehistorian versiokorjaus 4.12.2026

## Juurisyy ja korjaus

Ajossa https://github.com/oisparamia-sys/painijasivusto/actions/runs/47373773587 varsinainen lähdehaku onnistui: kaksi kilpailua, 919 osallistujamerkintää, stale false ja errors tyhjä. Lähdepyynnöt täydensivät yhteistä lähdehistoriaa SQLite-ytimen muodostamisen jälkeen. tools/shared-database.cjs esti oikein julkaisun vanhalla archive_sha256-arvolla. Vanhat julkiset tiedot säilyivät.

Yhteisen kerääjän collect(..., export=True) muodostaa nyt ytimen version haun jälkeen ennen julkista vientiä. Se käyttää jo olemassa olevaa tarkistettua Kisat-taulujen välivarmistusta. Lähteitä ei haeta uudelleen, hyväksyttyjä tuloksia ei päätellä uudestaan eikä tarkistussummien ehtoja poisteta. Sama korjaus koskee sekä kevyttä tuntikierrosta että täyttä yhteistä hakua.

## Paikalliset testit

- Uusi regressio toistaa kaksi peräkkäistä arkistolisäystä. Vanhalla toteutuksella testi epäonnistui odotetusti arkistoversion eroon.
- Korjattu kerääjä: 4 testiä onnistui.
- Yhteinen tietokanta: 9 testiä onnistui.
- Kilpailuhakemistot: 11 testiä onnistui.
- Yhteinen hakuketju: 3 testiä onnistui.
- Kaikki 208 JavaScript-testiä onnistuivat. Ensimmäinen yritys tavallisessa tiedostohiekkalaatikossa ei voinut avata testin loopback-porttia (EPERM); normaali hyväksytty testiajo läpäisi tarkistuksen.
- Alkuperäinen aineisto, osallistujat, hyväksyntäjono, arkiston kaksi versiota sekä tietokannan eheys ja viite-eheys säilyivät testissä. Viety Kisat-aineisto käyttää samaa tulosversiota kuin tietokanta.

## Aiemman paketin toteutunut julkaisu

Palaute-, suosikki-, ICS-, tietokanta- ja toimintakuntotoiminnot yhdistettiin muutospyynnössä #31 commitilla 9fddf4dafdae6b88e82f3f5245cc7d921ee483da. Sen lopullinen PR-testi 47369540451 läpäisi 208 JavaScript-testiä ja kaikki 360 selaintestiä. Päähaaran julkaisu 47373721621 onnistui.

Ensimmäinen oikea kuntoraportti onnistui ajossa 47373757310. Automaattinen muutospyyntö #32 läpäisi testit ajossa 47373877832 ja yhdistyi commitilla 94aa00373f377699d3f328baa14610f9484a559c. Päähaaran testit ja julkaisu 47378837254 onnistuivat. Julkisen sivuston kahdeksan tarkistetun ohjelma- ja aineistotiedoston tavut vastasivat tätä julkaistua commitia.

Katso alla toteutunut uuden lähdehaun ketju ja viimeisen julkaisun tila.

## Commit

Viesti: Korjaa Kisat-haun arkistoversion päivitys ennen vientiä

Tiedostot:

- tools/competition-feed.py
- tools/test-competition-feed.py
- suunnitelmat/kisat-lahdehistoria-2026-12-04.md
- tarkistukset/kisat-lahdehistoria-2026-12-04.md

## Otteluaineiston virhetilatestin ajoitus

PR-ajossa 47411195695 359 selaintestiä onnistui ja yksi läpäisi vasta uusinnalla, mikä esti hyväksynnän oikein. Pienen Chromium-puhelinkoon testissä vain ensimmäinen otteluaineistopyyntö katkaistiin; alustuksen toinen hyväksyttävä latausyritys saattoi valmistua ennen virhetilan tarkistusta. Testi pitää nyt lähteen poikki, kunnes se on varmistanut epäonnistuneen pyynnön, näkyvän uudelleenyrityspainikkeen ja piilossa olevan ottelusovelluksen. Verkkopalautus sallitaan vasta juuri ennen testin tekemää uudelleenyritystä. Tuotannon latauslogiikkaa, testien aikarajaa tai failOnFlakyTests-vaatimusta ei muuteta.

Lisäcommitin tiedostot: tools/browser-tests/mobile.spec.cjs ja tämä raportti. Viesti: Vakauta otteluaineiston katkon ja uudelleenyrityksen testi.

## Lopulliset todennetut tulokset

- Kaikkien 13 Python-testisarjan 102 tapausta ja kaikki 208 JavaScript-testiä hyväksyttiin lopullisella koodilla.
- Korjattu otteluiden latausvirhetesti läpäisi 9 koetta kolmella selainprofiililla ilman uusintayrityksiä. Koko 360 selaintestin PR-kierros onnistui ajossa 47416268166.
- Kaksi peräkkäistä oikeaa yhteistä hakua erillisessä työkopiossa onnistuivat: 2 kilpailua, 919 osallistujamerkintää, stale false, errors tyhjä. Kaikki 40 529 hyväksyttyä tulosriviä, 57 144 ottelua sekä vanhat hyväksyntäjonon rivit säilyivät. Tietokannan eheys, viite-eheys, arkiston tarkistussumma, julkisten aineistojen versioyhteys sekä 92 tiedoston rajattu aineistoehdotus tarkistettiin. Koetyökopio poistettiin, koeaineistoa ei pushattu.
- Korjaus yhdistettiin muutospyynnössä #34 päähaaraan commitilla 69d2f17ef3675a061002e4c2e168ebc70b93906a. Sen päähaaran testit ja Pages-julkaisu 47419909425 onnistuivat.
- Oikea korjattu GitHub-haku 47419921550 onnistui. Lähteen tarkistus 4.12.2026 klo 20.35 UTC: 2 kilpailua, 919 osallistujamerkintää, stale false, ei lähdevirheitä. Aineiston muodostaminen, ehdotuksen tarkistaminen ja tallentaminen onnistuivat.
- Automaattinen ehdotus #35 sisälsi vain 92 sallittua aineistotiedostoa. Sen oma commit caee579f27cdcbe2e3b0a131a560f5e70943279b läpäisi pakollisen testiajon 47420315319. Automaattinen yhdistäminen onnistui ilman haarasuojauksen ohittamista.
- Yhdistetty pääversio c465716ab92d298e65eacb3f5de70d0a67daab5b sisältää täsmälleen saman Git-puun kuin testattu ehdotus (31ff304b77915e2c9e4158a6d3069fb029d3171e). Sen lopullinen julkaisu 47423798599 estyi kahteen uusinnalla läpäistyyn selainregressioon. Vanha julkinen aineisto säilyi oikein. Jatkokorjaus on muutospyynnössä #36; erittely on raportissa pwa-aktivointi-2026-12-04.md.
- GitHubiin tallennetusta tietokannasta tarkistettiin lisäksi, että data.js ja ottelut-data.js säilyivät tavuilleen, kaikkien hyväksyttyjen ydintaulujen rivit pysyivät samoina ja vanha hyväksyntäjono säilyi. Uudessa tietokannassa on 919 osallistujamerkintää ja 310 tarkistusjonon riviä. Painijatunnuksia on 40 140 mukaan lukien historia/yhdistetyt tunnisteet; lukua ei kutsuta eri henkilöiden määräksi. Julkisen Kisat-aineiston, manifestin, katseluviennin ja tietokannan versiot vastaavat toisiaan.
- Alkuperäinen projektikansio päivitettiin turvallisesti versioon c465716a. Git-tila ennen ja jälkeen oli täsmälleen sama: kaikki aiemmat keskeneräiset muutokset säilyivät.

Kahden selainregression jatkokorjaus 76d6e08f sisältää rajatun PWA-aktivointikuittauksen ja kalenteritestin navigoinnin odotuksen. Paikalliset 209 JavaScript-testiä sekä 69 PWA-/kalenteritestiä hyväksyttiin. 363 tapauksen PR-kierros 47429915920 onnistui. Lopullinen julkaisu ja julkisen verkkotarkistuksen tulos on kirjattu alla.

## Toteutuneet commitit

- 60c48d8f: Korjaa Kisat-haun arkistoversion päivitys ennen vientiä
- 31b15ec9: Vakauta otteluaineiston katkon ja uudelleenyrityksen testi
- 69d2f17e: Korjaa Kisat-haun vienti ja vakauta latausvirheen testi (päähaaran squash-commit)
- c465716a: Päivitä kilpailut ja ottelut automaattihaulla (suojattu automaattinen aineistopäivitys #35)

## Lopputarkistus 5.12.2026

PWA-korjauksen muutospyyntö #36 läpäisi kaikki 363 selaintestiä ajossa 47429915920. Päähaaran commit 31eba463c7f7c3e9a731191e85cbfe43130f2201 läpäisi pakollisen kierroksen ja Pages-julkaisun 47432779808. JavaScript-testejä on korjauksen jälkeen 209; lähdehistorian korjauksen yhteydessä kaikki 13 Python-sarjan 102 tapausta läpäisivät tarkistukset. Paikallinen laaja PWA-/kalenterikierros: 69 hyväksyttyä, ei uusintoja. Haarasuojausta, eheystarkistuksia tai failOnFlakyTests-vaatimusta ei heikennetty.

Yön automaattiset aineistopäivitykset jatkuivat muutospyynnöillä #37–#39. Viimeksi tarkistettu julkinen versio on 15feb5a4489bebfa36606ab772a6627588a0e81a. Sen testaus ja Pages-julkaisu onnistuivat ajossa 47481500141. Yön välikierros 47478221748 epäonnistui; sitä ei kutsuta onnistuneeksi julkaisuksi. Uusin pääversion pakollinen testaus ja julkaisu onnistuivat. PWA:n ja sovelluksen lähdekoodi ei muuttunut näissä aineistopäivityksissä.

Julkiselta HTTPS-sivustolta verrattiin tavuilleen yhdeksän tiedostoa uusimpaan julkaistuun commitiin: index.html, pwa-assets.json, pwa.js, sw.js, site-extras.js, database-public-index.json, database-live.json, kisat-public.json ja 404.html. Kaikki vastasivat. Ensimmäinen vertailu vanhempaan 31eba463-versioon poikkesi kolmessa aineistotiedostossa, koska uusi suojattu automaattipäivitys oli jo julkaistu; vertailu oikeaan uusimpaan versioon onnistui.

Oikean julkisen sivuston Chromium- ja WebKit-puhelinkokoisissa selaimissa onnistuivat puuttuvan kilpailun palautelomakkeen avaaminen ilman lähettämistä, suosikkien JSON-vienti, kalenterin ICS-vienti, Kisat-profiilin jakaminen sekä tietokantanäkymän osallistuja- ja tyhjien mattosarakkeiden tarkistus. Osallistujaviennissä näkyi 919 merkintää. Kummassakaan selaimessa ei tullut sovelluksen JavaScript-virheitä. Chromiumin verkkoyhteyden katkaisu ja julkisen sivun uudelleenavaus säilyttivät Kisat-näkymän. WebKitin offline-varmistus perustuu hyväksyttyihin oikean testipalvelimen katkaiseviin regressiotesteihin. Fyysisiä puhelimia ei käytetty.

Yhden, kahden ja viiden välilehden päivitys, asennetun sovelluksen tila, peräkkäiset versiot, Myöhemmin/asetuspäivitys, epäonnistunut aktivointi ja offline-palautuminen sisältyvät hyväksyttyyn automaattiseen testaukseen. Erillinen viiden oikean julkisen välilehden yöksi jätetty koe ehti aikakatkaisuun odottaessaan julkaisuvahvistusta; sitä ei lasketa hyväksytyksi julkisen sivun päivityskokeeksi. Automaattinen viiden välilehden testi hyväksyttiin.

Alkuperäinen projektikansio päivitettiin turvallisesti versioon 15feb5a4. Sen Git-tila verrattiin ennen ja jälkeen tavuilleen samaksi: aiemmat keskeneräiset muutokset säilyivät. Yksityistä kehityshaaraa tai sen avaimia ei julkaistu. Korjatun yhteisen automaattihaun häiriöilmoitus #33 suljettiin vasta julkisen aineiston tarkistamisen jälkeen.

Tämä lopputarkistus tallennetaan erilliseen dokumentointihaaraan dokumentointi/julkaisuraportti-20261204. Dokumentointicommit ei muuta jo julkaistua sovellusta eikä aineistoa. Commitviesti: Kirjaa varmennetut julkaisut ja automaattihaun lopputulokset.
