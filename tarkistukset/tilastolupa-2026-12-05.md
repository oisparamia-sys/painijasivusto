# Tilastoluvan tarkistus 5.12.2026

## Toteutettu toiminta

Käyttäjän antama otsikko, kaksi tekstikappaletta ja alareunan asetushuomautus on toteutettu sellaisenaan. Kortti ilmestyy 2,5 sekunnin kuluttua, kun keruu on ylläpidon asetuksissa käytössä ja käyttäjältä puuttuu päätös. Se ei vie näppäimistökohdistusta, sulkeudu automaattisesti tai estä sivuston käyttöä. Kortti on normaalissa sivurakenteessa: se ei peitä alapalkkia eikä muiden toimintojen painikkeita. Sulkemisruksi on nimetty ruudunlukijalle ja sillä on 44 pikselin kohde. Valintapainikkeilla on sama leveys, korkeus, tausta, reunus ja tekstiväri jokaisessa ulkoasussa.

Salli tallentaa yes, Älä salli tallentaa no. Sulkeminen ei kirjoita suostumusta; erillinen paikallinen aikaleima lykkää seuraavaa kyselyä seitsemän päivää. Tallennuksen estävässä selaimessa päätös koskee vain avointa sivua, ja tämä kerrotaan asetuksissa. Asetusten aiempi checkbox käyttää samaa päätöstä. Toisen välilehden kielto pysäyttää uudet laskuripyynnöt ja päivittää toisten avointen välilehtien valinnan. Keskeneräiset laskuripyynnöt keskeytetään mahdollisuuksien mukaan; jo koontilukuun yhdistettyä merkintää ei voida yhdistää henkilöön eikä jälkikäteen poistaa henkilökohtaisesti.

DNT/GPC estää laskurit myös aiemmin tallennetusta kyllä-valinnasta huolimatta. Tällöin automaattista kyselyä ei näytetä eikä selainvalintaa yritetä kiertää. Sivusto toimii myös ilman suostumusta, kiellon jälkeen sekä kerääjän asetuksen/verkon puuttuessa. Samasta näkymätyypistä lähetetään enintään yksi onnistunut pyyntö tässä ladatussa välilehdessä. Seuraprofiili kuuluu seuran koontityyppiin.

## Tietovirran tarkistus

Nykyinen SQL tallentaa vain paini_daily_views(day, view, views). Julkinen rajapinta hyväksyy seitsemän ennalta määrättyä näkymätyyppiä. Asiakas lähettää vain {p_view: tyyppi}, ei nimeä, hakusanaa, painijatunnusta, suosikkeja, tarkkaa osoitetta, evästettä, kirjautumistunnusta tai pysyvää kävijätunnistetta. Fetch käyttää credentials: omit ja referrerPolicy: no-referrer. Laskurit mittaavat näkymäavauksia, eivät yksilöllisiä käyttäjiä. SQL:ää, tietokannan käyttöoikeuksia tai palvelua ei muutettu tässä tehtävässä.

Täydellistä nimettömyyttä kaikissa verkkokerroksissa ei luvata. Supabasen virallinen API-lokien kuvaus kertoo teknisistä IP- ja selaintietokentistä. Tämä erotetaan sovelluksen nimettömistä koontiluvuista tietosuojasivulla. Lähde: https://supabase.com/kb/troubleshooting/discovering-and-interpreting-api-errors-in-the-logs-7xREI9 . Rekisterinpitäjän ja yhteydenottotietojen täydentäminen on edelleen käyttäjän erikseen myöhemmäksi siirtämä tehtävä. Selostetta ei väitetä kokonaan valmiiksi virallista julkaisua varten.

## PWA:n suostumusturvallisuus

PWA:n yleinen lomaketilan tallennus saattoi aiemmin ottaa myös tilastolupavalinnan mukaan ja palauttaa sen paikallisen uudemman kiellon päälle. Uusi koodi jättää tämän kentän pois sekä tallennettaessa että palautettaessa myös vanhoista istuntotiloista. Suostumuksen ainoa pysyvä lähde on käyttäjän paikallinen päätös. Uusi selainregressio tarjoaa vanhan päivitystilanteen, jossa checkbox oli kyllä, mutta tämänhetkinen paikallinen päätös on ei. Päivitys säilyttää kiellon eikä lähetä yhtään tilastopyyntöä.

## Toteutuneet tarkistukset

- Kaikki 210 nykyistä JavaScript-testiä hyväksyttiin ennen aineistokorjauksen yhdistämistä.
- Kaikki 27 uutta selaintapausta hyväksyttiin Android-Chromiumissa, iPhone-WebKitissä ja 320 pikselin Chromiumissa ilman uusintoja.
- Testit tarkistavat 2499/2500 ms rajan, suostumusta edeltävien pyyntöjen puuttumisen, oikean minimaalisen payloadin ja puuttuvat eväste-/Referer-/Authorization-otsakkeet, myöntämisen ja kiellon säilymisen, sulkemisen seitsemän päivän lykkäyksen, asetuksista muuttamisen, kaikkien viiden ilmeen valintapainikkeiden tasavertaisuuden ja sivun leveyden, kieliversiot, DNT/GPC:n, toisen välilehden perumisen, tallennusvirheen, kerääjän poistamisen käytöstä, vähennetyn liikkeen sekä PWA:n vanhan lomaketilan.
- Fyysisiä iPhone-/Android-laitteita ei käytetty. Tavalliset selaimet ja PWA-tila testataan emuloiduissa Chromium-/WebKit-ympäristöissä. Tämä ei ole täydellisen lainsäädännöllisen vaatimustenmukaisuuden sertifiointi.
- Kaikki koekeruupyynnöt pysäytettiin testissä ja vastattiin paikallisesti. Oikeaan tilastotauluun ei lähetetty testimerkintöjä.
- 15 vertailukuvaa (viisi ilmettä × Chromium-puhelin, WebKit-puhelin, tietokone) hakemistossa tarkistukset/tilastolupa-kuvat-2026-12-05/. Alkuperäisten 39 ulkoasukuvan muodostaja valitsee kuvia varten tilastokiellon; varsinaisen kyselyn kuvat tehdään erillisellä capture-stats-consent.cjs-työkalulla.

Kriittisen aineistokorjauksen jälkeen lopullinen yhdistetty versio testataan ja julkaisutulos kirjataan toteutuneen mukaan. Haarasuojausta tai pakollisia testejä ei ohiteta.

## Commitin tiedostot

Viesti: **Lisää vapaaehtoisten käyttötilastojen suostumuskortti**.

- anonymous-stats.js
- stats-consent.css
- index.html
- pwa.js
- storage-settings.js
- tietosuoja.html
- translations.js
- tools/export-pwa.cjs
- tools/local-http.py
- pwa-assets.json ja sw.js (muodostettu vientityökalulla)
- tools/browser-tests/stats-consent.spec.cjs
- tools/capture-stats-consent.cjs
- tools/capture-champions.cjs
- suunnitelmat/tilastolupa-2026-12-05.md
- tarkistukset/tilastolupa-2026-12-05.md
- tarkistukset/tilastolupa-kuvat-2026-12-05/ (15 kuvaa)

## Lopullinen yhdistetty paikallinen tarkistus

Päähaaran kriittinen aineiston palautumiskorjaus 4351ad3f yhdistettiin tähän kehityshaaraan normaalilla merge-commitilla b858738e. Generoidut PWA-tiedostot muodostettiin uudelleen; molempien muutosten käännökset säilytettiin.

Yhdistetty versio läpäisi kaikki 212 JavaScript-testiä, kaikki 411 selaintestiä ilman uusintoja (6,1 minuuttia) ja kaikki kolme paikallisen palvelimen suojaustestiä. Lisäksi suostumuskortin erillinen yhteensopivuuskierros läpäisi 108 PWA-, kalenteri- ja mobiilitestiä. Suostumuskortin 27 kohdistettua regressiota ja 15 kuvakaappausta kattavat kaikki viisi ulkoasua. Koekäyttö ei lähettänyt tuotantoon tilastorivejä.

GitHubin tämän yhdistetyn version pakolliset tarkistukset ja julkaisu varmistetaan ennen muutospyynnön yhdistämistä. Aineiston korjaus julkaistaan ja tarkistetaan ensin erikseen. Tämän toteutusvaiheen commitit: c5a0fd5e, 272c88a6, fa1ae1e2 ja b858738e. Aiemmat keskeneräiset käyttäjän tiedostot eivät kuulu näihin muutoksiin.


## Viivästetyn suostumuskortin sijoittelu 6.12.2026

GitHub-ajossa 47510192191 kaksi mobiiliasettelun testiä osoitti, että 2,5 sekunnin jälkeen ilmestyvä kortti työnsi otteluhaun tärkeimmän kentän ruudun alle. Kortti sijoitetaan nyt näkyvän näkymän päähaun tai rajauksen jälkeen. Se pysyy tavallisessa sivuvirrassa eikä peitä alavalikon painikkeita. Uusi regressio tarkistaa kentän muuttumattoman sijainnin myös kortin viivästetyn avautumisen jälkeen. Kaikki 54 suostumus- ja mobiiliasettelun testiä läpäistiin paikallisesti.


## Lopullinen yhteistarkistus 6.12.2026

Päivitysjonon korjaus ja WebKit-testikellon korjaus yhdistettiin normaalilla merge-commitilla 61d4981c. Kaikki 213 JavaScript-testiä ja kaikki 417 selaintestiä läpäistiin ilman uusintoja (12,3 minuuttia). Suostumuskortin 15 tarkistuskuvaa muodostettiin uudelleen korjatusta sijoittelusta. Tähän kokonaisuuteen ei kuulu tietokannan tiedotetyökalun kehityshaara.
