# PWA:n päivitysjonon korjaus 5.12.2026

## Todettu vika

Käyttäjän oikeassa Macille asennetussa Safari-PWA:ssa näkyi ohjelmistoversio d43269340eda ja ilmoitus ”Päivitysten tarkistus kesti liian kauan. Yritä uudelleen.” Julkisella palvelimella oli ce38949240ba. Tavallinen ja lähteestä tehty uudelleenlataus eivät vapauttaneet päivitysjonoa. Verkkotarkastajassa nykyinen sw.js latautui HTTP 200 -vastauksella noin 0,1 sekunnissa, mutta selaimen update- ja register-kutsut jäivät odottamaan ilman asentuvaa tai odottavaa työntekijää. Kyse ei tässä kokeessa ollut väärästä SHA-256:sta.

Sivuston oma 20 sekunnin käyttöliittymäraja ei voi peruuttaa selaimen natiivia update-operaatiota. Vanha koodi kuitenkin tyhjensi checking-lipun rajan jälkeen. Uusi painallus saattoi siksi lisätä toisen oikean työn samaan keskeneräiseen jonoon. Uusi yksikköregressio epäonnistui ennen korjausta: todellisten päivityskutsujen lukumäärä nousi odotetusta kahdesta kolmeen.

## Toteutus

pwa.js säilyttää selaintason työn erikseen käyttöliittymän odottamisesta. Aikakatkaisun jälkeiset tarkistukset odottavat samaa operaatiota. Jos selain on jo asentamassa versiota, sen asennusta odotetaan aloittamatta uutta update-kutsua. Työn lopullinen versionvarmistus suoritetaan kerran myös käyttöliittymän määräajan jälkeen. Vain todellinen onnistuminen muuttaa viimeisimmän onnistuneen tarkistuksen aikaa. Myöhäinen virhe saa ymmärrettävän ilmoituksen.

Oma ilmoitus erottaa yhä käynnissä olevan asennuksen vastaamattomasta selaimen päivitysyhteydestä. Asennetun sovelluksen virhetilanteessa kehotetaan avaamaan vain kyseinen sovellus uudelleen. Suomen-, englannin- ja ruotsinkieliset tekstit lisättiin. Eheystarkistuksia, käyttäjän aineistoa, monen välilehden aktivointia tai offline-välimuisteja ei poistettu. pwa-assets.json ja sw.js muodostettiin työkalulla.

## Oikean Mac-PWA:n varmennus

Vain yksi Painija.fi-PWA käynnistettiin uudelleen normaalin käyttöliittymän kautta. Nykyinen näkymä tallennettiin sitä ennen sovelluksen omaan selaintallennukseen. Safari, Codex ja muut selainikkunat säilyivät auki. Selaimen tietoja ei tyhjennetty eikä sovellusta poistettu. WebKitin loki vahvisti uuden version asennuksen onnistumisen, minkä jälkeen sovelluksen omaa Päivitä nyt -painiketta käytettiin.

Lopputarkistus oikeasta asennetusta sovelluksesta: versio ce38949240ba, näkymä palautui, suosikkien ja asetusten paikallinen tarkistussumma säilyi samana, offline-aineiston tila ready ja aineiston tila ”Tiedot päivittyvät automaattisesti.” Oma tilapäinen palautusmerkintä poistettiin. Tämän jälkeen asetusten todellinen Tarkista päivitykset -painike valmistui ilman aikakatkaisua ja ilmoitti ”Käytössäsi on uusin versio”. Käyttäjän valintojen sisältöä tai tarkistussummaa ei julkaista tässä raportissa.

Tämä erottaa natiivin selainmoottorin alkuperäisen jumitilan sivuston todetusta uudelleenyritysten kasaantumisesta. Sivusto ei voi luvata korjaavansa jokaista selaimen sisäistä jumitilaa pelkällä JavaScriptillä. Korjaus estää sen pahentamisen uusilla päivitystöillä ja säilyttää myöhäisen onnistumisen käsittelyn. Normaalit päivitykset säilyttävät aiemman automaattisen monen välilehden mekanismin.

## Testit

- 11 PWA-käyttöliittymän yksikkötestiä hyväksyttiin, mukaan lukien ennen korjausta epäonnistunut uusi regressio.
- Kaikki 212 JavaScript-testiä hyväksyttiin. Ensimmäinen yritys pysähtyi ympäristön paikallista verkkokuuntelua koskevaan EPERM-rajoitukseen; luvallisessa testiajossa kaikki onnistuivat.
- Kaikki 12 kohdistettua selaintestiä hyväksyttiin Android-Chromium-, iPhone-WebKit- ja 320 pikselin Chromium-profiileilla. Uusi regressio pitää natiivin päivityspyynnön avoinna neljän käyttöliittymäaikakatkaisun yli, tarkistaa todellisten kutsujen lukumäärän ja julkaisee koepalvelimella uuden version. Alkuperäisen työn vapautuessa uusi versio tulee näkyviin ja tarkistusaika päivittyy.
- Koko sivuston 369 selaintestiä hyväksyttiin ilman uusintoja, 5,9 minuutissa. Ensimmäisen yrityksen erillisen testipalvelimen porttiparametri oli kirjoitettu väärin; korjatussa testiasetuksessa käytettiin tämän haaran omaa palvelinta portissa 8892.
- Julkisen aineiston kaikki 46 SHA-256-tarkistussummaa täsmäsivät. Yksi tarkistuskierros kohtasi minin todellisen hetkellisen verkkokatkon; verkkoyhteyden palattua kaikki tiedostot haettiin ja vahvistettiin uudelleen.
- Kymmenen oikeista vanhoista Git-julkaisuista tehtyä kahden välilehden PWA-siirtymäkoetta onnistui: 8f3cd78a, ecb123bc, 987306dc, cccd434c ja 31eba463, kukin Chromiumissa ja WebKitissä. Nämä eivät toistaneet käyttäjän Macin jumitilaa. Oikea Mac-PWA tutkittiin tämän vuoksi erikseen.

## Commit ja julkaisu

Commitviesti: **Estä päivitystarkistusten kasaantuminen aikakatkaisun jälkeen**.

Tehtävän tiedostot:

- pwa.js
- translations.js
- pwa-assets.json ja sw.js, muodostettu vientityökalulla
- tools/test-pwa-ui.cjs
- tools/browser-tests/pwa-check.spec.cjs
- suunnitelmat/pwa-paivitysjono-2026-12-05.md
- tarkistukset/pwa-paivitysjono-2026-12-05.md

GitHubin pakolliset tarkistukset, julkaisucommit ja julkisen sivun lopputarkistus täydennetään toteutumisen jälkeen. Korjausta ei merkitä julkaistuksi pelkkien paikallisten testien perusteella. Varsinaisiin kilpailu-, ottelu- tai henkilötunnisteaineistoihin ei tehty muutoksia.


## GitHubin iPhone-testikellon korjaus 6.12.2026

Ajo 47573282795 läpäisi 212 JavaScript-testiä ja 368 selaintestiä. Uusi WebKit-regressio epäonnistui kellon valmisteluun (`Cannot fast-forward to the past`): Node-prosessin kellonaika ehti jäädä selaimessa jo käynnistyneen testikellon taakse. Testille asetettiin kiinteä lähtöaika ja pysäytys yhden minuutin päähän samasta lähtöajasta. Kaikki varsinaiset päivitysjonon, kutsumäärän, aikakatkaisujen ja myöhäisen uuden version tunnistamisen tarkistukset säilyivät. Muutos ei muuta sovelluskoodia eikä julkaisuversiota.
