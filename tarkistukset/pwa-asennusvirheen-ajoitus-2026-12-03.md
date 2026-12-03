# PWA-asennusvirheen ajoitus, 3.12.2026

GitHub-ajon 46950217899 Android-testi havaitsi asennuksen epäonnistumisen vasta havaitsijan rekisteröitymisen jälkeen. Ajo merkitsi 251 testiä hyväksytyiksi ja yhden uudelleenyrityksellä onnistuneeksi; failOnFlakyTests esti julkaisun oikein. Odotusta ei pidennetty eikä uudelleenyrityksiä hyväksytty ratkaisuksi.

Testi rekisteröi havaitsijan ennen uuden version julkistamista ja tarkistaa työntekijän tilan heti sekä tilamuutoksista. Tuotantokoodi säilyttää uuden asentuvan työntekijän viitteen myös sen poistuttua registration.installing-kentästä. Nopeasti epäonnistunut asennus ei siten voi näyttää virheellisesti ”Käytössäsi on uusin versio” eikä päivittää viimeisimmän onnistuneen tarkistuksen aikaa. Vanha versio ja offline-aineisto säilyvät.

Yhdysmerkkihaun hakemisto säilyttää yhdistetyn ja jaetun kirjoitusasun; kysely ei vaadi johdettua yhdistettyä sanaa, jos lähteen nimi on kirjoitettu erikseen. Esimerkiksi Paini-Miehet löytää myös Paini Miehet -kirjoitusasun.

Validointi: 193 Node-testiä hyväksytty. Asennuksen eheys- ja yhteyskatkotestit kolmesti jokaisella kolmella selainprofiililla ilman uudelleenyrityksiä: 18 hyväksyttyä koetta. Tämän jälkeen PWA-päivitysten, manuaalisen päivitystarkistuksen, offline-toiminnon, nimivariaatioiden ja kisakalenterin kaikki 78 selaintestiä hyväksytty. GitHub-ajon 46958542029 aiempi commit cccd434c läpäisi pakollisen mobile-tarkistuksen; uusi commit tarvitsee oman tarkistuksensa ennen yhdistämistä.

Kalenterin omat regressiotestit läpäisivät. Käyttäjä ei tuntenut ulkopuolisen raportin kahden kalenterivirheen toisto-ohjeita, joten niiden identiteettiä ei ole voitu varmistaa. Palautelomakkeen selainhistoriavirhe toistettiin ja korjattiin aiemmassa commitissa.

Commitin tiedostot: pwa.js, home-settings.js, script.js, search-assist.js, site-utils.js, tools/test-pwa-ui.cjs, tools/test-site-utils.cjs, tools/browser-tests/pwa-update.spec.cjs, pwa-assets.json, sw.js ja tämä raportti.
