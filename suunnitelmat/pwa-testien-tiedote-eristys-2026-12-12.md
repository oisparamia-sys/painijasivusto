# PWA-testien tuotantotiedotteiden eristys

12.12.2026. Julkaisun estävä testivirhe, P1. Lähtöversio 76b2e7aa (automaattinen aineistopäivitys #79).

Ajon 48971859869 kaksi iPhone-WebKitin offline-testiä epäonnistuivat myös uusinnalla: oikea tuotantotiedote avautui painikkeiden päälle. Yleinen Playwright-reititys ei riittänyt Service Workerin hallitsemille pyynnöille. Paikallisen alkuperän pysäyttäminen jätti ulkoisen tiedotepalvelun saavutettavaksi.

Käytetään kaikissa pwa.spec.cjs:n kokeissa nykyistä _pwa-releases.cjs-apuria. Se muodostaa tarkistussummiltaan ehjän, omaan väliaikaishakemistoonsa rajatun sivuston, jonka connect-src sallii vain oman alkuperän. Testit säilyttävät oikean Service Workerin, offline-uudelleenlataukset, otteluiden ensiavauksen, kalenterin, ulkoasun ja yksityisten ylläpitotietojen poissulkemisen. Testipalvelimet ja väliaikaiset tiedostot suljetaan lopuksi.

Lisätään regressio, jossa tarjolla on aktiivinen ulkoinen tiedote mutta yhteys estyy sekä ennen että jälkeen Service Workerin hallintaan siirtymisen. Tiedotetta ei saa päätyä ikkunaan eikä paikalliseen tiedotevarastoon, ja offline-navigoinnin pitää toimia. Julkista tiedotejärjestelmää, tuotannon CSP:tä, Service Workeria, aikarajoja, pakollisia testejä tai haarasuojausta ei muuteta.

Kohdennetut ja normaalit julkaisutarkistukset, oma commit/PR, julkaisu ja julkisen Helsinki Openin uuden aineiston varmennus. Tulokset: tarkistukset/pwa-testien-tiedote-eristys-2026-12-12.md. Tämä tiedosto on toteutusvaiheen suunnitelma; lopulliset GitHub- ja Pages-tulokset kirjataan muutospyyntöön.
