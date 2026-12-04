# Kisat-haun lähdehistorian versiokorjaus

Oikea GitHub-ajo 47373773587 haki kaksi kilpailua ja 919 osallistujamerkintää, mutta vienti pysähtyi: tietokannan archive_sha256 ei vastannut haussa täydennettyä tietovarasto/lahdehistoria.jsonl-tiedostoa.

Yhteinen kerääjä päivittää lähdehaun jälkeen SQLite-ytimen version olemassa olevalla muodostajalla. Sen tarkistettu välivarmistus säilyttää Kisat-taulut ja hyväksyntäjonon. Julkinen vienti suoritetaan vasta tämän jälkeen. Tarkistussummien vaatimuksia tai aineiston hyväksyntää ei ohiteta.

Regressiotesti tekee kaksi peräkkäistä lähdehistorian lisäystä, tarkistaa tietokannan ja julkisen Kisat-aineiston versiot sekä alkuperäisten tulosten, otteluiden, osallistujien ja hyväksyntäjonon säilymisen. Korjaus julkaistaan suojatulla muutospyynnöllä. Lopuksi sama yhteinen haku suoritetaan GitHubissa ja seurataan aineistoehdotuksen, testauksen, yhdistämisen ja Pages-julkaisun ketju.

Tulokset: tarkistukset/kisat-lahdehistoria-2026-12-04.md.
