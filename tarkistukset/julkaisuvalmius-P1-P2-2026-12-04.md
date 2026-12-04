# Julkaisuvalmiuden P1/P2-tarkistus 4.12.2026

Käyttäjä hyväksyi kaikki 3.12. annetun listan puuttuvat kohdat ja erikseen rajatut anonyymit laskurit nykyiseen Supabase-projektiin. Kisat-julkaisu käsitellään ensin muutospyynnössä #27. Tämä jatkotyö ei sisällä yksityistä testipalvelinta, sen avaimia tai banneria.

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

## Testit ja julkaisu

207 JavaScript-testiä hyväksytty. Kuntoraportin 3 Python-regressiotestiä hyväksytty. Uusien henkilökohtaisten toimintojen ensimmäisen korjatun kierroksen 15 selaintestiä hyväksytty. Lopullinen koko sivuston selainkierros ja GitHub-julkaisu ovat työn alla; lopputulos täydennetään toteutuneen mukaan.

Commitviesti: Viimeistele julkaisun palaute-, suosikki- ja toimintakuntotoiminnot.

## Lopulliset paikalliset tarkistukset

Koko sivuston 342 selaintestiä läpäisivät tarkistuksen (7,9 min). Uusien DNT/GPC-tapausten sekä PWA:n päivitysten ja offline-tilan 57 testin kierros kahdella rinnakkaisella työntekijällä onnistui ilman uusintayrityksiä. Lisäksi ylläpidon uuden kuntoraportin ja tiedotteen tiedostoviennin 3 testiä läpäisivät tarkistuksen. Nämä kattavat yhteensä kaikki 351 eri selaintestitapausta ennen kahta viimeistä regressiotestiä. CI ajaa lopullisen koko sarjan kahdella työntekijällä, ja epäluotettavasti uusinnalla läpäisty testi on edelleen virhe.

Python-kierroksella kaikki 69 testiä läpäisivät tarkistuksen. Työnkulkujen YAML jäsennettiin erikseen. Palautustesti tarkistaa myös kalenterin ja Kisat-jonon säilymisen sekä Kisat-viennin ja tietokannan tulosversion vastaavuuden.

Kisat-muutospyyntö #27 yhdistettiin päähaaraan commitilla 654697f3f67f8f322473d2c106ac90f0ece9126b. Lopullinen Kisat-PR:n testiajo 47352806747 onnistui. Päähaaran julkaisutestaus käynnistyi ajossa 47357964599. Uudempi testattu pääversio voi korvata aiemman julkaisuehdotuksen; pelkästä tällaisesta turvallisesta ohituksesta ei tehdä virheellistä häiriöilmoitusta.

GitHubin REST-tarkistukset käyttävät versiota 2026-03-10. Tuetut versiot tarkistettiin virallisesta dokumentaatiosta: https://docs.github.com/en/rest/about-the-rest-api/api-versions.

## Muutospaketin tiedostot

- `.github/workflows/mobile-tests.yml`
- `.github/workflows/palauta-sivusto.yml`
- `.github/workflows/toimintakunto.yml`
- `404.html`
- `analytics-config.json`
- `anonymous-stats.js`
- `calendar.js`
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
- `tietosuoja.html`
- `toimintakunto.html`
- `tools/analytics.sql`
- `tools/browser-tests/operations.spec.cjs`
- `tools/browser-tests/personal-tools.spec.cjs`
- `tools/data-candidate.cjs`
- `tools/export-bouts.cjs`
- `tools/export-pwa.cjs`
- `tools/local-http.py`
- `tools/ops-alert.cjs`
- `tools/ops-health.py`
- `tools/restore-data.cjs`
- `tools/result-updates.cjs`
- `tools/test-ops-health.py`
- `tools/test-ops.cjs`
- `tools/test-personal-tools.cjs`
- `tools/test-restore.cjs`
- `tools/verify-release.cjs`
- `translations.js`
- `tulosmuutokset.json`
- `yllapito.html`

## Tiedotteen vanheneminen ja testipalvelin

Tiedote poistuu päättymisaikanaan myös sivun pysyessä avoinna ja yhteyden katketessa. Lisäksi rinnakkaisen testipalvelimen viiden yhteyden oletusjono ruuhkautui: yhdestä käynnistyksestä puuttui useita JavaScript-tiedostoja (ERR_CONNECTION_RESET / ERR_SOCKET_NOT_CONNECTED). Loopback-palvelimen jono nostettiin 128 yhteyteen; julkisen sivuston pääsynrajausta ei muutettu. Uusi testi avaa kolme erillistä selainistuntoa samanaikaisesti ja tarkistaa alustuksen sekä JavaScript-virheettömyyden.

Lopullinen henkilökohtaisten toimintojen, tiedotteen vanhenemisen ja rinnakkaisen käynnistyksen 30 testin kierros läpäisi tarkistuksen kahdella työntekijällä ilman uusintayrityksiä. CI:n lopullinen sarja sisältää 357 tapausta. Testipalvelinkorjaus ja tiedotteen ajastettu poistuminen kirjataan erilliseen committiin viestillä Korjaa tiedotteen vanheneminen ja rinnakkaistestien yhteysjono.

Lisäcommitin tiedostot: anonymous-stats.js, site-extras.js, pwa-assets.json, sw.js, tools/dev-server.py, tools/browser-tests/personal-tools.spec.cjs ja tämä raportti.

## Julkisen tietokantanäkymän Kisat-taulut

Lopputarkistus löysi kaksi siirtokohdan puutetta. Paikallinen tietokantanäkymä luki Kisat-taulut API:sta, mutta julkisen sivuston uudet valinnat päätyivät vanhaan lähdehistoriavarapolkuun. Korjaus vie kuusi nimenomaisesti sallittua Kisat-taulua suoraan samasta SQLite-tietokannasta database-live.json-tiedostoon. Julkinen tietokantaindeksi sisältää tarkistussumman, ja selain tarkistaa myös tietokannan sekä tulosaineiston version. Sisäisiä lähdevälimuisteja tai tarkistusjonon hyväksyttyjä/ehdotettuja kokonaiskopioita ei lisätä tähän katseluvientiin. Tyhjissä tauluissa sarakkeet säilyvät. Vanhat kilpailualiaslinkit ohjaavat oikeaan Kisat-profiiliin; osallistujatunnusta ei käsitellä kilpailutunnuksena.

Lisäksi puhtaan GitHub-työkopion kalenteripäivitys saattoi muodostaa uuden SQLite-ytimen ilman aiempia live-tauluja. Yhteinen muodostaja ottaa nyt tarkistetun välivarmistuksen ja palauttaa/kohdistaa täydentävät taulut ilman verkkohakua. Uusi testi poistaa ensin kaikki yksityiset välimuistit, muuttaa kalenteria ja varmistaa osallistujien, tarkistusjonon ja kalenterimuutoksen säilymisen samassa ehjässä tietokannassa.

208 JavaScript-testiä hyväksytty. Yhteisen tietokannan 9 Python-testiä ja kerääjän/hakemistojen/hakuketjun regressiotestit onnistuivat. Julkisen tietokannan oikeiden Kisat-taulujen, tyhjien sarakkeiden ja toimivan kilpailulinkin 3 selaintestiä läpäisivät tarkistuksen. Lopullinen CI-sarja sisältää 360 selaintestitapausta.

Korjauscommitin viesti: Korjaa julkisen tietokantanäkymän Kisat-taulut ja niiden säilyminen. Tiedostot: database-live.json, database-links.js, database-viewer.js, database-public-index.json, tietokanta.html, tools/shared-database.py, tools/competition-index.py, tools/export-bouts.cjs, tools/data-candidate.cjs, tools/local-http.py, tools/restore-data.cjs, tools/test-shared-database.py, tools/test-database-links.cjs, tools/browser-tests/database-live.spec.cjs, .github/workflows/mobile-tests.yml ja tämä raportti.

## GitHubin ensimmäisen lopullisen kierroksen havainto

Ajossa 47365533828 kaikki JavaScript- ja Python-tarkistukset onnistuivat, ja 359/360 selaintestiä läpäisi tarkistuksen. iPhonen WebKitissä tiedotteen vanhenemistestin kahden sekunnin testiaineisto ehti vanheta koko sovelluksen alustuksen aikana, jo ennen näkyvyyden tarkistusta. Testissä käytetään nyt tunnin päähän vanhenevaa tiedotetta ja siirretään hallittua testikelloa sen yli vasta sivun valmistumisen ja offline-siirtymän jälkeen. Testin 90 sekunnin enimmäiskesto on tätä lyhyempi, joten hidas alustus ei voi enää kuluttaa tiedotteen koko voimassaoloaikaa. Tuotannon vanhenemislogiikkaa, pakollisia testejä, uusintakäytäntöä tai aikarajoja ei muuteta.

Lopullisella koodilla paikallisesti 208 JavaScript-testiä sekä kaikkien 13 Python-testisarjan yhteensä 101 tapausta onnistuivat. Puhtaan kalenterituontiketjun kokeessa vain seitsemän sallittua aineistotiedostoa muuttui; vanhat hyväksytyt tulokset, ottelut ja kaikki Kisat-taulujen rivit säilyivät, tietokannan eheys- ja viitetarkistus onnistuivat. Koemuutosta ei julkaistu.

Testikorjauksen tiedostot: tools/browser-tests/personal-tools.spec.cjs ja tämä raportti. Commitviesti: Vakauta tiedotteen vanhenemistestin kellotus hitaassa selaimessa.
