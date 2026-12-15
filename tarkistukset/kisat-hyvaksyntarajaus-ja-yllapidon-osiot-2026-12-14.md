# Kisat-listan hyväksyntärajaus ja ylläpidon tiivistäminen 14.12.2026

## Vahvistettu syy

Ottelu 1212 löytyy sekä 13.12. arkistoidulta viralliselta sivulta että 14.12. uudelleen tarkistetulta sivulta: WW U14 GIRLS, 52 kg, Enya Fieldhouse–Hilla Ruotanen, VT 5:0 ja ottelupisteet 6:0. Sama lähderivi on yhteisen tietokannan live_match_details-taulussa. U14-sarjan sijoitukset ovat Helsinki Openin hyväksymättömässä muutosehdotuksessa 32837484fcabb9409bab66be2ccf9452a2a7cc47e61f5ab80e7471711eca636d. Nykyinen hyväksytty Hilla Ruotaselle kuuluva tulosrivi tulos-040891 on U17 53 kg -sarjasta. U14-ottelua ei saa liittää tämän väärän sarjan tulostunnukseen.

Virallinen lähde: https://turniereklassisch.ringerdb.de/VT/2026/FI/261211_Helsinki/ENG1332470143KF0064.htm .

## Toteutus

- Hyväksytty otteluprojektio ilmoittaa tietomallissa matchesScope=accepted. Valmis historiallinen kilpailu käyttää hyväksyttyä otteluaineistoa; lähderivit säilyvät erillisessä lähdeaineistossa.
- Kisat-listassa näkyy ”Vain historiatietoihin hyväksytyt ottelut” ja toimiva linkki virallisiin tuloksiin ja ottelulistoihin. Hakutulos kertoo hyväksyttyjen tallennettujen otteluiden puuttumisesta, eikä väitä ottelua julkaisemattomaksi lähteessä. Suomen-, englannin- ja ruotsinkieliset tekstit vaihtuvat ilman sivulatausta.
- Ottelua 1212 tai U14-sijoituksia ei hyväksytty tämän käyttöliittymäkorjauksen yhteydessä. Helsingin muutosehdotus on edelleen pending. Ei uusia tunnisteita, muuttuneita historiatuloksia tai muutoksia hyväksyntäpäätöksiin.
- Ylläpidon yhdeksän suurta pääosiota ovat nyt natiiveja, itsenäisiä, oletuksena suljettuja details-osioita. Aiempi korjaus sulki vain yksittäisen ehdotuksen rivimuutokset, joten pääosiot ja koko kilpailutaulukko tekivät sivusta edelleen pitkän.
- Mahdollisen kaksoiskilpailun esikatselua ei avata väkisin. Varoitus on edelleen näkyvissä yhteenvedossa ja otsikossa. Virheellisen lähdeosoitteen korjaus avaa tarvittaessa vain kyseisen esikatselun. Hyväksyntä, hylkäys, päätösvienti ja palautteiden kirjautuminen säilyvät.
- Ylläpidon kalenterilinkki ja kuvaus osoittavat nykyiseen calendar-import-vastaanottoon vanhan ajastetun calendar-scan-haun sijaan.

## Paikallinen testaus

- Node 232/232; Python competition-index 16/16, competition-feed 6/6 ja shared-database 9/9. PWA-manifesti ja Service Worker muodostettiin työkalulla ja eheys tarkistettiin.
- Ylläpito-, turvallisuus- ja asettelutestit kolmella selainkokoonpanolla: 51/51. Avautuminen, sulkeminen, itsenäisyys, uudelleenavaamisen suljettu oletustila, päätösvienti, kirjautuminen, tuonnin kaksoiskilpailuvaroitus ja puhelinasettelu tarkistettiin.
- Kohdennetun 60 selaintapauksen ensimmäinen kierros: 56 läpäisi, 1 tarkoituksellinen ohitus, 3 epäonnistui uuden testin virheelliseen oletukseen varoitustekstistä. Aineiston todellinen stale-varoitus säilytettiin. Korjattu uusi testi käyttää itse määrittelemäänsä osittaista aineistoa, jotta myöhempi oikea U14-hyväksyntä ei riko testiolettamaa.
- Seuraava kahden tiedoston kierros: 21/21. Lopullinen eristetty hyväksyntäselitteen ja virallisen lähdelinkin koe: 6/6 kolmessa selaimessa; FI → EN → SV → FI, tyhjä haku ja lähteeseen avautuva uusi välilehti tarkistettiin. Muut ehjän/osittaisen/vanhentuneen aineiston testit säilyvät ennallaan.
- Täydellinen hyväksyttyjen taulujen ennen/jälkeen-vertailu: painijatunnukset, kilpailut, 41 104 sijoitusta, osallistujaviittaukset, 58 014 ottelua, alkuperäiset dokumentit, metadata ja 173 kalenteritapahtumaa täsmälleen samat. SQLite integrity_check ja foreign_key_check kunnossa. Ottelun 1212 alkuperäinen lähdepayload säilyi täsmälleen.

Toteutus on tarkistettu paikallisesti. Lopulliset pakolliset GitHub-testit, julkaisu ja julkisen sivun varmennus kirjataan muutospyynnön kuvaukseen. Tämä raportti ei yksin tarkoita, että uusi käyttöliittymä olisi jo julkaistu.

## Arkistoitu toteutussuunnitelma

Alkuperäinen suunnitelma siirrettiin tähän toteutuksen ja paikallisten tarkistusten valmistuttua; suunnitelmat-kansio säilytettiin.

# Kisat-listan hyväksyntärajaus ja ylläpidon suljetut osiot

Kirjattu 14.12.2026. Toteutustila: työn alla. Käyttäjä pyysi korjaamaan ottelun 1212 puuttumisen selityksen säilyttäen historiatulosten hyväksynnän sekä sulkemaan ylläpidon pitkät osiot oletuksena.

## Kisat

Ottelu 1212 on lähdehavainto sarjassa WW U14 GIRLS, 52 kg: Enya Fieldhouse–Hilla Ruotanen, selätys 6–0. Havainto on arkistossa ja yhteisen tietokannan lähderivissä. U14-sijoitukset ovat Helsingin muutosehdotuksessa `32837484fcabb9409bab66be2ccf9452a2a7cc47e61f5ab80e7471711eca636d` edelleen hyväksymättä. Nykyinen hyväksytty sijoitus on Hilla Ruotaselle eri sarjasta, U17 53 kg. Sitä ei saa käyttää U14-ottelun pysyvänä tulosviittauksena.

Päättyneen kilpailun listassa kerrotaan, että se näyttää hyväksytyt historiatulokset. Tyhjä haku ei väitä ottelua julkaisemattomaksi lähteessä. Näytetään suora linkki viralliseen tulospalveluun. Lähdehavainnot säilyvät tietokannassa ja hyväksyntäjonossa; niitä ei hyväksytä automaattisesti eikä tunnisteita luoda uudelleen.

## Ylläpito

Aiempi muutos sulki vain yksittäisen ehdotuksen rivimuutokset. Nyt myös yhdeksän suurta pääosiota suljetaan oletuksena. Jokainen avautuu itsenäisesti, ja tila säilyy sivun normaalin käytön aikana. Uudelleen avattu sivu alkaa suljettuna. Mahdollisen kaksoiskilpailun esikatselua ei avata väkisin; varoitus säilyy näkyvissä yhteenvedossa. Hyväksyntä, hylkäys, palautteiden kirjautuminen ja tuonnin toiminta säilyvät.

## Tarkistus ja julkaisu

Pysyvät Python-, Node- ja selaintestit, kolme kieliversiota, puhelinkoot, muuttumaton hyväksytty aineisto sekä normaali suojattu GitHub-julkaisu. Siirrä tämä valmis suunnitelma testiraporttiin paikallisen toteutuksen ja tarkistusten valmistuttua; julkaisutulos ja lopulliset ajojen tunnisteet kirjataan muutospyyntöön.


## Pakollisen GitHub-kierroksen lisähavainto

Ajo 49358158535: 600 läpäistyä, 5 tarkoituksella ohitettua, yksi WebKit-testi läpäisi vasta uusinnalla. Julkaisu estyi oikein. Testin `outer and metadata disclosure choices survive filtering and queue refresh but reset when the page reopens` tallenne osoitti, että toimintojen tarkistukset onnistuivat, mutta koko 90 sekunnin testiaika kului lähes loppuun ennen viimeistä tarkistusta. Jokainen toiminto ja DOM-tallenne vei useita sekunteja koko ylläpidon aineistolla. Varsinaista väärää avaustilaa tai hävinnyttä päätöstä tallenne ei osoittanut.

Rajattiin muutosjonon vuorovaikutustestien muu tulosaineisto yhteen kelvolliseen rekisterikilpailuun. Kaksi muutosehdotusta, oikea käyttöliittymä, suodatus, lataus, päätösvalinnat ja samat väitteet säilyvät. Ensimmäinen pääosioiden testi käyttää edelleen oikeaa täyttä aineistoa. Aikarajaa, uusintakäytäntöä tai epäluotettavan testin hylkäämistä ei muutettu. Uusi koko kierros vaaditaan ennen yhdistämistä.

Korjauksen toistokoe: `review-disclosures.spec.cjs --workers=2 --repeat-each=3`, 45/45 läpäisi (2,5 min), ei uusintoja. Samat viisi testiä kolmessa selainkokoonpanossa, jokainen kolme kertaa. Pitkän vuorovaikutustestin WebKit-suoritus noin sekunti; oikean täyden aineiston pääosiotesti säilyi mukana.


Toinen kokonaisajo 49367674273: 599 läpäistyä, 5 tarkoituksellista ohitusta, kaksi WebKit-aikarajan ylitystä myös uusinnalla. Aiempi kahden ehdotuksen vuorovaikutustesti läpäisi. Uudet tallenteet osoittivat 6–15 sekunnin kustannuksen jokaisella toimenpiteellä ja tarkistuksella ylläpidon koko todellisella muutosjonolla; molemmissa ensimmäiset toimintaväitteet täyttyivät ennen 90 sekunnin täyttymistä. Toinen testi koski palautteiden uloskirjautumista, joka ei tarvitse kilpailu- tai muutosjonoaineistoa.

Yhteinen `_admin-fixtures.cjs` rajaa vuorovaikutus- ja uloskirjautumiskokeiden muun aineiston yhteen kelvolliseen rekisterikilpailuun ja oletuksena tyhjään muutosjonoon. Muutosjonokokeet asettavat tämän päälle omat kaksi ehdotustaan. Aidon koko aineiston ja oikean muutosjonon avautuminen, kaikki yhdeksän suljettua pääosiota, koko kilpailutaulukon olemassaolo ja suljettu tila uudelleenlatauksessa säilyvät erillisenä integraatiotestinä. Itsenäinen avaaminen ja näppäimistösulkeminen siirrettiin omaan vuorovaikutustestiin. Oikean tuotantoaineiston asettelukoe säilyy lisäksi mobile-layout-tiedostossa. Palvelinistunnon mitätöinti ja epäonnistunut verkkouloskirjautuminen testataan edelleen samalla oikealla koodilla ja samoilla väitteillä. Aikarajoja, pakollisia testejä ja haarasuojausta ei muutettu.

15.12.2026 jatko: viimeinen eriytetty ylläpito- ja turvallisuuskierros `review-disclosures.spec.cjs security.spec.cjs --workers=2 --repeat-each=2` läpäisi 60/60, 54,5 s, ei uusintoja. Oikean täyden aineiston ja muutosjonon uudelleenlatauskoe läpäisi molemmat toistot myös WebKitissä (noin 25 s). Edellinen commit-yritys ei suorittunut automaattisen lupatarkistuksen käyttörajan vuoksi; paikalliset muutokset säilyivät.

15.12.2026 uusin päähaara `a1a386c224b9e039bdee51e2d8ca1f5eac30ce53` yhdistetty: yön automaattiset aineistopäivitykset #92, #93 ja #94 säilytetään. Kaksi generoituja tietoja koskevaa yhdistämisristiriitaa ratkaistiin muodostamalla vienti eristetyssä väliaikaishakemistossa uusimmasta päähaaran tietokannasta. Jokaisen muun SQLite-taulun kaikki rivit vertailtiin ennen/jälkeen täsmälleen samoiksi: mm. 41 104 sijoitusta, 58 014 hyväksyttyä ottelua, 2 028 lähdeottelua, 18 256 lähdeversiota ja 173 kalenteritapahtumaa. Kaikkien 89 julkisen tilannevedoksen ottelut, sijoitukset, tarkistusajat, varoitukset, viikonloppurajaus ja luettelo säilyivät; vain hyväksyntärajaus lisättiin. Tietokannan johdettuun tilannevedosvälimuistiin tallentui 87 jo julkisessa viennissä olevaa näkymää. Eheys ja viiteavaimet tarkistettiin.

Uusimmalla yhdistetyllä aineistolla: Node 232/232, Python 16/16 + 6/6 + 9/9, PWA-viennin tarkistussummat kunnossa. Ylläpidon, turvallisuuden ja hyväksyntärajausten yhdistetty selainkoe 36/36 kolmessa selainkokoonpanossa, 38,5 s. Ei uusintoja.

Automaattisen julkaisuketjun lisätodisteet: kilpailujen #92 testiajo 49410791064 onnistui ja päähaaran julkaisu 49417056939 onnistui. Kilpailujen #94 keruu 49445562060, ehdotuksen testiajo 49447024709 ja päähaaran testit sekä Pages-julkaisu 49452822480 onnistuivat. Kalenterituonti #93 vastaanotettiin ajossa 49419981699 ja yhdistettiin päähaaraan; sen erillinen päähaaran ajo 49425445210 peruttiin selainvaiheessa. Perumisen tekijää/syytä ei tässä ole varmistettu. Kaikki #93 kalenteritiedot sisältyvät myöhemmin testattuun ja julkaistuun versioon a1a386c2 (#94).
