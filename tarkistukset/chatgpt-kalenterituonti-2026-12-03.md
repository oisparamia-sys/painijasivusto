# ChatGPT-kalenterivastaanotto – 3.12.2026

Toteutus on julkiseen pääversioon tulevassa kehityshaarassa. Vastaanotto ottaa JSON-version 2 vain kalenterituonti/-haarasta tai erillisellä käynnistyksellä. Se suorittaa suojatun main-haaran tarkistuskoodia, lukee haarasta vain calendar-import.json-tiedoston ja käyttää tarkkaan commit-tunnukseen lukittua tallennustyönkulkua. Epäluotettavan haaran ohjelmakoodia ei suoriteta kirjoitusoikeuksilla. Tiedostoraja on 1 000 000 tavua.

Oikea lähtötarkistussumma, nykyiseen lähteeseen vastaava näkyvä kuukausi ja jokaisen tuotavan tiedon lähdevahvistus vaaditaan. Puuttuva tapahtuma säilyy, peruutus ja peruutuksen palautus vaativat nimenomaisen lähdevahvistuksen, pysyvät tunnisteet ja lähdesivut eivät saa vaihtua. Osittaista hakua ei merkitä kattavaksi. Tarkistusten metatiedot ja muuttuneiden tapahtumien ennen–jälkeen-tilat jäävät raporttiin sekä Git-historiaan.

Kalenterin 173 tapahtumaa ovat calendar_events-taulussa samassa SQLite-tietokannassa tulosten ja otteluiden kanssa. Ottelut ja tulostunnisteet säilyvät. Vain yksiselitteinen tulospalvelulinkki liittää kalenteritapahtuman olemassa olevaan tuloskilpailuun. Epävarmaa vastaavuutta ei arvata. Kalenteripäivitys ei muuta tulosaineiston versiota; tietokannan kokonaisversio ja tulosaineiston versio tarkistetaan erikseen. Julkinen tietokantanäkymä varmistaa myös kalenteritiedoston oikean tarkistussumman. Näkymä on vain luettava.

Lähteet: https://www.painiliitto.fi/ näytti joulukuun 2026 kahdeksan tapahtumaa. https://www.painiliitto.fi/tapahtumakalenteri/ näytti hakutuloksessa edelleen lokakuuta. Virallinen sivu tarjoaa tapahtumakohtaiset ICS-lataukset; kahden linkin nouto ei onnistunut käytetyllä verkkotyökalulla. Ajantasaista koko kalenterin syötettä tai yleistä automaattisen rajapinnan käyttöoikeutta ei ole vahvistettu. Suojauksia ei kierretty. Osittainen, varmistettu tuonti on mahdollinen; täyttä hakukattavuutta ei luvata.

Paikalliset tarkistukset: 196 Node-testiä hyväksytty ennen viimeistä kattavuusmerkinnän tarkennusta, jonka kalenteritestit ajettiin erikseen. Kahdeksan SQLite-testiä hyväksytty. Kalenterin 27 ja tietoturvan 12 selaintestiä hyväksytty. Tietokannan julkisen version tarkistus tarvitsi testissä korjauksen; sen jälkeen kaikki 21 tietokannan selaintestiä läpäisivät, mukaan lukien uuden kalenteritaulun julkinen ja paikallinen haku kaikilla kolmella selainprofiililla. Puhelimet ovat emuloituja Android Chromium- ja iPhone WebKit -profiileja sekä 320 px Chromium.

Todellinen GitHub-vastaanotto, automaattinen muutospyyntö ja julkinen Pages-kalenteri testataan vasta vastaanottokoodin päähaaraan yhdistämisen jälkeen. Vanhan kalenterikeruun schedule-työ on ehdollinen: se pysähtyy vasta, kun PAINI_CHATGPT_CALENDAR_READY=true asetetaan todistetun JSON → GitHub → Pages -koetuonnin jälkeen. Manuaalinen vanha haku sekä nykyiset tarkistus- ja julkaisutoiminnot säilyvät. Valmiusmuuttujaa ei aseteta ennen julkisen manifestin ja säilyneiden tietojen tarkistusta. Kilpailujen ja otteluiden yhteinen automaattihaku säilyy. Tarkka kopioitava tehtävänanto on tarkistukset/chatgpt-kalenteritehtavananto.txt ja JSON-skeema tools/calendar-import.schema.json.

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
