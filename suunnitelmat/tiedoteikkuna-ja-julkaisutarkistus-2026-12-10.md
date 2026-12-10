# Tiedoteikkuna ja julkaisutarkistus

Kirjattu 10.12.2026. Tila: Tekniset muutokset toteutettu ja paikallisesti testattu; suojattu julkaisu seuraa. Tietosuojan yhteystiedot ja käsittelyperusteen vahvistus ovat edelleen avoinna. Käyttäjä pyysi toteuttamaan ja testaamaan. Nykyinen päähaara 13ee56b8, työt kehitys/tiedoteikkuna-ja-julkaisutarkistus-20261210. Säilytetään kirjautuminen, Supabase-RPC:t, käyttöoikeudet, nykyinen automaattihaku, hyväksyntäjono, tunnisteet ja käyttäjän keskeneräiset muutokset.

## P1 – Tiedoteikkuna
Korvataan yläreunan palkki keskelle avautuvalla näyttävällä, sisäisesti vieritettävällä ikkunalla (puhelimella 85–90 %, rajattu työpöytäleveys). Suuri tyyppikuvake, tyyppi/kiireellisyys, otsikko, koko teksti, osioiden tunnisteet/kuvakkeet ja julkaisupäivä/aika. Sulkemisruksi ja saavutettava näppäimistökäyttö; ei automaattista tai ulkopuolisella painalluksella sulkemista. Uusi aktiivinen näkyy ensimmäisestä avatusta osiosta riippumatta; uudet tiedotteet myös käytön aikana. Sulkeminen muistetaan laitteella ja muissa välilehdissä; olennainen muutos näyttää uudelleen, pelkkä tekninen revisio ei. Useat yksi kerrallaan kiireellisyysjärjestyksessä. Suljetut aktiiviset luettavissa Profiilin ilmoituksista. Vanhentuneet/poistetut poistuvat. Säilytetään sama tiedotejärjestelmä ja 30 s päivitys ilman Pages-julkaisua. Tilastokysely ja tiedoteikkuna vuorottelevat. Kaikki ulkoasut ja fi/en/sv, pienet/suuret näytöt ja PWA.

## P1 – Julkaisukellonajan pyöristys
Vain esitysaika lähimpään viiteen minuuttiin: 14.01→14.00, 14.03→14.05, 14.07→14.05, 14.08→14.10, 14.59→15.00. Tarkka aikaleima, ajastus, vanheneminen ja historia säilyvät. Aikavyöhykkeet ja vuorokauden vaihtuminen testataan.

## P1 – Naispainin rajaus
Korjataan vahvistettuihin sarjatietoihin perustuen: WW/naisten sarjat löytyvät naispainina, ei nimestä tai kaikkia tyttöjen GR-sarjoja muuttamalla. Sama luokitus näkymiin ja tulevaan tuontiin; hyväksytty aineisto ja tunnisteet säilytetään. Todellinen WW-rivi regressioon.

## P1 – Kisat-osion tietojen ajantasaisuus
Staattinen julkaistu aineisto ei ole 30–60 s lähdelive. Näytetään todellinen tarkistusaika, ikä ja päivitystapa; saman aineiston lataaminen ei väitä uusia lähdetietoja. Käytetään yhteistä hakua ja lähteen sallimaa tahtia, ei uutta kerääjää eikä suojauksien kiertoa.

## P1 – Automaattihakujen aineiston julkaiseminen
Tarkistetaan haku→muutosehdotus→pakolliset testit→yhdistäminen→Pages→todellinen julkinen aineisto. Varmennettu lähtötilassa #67–#69 ja 13ee56b8:n julkaisu.

## P1 – Suosikkien ja asetusten säilyminen päivityksissä
Regressiot olemassa oleviin tallennuksiin, PWA:n yhden/useiden välilehtien päivitykseen, ulkoasuun, kieleen ja palauteluonnokseen.

## P1 – Automaattinen toimintakunnon valvonta
Tarkistetaan nykyinen toimintakunto.yml, päivittäinen tarkistus, häiriöilmoitus ja onnistumishistoria; ei rinnakkaista järjestelmää.

## P1 – Palaute Supabasen ollessa pausella
Simuloidaan saavuttamaton/pausella oleva palvelu, aikakatkaisu, tekstin säilyminen, ymmärrettävä virhe ja uudelleenyrityksen sama tunniste. Tuotantoprojektia ei pauseta testiksi eikä lähetetä testipalautetta käyttäjille.

## P1 – Tiedotteiden julkaiseminen ylläpidosta
Säilytetään ja tarkistetaan luonnos/julkaisu/ajastus/muokkaus/poisto/historia, oikeusrajat ja atominen lokitus. Käyttäjä vahvisti nykyisen kirjautumisen/julkaisun toimivan. Ei oikeusmuutoksia.

## P1 – Tietosuojaselosteen viimeistely
Tarkistetaan todelliset paikallistallennukset ja verkkopyynnöt sekä uudet sulkemisvalinnat. Rekisterinpitäjän nimi, yhteysosoite ja käsittelyperusteen vahvistus ovat käyttäjän aiemman päätöksen mukaan myöhemmin; niitä ei keksitä eikä merkitä valmiiksi.

## P1 – Profiilin kaikki toiminnot
Suosikit, ilmoitukset, kiinnostavat tapahtumat, viimeksi katsotut, seurat, asetukset/päivitys/tilastolupa/palaute/tietosuoja/tietoa/varmuuskopiot ja paluut.

## P1 – Suojattu testiversio
Tarkistetaan nykyinen suojaus ja käyttö ilman avainta/oikealla avaimella paljastamatta avainta raporteissa tai julkisessa paketissa.

## P2 – Suorituskyky vanhemmilla puhelimilla
Mitataan selainprofiilin CPU-hidastuksella lataus ja haku, ei väitetä fyysiseksi laitetestiksi. Korjataan vahvistetut pullonkaulat.

## P2 – Supercell-henkisen ulkoasun yhtenäisyys
Kuvakkeet, kortit, värit/kontrasti, ilmoitusikkuna, kosketus ja suurennettu teksti kaikissa viidessä ulkoasussa.

## P2 – Kaikki kieliversiot
Uudet ja olennaiset nykyiset tekstit fi/en/sv, päivämäärät ja saavutettavat nimet.

## P2 – Hakukoneoptimointi
Nykyinen metadata, robots/sitemap/404, suorat linkit ja indeksöitävyys ilman yksityisen testiversion paljastamista.

## Testaus ja dokumentointi
Kohdennetut regressiot ja koko vaadittu testisarja. Tulokset ja materiaalirajaukset tarkistukset-kansioon erillisin otsikoin. Täysi diff, tehtävään kuuluva commit ja normaali suojattu julkaisu; lopullinen Pages ja julkinen toiminta varmennetaan. Valmis suunnitelma arkistoidaan raporttiin ohjeen mukaisesti.

## Tarkistus 10.12.2026

Paikallinen tarkistus: 224 Node-testiä, 106 Python-testiä ja koko selaintestaus 526 läpäisty / 5 tarkoituksellista ohitusta. Tiedoteikkuna, WW-luokitus, Kisat-aineiston todellisen päivitystavan näyttö ja pyydettyjen muiden kohtien tarkistus on raportoitu tiedostossa `tarkistukset/tiedoteikkuna-ja-julkaisutarkistus-2026-12-10.md`. Lopullinen commit, pakolliset GitHub-testit ja Pages-julkaisu kirjataan muutospyyntöön. Suunnitelma säilytetään, koska rekisterinpitäjän tiedot eivät ole vielä valmiit.
