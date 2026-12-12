# Helsinki Open: julkaisun estävän testin korjaus

12.12.2026. Lähtöversio c8a01a0331dcc919f04b55e971b8fa15f3f024b1.

## Juurisyy

Ajon 48828608320 työn 150136563360 lokissa testi odotti ”Lähteen tarkistusaika ei muuttunut”, vaikka näkymä näytti oikein ”Osa lähteen riveistä jäi tarkistettavaksi”. Tuotantokoodin varoitusta ei muutettu. Testi käyttää nyt erillisiä ehjän, osittaisen ja vanhentuneen syötteen tilanteita ja tarkistaa varoitusten säilymisen ennen manuaalista tarkistusta ja sen jälkeen. Tarkistus ei saa väittää lähteen päivittyneen, jos lähteen aikaleima ei muuttunut. Sama versio tarkistaa myös, ettei toimimatonta API-osoitetta kysellä toistuvasti.

## Nykyinen Helsinki Openin aineisto

Vanhan PR:n #73 137 rivin koko tietokantaa ei kopioitu uuden kalenterin päälle. Käytettiin nykyistä yhteistä tools/run-scan.py / competition-feed.py / live-bouts.py -keruuketjua nykyistä hyväksyttyä tietokantaa vasten. Ensimmäinen kylmän lähdevälimuistin haku säilytti vanhan aineiston. Saman kerääjän kohdennettu uusintatarkistus tallensi 378 otteluriviä lähteen tarkistusajalla 12.12.2026 klo 10.35 Suomen aikaa. Täydentävien sivujen hakuraja ja aikaraja jättivät aineiston osittaiseksi. Kymmenen ottelun tulosta ei vahvistettu; lisäksi ilmoittautujien edellinen onnistunut tarkistus säilyi. Näitä varoituksia ei poisteta eikä voittajia arvata.

Hyväksytyt data.js ja ottelut-data.js sekä calendar-data.json ovat tavutasolla samat kuin lähtöversiossa. 350 kilpailua, 40 636 sijoitusta ja 57 286 hyväksyttyä ottelua säilyivät. Yhteinen SQLite-tietokanta ja sen julkiset Kisat-johdannaiset muodostettiin nykyisillä vientityökaluilla. SQLite integrity_check: ok. Tietokannan kaikkiaan 465 live-ottelusta 378 kuuluu Helsinki Openiin; muita aiempia live-tietoja ei hävitetty.

## Testit ja julkaisu

- Ehjä, osittainen ja vanhentunut testisyöte: 9/9 läpäisty Android Chromiumissa, iPhone WebKitissä ja 320 pikselin Chromiumissa.
- Node-regressiot: 224/224 läpäisty.
- Yhteisen kilpailusyötteen Python-testit: 4/4 läpäisty.
- Ottelulistojen Python-testit: 10/10 läpäisty.
- Hyväksytyn rekisterin ja otteluviittausten tarkistus: läpäisty.
- Täysi selaintestistö ja GitHubin pakolliset tarkistukset ajetaan normaalisti. Muutosta ei merkitä julkaistuksi paikallisten testien perusteella. Julkaisuajo ja julkisen sivun tarkistustulos kirjataan muutospyyntöön testien valmistuttua.

Aikaisempi osittaisuus on näkyvä tietojen laaturajoite, ei peruste pakollisten testien ohittamiseen. Ohjelmistotiedostoja, Service Workeria, haarasuojausta tai testivaatimuksia ei muutettu.
