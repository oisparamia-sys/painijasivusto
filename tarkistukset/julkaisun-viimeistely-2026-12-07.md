# Julkaisun viimeistely 7.12.2026

## Kokonaisuus

Muutospyyntö #48 sisältää PWA-päivitysjonon korjauksen, Mestarit-testiulkoasun, yhteisen Painija-kortin, käyttötilastojen suostumuksen ja suoraan ylläpidosta julkaistavat tiedotteet. Aiempien muutospyyntöjen #40 ja #44 historia on mukana. Päähaaran hyväksytyt aineistot #49 ja #52 yhdistettiin normaalilla merge-commitilla 36548049. Käyttäjän keskeneräisiä alkuperäisen projektikansion tiedostoja ei sisällytetä.

## Päivitysongelman juurisyy

Käyttöliittymän aikakatkaisu ei keskeytä selaimen alkuperäistä Service Worker -päivityskutsua. Vanha toteutus salli seuraavan painalluksen aloittaa uuden selaintyön aiemman rinnalle. Yksi selaintason operaatio säilytetään nyt sen todelliseen valmistumiseen asti. Myöhäinen onnistuminen korjaa myös ilmoituksen ja viimeisimmän onnistuneen tarkistuksen ajan. Vain oman sovelluksen poikkeuksellisesti jumittunut selainjono voi vaatia kyseisen sovelluksen uudelleenavaamisen; tavallinen ohjelmistopäivitys ei vaadi muiden välilehtien sulkemista. Käyttäjän Macin aiempi tilanne palautettiin jo nykyiseen julkiseen versioon, ja asetusten tarkistuspainike toimi. Aineistopäivityksen palautuminen verkkokatkosta korjattiin aiemmassa julkisessa versiossa 4351ad3f ja säilyy mukana.

## GitHubin pysäyttämät tilanteet

Ajo 47634476878 läpäisi 439 selaintestiä, mutta kaksi iPhone-koetta tarvitsi uusintayrityksen. Tiukka epäluotettavan läpäisyn esto pysäytti julkaisun oikein. Kalenterikokeessa viivästetty tilastokysely saattoi siirtää suodatinpaneelin painiketta kesken painalluksen. Uusi regressio toisti tämän ennen korjausta. Kortti sijoitetaan nyt kalenterin hakujen jälkeen, ja sen avaaminen odottaa painalluksen päättymistä sekä 750 millisekunnin taukoa. Kortti ei siirrä kohdetta sormen alla. Päivityskokeiden välilehden vaihto tehdään ennen kyseisen välilehden päivityspainikkeen käyttöä, kuten todellisessa käytössä. Kaikki version, haun, suodattimien, suosikkien ja offline-aineiston tarkistukset säilyvät.

Suostumuskokeen kello pysäytetään kiinteän lähtöajan jälkeiseen hetkeen. Testikellon valmistelu ei voi yrittää siirtyä menneisyyteen.

## Viimeiset tietosuoja- ja käyttöoikeustarkistukset

Tilastoluvan peruuttaminen toimii myös silloin, kun tilastojen asetustiedoston lataaminen epäonnistuu. Asetusten valinta säilyy käytettävissä; keruu edellyttää edelleen sekä myönteistä valintaa että palvelun sallivaa asetusta. Uusi regressio epäonnistui ennen korjausta ja läpäistiin sen jälkeen. Tilastopyyntöjä ei lähetetty kokeen aikana tuotantoon.

Jos palvelin ilmoittaa ylläpito-oikeuden päättymisestä, tiedotetyökalu sulkee istunnon ja poistaa aiemmin ladatut luonnokset, listat ja muokkauskentät näkyvistä. Uusi regressio toisti aiemman puutteen. Vanhan kirjautumispyynnön viivästynyt virhe ei myöskään sulje myöhemmin alkanutta onnistunutta istuntoa. Kirjautumispainike vapautuu vanhan istunnon tyhjennyksessä. Istuntoavaimet säilyvät vain sivun muistissa.

Supabasen kaksi migraatiota ja kaikkien 10 tietokantafunktion vastaavuus versionhallittuun SQL:ään on tarkistettu. Palvelinpuolen oikeuskokeet ja atominen historiatallennus on dokumentoitu raportissa tiedotteet-yllapidosta-2026-12-06.md. Koetiedotteita ei jäänyt tietokantaan.

## Testitulokset ennen lähettämistä

- Kaikki 214 JavaScript-testiä hyväksyttiin uusimmalla hyväksytyllä aineistolla.
- Kaikki 126 kalenteri-, Kisat-, PWA- ja suostumusregressiota hyväksyttiin kolmessa selainprofiilissa.
- Kaikki viimeiset 69 tiedotteiden, käyttöoikeuksien ja tilastoluvan selaintestiä hyväksyttiin kolmessa selainprofiilissa.
- Kolme uutta toistettavaa virhetilannetta todettiin testillä ennen korjausta: kortin ilmestyminen kesken painalluksen, luvan peruuttaminen yhteyskatkossa ja aiempien luonnosten jääminen näkyviin oikeuden päättyessä.
- PWA-tiedostojen muodostus tarkistettiin vientityökalulla. Eheystarkistuksia tai haarasuojausta ei poistettu.

Koko 453 selaintestin paikallinen ajo sekä GitHubin pakolliset tarkistukset suoritetaan lopulliselle versiolle. Julkaisua ei ilmoiteta onnistuneeksi ennen Pagesin ja julkisen sivun varmistusta. Julkinen Mac-PWA ja kaksi avoinna olevaa välilehteä kummassakin selaimessa tarkistetaan julkaisun yhteydessä.

## Tämän viimeistelycommitin tiedostot

anonymous-stats.js, notices-admin.js, translations.js, tools/browser-tests/notices.spec.cjs, tools/browser-tests/pwa-update.spec.cjs, tools/browser-tests/stats-consent.spec.cjs, vientityökalulla muodostetut pwa-assets.json ja sw.js, suunnitelmat/tiedotteet-yllapidosta-2026-12-06.md sekä tämä raportti.

Commit-viesti: Vakauta suostumuksen ajoitus ja ylläpidon istuntojen palautuminen.

## Sovitut rajaukset

Siniseksi muuttuvan yksityisen testinäkymän tutkiminen jätettiin käyttäjän pyynnöstä pois. Rekisterinpitäjän yhteystiedot ja verkkotunnuksen hankinta ovat edelleen käyttäjän myöhemmäksi jättämiä asioita. Yksityisen testiversion PWA-korjaus cfa08306 on vain minin paikallisessa kehityshaarassa, eikä kyseistä haaraa lähetetä GitHubiin.

## Vanhan sovellusversion viimeinen siirtymäkorjaus

Paikallinen koko sarja läpäisi 453 selaintestiä. GitHub-ajossa 47834309287 iPhonen vanhasta PWA-toteutuksesta siirtyminen tarvitsi kuitenkin uusintayrityksen. Tiukka epäluotettavan läpäisyn esto jätettiin käyttöön. Virhetallenteessa aloitussivu jäi vanhaan versioon, eikä ensimmäisen painalluksen vaikutus näkynyt. Testi odottaa nyt välilehden näkyvyyden lisäksi dokumentin todellista kohdistusta. Vanhoilla sivuilla ei ole uuden päivitysprotokollan viestinkäsittelijää. Niiden siirtyminen käynnistettiin aktivointitapahtumassa odottamatta navigate-lupauksen valmistumista, eikä epäonnistumisesta palautumista ollut.

Siirtymisen valmistuminen varmistetaan nyt ensimmäisen uuden sivun alustusviestin jälkeen. Aktivoinnin alkuperäinen varareitti säilyy: myös muu vanha välilehti voi käynnistää ensimmäisen uuden sivun. Viestitapahtuma pitää työn käynnissä navigoinnin valmistumiseen asti. Aktivointi ei odota omaa valmistumistaan tarvitsevaa sivulatausta. Samanaikaiset alustusviestit jakavat yhden navigoinnin välilehteä kohti. Uuden protokollan sivuja ja ylläpitosivuja ei pakoteta uudelleenlataukseen. Vanha sivu säilyttää omat versioidut tiedostonsa siihen asti, kunnes sen navigointi on valmis. Tapahtuman elinkaaren perustelu: [MDN, waitUntil](https://developer.mozilla.org/en-US/docs/Web/API/ExtendableEvent/waitUntil).

Uusi regressio toisti puutteen ennen korjausta: aktivoinnin aikaisen navigoinnin estyessä vanha taustasivu ei siirtynyt myöhemminkään. Korjauksen jälkeen testi varmistaa siirtymisen, tapahtuman pysymisen avoinna navigoinnin ajan, rinnakkaisten kutsujen yhdistämisen ja ylimääräisten uudelleenlatausten puuttumisen. Kaikki 215 JavaScript-testiä sekä 10 peräkkäistä iPhonen vanhan version siirtymäkoetta hyväksyttiin. Kaikki 48 päivitys-, tarkistuspainike- ja offline-selaintestiä hyväksyttiin lopullisella työntekijällä kolmessa selainprofiilissa. Välivaiheen toisessa 10 toiston kierroksessa oli yksi epäonnistuminen, joten pelkkää kohdistuksen odottamista ei pidetty riittävänä. Aktivoinnin varareitti palautettiin ja yhdistettiin samaan keskeneräiseen navigointiin. Lopullinen erilliskoe läpäisi 30 toistoa tapahtumatallennuksella; lisäksi testataan ilman lisättyjä kuuntelijoita ja Playwrightin varsinaisella regressiolla.

Sama työntekijäkorjaus vietiin yksityiseen testiversioon säilyttäen sen avainlinkin verkkokäsittely. Sen 25 PWA-testiä ja 14 pääsynrajaustestiä hyväksyttiin. Yksityistä haaraa ei lähetetä GitHubiin.

Tämän lisäkorjauksen tiedostot: tools/service-worker-template.js, tools/test-pwa.cjs, tools/browser-tests/pwa-update.spec.cjs, vientityökalun muodostamat pwa-assets.json ja sw.js sekä tämä raportti. Commit-viesti: Viimeistele vanhojen PWA-välilehtien siirtyminen.
