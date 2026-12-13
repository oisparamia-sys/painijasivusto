# Tiedotteet, kieliversiot ja Kisat-julkaisun este

13.12.2026. Aineistoehdotus #83 / 0e36375a, epäonnistunut ajo 49053573895 / mobile 150888097832. Lokissa sama nimihakutestin yhden osuman oletus epäonnistui Android Chromiumissa, iPhone WebKitissä ja 320px Chromiumissa myös uusintayrityksillä.

## Juurisyyt ja korjaukset

Tiedotteiden storage-kuuntelija käsitteli vain sulkemisvalintoja. Nyt validoitu tiedoteaineisto hyväksytään myös toisesta välilehdestä ilman takaisin kirjoittamista ja synkronointisilmukkaa. Vanhempi tai virheellinen aineisto ei korvaa uutta. Taustavälilehti ei tee verkkohakua; aktivoituminen näyttää vastaanotetun tiedotteen ja tuore yhteinen aineisto estää ylimääräisen tarkistuksen. Manuaalinen tarkistus säilyy. Sulkeminen, olennainen muokkaus ja poistaminen päivittyvät muihin välilehtiin; toisessa selainprofiilissa sulkemisvalinta säilyy itsenäisenä.

Kielikorjaukset käyttävät nykyisiä kokonaisia tietosuojakappaleita ja pysyviä lähdetekstejä. Kielenvaihto päivittää myös dynaamiset tiedot, aikaleiman ja sivuotsikon. Voittotapa käännetään erikseen ja lähdenimet/osoitteet jätetään koskemattomiksi. Kilpailutilat, Näytä lisää, tyhjä lista, seurakorttien yksikkö/monikko, palautekontekstin Linkki-kenttä sekä ilmoittautujien tarkistusajan locale on korjattu.

Uusi lähdenimi Olivers Isokorpi on erillinen henkilömerkintä painija-040410, jota kirjoitusvirheitä sietävä haku löytää Oliver Isokorven rinnalla. Sama nimi ja sen numero-/yhdysmerkkialiasteet yhdistyvät edelleen tunnukseen painija-000067. Testi tarkistaa alias-deduplikoinnin eristetyillä hakuriveillä ja nykyisen aineiston kokeessa myös samankaltaisen nimen säilymisen erillisenä. Testiä ei ohiteta eikä henkilöitä yhdistetä arvaamalla.

Aineistoehdotuksen Lampila–Lammi-tulos oli jo hyväksyttyjen otteluiden joukossa, mutta hyväksyttyjen tulosten Kisat-muunnos oli hävittänyt näyttönumeron. Numero palautetaan täsmälleen saman arkistoidun vertailusivun yksiselitteisestä rivistä. Kaikki osallistuja-, seura-, sarja-, painoluokka-, kierros-, voittaja-, voittotapa- ja pistetiedot tarkistetaan; epäselvä vastaavuus jää ilman numeroa. Voittajia, sijoituksia ja tunnisteita ei muuteta. Arkiston luku ei odota lähdehaun lukkoa. Numero ja sen lähde tallentuvat yhteiseen tietokantaan ja julkiseen aineistoon.

Virallisen ottelulistan nykyisestä rivistä vahvistettiin 556: Felix Lammi – Aleksius Lampila, VT 0:5, tekniset pisteet 0:6 ja sinisen kulman selätysvoitto. Julkaisuehdotuksen Kisat-aineistossa on 728 päättynyttä ottelua, joista 575:lle saatiin yksiselitteinen numero. Lähteen tarkistusaikaa ei muutettu näennäisesti vientihetkeksi. Osittaisuuden ja epäonnistuneiden lähdeosien varoitukset säilyvät. Tulokseton kortti kertoo jatkossa, että tulosta ei ole tässä tallennetussa aineistossa, eikä väitä sen puuttuvan lähteestä.

## Paikallinen testaus

- Node-testit: 231/231, ei ohituksia tai virheitä. Paikallista kuunteluoikeutta tarvitseva kierros ajettiin sallituilla oikeuksilla; aiempi EPERM oli ympäristön kuuntelurajoitus.
- Python: live-bouts 10/10, competition-index 15/15, competition-feed 5/5, shared-database 9/9 ja local-security 3/3.
- Uusi numeroregressio tarkistaa yksiselitteisen lähdevastaavuuden, muuttumattomat tulokset/tunnisteet, poikkeavat pisteet/kierroksen/voittajan sekä kahden samanlaisen lähderivin aiheuttaman epäselvyyden. Verkkohakua ei tehdä.
- Kohdennetun 81 selaintapauksen kierroksessa 74 läpäisi, 4 oli tarkoituksellisia kuvakaappaus-/rajatapauksen ohituksia ja 3 vanhaa selainhistoriakoetta paljasti testieditin liian laajan nimivalitsimen. Alkuperäinen yleinen valitsin palautettiin vain tähän historia-kokeeseen; lopullinen koko name-variants-kokonaisuus läpäisi 15/15 (20,4 s). Tuotannon selainhistorialogiikkaa ei muutettu.
- Kieliregressiot kattavat kokonaiset tietosuojakappaleet, FI → EN → SV → FI, alun perin ruotsiksi avatun sivun, henkilökohtaiset painikkeet, sivuotsikon, palautekontekstin, kilpailutilat, voittotavat, osallistuja-/tuloslistan sivutuksen, tyhjän listan ja päivämäärän muotoilun kolmessa selainkokoonpanossa.
- Välilehtikokeet kattavat molemmat avaamisjärjestykset, aktiivisen ja simuloidusti piilotetun välilehden, aktivoitumisen ilman lisäkyselyä, sulkemisen, muokkauksen, poistamisen, virheellisen/vanhemman välimuistin ja erillisen selainprofiilin. PWA-koe käyttää oikeaa Service Workeria ja vain paikallista, opt-in JSON-testisyötettä. Tuotantopalveluun ei lähetetä testitiedotteita, ja eristetty PWA-palvelin estää ulkoiset yhteydet.
- Asennetun Mac-sovelluksen omaa käyttöjärjestelmäikkunaa ei tarkistettu. Automaattikokeet kattavat Chromium-/WebKit-moottorit ja PWA:n Service Worker -toiminnan.

Kaikki 40 636 vanhaa sijoitusriviä ja 57 286 vanhaa hyväksyttyä ottelua säilyivät täsmälleen. Uusi aineisto: 351 kilpailua, 41 104 sijoitusta ja 58 014 hyväksyttyä ottelua. Eritelty koneellinen tarkistus: tiedotteet-kieliversiot-kisat-aineisto-2026-12-13.json.

## Julkaisu

Pakolliset GitHub-testit, normaali yhdistäminen ja lopullinen päähaaran Pages-julkaisu vaaditaan. Julkaistun version tarkistussummat, tietokannan eheys ja julkisen sivun ottelu 556 varmennetaan erikseen. Lopulliset ajot, commit ja julkisen sivun tarkistustulokset lisätään muutospyynnön kuvaukseen ilman uutta pelkkää raportointijulkaisua.

Lopullinen erillinen tuloksettoman tallennetun ottelun sanamuotoregressio läpäisi 3/3 (4,4 s): suomi, englanti ja ruotsi kaikissa kolmessa selainkokoonpanossa. PWA-manifestin ja Service Workerin muodostus sekä tarkistustila läpäisivät. Koko diff tarkistettiin ennen committia; suuri lähdeaineisto on automaattisen ehdotuksen #83 sisältöä ja numerometatiedot muodostettiin vientityökalulla.

Taustakäynnistyksen lisätarkistus toisti vielä rajatapauksen: vanha levyvälimuisti merkittiin juuri vastaanotetuksi ja saattoi estää ensimmäisen aktivoinnin verkkotarkistuksen 30 sekunniksi. Uusi eristetty koe epäonnistui ennen korjausta (dialogi pysyi piilossa 3 sekunnin tarkistusikkunassa). Välimuistin alkuavaus erotetaan nyt uudesta vastaanotosta. Korjauksen jälkeen kaikki neljä välilehti-/PWA-koetta läpäisivät 12/12 kolmessa selaimessa (25,0 s), mukaan lukien heti aktivoitumisessa tehtävä yksi verkkotarkistus. Paikallinen toisto ei kirjoita tuotantotiedotteita. PWA-paketti muodostettiin uudelleen ja tiedote-/kieli-/PWA-Node-testit ajettiin uudelleen. Päivitetylle commitille vaaditaan uusi täysi GitHub-testiajo; vanhan commitin testi ei riitä yhdistämiseen.
