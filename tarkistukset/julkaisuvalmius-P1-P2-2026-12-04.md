# Julkaisuvalmiuden P1/P2-tarkistus 4.12.2026

Käyttäjä hyväksyi kaikki 3.12. annetun listan puuttuvat kohdat ja erikseen rajatut anonyymit laskurit nykyiseen Supabase-projektiin. Kisat julkaistiin muutospyynnössä #27. Tämä jatkotyö ei sisällä yksityistä testipalvelinta, sen avaimia tai banneria.

## Aiemmin toteutettu ja säilytetty

Painijan ja kilpailutuloksen virheilmoitukset, kirjautumisen vaativa palautelaatikko ja luettu/lukematon-käsittely, aineistovirheiden hyväksyntäjono, pysyvien tunnisteiden säilyttävä palautus, fuzzy-haku ja nimivariaatiot, rajausten nollaus, lataustilat, historia-/vierityspalautus ja monen välilehden PWA-päivitys sekä offline-toiminto. Näitä ei rakennettu uudelleen. Koko sivuston regressiotestit tarkistavat niiden säilymisen.

## Lisäykset ja korjaukset

- Ottelun ja Kisat-kilpailun virheilmoitus sekä puuttuvan kilpailun ilmoitus käyttävät olemassa olevaa palautepalvelua. Tarkka kilpailu, osallistujat ja ottelutunnus seuraavat palautteen mukana.
- Etusivun viimeisin tuloshaku erotetaan aineiston muutosajasta. Kisat ja kalenteri säilyttävät omat onnistuneet tarkistus-/osittaisuusmerkintänsä. Hakuyritystä ei kutsuta kaikkien tulosten onnistuneeksi tarkistukseksi.
- Häiriötiedotteet näytetään tekstinä, eivät HTML:nä. Vanhentuneet tiedotteet ohitetaan. Ylläpito muodostaa suomi/englanti/ruotsi-tiedotteen tiedostoksi suojattua GitHub-julkaisua varten; selain ei saa GitHubin kirjoitustunnusta.
- Kilpailun jakopainike, suora kalenteritapahtuman linkki ja ICS-tiedosto. Kokopäiväisen usean päivän tapahtuman viimeinen päivä sisältyy kalenteriin. UTF-8-rivit taitetaan ja ohjausmerkit suojataan.
- Viimeksi katsotut painijat ja kilpailut ovat vain selaimessa (enintään 10), ja ne voi tyhjentää. Nopea paluu etusivulle tallentaa vierailun ennen näkymän vaihtoa.
- Suosikkien vienti/tuonti ei tarvitse tiliä. Tuonti yhdistää valinnat eikä korvaa etusivun asettelua. Virheellinen tiedosto, ylisuuri määrä ja tallennusvirhe eivät saa poistaa aiempia suosikkeja.
- Uusien/muuttuneiden tulosten historia tallennetaan vientityökalussa. Vanhoille riveille ei keksitä lisäyspäivää. Etusivun nykyinen kilpailupäivän mukaan järjestetty luettelo säilyy erikseen.
- Tyhjä haku tarjoaa oikeista nimistä muodostettuja vaihtoehtoja ja yhden nollauksen. Hakemisto rakennetaan aineistoversion vaihtuessa.
- Tuntematon näkymäosoite näyttää virheen, ja oikealle 404-sivulle lisätään paluulinkki. Uudet toiminnot saavat kieliversiot ja niitä testataan myös vaakakoossa ja suurennetulla tekstillä.
- Sivuston toimintakunto -työnkulku tarkistaa päivittäin julkaistujen aineistojen tarkistussummat/versioyhteyden sekä yhteisen SQLite-tietokannan eheyden. Raportti ja ajohistoria kulkevat suojatun aineistoehdotuksen, testien ja Pages-julkaisun kautta. Automaattinen häiriöilmoitus on GitHub-issue, joka päivittää omaa avointa ilmoitustaan. Sähköposti riippuu käyttäjän GitHub-ilmoitusasetuksista.
- Sivustoversion palautus hyväksyy vain aiemmin onnistuneesti testatun ja julkaistun pääversion. Vanhentunut Actions-paketti muodostetaan ja testataan uudelleen samasta commitista; testejä tai haarasuojausta ei ohiteta eikä säilytysaikaa kasvateta. Palautusta ei ajeta julkiselle sivulle pelkkänä testinä.
- Tulosaineiston palautus säilyttää nykyisen kalenterin ja Kisat-tarkistusjonon, kohdistaa henkilöviittaukset palautettuun aineistoon ja säilyttää käytetyt tunnisteet. Esikatselu ei kirjoita alkuperäiseen lähdearkistoon. Myös puuttuva vanha lähdehistoriatiedosto käsitellään eheästi.

## Supabase

Nykyinen ylläpitäjärajaus tarkistettiin ennen muutosta. Hyväksytty tools/analytics.sql toteutettiin. Anon-roolin laskuritesti onnistui transaktiossa ja peruttiin: lopputarkistuksessa 0 pysyvää testiriviä, anonyymi taulun luku false, laskurin kutsu true ja tilastojen luku false. Oikeat REST-pyynnöt varmistivat taulun ja tilastoluvun 401-vastaukset sekä virheellisen näkymätyypin 400-vastauksen. Uutta ylläpitäjäroolia, käyttäjätunnisteita tai yksilöllistä kävijälaskentaa ei lisätty.

## Testit ja toteutunut julkaisu

- Paikallisesti kaikki 208 JavaScript-testiä ja lopullisen automaatiokorjauksen jälkeen 13 Python-testisarjan 102 tapausta hyväksyttiin.
- Julkaisuvalmiuspaketin lopullinen PR-ajo 47369540451: 208 JavaScript-testiä ja kaikki 360 selaintestiä hyväksyttiin. Epäluotettava uusinnalla läpäisty testi on edelleen virhe. Testien 90 sekunnin aikarajaa tai haarasuojausta ei poistettu.
- Kisat yhdistettiin päähaaraan commitilla 654697f3f67f8f322473d2c106ac90f0ece9126b. Lopullinen PR-testi 47352806747 ja Pages-julkaisu 47357964599 onnistuivat.
- Tämä viimeistelypaketti yhdistettiin muutospyynnössä #31 commitilla 9fddf4dafdae6b88e82f3f5245cc7d921ee483da. Päähaaran testit ja julkaisu 47373721621 onnistuivat.
- Ensimmäinen oikea kuntoraportti läpäisi tarkistuksen ajossa 47373757310. Aineistoehdotus #32 testattiin ajossa 47373877832 ja yhdistyi commitilla 94aa00373f377699d3f328baa14610f9484a559c. Päähaaran testaus ja Pages-julkaisu 47378837254 onnistuivat.
- Julkisen sivuston index.html, pwa-assets.json, sw.js, site-extras.js, database-public-index.json, database-live.json, kisat-public.json ja 404.html vastasivat tavuilleen julkaistua commitia 94aa0037.
- Oikeasta Pages-osoitteesta suosikkien vienti, kalenteritiedosto, puuttuvan kilpailun palautteen avaaminen, Kisat-jako ja tietokannan oikea osallistujataulu toimivat Chromium- ja WebKit-puhelinkoossa ilman online-JavaScript-virheitä. Chromiumin erillinen offline-uudelleenlataus onnistui. WebKitin Playwright-verkkokatkaisusimulaatio palautti selaimen sisäisen virheen; sen offline-regressiot testataan pysyvässä sarjassa sulkemalla oikea testipalvelin. Tätä erillisen työkalusimulaation virhettä ei kirjata onnistumiseksi eikä fyysisten puhelinten testausta väitetä tehdyksi.
- Puuttuvan oikean osoitteen HTTP 404 näytti täsmälleen oman 404.html-sivun. Julkisessa kuntoraportissa oli 10 onnistunutta tarkistusta ja 42 toteutuneen ajon historiatiedot tarkistushetkeltä 4.12.2026 klo 16.15 UTC.
- Epäonnistunut oikea Kisat-haku loi automaattisen häiriöilmoituksen #33. Sen paljastama arkistoversion puute korjattiin erillisessä muutospyynnössä #34 (69d2f17e): tarkistukset/kisat-lahdehistoria-2026-12-04.md. Raportti erottaa aineiston säilyttäneen epäonnistumisen onnistuneesta uudesta lähdehausta ja julkaisusta.

Alkuperäinen projektikansio päivitettiin turvallisella fast-forwardilla versioon 94aa0037. Git-tilan tavuntarkka vertailu ennen ja jälkeen vahvisti kaikkien aiempien keskeneräisten muutosten säilymisen. Yksityistä kehityshaaraa, avaimia tai banneria ei pushattu.

GitHubin REST-tarkistukset käyttävät versiota 2026-03-10. Tuetut versiot tarkistettiin virallisesta dokumentaatiosta: https://docs.github.com/en/rest/about-the-rest-api/api-versions.

## Commitit ja viestit

- e8c3c1cc: Viimeistele julkaisun palaute-, suosikki- ja toimintakuntotoiminnot
- 4bd981af: Korjaa tiedotteen vanheneminen ja rinnakkaistestien yhteysjono
- 1fa7abb9: Korjaa julkisen tietokantanäkymän Kisat-taulut ja niiden säilyminen
- eca08d8b: Vakauta tiedotteen vanhenemistestin kellotus hitaassa selaimessa
- 9fddf4da: Viimeistele palaute, suosikit ja yhteisen tietokannan toimintakunto (julkinen squash-commit)

## Muutospaketin tiedostot

- `.github/workflows/mobile-tests.yml`
- `.github/workflows/palauta-sivusto.yml`
- `.github/workflows/toimintakunto.yml`
- `404.html`
- `analytics-config.json`
- `anonymous-stats.js`
- `calendar.js`
- `database-links.js`
- `database-live.json`
- `database-public-index.json`
- `database-viewer.js`
- `home-settings.js`
- `index.html`
- `operations.js`
- `ottelut.js`
- `palaute.js`
- `personal-tools.js`
- `playwright.config.cjs`
- `pwa-assets.json`
- `responsive.css`
- `script.js`
- `site-extras.js`
- `storage-settings.js`
- `suunnitelmat/jatkotarkistus-2026-12-03.md`
- `sw.js`
- `tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md`
- `tiedotteet.json`
- `tietokanta.html`
- `tietosuoja.html`
- `toimintakunto.html`
- `tools/analytics.sql`
- `tools/browser-tests/database-live.spec.cjs`
- `tools/browser-tests/operations.spec.cjs`
- `tools/browser-tests/personal-tools.spec.cjs`
- `tools/competition-index.py`
- `tools/data-candidate.cjs`
- `tools/dev-server.py`
- `tools/export-bouts.cjs`
- `tools/export-pwa.cjs`
- `tools/local-http.py`
- `tools/ops-alert.cjs`
- `tools/ops-health.py`
- `tools/restore-data.cjs`
- `tools/result-updates.cjs`
- `tools/shared-database.py`
- `tools/test-database-links.cjs`
- `tools/test-ops-health.py`
- `tools/test-ops.cjs`
- `tools/test-personal-tools.cjs`
- `tools/test-restore.cjs`
- `tools/test-shared-database.py`
- `tools/verify-release.cjs`
- `translations.js`
- `tulosmuutokset.json`
- `yllapito.html`

## Tiedotteen vanheneminen ja testipalvelin

Tiedote poistuu päättymisaikanaan myös sivun pysyessä avoinna ja yhteyden katketessa. Lisäksi rinnakkaisen testipalvelimen viiden yhteyden oletusjono ruuhkautui: yhdestä käynnistyksestä puuttui useita JavaScript-tiedostoja (ERR_CONNECTION_RESET / ERR_SOCKET_NOT_CONNECTED). Loopback-palvelimen jono nostettiin 128 yhteyteen; julkisen sivuston pääsynrajausta ei muutettu. Uusi testi avaa kolme erillistä selainistuntoa samanaikaisesti ja tarkistaa alustuksen sekä JavaScript-virheettömyyden.

Lopullinen henkilökohtaisten toimintojen, tiedotteen vanhenemisen ja rinnakkaisen käynnistyksen 30 testin kierros läpäisi tarkistuksen kahdella työntekijällä ilman uusintayrityksiä. Lopullinen sarja laajeni tietokantanäkymän testien myötä 360 tapaukseen. Testipalvelinkorjaus ja tiedotteen ajastettu poistuminen tallennettiin committiin 4bd981af viestillä Korjaa tiedotteen vanheneminen ja rinnakkaistestien yhteysjono.

Lisäcommitin tiedostot: anonymous-stats.js, site-extras.js, pwa-assets.json, sw.js, tools/dev-server.py, tools/browser-tests/personal-tools.spec.cjs ja tämä raportti.

## Julkisen tietokantanäkymän Kisat-taulut

Lopputarkistus löysi kaksi siirtokohdan puutetta. Paikallinen tietokantanäkymä luki Kisat-taulut API:sta, mutta julkisen sivuston uudet valinnat päätyivät vanhaan lähdehistoriavarapolkuun. Korjaus vie kuusi nimenomaisesti sallittua Kisat-taulua suoraan samasta SQLite-tietokannasta database-live.json-tiedostoon. Julkinen tietokantaindeksi sisältää tarkistussumman, ja selain tarkistaa myös tietokannan sekä tulosaineiston version. Sisäisiä lähdevälimuisteja tai tarkistusjonon hyväksyttyjä/ehdotettuja kokonaiskopioita ei lisätä tähän katseluvientiin. Tyhjissä tauluissa sarakkeet säilyvät. Vanhat kilpailualiaslinkit ohjaavat oikeaan Kisat-profiiliin; osallistujatunnusta ei käsitellä kilpailutunnuksena.

Lisäksi puhtaan GitHub-työkopion kalenteripäivitys saattoi muodostaa uuden SQLite-ytimen ilman aiempia live-tauluja. Yhteinen muodostaja ottaa nyt tarkistetun välivarmistuksen ja palauttaa/kohdistaa täydentävät taulut ilman verkkohakua. Uusi testi poistaa ensin kaikki yksityiset välimuistit, muuttaa kalenteria ja varmistaa osallistujien, tarkistusjonon ja kalenterimuutoksen säilymisen samassa ehjässä tietokannassa.

208 JavaScript-testiä hyväksytty. Yhteisen tietokannan 9 Python-testiä ja kerääjän/hakemistojen/hakuketjun regressiotestit onnistuivat. Julkisen tietokannan oikeiden Kisat-taulujen, tyhjien sarakkeiden ja toimivan kilpailulinkin 3 selaintestiä läpäisivät tarkistuksen. Lopullinen 360 tapauksen CI-sarja onnistui ajossa 47369540451.

Korjauscommitin viesti: Korjaa julkisen tietokantanäkymän Kisat-taulut ja niiden säilyminen. Tiedostot: database-live.json, database-links.js, database-viewer.js, database-public-index.json, tietokanta.html, tools/shared-database.py, tools/competition-index.py, tools/export-bouts.cjs, tools/data-candidate.cjs, tools/local-http.py, tools/restore-data.cjs, tools/test-shared-database.py, tools/test-database-links.cjs, tools/browser-tests/database-live.spec.cjs, .github/workflows/mobile-tests.yml ja tämä raportti.

## GitHubin ensimmäisen lopullisen kierroksen havainto

Ajossa 47365533828 kaikki JavaScript- ja Python-tarkistukset onnistuivat, ja 359/360 selaintestiä läpäisi tarkistuksen. iPhonen WebKitissä tiedotteen vanhenemistestin kahden sekunnin testiaineisto ehti vanheta koko sovelluksen alustuksen aikana, jo ennen näkyvyyden tarkistusta. Testissä käytetään nyt tunnin päähän vanhenevaa tiedotetta ja siirretään hallittua testikelloa sen yli vasta sivun valmistumisen ja offline-siirtymän jälkeen. Testin 90 sekunnin enimmäiskesto on tätä lyhyempi, joten hidas alustus ei voi enää kuluttaa tiedotteen koko voimassaoloaikaa. Tuotannon vanhenemislogiikkaa, pakollisia testejä, uusintakäytäntöä tai aikarajoja ei muuteta.

Lopullisella koodilla paikallisesti 208 JavaScript-testiä sekä kaikkien 13 Python-testisarjan yhteensä 101 tapausta onnistuivat. Puhtaan kalenterituontiketjun kokeessa vain seitsemän sallittua aineistotiedostoa muuttui; vanhat hyväksytyt tulokset, ottelut ja kaikki Kisat-taulujen rivit säilyivät, tietokannan eheys- ja viitetarkistus onnistuivat. Koemuutosta ei julkaistu.

Testikorjauksen tiedostot: tools/browser-tests/personal-tools.spec.cjs ja tämä raportti. Commitviesti: Vakauta tiedotteen vanhenemistestin kellotus hitaassa selaimessa.

## Erikseen myöhemmäksi sovitut asiat

Painija.fi-verkkotunnusta ei ole hankittu. Rekisterinpitäjän nimeä ja korjaus-/poistopyyntöjen yhteysosoitetta ei keksitty, koska käyttäjä siirsi niiden antamisen myöhemmäksi. Noin minuutin liveseuranta, interaktiiviset kaaviot ja reaaliaikaiset suosikki-ilmoitukset säilyvät Kisat-suunnitelman erillisinä P2-jatkotoimina; keskeneräisiä tietoja ei näytetä vahvistettuina.

## Yhteisen haun lopputarkistus

Koko yhteinen haku ja vienti onnistui GitHubissa ajossa 47419921550. Sen 92 tiedoston aineistoehdotus #35 läpäisi pakollisen testauksen 47420315319 ja yhdistyi automaattisesti pääversioksi c465716a. Hyväksyttyjä sijoituksia, otteluita tai niiden tunnisteita ei muutettu. Uudet osallistujatiedot, lähdehistoria ja tarkistusjono ovat samassa eheässä tietokannassa. Lopullinen julkaisu 47423798599 estyi kahteen uusinnalla läpäistyyn testiin. Jatkokorjaus ja uusi testaus on eritelty raportissa tarkistukset/pwa-aktivointi-2026-12-04.md. Yksityiskohtaiset tulokset ja commit-viestit: tarkistukset/kisat-lahdehistoria-2026-12-04.md.

## Lopputarkistus 5.12.2026

PWA-korjauksen muutospyyntö #36 läpäisi kaikki 363 selaintestiä ajossa 47429915920. Päähaaran commit 31eba463c7f7c3e9a731191e85cbfe43130f2201 läpäisi pakollisen kierroksen ja Pages-julkaisun 47432779808. JavaScript-testejä on korjauksen jälkeen 209; lähdehistorian korjauksen yhteydessä kaikki 13 Python-sarjan 102 tapausta läpäisivät tarkistukset. Paikallinen laaja PWA-/kalenterikierros: 69 hyväksyttyä, ei uusintoja. Haarasuojausta, eheystarkistuksia tai failOnFlakyTests-vaatimusta ei heikennetty.

Yön automaattiset aineistopäivitykset jatkuivat muutospyynnöillä #37–#39. Viimeksi tarkistettu julkinen versio on 15feb5a4489bebfa36606ab772a6627588a0e81a. Sen testaus ja Pages-julkaisu onnistuivat ajossa 47481500141. Yön välikierros 47478221748 epäonnistui; sitä ei kutsuta onnistuneeksi julkaisuksi. Uusin pääversion pakollinen testaus ja julkaisu onnistuivat. PWA:n ja sovelluksen lähdekoodi ei muuttunut näissä aineistopäivityksissä.

Julkiselta HTTPS-sivustolta verrattiin tavuilleen yhdeksän tiedostoa uusimpaan julkaistuun commitiin: index.html, pwa-assets.json, pwa.js, sw.js, site-extras.js, database-public-index.json, database-live.json, kisat-public.json ja 404.html. Kaikki vastasivat. Ensimmäinen vertailu vanhempaan 31eba463-versioon poikkesi kolmessa aineistotiedostossa, koska uusi suojattu automaattipäivitys oli jo julkaistu; vertailu oikeaan uusimpaan versioon onnistui.

Oikean julkisen sivuston Chromium- ja WebKit-puhelinkokoisissa selaimissa onnistuivat puuttuvan kilpailun palautelomakkeen avaaminen ilman lähettämistä, suosikkien JSON-vienti, kalenterin ICS-vienti, Kisat-profiilin jakaminen sekä tietokantanäkymän osallistuja- ja tyhjien mattosarakkeiden tarkistus. Osallistujaviennissä näkyi 919 merkintää. Kummassakaan selaimessa ei tullut sovelluksen JavaScript-virheitä. Chromiumin verkkoyhteyden katkaisu ja julkisen sivun uudelleenavaus säilyttivät Kisat-näkymän. WebKitin offline-varmistus perustuu hyväksyttyihin oikean testipalvelimen katkaiseviin regressiotesteihin. Fyysisiä puhelimia ei käytetty.

Yhden, kahden ja viiden välilehden päivitys, asennetun sovelluksen tila, peräkkäiset versiot, Myöhemmin/asetuspäivitys, epäonnistunut aktivointi ja offline-palautuminen sisältyvät hyväksyttyyn automaattiseen testaukseen. Erillinen viiden oikean julkisen välilehden yöksi jätetty koe ehti aikakatkaisuun odottaessaan julkaisuvahvistusta; sitä ei lasketa hyväksytyksi julkisen sivun päivityskokeeksi. Automaattinen viiden välilehden testi hyväksyttiin.

Alkuperäinen projektikansio päivitettiin turvallisesti versioon 15feb5a4. Sen Git-tila verrattiin ennen ja jälkeen tavuilleen samaksi: aiemmat keskeneräiset muutokset säilyivät. Yksityistä kehityshaaraa tai sen avaimia ei julkaistu. Korjatun yhteisen automaattihaun häiriöilmoitus #33 suljettiin vasta julkisen aineiston tarkistamisen jälkeen.

Tämä lopputarkistus tallennetaan erilliseen dokumentointihaaraan dokumentointi/julkaisuraportti-20261204. Dokumentointicommit ei muuta jo julkaistua sovellusta eikä aineistoa. Commitviesti: Kirjaa varmennetut julkaisut ja automaattihaun lopputulokset.
