# Tiedoteikkuna, Naispaini-rajaus ja julkaisukunto – 10.12.2026

Tarkistus tehtiin kehityshaarassa `kehitys/tiedoteikkuna-ja-julkaisutarkistus-20261210`, lähtöversiona `13ee56b80dd0aa4906e1564e52076ba1c4e00d1a`. Tässä raportissa erotetaan testattu toiminta ja avoimet päätökset. Tarkka julkaistu commit, GitHubin pakolliset tarkistukset ja Pages-varmistus kirjataan muutospyynnön kuvaukseen julkaisun valmistuttua.

## P1 – Uusi tiedoteikkuna

Nykyinen `notices.js` ja sama julkinen Supabase-RPC näyttävät uuden aktiivisen tiedotteen keskellä näyttöä, riippumatta ensimmäisestä avatusta osiosta. Vanha yläpalkki on poistettu. Leveys on 90 % ja enintään 720 px; korkeus on rajattu. Pitkä sisältö vierii ikkunan sisällä myös näppäimistöllä. Sulkemisruksi on 44–48 px; Escape on saavutettava vaihtoehto. Ulkopuolelle painaminen, vieritys tai ajan kuluminen eivät sulje tiedotetta. Vanhentunut tai ylläpidosta poistettu tiedote poistuu.

Tyyppikuvakkeet ja värit erottavat sinisen yleisen, vihreän päivityksen, keltaisen huollon, oranssin häiriön ja punaisen kiireellisen tiedotteen. Osioiden kuvaketunnisteet, kiireellisyys, koko sisältö ja julkaisuaika näytetään. Ylläpidon olemassa oleva `profile`-kohdistus tarkoittaa painijaprofiileja; se nimetään samoin myös julkisessa ikkunassa. Koko sivusto -valinta korvaa yksittäiset tunnisteet. Uutta kohdistus- tai käyttöoikeusjärjestelmää ei luotu.

Sulkeminen tallennetaan paikallisesti tunnuksen ja sisällön SHA-256-tiivisteen parina. Otsikon, sisällön, kohdistuksen, kiireellisyyden tai julkaisuajan olennainen muutos näyttää tiedotteen uudelleen. Pelkkä tekninen revisio tai voimassaolon pidennys ei. Valinta välittyy saman selaimen muihin välilehtiin; sitä ei lähetetä palvelimelle. Tallennuseston aikana valinta toimii avoimella sivulla. Nykyiset aktiiviset kuitit säilyvät myös yli 512 tiedotteen aineistossa. Profiilin ilmoituksista voi avata edelleen voimassa olevat tiedotteet uudelleen. Yksi tiedote näkyy kerrallaan kiireellisyysjärjestyksessä; parhaillaan luettavaa tiedotetta ei keskeytetä.

Sama 30 sekunnin palvelutiedotteiden tarkistus säilyy. Tilastolupakortti ja muut dialogit vuorottelevat tiedoteikkunan kanssa. Tilastolupaa ei anneta tiedotteen sulkemisella. Ylläpidon istuntoja, RPC:tä, tietokannan rakennetta tai käyttöoikeuksia ei muutettu.

## P1 – Julkaisukellonajan pyöristys

Näyttöaika pyöristetään lähimpään viiteen minuuttiin: 14.01→14.00, 14.03→14.05, 14.07→14.05, 14.08→14.10 ja 14.59→15.00. Päivämäärä ja paikallinen aikavyöhyke tulevat samasta pyöristetystä hetkestä, myös vuorokauden vaihtuessa. Tarkka alkuperäinen aika säilyy aineistossa ja `time`-elementin `datetime`-arvossa. Julkaisun ja vanhenemisen rajat käyttävät tarkkaa aikaa. Myös kesä- ja talviaika testataan.

## P1 – Naispaini-rajaus

Juurisyy oli käyttöliittymän `women`-valinnan ja aineiston naisten/WW-sarjojen `freestyle`-luokituksen ero. Yhteinen luokitus käyttää vahvistettua painimuotoa ja sarjan otsikkoa, ei painijan nimeä. WW ja naisten vapaapaini löytyvät naispainina. Vahvistettu kreikkalais-roomalainen säilyy sellaisena myös tyttöjen sarjoissa. Sekasarjoja ja painimuodoltaan epäselviä tyttöjen sarjoja ei muuteta arvaamalla.

Sama luokitus palvelee tuloksia, profiileja, seuroja, ylläpidon kilpailunäkymää, julkista vientiä ja tulevaa lähdetuontia. Python- ja JavaScript-luokittelu täsmäävät 40 vertailutapauksessa. Nykyinen aineisto sisältää 40 636 sijoitusta: 7 749 naispainia, 22 962 kreikkalais-roomalaista, 9 785 vapaapainia ja 140 vahvistamatonta. Aino Kuitusella on 39 sijoitusta, joista 30 kuuluu naispainiin; todellinen WW-rivi löytyy rajauksella. Alkuperäisiä nimiä, sijoituksia, painija- tai tulostunnuksia ei muutettu.

## P1 – Automaattihakujen aineiston julkaiseminen

Nykyinen yhteinen kilpailuhaku, hyväksyntäjono, suojatut muutospyynnöt, pakolliset mobiilitestit ja Pages-julkaisu säilyvät. Viimeiset tarkistetut ajastetut haut 48491984350, 48357039639 ja 48216011999 onnistuivat. Aineistomuutospyynnöt #67–#69 päätyivät päähaaraan; pääversion 13ee56b8 lopullisen ajon 48498483427 mobiilitestaus ja julkaisu onnistuivat. Julkisten ohjelma- ja aineistotiedostojen tarkistussummat sekä puhdas Chromium- ja WebKit-käyttö tarkistettiin lähtötilanteessa.

Tämän muutoksen julkinen aineisto muodostettiin nykyisillä vientityökaluilla. Nykyinen ja edellinen osahakemisto säilyvät; poistettiin vain kaksi osatiedostoa, joihin kumpikaan säilytettävä versio ei viittaa. Kaksi peräkkäistä aineistomuutosta kattava pysyvä testiketju kuuluu läpäistyihin Node-testeihin. Tässä työssä ei haettu uusia kilpailutuloksia eikä ohitettu jonossa olevia aineistopäätöksiä.

## P1 – Suosikit ja asetukset päivityksissä

Nykyiset tallennusavaimet, suosikit ja asetusten omistajat säilyvät. PWA-regressiot kattavat yhden, kahden ja viiden välilehden siirtymisen, Myöhemmin-valinnan, asetuksista päivittämisen, peräkkäiset versiot, käyttökatkon, asennetun sovelluksen tilan ja offline-käytön. Uusi tiedotteiden sulkemisvalinta tarkistetaan päivityksen yli yhdessä suosikkien, ulkoasun, kalenterikuukauden ja palauteluonnoksen kanssa. Välilehtiä ei tarvitse sulkea.

## P1 – Automaattinen toimintakunnon valvonta

Nykyinen `toimintakunto.yml` tekee päivittäisen julkisen aineiston tarkistuksen ja tietokannan eheystarkistuksen. Epäonnistuneista haku-, tuonti- ja julkaisutyönkuluista muodostetaan nykyinen häiriöilmoitus. Viimeiset kolme tarkistettua päivittäistä ajoa 48380074599, 48109401065 ja 47873182213 onnistuivat. Tarkistetun toimintakuntoraportin tila oli onnistunut. Testeissä on erikseen epäonnistunut tarkistus, häiriön ilmoittaminen ja uudemman toimivan julkaisun huomioiminen. Tämä ei ole keskeytymätön palvelutasotakuu eikä uusi rinnakkainen valvontapalvelu.

## P1 – Palautelomake Supabasen ollessa pausella

Uusi selaintesti simuloi 503-vastauksen ja HTML-muotoisen pausailmoituksen. Lähetyspainikkeen toistuva painaminen ei lähetä kaksoispyyntöä. Viesti säilyy, virhe ei väitä onnistumista, ja käyttäjän pyytämä uusi yritys käyttää samaa tunnistetta. Hyväksytty lähetys tyhjentää kentän vasta onnistumisen jälkeen. Nykyiset aikakatkaisu- ja virheregressiot säilyvät. Tuotantoprojektia ei pausettu eikä oikeaan palautekantaan lähetetty testipalautteita. Pausella oleva palvelin ei voi vastaanottaa viestiä ennen palautumistaan; lomake käsittelee katkon hallitusti.

## P1 – Tiedotteiden julkaiseminen suoraan ylläpidosta

Nykyinen kirjautuminen ja tiedotetyökalu säilyvät. Seitsemän ylläpidon selaintapausta kattavat esikatselun, luonnoksen, välittömän julkaisun, muokkauksen, ajastuksen, poistamisen näkyvistä, historian, kolmen kielen sisällöt, nopeat painallukset, ristiriitaisen revision, uloskirjautumisen, oikeuksien perumisen ja upotuksen eston. PostgreSQL-testissä tarkistetaan palvelinpuolen oikeudet, julkaisurajat, validointi ja atominen tapahtumaloki.

Supabase-projektin tila tarkistettiin lukutoiminnoilla: ACTIVE_HEALTHY. Julkinen tiedote-RPC on luettavissa nimettömästi; kirjoitus- ja ylläpidon luku-RPC:t eivät. Tiedote- ja historiataulujen RLS on käytössä, eikä nimettömällä käyttäjällä ole niiden suoraa lukuoikeutta. Tällä hetkellä julkisessa syötteessä ei ollut aktiivista tiedotetta. Oikeaa testitiedotetta ei julkaistu kaikille käyttäjille; esitystilanteet testattiin hallituilla syötteillä ja nykyisellä RPC-rakenteella.

## P1 – Tietosuojaselosteen viimeistely: avoin osa

Tekninen kuvaus täydennettiin paikallisella tiedotteiden sulkemisvalinnalla ja sen poistamisella selaimen tietojen tyhjennyksessä. Suosikit ja tiedotekuitit eivät siirry palvelimelle. Tilastolupa, kieltäytyminen, peruminen ja DNT/GPC säilyvät. Verkkopalvelun teknisiä IP-lokeja ei kutsuta täydellisen anonyymeiksi.

**Avoinna:** rekisterinpitäjän nimi, julkaistava yhteyssähköposti ja käsittelyperusteen vahvistus. Käyttäjä jätti ne aiemmin myöhemmäksi. Tässä työssä kysyttiin niiden toimittamisesta; niitä ei keksitä eikä selostetta merkitä juridisesti valmiiksi ilman tietoja. Myös painija.fi-verkkotunnuksen hankinta on aiemman päätöksen mukaan myöhempi; julkaisuosoite säilyy GitHub Pagesissa.

## P1 – Kisat-tietojen ajantasaisuus

Nykyinen julkinen sivu lukee julkaistua aineistoa. Se ei ole 30–60 sekunnin lähdelive. Julkisesta valinnasta poistettiin nämä harhaanjohtavat välit: selain tarkistaa julkaistun aineiston 5 tai 15 minuutin välein. Näkyvä teksti kertoo, että yhteinen taustahaku on ajastettu tunnin välein, eri tietotyyppien lähdetarkistusvälit vaihtelevat ja julkaisu odottaa tarkistuksia. Lähteen todellinen tarkistuspäivä, kellonaika ja ikä näkyvät; ikä päivittyy ilman uutta verkkohakua.

Saman lähdeajan uudelleenlataus kertoo ”Julkaistu aineisto tarkistettu. Lähteen tarkistusaika ei muuttunut.” eikä väitä uusia lähdetietoja. Pelkkä ikä ei ole virhe, mutta oikea hakuhäiriö säilyy näkyvänä. Julkisen palvelun puuttuva API tunnistetaan kerran ja jatketaan staattiseen aineistoon ilman toistuvia 404-kokeiluja. Yhteistä hakua ei nimetty uudelleen, hyväksyttyjä tuloksia ei muutettu automaattisesti eikä minuuttilivepalvelua rakennettu. Yksityisen Kisat-kehityshaaran päivitysvälit säilyvät erillään.

GitHubin ajastus on ajastettu käynnistys, ei minuutintarkka takuu: [GitHubin työnkulkuohje](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows). Painiliiton vanhaa GitHub-kalenterikeruuta ei palautettu; nykyinen ChatGPT-kalenterituonnin vastaanotto ja julkaisu säilyvät.

## P1 – Profiilin kaikki toiminnot

Testit kattavat suosikkipainijat ja -seurat/lukumäärät, poistuneen suosikin säilyttämisen, ilmoitukset, kiinnostavat tapahtumat, viimeksi katsotut ja tyhjennyksen, seurahaun ja vanhat seuralinkit, asetusten yhteiset kentät, kielen/ulkoasun, päivityksen, tilastoluvan, palautteen, tietosuojan, palvelukuvauksen sekä suosikkivarmuuskopion tuonnin/viennin. Käyttäjätiliä ei tarvita. Selaimen Takaisin ja profiilien paluu säilyttävät kokeillun haun ja vierityksen. Uudet palvelutiedotteet lisäävät lukemattomien määrään ja ovat avattavissa ilmoituksista.

## P1 – Suojattu testiversio

Olemassa oleva minillä toimiva suojattu palvelin ja jakolinkki palautettiin käyntiin. 14 yksityisen jakopalvelun testiä läpäistiin. Ulkoinen selain sai ilman avainta 403-vastauksen, oikealla avaimella turvallisen HttpOnly/Secure-istunnon ja sivun. Yksityinen versio estää hakukoneet ja pitää avain-, Git- ja työkalutiedostot suljettuina myös kirjautuneelta lukijalta. Puhelinkokoinen selain varmisti Etusivun vasemmalla, näkymäsiirtymät ja jatkuvasti näkyvän Testiversio-tunnisteen. Ei JavaScript-virheitä. Linkin avainta ei kirjata tähän julkiseen raporttiin. Mini ja jakopalvelu on pidettävä käynnissä; tämä ei ole ministä riippumaton julkaisu.

## P2 – Suorituskyky vanhemmilla puhelimilla

Chromiumin puhelinprofiilin kuusinkertainen CPU-hidastus mittasi erillisessä rauhallisessa ajossa toiminnallisen käynnistyksen noin 1,7–1,8 sekuntiin ja ensimmäisen nimihaun noin 1,66 sekuntiin. Seuraavat haut olivat noin 0,38–0,56 sekuntia. Rinnakkainen testikuorma kasvattaa aikoja. Tämä on selainmittaus, ei fyysisen vanhan puhelimen laitetesti tai verkkokuormitustesti.

Uuden sarjaluokittelun tulokset välimuistitetaan rajatusti (enintään 4096 yhdistelmää), eikä luokittelun lausekkeita lasketa uudelleen jokaisella tulosrivillä. Tiedotetaustan kallista sumennusta ei käytetä. Erillistä hakuvälimuistikokeilua ei säilytetty, koska mitattu hyöty jäi pieneksi ja vaihteli. Hakutulosten määrät ja ensimmäiset tunnisteet pysyivät samoina mittauksissa. Jatkokehityksessä ensimmäisen raskaan haun nopeutta kannattaa edelleen parantaa.

## P2 – Ulkoasujen yhtenäisyys

Tiedoteikkuna tarkistetaan nykyisessä, sinikulta-, kuulas-, kupari- ja mestarit-ulkoasussa. Koot 320, 390, 740, 768 ja 1280 px sekä suurennettu 24 px teksti kuuluvat regressioon. Viiden ulkoasun puhelinkuvat tallentuvat testiraporttiin; vaalea ja tumma esimerkkikuva tarkistettiin myös silmämääräisesti. Kuvakkeet ovat paikallisia SVG-elementtejä. Uutta realistista henkilökuvitusta ei lisätty. Vähennetty liike huomioidaan.

## P2 – Kieliversiot

Uusi tiedoteikkuna, osiot, kiireellisyys, historia ja sulkemisen saavutettava nimi ovat suomeksi, englanniksi ja ruotsiksi. Sisältö käyttää ylläpidossa tallennettua kieliversiota ja puuttuvan käännöksen tapauksessa suomenkielistä sisältöä asianmukaisella `lang`-merkinnällä. Uudet Kisat-tarkistustekstit ja sivun otsikko on käännetty. Nykyiset käännös- ja Profiilin kieliregressiot säilyvät. Käyttäjän kirjoittamia tai lähdepalvelun kilpailu-/seuranimiä ei konekäännetä.

## P2 – Hakukoneoptimointi

Julkisen sivun otsikko, Open Graph -nimi ja WebSite-mikrotiedot yhtenäistettiin Painija.fi:hin. Canonical viittaa todelliseen GitHub Pages -osoitteeseen. Robots, sitemap, 404 ja suorat näkymälinkit tarkistettiin nykyisestä toteutuksesta. Ylläpidon HTML-sivuille lisättiin puuttuva staattinen noindex; se ei korvaa käyttöoikeusvalvontaa. Yksityistä testilinkkiä ei indeksoida eikä julkaista.

Staattisen sivuston hash-osoitteet eivät vielä tuota erillisiä palvelimelta palautuvia hakukoneiden profiilisivuja. Tämä tarkistus ei väitä ratkaisseensa tulevan erillissivuston tai verkkotunnuksen hakukonenäkyvyyttä kokonaan.

## Testitulokset

- Node: **224/224 läpäisty**. Mukana PostgreSQL-oikeudet ja atominen lokitus, kaksi peräkkäistä aineistomuutosta sekä uudet tiedote- ja WW-testit.
- Python: **106/106 läpäisty**, 13 sarjaa: ottelulähteet, kalenteri, keruu, yhteinen kilpailusyöte ja tunnistus, hakuvälimuisti, ottelulistat, paikallinen tietoturva, toimintakunto, osittaiset tulokset, yhteinen hakuketju, SQLite ja vuosirajaus.
- Koko selaintestaus: **526 läpäisty, 5 tarkoituksellista ohitusta, 0 epäonnistumista, 0 flaky-tulosta**, 531 tapausta / 2 työntekijää / CI-asetukset. Android-Chromium-, iPhone-WebKit- ja 320 px Chromium -profiilit. Ohitukset: CDP-mittaus ei sovellu WebKitiin; laaja kuittimäärä ja viiden ulkoasun kuvakaappaukset suoritetaan vain yhdessä profiilissa.
- Viimeinen englanninkielisen Kisat-kohdistusnimen yhtenäistys läpäisi kaikki kolme selainprofiilia kohdennetussa ajossa. GitHub suorittaa koko pakollisen sarjan lopulliselle commitille ennen yhdistämistä ja julkaisua.
- Julkaisupaketin 81 sovellustiedostomerkinnän SHA-256-tarkistus, Service Worker -mallin ja version vastaavuus sekä yksityisten tiedostojen poissulku läpäisty. Lopullinen sovelluspaketti muodostetaan uudelleen saman työkalun avulla.
- Nykyisen SQLite-aineiston tarkistus: **350 kilpailua, 40 636 sijoitusta, 57 286 ottelua**. Hyväksytty lähdeaineisto säilyi tavuntarkasti.
- Yksityinen jakopalvelu: **14/14 testiä** ja erillinen oikean ulkoisen linkin käyttö-/suojaustarkistus.

Selaintestien oletussyöte eristää palvelutiedotteet tuotannosta. Ylläpitäjän oikea uusi tiedote ei saa muuttaa toisten ominaisuuksien testien tulosta eikä testaus kuluttaa tuotannon tiedotekyselykiintiötä. Tiedotetapaukset asettavat oman syötteensä. Sovelluksen tuotantologiikkaan ei lisätty testitunnistusta. Pakollisia testejä, retry-asetuksia tai haarasuojausta ei heikennetty.

Varmennukset ovat selainmoottorien ja PWA-tilojen automaatiotestejä. Fyysistä iPhonea, Android-laitetta tai vanhaa puhelinta ei käytetty tässä työssä.

## Aineiston ja käyttäjän työn säilyminen

`data.js` ja `ottelut-data.js` säilyivät tavuntarkasti muuttumattomina. Vienti säilytti jokaisen tulosrivin, tunnisteet ja alkuperäiset lähdeviittaukset. Julkiset ottelut: 57 286. Kalenteriaineiston 173 tapahtumaa ja yhteisen SQLite-tietokannan hyväksytty sisältö eivät muuttuneet tässä työssä. Ohjelmistopaketti ja eheystarkistukset muodostettiin nykyisellä vientityökalulla; ohjelma-URL-versiot nostettiin yhteensopivasti.

Alkuperäisen iCloud-projektikansion kahdeksan keskeneräistä muutosta säilytetään erillään. Yksityistä kehityshaaraa tai sen avaintietoja ei sisällytetä julkiseen committiin. Täysi tiedostoluettelo on viereisessä JSON-raportissa ja GitHubin muutospyynnössä.

## Alkuperäinen suunnitelma

Tietosuojan avoimen kohdan vuoksi suunnitelmatiedosto säilytetään. Alla alkuperäinen sovittu rajaus:

# Tiedoteikkuna ja julkaisutarkistus

Kirjattu 10.12.2026. Tila: Työn alla. Käyttäjä pyysi toteuttamaan ja testaamaan. Nykyinen päähaara 13ee56b8, työt kehitys/tiedoteikkuna-ja-julkaisutarkistus-20261210. Säilytetään kirjautuminen, Supabase-RPC:t, käyttöoikeudet, nykyinen automaattihaku, hyväksyntäjono, tunnisteet ja käyttäjän keskeneräiset muutokset.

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
