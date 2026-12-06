# Aineiston automaattisen päivittymisen korjaus 5.12.2026

## Varmennetut havainnot

Julkisen GitHub Pages -sivun aineisto ladattiin oikeassa puhtaassa Chromium- ja WebKit-selaimessa. Kummassakin nykyinen manifesti 6f7f9f8314aa1fc761458af417d1ace9f5230e630856e85161fece4871c281d2 latautui virheettä ja offline-aineiston tallennus valmistui. Käytössä oli pääversio 15feb5a4. Kaikki manifestin ja tulosindeksin viittaamat 46 tiedostoa haettiin samoilla v=sha256-osoitteilla kuin selaimessa; jokainen SHA-256 vastasi julkaistua viitettä. Tietokannan julkinen databaseRevision oli 13bd2d4889d21780720e3d3625edd2bc1f484b6015092f4d3bb89880ad2ed077. Julkaistua aineistoa ei korjattu arvaamalla eikä muokattu tässä työssä.

Minin vanha suojattu testipalvelin osoitteessa 127.0.0.1:8876 ei vastannut (ERR_CONNECTION_REFUSED). Selain voi pitää aiemmin ladatun käyttöliittymän näkyvissä, vaikka palvelin on pysähtynyt. Palvelin käynnistettiin sen omalla suojatulla käynnistimellä uudelleen käyttäen nykyistä avainta. Uusi normaali kirjautunut testiselain latautui tämän jälkeen sekä Chromiumissa että WebKitissä virheettä. Olemassa olevan internetyhdyskäytävän normaali terveystarkistus onnistui. Avainta, kirjautumisvaatimusta tai käyttöoikeuksia ei muutettu eikä avauslinkkejä tulostettu raporttiin. Palvelimen lokissa näkyi lisäksi vanhan testiselainistunnon 403-vastauksia; niitä ei tulkita julkisen aineiston tarkistussummavirheeksi.

Käyttäjältä kysyttiin erikseen, näkyikö alkuperäinen ilmoitus minin testiversiossa, julkisella sivulla vai molemmissa. Ilman vastausta yksittäisen käyttäjäistunnon täsmällistä tilaa ei väitetä tunnetuksi. Selvitys erottaa varmennetun palvelinkatkon, julkisen sivun toimivan aineiston ja koodista toistetun palautumispuutteen.

## Toistettu koodipuute ja korjaus

fresh-data.js jätti epäonnistuneen lähdetarkistuksen tai käynnistyksen välimuistipalautuksen jälkeen seuraavan yrityksen 15 minuutin ajastuksen tai focus/online-tapahtuman varaan. Paikallinen palvelin voi palata, vaikka selaimen navigator.onLine pysyy koko ajan totena. Tällöin online-tapahtumaa ei tule ja varoitus jää tarpeettomasti näkyviin.

Korjaus lisää vain yhden kerrallaan voimassa olevan uudelleenyrityksen: 2 s, 10 s, 30 s, 60 s ja sen jälkeen enintään yksi viidessä minuutissa. Piilotettu tai todellisuudessa offline oleva sivu ei tee taustalla turhia verkkohakuja. Onnistuminen nollaa yritysjonon. Jos käyttäjä kirjoittaa tai dialogi on auki, valmis aineisto odottaa nykyistä turvallista soveltamiskohtaa; sen uudelleensoveltaminen ei lataa samoja tiedostoja uudelleen.

Vanha toimiva aineisto säilyy. Vain manifestin, jokaisen tiedoston SHA-256:n, tulososien, painijarekisterin ja aineistojen keskinäisen vastaavuuden tarkistuksen läpäisevä aineisto otetaan käyttöön. Palautuminen ei tyhjennä välimuistia, asenna sovellusta uudelleen, sulje muita välilehtiä tai poista eheystarkistuksia. Manifestin 15 sekunnin ja aineistotiedoston 300 sekunnin enimmäisajat säilyvät. Service Worker ei alkanut välimuistittaa dynaamisia JSON-aineistoja; ohjelmiston ja aineiston versiot säilyvät erillisinä.

Testiversiossa palvelinkatko ja vanhentunut normaali avaus (401/403) saavat eri ymmärrettävän ilmoituksen. Suojausta ei ohiteta: vanhentunut avaus pitää vahvistaa testiversion normaalilla avauspainikkeella. Julkisen sivuston virheilmoitus säilyy ennallaan.

## Epäonnistunut ajo 47478221748

Loki luettiin työstä 145542651832. 362 selaintestiä onnistui ja yksi suosikkien vienti-/tuontitesti läpäisi vasta uusinnalla, mikä esti julkaisun oikein. Virhe oli TypeError state.athletes: testi odotti vain exportFavorites-funktion olemassaoloa, vaikka etusivun asetustilan alustus ei ollut valmis. Kahden uudelleenlatauksen jälkeen odotetaan nyt sovelluksen PAINI_PAGE_STATE-alustusta. Varsinaiset suosikkien lukumäärän, viennin, tuonnin ja uudelleenlatauksen tarkistukset säilyvät. Testien aikarajaa, uusintakäytäntöä tai haarasuojausta ei heikennetty.

## Testit

Kaksi uutta yksikköregressiota epäonnistuivat ennen korjausta: katkon jälkeen ei ollut lainkaan ajoitettua uudelleenyritystä. Korjauksen jälkeen kaikki 14 lataajan testiä ja kaikki 211 JavaScript-testiä hyväksyttiin.

33 kohdistettua selaintestiä hyväksyttiin kolmella profiililla, mukaan lukien suosikkitestin koko toiminnallinen ketju. Uusi pysyvä testi käyttää oikeaa erillistä loopback-palvelinta: pysäytys, uusi tarkistettu aineisto, palvelimen palauttaminen samaan porttiin ilman uutta focus/online-tapahtumaa, välimuistikäynnistys toisen katkon aikana, tarkoituksella väärä tarkistussumma ja automaattinen palautuminen vasta tiedoston korjaamisen jälkeen. Hakuteksti ja jokaisen vanhan tulostunnisteen yhteinen SHA-256 säilyvät. Tämä onnistui Android-Chromiumissa, iPhone-WebKitissä ja 320 pikselin Chromiumissa noin 17 sekunnissa tapausta kohti. Koeaineisto luodaan vain tilapäiseen testihakemistoon eikä sitä julkaista.

Julkisella sivulla sekä Chromium että WebKit päivittivät oikeasta aiemmasta julkaisuversiosta 31eba463 (aineistorevisio 9f6aa1f367aa1cb9dc77d815d3dc5a2edad4be2b08b745296ce02a3da1278fe7) nykyiseen aineistoon 6f7f9f83. Alkuvaiheen JSON-vastaukset toimitettiin täsmälleen vanhan Git-julkaisun tiedostoista, minkä jälkeen selain käytti oikeaa julkista palvelinta. Kummankin offline-tallennus valmistui. Erillistä WebKitin reititys-/offline-simulointia, jossa CacheStorage ei säilynyt odotetusti, ei merkitä hyväksytyksi. Oikean palvelimen pysäyttämiseen perustuva pysyvä WebKit-regressio onnistui.

Koko 366 selaintestin paikallinen kierros onnistui ilman uusintoja (5,6 minuuttia). GitHubin pakollinen PR-tarkistus 47507506753 onnistui täsmälleen commitille 056545bef9ce1f5b9da5cf40007bbf2ddcf717f5. Muutospyyntö #41 yhdistettiin normaalisti päähaaraan commitiksi 4351ad3fc9113c60124029c80637b23e042d2afd. Päähaaran lopullisen ajon 47509510220 ja julkisen sivun lopputarkistuksen tulokset täydennetään toteutumisen jälkeen.

SQLite-tietokannan tarkistus tehtiin vain luku -tilassa: integrity_check = ok, foreign_key_check = 0 virhettä. Tietokannan results_revision vastasi manifestia sekä database-public-index.json-, database-live.json- ja kisat-public.json-vientien tulosrevisiota. Lähdeaineistojen SHA-256:t vastasivat tietokannan metatietoja. Todetut nykyiset määrät: 349 kilpailua, 40 561 sijoitusta ja 57 201 ottelua. Näitä tiedostoja ei muutettu.

Fyysisiä puhelimia ei käytetty. Minin yksityisen haaran kohdistetut 24 lataajan/PWA:n yksikkötestiä hyväksyttiin myös. Sen paikallinen commit on 3a85bf41; yksityistä haaraa ei pushattu.

## Commitin tiedostot

Viesti: **Palauta aineiston automaattinen päivitys yhteyskatkon jälkeen**.

- fresh-data.js
- translations.js
- pwa-assets.json ja sw.js (muodostettu vientityökalulla)
- tools/test-refresh.cjs
- tools/browser-tests/data-recovery.spec.cjs
- tools/browser-tests/personal-tools.spec.cjs
- tools/pwa-test-server.py (koepalvelimen palautus samaan porttiin)
- suunnitelmat/aineiston-palautuminen-2026-12-05.md
- tarkistukset/aineiston-palautuminen-2026-12-05.md

Minin yksityiseen kehityshaaraan sovellettiin sama lataajan korjaus ja sen käännökset sekä muodostettiin yksityinen PWA-kuori uudelleen. Sen yksityisiä tiedostoja tai haaraa ei pushata julkiseen repositorioon. Käyttäjän muut keskeneräiset muutokset säilytetään.

## Toteutunut julkaisu ja julkisen sivun lopputarkistus

Päähaaran ajo 47509510220 onnistui kokonaan: mobile = success ja publish = success. Julkaistu ohjelmiston PWA-revisio on ce38949240bafdc04a152b0d1eca92282add974b3cff4ac1e40fe532cb70e359. Julkaisucommit on 4351ad3fc9113c60124029c80637b23e042d2afd.

Oikean julkisen GitHub Pages -sivun puhtaissa Chromium- ja WebKit-istunnoissa avattiin erikseen etusivu, tulokset, ottelut, Kisat, kalenteri ja seurat. Kaikissa näkyi normaali automaattipäivityksen tila, offline-välimuisti oli valmis, uusi retry-koodi oli oikeasti julkaistu eikä JavaScript-virheitä tullut. Ottelun esimerkkihaku ja seuralista latautuivat.

Lisäksi kummassakin selaimessa pidettiin kaksi oikean julkisen sivun vanhaa välilehteä avoinna jo ennen julkaisua. Julkaistun version havaittuaan vanha ohjelma tarkisti päivityksen ja päivitti kaikki välilehdet olemassa olevalla normaalilla PWA-päivityksellä. Molemmat Tahir-haut säilyivät, jokainen välilehti oli edelleen auki ja offline-tallennus valmistui. Välimuistia ei tyhjennetty eikä Service Workeria poistettu. Tämä täydentää pysyviä yhden, kahden ja viiden välilehden regressioita oikealla julkisella alkuperällä.

Myös vanhan 31eba463-julkaisun oikeista JSON-tiedostoista aloittava aineistosiirtymä suoritettiin uudelleen korjatulta julkiselta sivulta: molemmat selaimet päivittivät 9f6aa1f3-aineistosta 6f7f9f83-aineistoon onnistuneesti. Testissä ei julkaistu koetuloksia.

Projektin varsinaisen paikallisen Git-kansion päivityksessä kaikki kahdeksan ennestään keskeneräistä tiedostoa säilyivät samoilla tiloilla ja SHA-256-arvoilla. Commit-viesti on **Palauta aineiston automaattinen päivitys yhteyskatkon jälkeen**; käyttäjältä ei tarvita paikallista commitia tai julkaisukomentoa.
