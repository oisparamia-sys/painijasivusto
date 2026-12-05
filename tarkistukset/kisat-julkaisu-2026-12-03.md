# Kisat julkiseen versioon 3.12.2026

Käyttäjä hyväksyi aiemmin yksityisen Kisat-kokonaisuuden siirtämisen julkiselle sivustolle. Muutos valmisteltiin puhtaassa origin/main-versioon 79f7ed80 perustuvassa julkaisu/kisat-20261203-haarassa. Yksityistä kehityshaaraa ei lähetetä GitHubiin. Avainlinkit, tunnelipalvelimet, private-preview-moduuli ja banneri eivät sisälly julkaisuun. Julkinen CSP ja nykyinen palautetoiminto säilyvät.

## Muutokset

Tulevat / Käynnissä / Päättyneet, jaettavat kilpailuprofiilit, todelliseen aineistoon perustuvat osallistujat, listat ja sijoitukset sekä viimeisimmät onnistuneet tarkistusajat. Nykyiset painija- ja seuraprofiilit säilyvät käytössä. Puhelimen palkissa on Etusivu vasemmalla, sitten Painija, Kisat, Kalenteri ja Seurat. Sama yhteinen tietokanta sisältää hyväksytyt tiedot ja täydentävän Kisat-aineiston. Kisat-vienti tuotetaan työkalulla; hyväksyttyjä tuloksia ei korvata live-havainnoilla.

Kilpailujen automaattihaku säilyttää nimensä, suojauksensa ja hyväksyntäjononsa. Kevyt tarkistus tapahtuu tunnin välein ja täydellinen tuloshaku nykyisellä päivä-/viikonloppurytmillä. Saman työnkulun valinnainen live_only mahdollistaa rajatun Kisat-ketjun tarkistamisen myös käsin. Painiliiton ChatGPT-kalenterikeruu säilyy erillään.

## Paikallinen tarkistus

200 JavaScript-testiä hyväksytty. Python: kalenteri 10, tietoturva 3, osittaiset tulokset 16, yhteinen tietokanta 8, välimuisti 2, lähdelukija 10, kerääjä 3, kilpailuhakemisto 11 ja hakuketju 3 — yhteensä 66 hyväksytty. Yksityisen avainpalvelimen testi jätettiin yksityiseen haaraan; sen ohjelmaa ei lisätty julkiseen versioon.

Koko 324 selaintestin kierros käynnistetty. Ensimmäinen kierros havaitsi vanhan neljän navigointipainikkeen testiodotuksen; se päivitettiin viiteen, Etusivun vasen sijainti edelleen tarkistaen. Lopulliset CI- ja julkaisutulokset kirjataan erikseen.

Pakattua vanhaa ja uutta SQLitea verrattiin riveittäin: athletes 40 140, competitions 348, placements 40 529, matches 57 144, participants 40 385 ja calendar_events 173 säilyivät identtisinä. Myös data.js ja ottelut-data.js säilyivät tavuittain samoina. SQLite integrity_check ja foreign_key_check onnistuivat.

## Julkaisu

Julkaisu tapahtuu suojatun muutospyynnön kautta vasta pakollisen mobile-tarkistuksen jälkeen. Päähaarassa vaaditaan ajantasainen haara, mobile-tarkistus ja muutospyyntö; näitä ei muuteta. Pages-julkaisu testaa vielä yhdistetyn pääversion. Julkaisua ei merkitä tehdyksi ennen sen todentamista.

Commitviesti: Julkaise Kisat-osio ja yhteinen tunnittainen tietohaku.

## Commitin tiedostot

- `.gitattributes`
- `.github/workflows/kilpailuhaku.yml`
- `.github/workflows/mobile-tests.yml`
- `.gitignore`
- `database-public-index.json`
- `early-navigation.js`
- `fresh-data.js`
- `i18n.js`
- `index.html`
- `kisat-data.js`
- `kisat-public.json`
- `kisat.css`
- `kisat.js`
- `mobile-ui.js`
- `ottelut.js`
- `pwa-assets.json`
- `script.js`
- `storage-settings.js`
- `suunnitelmat/jatkotarkistus-2026-12-03.md`
- `suunnitelmat/kisat-julkinen-2026-12-03.md`
- `sw.js`
- `tarkistukset/kisat-julkaisu-2026-12-03.md`
- `tietokanta-tila.json`
- `tietokanta.html`
- `tietokanta.sqlite.gz`
- `tools/browser-tests/athlete-navigation.spec.cjs`
- `tools/browser-tests/kisat-bouts.spec.cjs`
- `tools/browser-tests/kisat.spec.cjs`
- `tools/browser-tests/mobile.spec.cjs`
- `tools/browser-tests/public-release.spec.cjs`
- `tools/competition-feed.py`
- `tools/competition-index.py`
- `tools/data-candidate.cjs`
- `tools/export-pwa.cjs`
- `tools/fixtures/live-bouts/catalog.html`
- `tools/fixtures/live-bouts/completed-list.html`
- `tools/fixtures/live-bouts/upcoming.html`
- `tools/live-bouts.py`
- `tools/local-http.py`
- `tools/run-scan.py`
- `tools/shared-database.py`
- `tools/test-competition-feed.py`
- `tools/test-competition-index.py`
- `tools/test-kisat-data.cjs`
- `tools/test-live-bouts.py`
- `tools/test-mobile-ui.cjs`
- `tools/test-scan-pipeline.py`
- `translations.js`

## Päähaaran ajantasaisuus 4.12.2026

Ensimmäinen pakollinen GitHub-testiajo 47122505882 onnistui. Paikallisen koko kierroksen 315 muuta testiä onnistuivat; vanhat neljän navigointipainikkeen odotukset korjattiin ja koko navigointi-/mobiilitiedostojen 63 testiä läpäisivät uusintatarkistuksen.

Päähaaraan tuli yön aikana kolme hyväksyttyä aineistopäivitystä (#28, #29 ja #30). Ne yhdistettiin julkaisuhaaraan. Uusin hyväksytty SQLite säilytettiin ja täydentävä Kisat-aineisto kohdistettiin siihen uudelleen. Tulokset ja ottelut muodostettiin työkaluilla; uutta lähdehakua tai hyväksymättömiä tulosmuutoksia ei tehty. Yhdistetty versio testataan uudelleen GitHubissa ennen julkaisua.

## Toteutunut julkinen julkaisu 4.12.2026

Muutospyyntö #27 julkaistiin päähaaraan commitilla 654697f3f67f8f322473d2c106ac90f0ece9126b. Lopullinen PR-testi 47352806747 ja päähaaran testaus/Pages-julkaisu 47357964599 onnistuivat. Julkisen sivuston tiedostot vastasivat julkaistua commitia ja Kisat-profiili avautui Chromium- ja WebKit-puhelinkoossa ilman JavaScript-virheitä tai sivusuuntaista ylivuotoa. Yksityinen palvelin, avaimet ja testibanneri jäivät pois julkisesta paketista. Julkaisun jälkeinen lisätoimintojen tarkistus on raportissa julkaisuvalmius-P1-P2-2026-12-04.md; oikean yhteisen haun arkistoversion korjaus ja end-to-end-ketju on raportissa kisat-lahdehistoria-2026-12-04.md.

Jatkotyön julkaisu ja julkisen sivun lopputarkistus valmistuivat 5.12.2026. Viimeksi varmennettu pääversio: 15feb5a4, testaus ja Pages-julkaisu 47481500141 onnistuivat. Yksityiskohtainen raportti: tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md.
