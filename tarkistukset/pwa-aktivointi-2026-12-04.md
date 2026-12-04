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

GitHub-testauksen, yhdistämisen ja julkaisun toteutunut lopputulos täydennetään erikseen.
