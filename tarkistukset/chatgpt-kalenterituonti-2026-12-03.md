# ChatGPT-kalenterivastaanotto – 3.12.2026

Vastaanottokoodi yhdistettiin päähaaraan muutospyynnössä #25 (8aa4c8405f8917d9d792e6020c24850aa0155275) onnistuneiden pakollisten testien jälkeen. Vastaanotto ottaa JSON-version 2 vain kalenterituonti/-haarasta tai erillisellä käynnistyksellä. Se suorittaa suojatun main-haaran tarkistuskoodia, lukee haarasta vain calendar-import.json-tiedoston ja käyttää tarkkaan commit-tunnukseen lukittua tallennustyönkulkua. Epäluotettavan haaran ohjelmakoodia ei suoriteta kirjoitusoikeuksilla. Tiedostoraja on 1 000 000 tavua.

Oikea lähtötarkistussumma, nykyiseen lähteeseen vastaava näkyvä kuukausi ja jokaisen tuotavan tiedon lähdevahvistus vaaditaan. Puuttuva tapahtuma säilyy, peruutus ja peruutuksen palautus vaativat nimenomaisen lähdevahvistuksen, pysyvät tunnisteet ja lähdesivut eivät saa vaihtua. Osittaista hakua ei merkitä kattavaksi. Tarkistusten metatiedot ja muuttuneiden tapahtumien ennen–jälkeen-tilat jäävät raporttiin sekä Git-historiaan.

Kalenterin 173 tapahtumaa ovat calendar_events-taulussa samassa SQLite-tietokannassa tulosten ja otteluiden kanssa. Ottelut ja tulostunnisteet säilyvät. Vain yksiselitteinen tulospalvelulinkki liittää kalenteritapahtuman olemassa olevaan tuloskilpailuun. Epävarmaa vastaavuutta ei arvata. Kalenteripäivitys ei muuta tulosaineiston versiota; tietokannan kokonaisversio ja tulosaineiston versio tarkistetaan erikseen. Julkinen tietokantanäkymä varmistaa myös kalenteritiedoston oikean tarkistussumman. Näkymä on vain luettava.

Lähteet: https://www.painiliitto.fi/ näytti joulukuun 2026 kahdeksan tapahtumaa. https://www.painiliitto.fi/tapahtumakalenteri/ näytti hakutuloksessa edelleen lokakuuta. Virallinen sivu tarjoaa tapahtumakohtaiset ICS-lataukset; kahden linkin nouto ei onnistunut käytetyllä verkkotyökalulla. Ajantasaista koko kalenterin syötettä tai yleistä automaattisen rajapinnan käyttöoikeutta ei ole vahvistettu. Suojauksia ei kierretty. Osittainen, varmistettu tuonti on mahdollinen; täyttä hakukattavuutta ei luvata.

Täydentävä tarkistus: /feed/ ja /events/feed/ eivät olleet verkkotyökalun saavutettavissa. Virallinen vuosikalenteri https://www.painiliitto.fi/vuosikalenteri-2026/ on saavutettava, mutta sen otsakkeessa näkyy 3.8.2026 eikä se sisällä kaikkia joulukuun uusia tapahtumia. Sitä ei voi käyttää tuoreuden todisteena yksinään. Virallinen uutinen https://www.painiliitto.fi/nuorten-suomi-cup-2027-osakilpailut-ja-saannot-julkaistu/ vahvistaa tulevan vuoden osakilpailupäiviä, jotka vastaavat jo tallennettuja Mannin Matsien, Kotka-painien, Myhi-turnauksen ja Tampere Cupin päivämääriä. Uutinen on täydentävä lähde, ei koko kalenterin syöte. Toimiva täysi syöte tai virallinen rajapinnan käyttöoikeus vaatii edelleen vahvistuksen Painiliitolta; yhteydenottoa ei ole lähetetty.

Paikalliset tarkistukset: 196 Node-testiä hyväksytty ennen viimeistä kattavuusmerkinnän tarkennusta, jonka kalenteritestit ajettiin erikseen. Kahdeksan SQLite-testiä hyväksytty. Kalenterin 27 ja tietoturvan 12 selaintestiä hyväksytty. Tietokannan julkisen version tarkistus tarvitsi testissä korjauksen; sen jälkeen kaikki 21 tietokannan selaintestiä läpäisivät, mukaan lukien uuden kalenteritaulun julkinen ja paikallinen haku kaikilla kolmella selainprofiililla. Puhelimet ovat emuloituja Android Chromium- ja iPhone WebKit -profiileja sekä 320 px Chromium.

Todellinen JSON → GitHub → Pages -ketju valmistui 3.12.2026. ChatGPT:n GitHub-yhteys loi main-haarasta tuontihaaran kalenterituonti/20261203-061545 ja tallensi vain calendar-import.json-tiedoston (c7be6f4a47d61af83fde45081917c5a09d79f2bb). Vastaanottoajo [47048719435](https://github.com/oisparamia-sys/painijasivusto/actions/runs/47048719435) onnistui ja loi automaattisesti [muutospyynnön #26](https://github.com/oisparamia-sys/painijasivusto/pull/26). Sen oikeaan commitiin 82c8652edfaf038984b5b531a8896fb2d15b6994 kohdistunut [testaus ja automaattinen yhdistäminen 47048843852](https://github.com/oisparamia-sys/painijasivusto/actions/runs/47048843852) onnistui. Lopullisen päähaaran version 79f7ed80a6117ba6f007f7a97b86dad8a75bf60d [testit ja Pages-julkaisu 47051452599](https://github.com/oisparamia-sys/painijasivusto/actions/runs/47051452599) onnistuivat: 197 Node-testiä, 39 Python-testiä ja 279 selaintestiä, ei epäonnistumisia tai flaky-tuloksia. Fyysisiä puhelimia ei testattu.

Julkiset calendar-manifest.json ja calendar-data.json tarkistettiin 3.12. klo 9.05 Suomen aikaa. Tarkistussumma on 3362f9e8ae7efa9e235e2593c6a3832c83e8341ef99a69371bc0e76a33ea2b74. Kaikki 173 vanhaa tapahtumaa ja niiden faktakentät säilyivät. Kahdeksan joulukuun tapahtumaa sai vahvistusajan, ei uusia keksittyjä tapahtumatietoja. 61 tulevan kilpailumerkinnän määrä säilyi: 59 scheduled, yksi postponed ja yksi aiemmin removed. Luku 61 ei siis tarkoita 61 voimassa olevaa kilpailua. Haun kattavuus on oikein osittainen.

Myös julkinen 45 982 781 tavun tietokanta ladattiin. Sen tarkistussumma vastasi main-haaran tietokantaa; SQLite integrity_check ja foreign_key_check onnistuivat. Samassa julkaistussa tiedostossa ovat 173 kalenteritapahtumaa, 348 tuloskilpailua, 40 529 sijoitusta ja 57 144 ottelua. Tulos- ja otteluaineisto ei muuttunut kalenterituonnissa.

Vanhemman version 8aa4c840 julkaisuajo 47048645264 läpäisi testit mutta esti julkaisunsa, koska main oli jo edennyt uudempaan kalenteripäivitykseen. Tämä on toimiva suoja vanhan version julkaisemista vastaan. Uudempi 79f7ed80 testattiin ja julkaistiin omassa ajossaan onnistuneesti.

Vasta julkisen aineiston tarkistuksen jälkeen, 3.12.2026 klo 9.05.15 Suomen aikaa, asetettiin ja luettiin takaisin PAINI_CHATGPT_CALENDAR_READY=true. Vanhan calendar-scan.yml-työnkulun ajastettu lähdekeruu ohitetaan nyt. Manuaalinen vanha haku sekä nykyiset tarkistus- ja julkaisutoiminnot säilyvät. Kilpailujen ja otteluiden yhteinen automaattihaku säilyy. Kalenterituonti ei tarvitse käyttäjältä tavallista päivittäistä hyväksyntää; pakollisia sovelluksen lupapyyntöjä tai kirjautumisia ei ohiteta.

Nykyinen ajastettu tehtävä päivitettiin sovelluksen omalla automaatiotyökalulla JSON-versioon 2 ja automaattisesti vastaanoton käynnistävään haaranimikäytäntöön. Sama keskustelu, aktiivinen tila ja päivittäinen klo 6:n ajastus säilyivät. Kaikkien saavutettavien tulevien kuukausien tarkistus sekä muut saatavilla olevat tapahtumatiedot säilyvät tehtävänannossa. Tallennettu tehtävänanto tarkistettiin vastaamaan kopioitavaa tiedostoa (työkalu poistaa vain lopun rivinvaihdon). Seuraavaa varsinaista klo 6:n ajoa ei vielä ole voitu havaita; tämä koetuonti tehtiin tässä työskentelyssä samalla GitHub-yhteydellä ilman minin terminaalia tiedonsiirron suorittajana. Tarkka kopioitava tehtävänanto on tarkistukset/chatgpt-kalenteritehtavananto.txt ja JSON-skeema tools/calendar-import.schema.json.

Commitin tiedostot:

- .github/workflows/calendar-import.yml
- .github/workflows/calendar-scan.yml
- database-public-index.json
- database-viewer.js
- suunnitelmat/chatgpt-kalenterituonti-P1.md
- tarkistukset/chatgpt-kalenteritehtavananto.txt
- tarkistukset/chatgpt-kalenterituonti-2026-12-03.md
- tietokanta-tila.json
- tietokanta.html
- tietokanta.sqlite.gz
- tools/actions-lock.json
- tools/browser-tests/database.spec.cjs
- tools/calendar-import.schema.json
- tools/data-candidate.cjs
- tools/export-bouts.cjs
- tools/import-calendar.cjs
- tools/shared-database.py
- tools/test-calendar.cjs
- tools/test-data-candidate.cjs
- tools/test-restore.cjs
- tools/test-shared-database.py

Uusin päähaara ja nimikorjausten yhdistäminen tuotiin samaan haaraan ennen julkaisemista. Kaikki 196 Node-testiä ja 8 tietokantatestiä läpäisivät tässä aineistossa. Tulos-, ottelu- ja aineisto-manifest.json-tiedostot ovat tavuittain samat kuin yhdistetyssä hyväksytyssä lähtöversiossa. Kalenteritaulussa on edelleen kaikki 173 aiempaa tapahtumaa.

Julkaisun jälkeinen dokumentointicommit sisältää vain seuraavat kolme tiedostoa: suunnitelmat/chatgpt-kalenterituonti-P1.md, tarkistukset/chatgpt-kalenteritehtavananto.txt ja tarkistukset/chatgpt-kalenterituonti-2026-12-03.md. Commit-viesti: Kirjaa kalenterituonnin julkaisutesti ja ajastuksen vaihto. Toteutuskoodin commitit ovat 1e9df5f2, 8a9ae23c ja 77445acc; julkaistut yhdistämiscommitit ovat 8aa4c840 (#25) ja 79f7ed80 (#26). Käyttäjän muita keskeneräisiä tiedostoja ei sisällytetty.
