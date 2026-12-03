# Asetusten päivitystarkistus – P2, 2.12.2026

Juurisyy: käyttäjän painama tarkistus käytti automaattisen tarkistuksen rajoituksia ja saattoi palautua ilman näkyvää palautetta. Alustavan rekisteröitymisen keskeneräisyyttä ja selaimen rajoituksia ei erotettu riittävän selvästi.

Korjaus: painallus näyttää heti ”Tarkistetaan päivityksiä…”, poistaa painikkeen käytöstä ja asettaa aria-busy-tilan. Manuaalinen tarkistus ohittaa automaattisen tarkistusvälin ja piilotetun sivun rajoituksen. Samanaikaiset tarkistukset jakavat saman keskeneräisen työn. Tarkistus odottaa rekisteröitymisen, päivityksen asentumisen ja oikean version vahvistuksen rajatuilla aikakatkaisuilla. Lopputulos kertoo uuden version tai uusimman version käytön. Vain onnistunut tarkistus päivittää viimeisimmän tarkistusajan; virhe säilyttää aiemman ajan. Aika näkyy myös tallennustilan estyessä saman istunnon aikana. Käännökset ovat suomeksi, englanniksi ja ruotsiksi.

Upotettu iframe näyttää ohjeen avata sivu omassa selaimessa; epäonnistumista ei piiloteta. Sovelluksen sisäinen yläkehyksen selain voi tarkistaa päivitykset, jos Service Worker on tuettu. Tueton selain, turvaton yhteys, rekisteröitymisen esto, yhteyskatko ja aikakatkaisu saavat oman ymmärrettävän tilansa.

Testit:
- 23 kohdennettua Node-testiä hyväksytty.
- 39 selainkoetta hyväksytty Android Chromium-, iPhone WebKit- ja kapean Chromium-näkymän testeissä. Mukana aiemmat yhden, kahden ja viiden välilehden päivitys-, offline-, virhe- ja versiovaihdostestit sekä uusi manuaalisen tarkistuksen regressio.
- Asennetun sovelluksen standalone-tila testattu automaattisesti. Fyysisiä puhelimia ei käytetty.
- Oikeassa ChatGPT:n sovellusselaimessa yksityisellä HTTPS-testisivulla ”Päivitä nyt” vaihtoi version hallitusti. Asetusten manuaalinen tarkistus näytti uusimman version ja päivitti onnistuneen tarkistuksen ajan 2.12.2026 klo 21.49.
- Varsinainen monen välilehden aktivointi- ja offline-toteutus sekä Service Worker -mallin turvamekanismit säilyivät. sw.js ja pwa-assets.json muodostettiin vientityökalulla.

Tiedostot: pwa.js, index.html, translations.js, tietosuoja.html, tools/test-pwa-ui.cjs, tools/browser-tests/pwa-check.spec.cjs, pwa-assets.json ja sw.js. Julkaisun tila tarkistetaan muutospyynnön #23 pakollisista testeistä ja Pages-ajosta; paikallinen testitulos ei osoita julkaisua.
