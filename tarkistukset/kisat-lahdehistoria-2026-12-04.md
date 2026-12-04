# Kisat-haun lähdehistorian versiokorjaus 4.12.2026

## Juurisyy ja korjaus

Ajossa https://github.com/oisparamia-sys/painijasivusto/actions/runs/47373773587 varsinainen lähdehaku onnistui: kaksi kilpailua, 919 osallistujamerkintää, stale false ja errors tyhjä. Lähdepyynnöt täydensivät yhteistä lähdehistoriaa SQLite-ytimen muodostamisen jälkeen. tools/shared-database.cjs esti oikein julkaisun vanhalla archive_sha256-arvolla. Vanhat julkiset tiedot säilyivät.

Yhteisen kerääjän collect(..., export=True) muodostaa nyt ytimen version haun jälkeen ennen julkista vientiä. Se käyttää jo olemassa olevaa tarkistettua Kisat-taulujen välivarmistusta. Lähteitä ei haeta uudelleen, hyväksyttyjä tuloksia ei päätellä uudestaan eikä tarkistussummien ehtoja poisteta. Sama korjaus koskee sekä kevyttä tuntikierrosta että täyttä yhteistä hakua.

## Paikalliset testit

- Uusi regressio toistaa kaksi peräkkäistä arkistolisäystä. Vanhalla toteutuksella testi epäonnistui odotetusti arkistoversion eroon.
- Korjattu kerääjä: 4 testiä onnistui.
- Yhteinen tietokanta: 9 testiä onnistui.
- Kilpailuhakemistot: 11 testiä onnistui.
- Yhteinen hakuketju: 3 testiä onnistui.
- Kaikki 208 JavaScript-testiä onnistuivat. Ensimmäinen yritys tavallisessa tiedostohiekkalaatikossa ei voinut avata testin loopback-porttia (EPERM); normaali hyväksytty testiajo läpäisi tarkistuksen.
- Alkuperäinen aineisto, osallistujat, hyväksyntäjono, arkiston kaksi versiota sekä tietokannan eheys ja viite-eheys säilyivät testissä. Viety Kisat-aineisto käyttää samaa tulosversiota kuin tietokanta.

## Aiemman paketin toteutunut julkaisu

Palaute-, suosikki-, ICS-, tietokanta- ja toimintakuntotoiminnot yhdistettiin muutospyynnössä #31 commitilla 9fddf4dafdae6b88e82f3f5245cc7d921ee483da. Sen lopullinen PR-testi 47369540451 läpäisi 208 JavaScript-testiä ja kaikki 360 selaintestiä. Päähaaran julkaisu 47373721621 onnistui.

Ensimmäinen oikea kuntoraportti onnistui ajossa 47373757310. Automaattinen muutospyyntö #32 läpäisi testit ajossa 47373877832 ja yhdistyi commitilla 94aa00373f377699d3f328baa14610f9484a559c. Päähaaran testit ja julkaisu 47378837254 onnistuivat. Julkisen sivuston kahdeksan tarkistetun ohjelma- ja aineistotiedoston tavut vastasivat tätä julkaistua commitia.

GitHub-julkaisu ja uuden lähdehaun ketju täydennetään toteutuneiden tulosten mukaan.

## Commit

Viesti: Korjaa Kisat-haun arkistoversion päivitys ennen vientiä

Tiedostot:

- tools/competition-feed.py
- tools/test-competition-feed.py
- suunnitelmat/kisat-lahdehistoria-2026-12-04.md
- tarkistukset/kisat-lahdehistoria-2026-12-04.md

## Otteluaineiston virhetilatestin ajoitus

PR-ajossa 47411195695 359 selaintestiä onnistui ja yksi läpäisi vasta uusinnalla, mikä esti hyväksynnän oikein. Pienen Chromium-puhelinkoon testissä vain ensimmäinen otteluaineistopyyntö katkaistiin; alustuksen toinen hyväksyttävä latausyritys saattoi valmistua ennen virhetilan tarkistusta. Testi pitää nyt lähteen poikki, kunnes se on varmistanut epäonnistuneen pyynnön, näkyvän uudelleenyrityspainikkeen ja piilossa olevan ottelusovelluksen. Verkkopalautus sallitaan vasta juuri ennen testin tekemää uudelleenyritystä. Tuotannon latauslogiikkaa, testien aikarajaa tai failOnFlakyTests-vaatimusta ei muuteta.

Lisäcommitin tiedostot: tools/browser-tests/mobile.spec.cjs ja tämä raportti. Viesti: Vakauta otteluaineiston katkon ja uudelleenyrityksen testi.
