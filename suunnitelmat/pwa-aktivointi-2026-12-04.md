# PWA-aktivoinnin vastaanoton varmistus

Päähaaran aineistojulkaisu 47423798599 pysähtyi kahteen uusinnalla läpäistyyn testiin. Vanha julkinen versio säilyi oikein. PWA-testissä aktivointi ei valmistunut 20 sekunnissa, ja kalenterin WebKit-testissä uusi navigointi alkoi heti natiivin dialogin sulkemisen jälkeen.

Varmista aktivointipyynnön vastaanotto version sisältävällä MessageChannel-kuittauksella. Lähetä kuittaamaton pyyntö uudelleen enintään kolmesti. Säilytä vanha aktivoinnin aikakatkaisu, täydellinen tiedostojen tarkistaminen, vanhojen välilehtien versiosidonta ja virheestä palautuminen. Testaa sekä yhden pyynnön katoaminen että kaikkien yritysten katoaminen ja offline-käytön säilyminen. Kirjaa epäonnistumisesta myös molempien välilehtien ja työntekijän tiladiagnostiikka testiartefaktiin.

Odota kalenteritestissä close-tapahtuman URL-muutosta ennen seuraavaa page.goto-kutsua. Älä korvaa toiminnallisia tarkistuksia uusintayrityksillä tai pidemmillä aikarajoilla.

Tulokset: tarkistukset/pwa-aktivointi-2026-12-04.md.

## Valmistuminen 5.12.2026

Toteutus on valmis ja julkaistu. PWA-korjauksen pääversio 31eba463 läpäisi testit ja Pages-julkaisun 47432779808. Yhteinen automaattihaku jatkoi onnistuneita aineistopäivityksiä. Uusin tarkistettu julkinen versio 15feb5a4 läpäisi testauksen ja julkaisun 47481500141; yhdeksän julkista tiedostoa vastasi sitä tavuilleen. Julkisen sivuston Chromium- ja WebKit-puhelinkokeet onnistuivat. Tarkat testit, rajaukset ja commitit ovat raportissa tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md.
