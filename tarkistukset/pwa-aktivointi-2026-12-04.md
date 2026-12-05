# PWA-aktivoinnin kuittaus ja kalenteritestin navigointi

## Havainto

Lopullinen pääversion c465716a julkaisu 47423798599 estyi oikein: 358 selaintestiä onnistui ja kaksi läpäisi vasta uusinnalla. Uusi 919 osallistujamerkinnän aineisto oli jo päähaarassa, mutta vanha julkinen aineisto säilyi testivaatimuksen vuoksi.

PWA-jäljen mukaan toisesta välilehdestä painettu Päivitä sovellus siirtyi aktivointitilaan, mutta päivitys ei valmistunut 20 sekunnissa. Molemmissa välilehdissä oli yhä vanha versio. Jälki ei yksilöi varmasti, missä työntekijän käsittely pysähtyi. Vanha kertaluonteinen postMessage-pyyntö ei sisältänyt vastaanottokuittausta eikä rajattua uudelleenlähetystä; tähän toimitusaukkoon lisättiin suoja. Kontrolloitu regressiotesti hävittää ensimmäisen aktivointipyynnön tarkoituksella ja varmistaa molempien välilehtien päivittymisen.

Kalenterin WebKit-jäljessä seuraava page.goto alkoi heti dialogin sulkemisen jälkeen ennen asynkronisen close-tapahtuman URL-siivoamista. Testi odottaa nyt sekä URL:n että dialogin sulkeutumisen ennen seuraavaa ulkoasun navigointia. Tuotannon kalenterin reititystä ei muuteta tämän testihavainnon perusteella.

## Toteutus ja rajaukset

- Työntekijä kuittaa sallitulta lähteeltä tulevan aktivointipyynnön omalla versiollaan.
- Selain yrittää kuittaamatonta pyyntöä uudelleen enintään kolmesti. Väärä versio ei kelpaa kuittaukseksi. Yritysten välissä vanha viestikanava suljetaan.
- Kuittaus, controllerchange, valmis aktivointi tai virhe lopettaa uudelleenlähettämisen.
- Aktivoinnin 20 sekunnin turvaraja ja vanhaan versioon palautuminen säilyvät. Työntekijän aktivointi on edelleen idempotentti.
- Tiedostojen tarkistussummat, täydellinen offline-kuori ja vanhojen välilehtien versiosidonta säilyvät. Uudelleenlähetys ei ohita yhtäkään eheystarkistusta.
- Uusi testi hävittää myös kaikki seuraavan version aktivointipyynnöt: korkeintaan kolme yritystä, selvä palautumisilmoitus, käytettävä päivityspainike ja vanhan version onnistunut offline-uudelleenlataus kahden välilehden ollessa auki.
- PWA-testin mahdollisesta seuraavasta epäonnistumisesta tallennetaan testipakettiin rajattu tiladiagnostiikka: versio, näkyvä tilaviesti ja active/waiting/installing-tilat. Se ei sisällä lomakkeen tekstiä tai lähetyksen tunnisteita.

## Paikallinen testaus

209 JavaScript-testiä hyväksyttiin. Ensimmäisen korjausvaiheen kohdistetut 27 selaintestiä hyväksyttiin ilman uusintayrityksiä. Ne toistivat Myöhemmin/asetuspäivityksen, kadonneen aktivointipyynnön ja neljän ulkoasun kalenteritestit kolmesti kaikilla kolmella selainprofiililla. Lopullinen laajempi PWA-/kalenterikierros sisältää myös kaikkien pyyntöjen katoamisen, 1/2/5 välilehteä, peräkkäiset versiot, epäonnistuneet päivitykset, asennetun sovelluksen tilan ja oikean testipalvelimen katkaisun. Kaikki 69 tapausta läpäisivät tarkistuksen 2,2 minuutissa ilman uusintayrityksiä.

Koko pakollinen selainkierros sisältää uuden regression myötä 363 tapausta. FailOnFlakyTests ja aikarajat säilyvät. Fyysisten iPhone-/Android-laitteiden testausta ei väitetä tehdyksi: tarkistus käyttää Chromium-/WebKit-puhelinkokoja ja PWA-tilan simulointia.

## Commit

Viesti: Varmista PWA-aktivointi kuittauksella ja rajatulla uudelleenlähetyksellä

Tiedostot:

- pwa.js
- tools/service-worker-template.js
- pwa-assets.json
- sw.js
- tools/test-pwa.cjs
- tools/browser-tests/pwa-update.spec.cjs
- tools/browser-tests/calendar.spec.cjs
- suunnitelmat/pwa-aktivointi-2026-12-04.md
- tarkistukset/pwa-aktivointi-2026-12-04.md

GitHub-testauksen, yhdistämisen ja julkaisun toteutunut lopputulos on alla.

## Lopputarkistus 5.12.2026

PWA-korjauksen muutospyyntö #36 läpäisi kaikki 363 selaintestiä ajossa 47429915920. Päähaaran commit 31eba463c7f7c3e9a731191e85cbfe43130f2201 läpäisi pakollisen kierroksen ja Pages-julkaisun 47432779808. JavaScript-testejä on korjauksen jälkeen 209; lähdehistorian korjauksen yhteydessä kaikki 13 Python-sarjan 102 tapausta läpäisivät tarkistukset. Paikallinen laaja PWA-/kalenterikierros: 69 hyväksyttyä, ei uusintoja. Haarasuojausta, eheystarkistuksia tai failOnFlakyTests-vaatimusta ei heikennetty.

Yön automaattiset aineistopäivitykset jatkuivat muutospyynnöillä #37–#39. Viimeksi tarkistettu julkinen versio on 15feb5a4489bebfa36606ab772a6627588a0e81a. Sen testaus ja Pages-julkaisu onnistuivat ajossa 47481500141. Yön välikierros 47478221748 epäonnistui; sitä ei kutsuta onnistuneeksi julkaisuksi. Uusin pääversion pakollinen testaus ja julkaisu onnistuivat. PWA:n ja sovelluksen lähdekoodi ei muuttunut näissä aineistopäivityksissä.

Julkiselta HTTPS-sivustolta verrattiin tavuilleen yhdeksän tiedostoa uusimpaan julkaistuun commitiin: index.html, pwa-assets.json, pwa.js, sw.js, site-extras.js, database-public-index.json, database-live.json, kisat-public.json ja 404.html. Kaikki vastasivat. Ensimmäinen vertailu vanhempaan 31eba463-versioon poikkesi kolmessa aineistotiedostossa, koska uusi suojattu automaattipäivitys oli jo julkaistu; vertailu oikeaan uusimpaan versioon onnistui.

Oikean julkisen sivuston Chromium- ja WebKit-puhelinkokoisissa selaimissa onnistuivat puuttuvan kilpailun palautelomakkeen avaaminen ilman lähettämistä, suosikkien JSON-vienti, kalenterin ICS-vienti, Kisat-profiilin jakaminen sekä tietokantanäkymän osallistuja- ja tyhjien mattosarakkeiden tarkistus. Osallistujaviennissä näkyi 919 merkintää. Kummassakaan selaimessa ei tullut sovelluksen JavaScript-virheitä. Chromiumin verkkoyhteyden katkaisu ja julkisen sivun uudelleenavaus säilyttivät Kisat-näkymän. WebKitin offline-varmistus perustuu hyväksyttyihin oikean testipalvelimen katkaiseviin regressiotesteihin. Fyysisiä puhelimia ei käytetty.

Yhden, kahden ja viiden välilehden päivitys, asennetun sovelluksen tila, peräkkäiset versiot, Myöhemmin/asetuspäivitys, epäonnistunut aktivointi ja offline-palautuminen sisältyvät hyväksyttyyn automaattiseen testaukseen. Erillinen viiden oikean julkisen välilehden yöksi jätetty koe ehti aikakatkaisuun odottaessaan julkaisuvahvistusta; sitä ei lasketa hyväksytyksi julkisen sivun päivityskokeeksi. Automaattinen viiden välilehden testi hyväksyttiin.

Alkuperäinen projektikansio päivitettiin turvallisesti versioon 15feb5a4. Sen Git-tila verrattiin ennen ja jälkeen tavuilleen samaksi: aiemmat keskeneräiset muutokset säilyivät. Yksityistä kehityshaaraa tai sen avaimia ei julkaistu. Korjatun yhteisen automaattihaun häiriöilmoitus #33 suljettiin vasta julkisen aineiston tarkistamisen jälkeen.

Tämä lopputarkistus tallennetaan erilliseen dokumentointihaaraan dokumentointi/julkaisuraportti-20261204. Dokumentointicommit ei muuta jo julkaistua sovellusta eikä aineistoa. Commitviesti: Kirjaa varmennetut julkaisut ja automaattihaun lopputulokset.
