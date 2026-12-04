# PWA-aktivoinnin vastaanoton varmistus

Päähaaran aineistojulkaisu 47423798599 pysähtyi kahteen uusinnalla läpäistyyn testiin. Vanha julkinen versio säilyi oikein. PWA-testissä aktivointi ei valmistunut 20 sekunnissa, ja kalenterin WebKit-testissä uusi navigointi alkoi heti natiivin dialogin sulkemisen jälkeen.

Varmista aktivointipyynnön vastaanotto version sisältävällä MessageChannel-kuittauksella. Lähetä kuittaamaton pyyntö uudelleen enintään kolmesti. Säilytä vanha aktivoinnin aikakatkaisu, täydellinen tiedostojen tarkistaminen, vanhojen välilehtien versiosidonta ja virheestä palautuminen. Testaa sekä yhden pyynnön katoaminen että kaikkien yritysten katoaminen ja offline-käytön säilyminen. Kirjaa epäonnistumisesta myös molempien välilehtien ja työntekijän tiladiagnostiikka testiartefaktiin.

Odota kalenteritestissä close-tapahtuman URL-muutosta ennen seuraavaa page.goto-kutsua. Älä korvaa toiminnallisia tarkistuksia uusintayrityksillä tai pidemmillä aikarajoilla.

Tulokset: tarkistukset/pwa-aktivointi-2026-12-04.md.
