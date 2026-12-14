# Työnkulkujen virheselvitys 14.12.2026

## Rajaus ja havainnot

Tarkistettiin viimeisimmät 100 ajoa (9.–14.12.), mukaan lukien kaikkien 16 epäonnistuneen ajon työvaiheet ja lokit. Otoksessa oli 51 onnistunutta, 16 epäonnistunutta, 31 tarkoituksella ohitettua ja kaksi uuden version vuoksi keskeytettyä ajoa. Ohitus ei ole epäonnistuminen: toimintakunnon workflow_run-haara ei tee hälytystä onnistuneesta testiajosta. Keskeytykset koskivat korvattuja koodiehdotuksia; aineistoehdotusten ja päähaaran tarkistuksia ei muutettu peruutettaviksi.

Ajokohtaiset tunnukset, päivät, commitit ja syyluokat: `workflow-virheiden-syyt-2026-12-14.json`.

## Juurisyyt ja korjaukset

1. **Uusin kalenteriehdotus ja kilpailuehdotus, 49179012760 ja 49223071606:** molemmissa 12 selaintapausta epäonnistui, koska Helsinki Openin tilannevedos puuttui. `export_public` ohitti kaikki päättyneet hyväksytyt kilpailut ennen tallennetun tilannevedoksen lukemista. Kilpailun siirtyminen viikonlopun jälkeen päättyneeksi hävitti julkisesta Kisat-tiedostosta ottelunumerot ja muut kerätyt lisätiedot. Keruu itsessään onnistui; pakollinen testi esti virheellisen aineiston julkaisun oikein. Korjattu muodostaja säilyttää kerätyn tilannevedoksen. Varoituksia, tuloksia tai tarkistusaikoja ei muuteta vihreän testituloksen saamiseksi.
2. **Tietokantaikkunan ajoittainen jumi, mm. 49043318360, 48954223644, 48688113377 ja 48651999832:** WebKitin jäljessä käynnistyksen `api/database`-lukupyyntö jäi keskeneräiseksi ilman vastausta; käyttöliittymä odotti sitä ilman aikarajaa. Sama näkyi latausilmoituksena tai nollana taulukkorivinä. SQLite-lukeminen erikseen mitattuna valmistui minillä alle sekunnissa, joten pelkkä suuren tietokannan laskenta ei selitä kyseistä jälkeä. Korjattu asiakas rajaa odotuksen, yrittää kerran uudelleen ja käyttää tarvittaessa varmennettua julkista aineistoa. Selaimen yhteyden alkuperäistä jumiutumista ei väitetä kokonaan poistetuksi.
3. **Väärät tai ajoitukselle herkät testioletukset:** 49053573895 odotti yhtä Oliver-ehdotusta, vaikka lähteessä on erillinen Olivers Isokorpi. 48828608320 ja 48955771951 odottivat muuttumatonta tarkistusaikaa kuvaavaa tekstiä myös osittaiselta aineistolta. Nämä korjattiin aiemmissa julkaisuissa; fuzzy-hakua, nimien erillisyyttä tai lähdevaroituksia ei poisteta. 48345688533 luki seuran nimen ennen viivästetyn haun valmistumista; nykyinen testi odottaa valmistunutta tulosta.
4. **Testiympäristön ja mobiiliajoituksen ongelmat:** 48971859869:n PWA-kokeeseen tuli oikea tuotantotiedote, joka esti painalluksia; tiedotteiden eristys on jo toteutettu. 48258582028 käytti Macin `/private/tmp`-kuvapolkua Linuxissa; nykyinen testi käyttää testin omaa tuloshakemistoa. Vanhemmissa 48942257787- ja 48328871800-ajoissa näkyi uudelleenyrityksellä läpäiseviä PWA-/mobiilitoimintoja. Niitä ei tulkita jälkikäteen onnistuneiksi eikä epäluotettavuuden estoa poisteta. Kaikkien yksittäisten vanhojen ajoituserojen perimmäistä syytä ei voida osoittaa pelkästä lokista; lopullinen nykyversion täysi testiajo tarkistaa niiden tilanteen.
5. **GitHub-automaation ongelmat:** 48357674256:n vaadittu mobile-tulos ei kohdistunut yhdistettävään versioon; nykyinen yhdistäjä varmistaa oikean testiajon ja täsmälleen saman commitin ennen tuloksen rekisteröintiä. 48240591269:n uudelleenyritys yritti kirjoittaa jo olemassa olevaan automaattihaaraan; nykyinen toteutus käyttää yrityskohtaista `-rN`-haaraa. Näitä aiempia korjauksia ei tehty uudelleen. Normaali haarasuojaus säilyy.

Lokien BrokenPipe/ConnectionReset-merkinnät liittyvät myös testien tarkoituksella perumiin yhteyksiin; niitä ei käytetä yksin todisteena sivuston aineistovirheestä. Otoksen varsinaiset kilpailujen tiedonkeruuajot onnistuivat. Tässä otoksessa ei vahvistettu GitHubin yleistä palvelukatkoa uusimpien julkaisujen esteeksi.

## Kohdennetut tulokset

- Uusi viikonlopun päättymisen testi epäonnistui vanhalla muodostajalla (`KeyError`: kilpailu puuttuu). Sama testi läpäisi korjatulla muodostajalla. Testi tekee kolme peräkkäistä vientiä ja varmistaa ottelunumeron, voittajan, pisteiden, ilmoittautujamäärän, alkuperäisten tarkistusaikojen ja lähdevaroituksen säilymisen.
- Python: competition-feed 6/6, competition-index 15/15 ja shared-database 9/9.
- Kisat/launch-audit-selaintestit: 38 läpäisi, yksi tarkoituksellinen WebKitin CDP-mittauksen ohitus. Kolme selainkokoonpanoa, mukana todellinen Helsinki Openin 556 ja ehjän/osittaisen/vanhentuneen aineiston erilliset tapaukset.
- Tietokannan selaintestit: 27/27, mukaan lukien ensimmäisen pyynnön pysäyttäminen ja paikallisyhteyden katkaiseminen kaikissa kolmessa selainkokoonpanossa. Testit eivät kirjoita tuotantopalveluihin.
- Kaikki Node-testit: 231/231, mukaan lukien GitHubin automaation nykyiset 20 yksikkötestiä.
- Hyväksyttyjen tietokantataulujen täydellinen ennen/jälkeen-vertailu: painijatunnukset, kilpailut, 41 104 sijoitusta, osallistujaviittaukset, 58 014 ottelua, alkuperäiset dokumentit, metadata ja 173 kalenteritapahtumaa täsmälleen samat. SQLite integrity_check ja foreign_key_check kunnossa.

Pakollisten GitHub-tarkistusten lopputulokset sekä julkaistun version varmennus täydennetään muutospyynnön kuvaukseen. Aikaisempia epäonnistumisia ei poisteta historiasta. Lähdepalveluiden ja GitHubin tulevien häiriöiden täydellistä estämistä ei luvata.
