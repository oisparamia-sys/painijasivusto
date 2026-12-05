# Kisat-haun lähdehistorian versiokorjaus

Oikea GitHub-ajo 47373773587 haki kaksi kilpailua ja 919 osallistujamerkintää, mutta vienti pysähtyi: tietokannan archive_sha256 ei vastannut haussa täydennettyä tietovarasto/lahdehistoria.jsonl-tiedostoa.

Yhteinen kerääjä päivittää lähdehaun jälkeen SQLite-ytimen version olemassa olevalla muodostajalla. Sen tarkistettu välivarmistus säilyttää Kisat-taulut ja hyväksyntäjonon. Julkinen vienti suoritetaan vasta tämän jälkeen. Tarkistussummien vaatimuksia tai aineiston hyväksyntää ei ohiteta.

Regressiotesti tekee kaksi peräkkäistä lähdehistorian lisäystä, tarkistaa tietokannan ja julkisen Kisat-aineiston versiot sekä alkuperäisten tulosten, otteluiden, osallistujien ja hyväksyntäjonon säilymisen. Korjaus julkaistaan suojatulla muutospyynnöllä. Lopuksi sama yhteinen haku suoritetaan GitHubissa ja seurataan aineistoehdotuksen, testauksen, yhdistämisen ja Pages-julkaisun ketju.

Tulokset: tarkistukset/kisat-lahdehistoria-2026-12-04.md.

## Toteutunut tila

Korjaus on päähaarassa commitilla 69d2f17e. Kaksi oikeaa paikallista hakukierrosta sekä GitHub-haku 47419921550 onnistuivat, ja automaattinen aineistoehdotus #35 läpäisi testit ja yhdistyi commitilla c465716a. Pages-tarkistus 47423798599 esti julkaisun oikein kahden epäluotettavasti läpäistyn selainregression takia. Niiden jatkokorjaus on muutospyynnössä #36; julkaisu varmistetaan tämän jälkeen. Testit, rivien säilyminen ja versiot on eritelty tarkistusraportissa.

## Valmistuminen 5.12.2026

Toteutus on valmis ja julkaistu. PWA-korjauksen pääversio 31eba463 läpäisi testit ja Pages-julkaisun 47432779808. Yhteinen automaattihaku jatkoi onnistuneita aineistopäivityksiä. Uusin tarkistettu julkinen versio 15feb5a4 läpäisi testauksen ja julkaisun 47481500141; yhdeksän julkista tiedostoa vastasi sitä tavuilleen. Julkisen sivuston Chromium- ja WebKit-puhelinkokeet onnistuivat. Tarkat testit, rajaukset ja commitit ovat raportissa tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md.
