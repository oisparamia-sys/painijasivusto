# Tiedotteiden hallinta – tarkistus 6.12.2026

## Toteutettu

Suora kirjautunut ylläpito Toimintakunto-sivulla. Luonnokset, FI/EN/SV-otsikot ja sisällöt, tyyppi, kiireellisyys, kohdistus, esikatselu, julkaiseminen, ajastus, vanheneminen, muokkaus, näkyvistä poistaminen ja sivutettu historia. Tiedostolataukseen perustuva julkaisulomake korvattiin. Aiempi tiedotteet.json säilyi muuttumattomana (0 merkintää).

Julkinen sivu lukee voimassa olevat julkaisut 30 sekunnin välein sekä sivulle palattaessa ja yhteyden palautuessa. Näkymänvaihto päivittää kohdistuksen myös history.pushState-polussa. Vain muuttunut näkyvä sisältö rakennetaan uudelleen; muuttumaton tiedote ei toista ruudunlukijailmoitusta jokaisella tarkistuksella. Julkaistu sisältö renderöidään tekstinä. Offline-välimuisti säilyttää julkiset tiedotteet, mutta ei luonnoksia, muutoshistoriaa tai ylläpitoistuntoa. Vanhentunut tiedote poistuu myös offline-tilassa.

## Tietokannan oikea palvelinkoe

Supabase-migraatiot: 20261206085829_paini_notices_admin_publication ja paini_notice_finite_dates. Jälkimmäinen täydntää palvelimen päiväystarkistusta hylkäämään PostgreSQL:n erityiset äärettömät aikaleimat. Lopullinen skeema ja funktiot ovat tiedostossa tools/notices.sql.

Oikeassa Supabase-tietokannassa tehtiin yhden peruttavan tapahtuman sisällä nykyisen ylläpitäjän käyttöoikeudella luonnos, julkaisu, vanhentuneen revision tallennusyritys ja näkyvistä poisto. Muutoshistoria syntyi oikein, luonnos ei näkynyt julkisessa luvussa ja vanhentunut revisio estettiin. Ei-ylläpitäjän ylläpito- ja historiakutsut estettiin. Anonyymi luku onnistui, anonyymi ylläpitokutsu ja suora taululuku estettiin. ROLLBACK-testin jälkeen julkaistuja, tallennettuja ja historiarivejä oli kaikkia 0. Koetiedotteet eivät olleet näkyvissä tapahtuman ulkopuolelle.

Oikean HTTP-rajapinnan anonyymit testit: paini_public_notices 200 ja version 2 tyhjä lista; paini_notice_list 401; paini_notice_write 401; olematon julkinen paini_notices-taulu 404. Ylläpito-oikeuksia tai salasanoja ei käytetty HTTP-koekutsuihin.

Supabasen turvatarkastus ei lisännyt uutta WARN-tason havaintoa. Kaksi uutta INFO-havaintoa kertoo tarkoituksellisesta oletusestosta: yksityisten taulujen RLS on päällä eikä suoralle asiakasluvulle ole sallivia käytäntöjä. Olemassa olevat palaute- ja tilastorajapintojen varoitukset sekä vuotaneiden salasanojen tunnistuksen asetus olivat ennestään samoina; niitä ei muutettu tässä tiedotetehtävässä. Taulujen oletusestosta: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy

## Paikalliset testit

Oikeaan PostgreSQL-moottoriin perustuva tools/test-notices.cjs läpäistiin: roolien oikeudet, julkiset kentät, luonnokset, ajastukset, vanheneminen, virheelliset syötteet, äärettömät päiväykset, vanhentuneet revisiot, historiaversiot ja simuloidun historiakirjoitusvirheen atominen palautuminen. Testin PGlite 0.6.1 on vain kehitysriippuvuus, ei julkisella sivulla.

Kaikki kolme paikallisen palvelimen suojaustestiä läpäistiin. Ylläpidon kirjautuminen, esikatselu, luonnos, julkaisu, muokkaus, ajastus, näkyvistä poistaminen, historia, toistopainallukset, ristiriita ja uloskirjautumisen aikainen keskeneräinen pyyntö testattiin Android-, iPhone- ja 320 pikselin selainprofiileissa. Palvelinvastaukset simuloitiin eikä tuotantoon lähetetty ilmoituksia.

Ensimmäinen julkisen kielenvaihdon testi käytti vahingossa vain luku -ominaisuuden sijoitusta oikean setLanguage-toiminnon sijaan; korjattiin testi käyttämään sovelluksen omaa kielenvaihtoa. Sen jälkeen löytynyt oikea näkymäkohdistuksen virhe korjattiin näkyvien näkymien seurannalla. Ulkoasuvaihdon koe osoitti tarpeettoman DOM-uudelleenrakennuksen; sama näkyvä sisältö säilytetään nyt. Kaikki kuusi kohdistus-, kieli-, offline-, ulkoasu- ja näyttökokotestiä läpäistiin korjauksen jälkeen. Lopullinen kokonaisajo kirjataan alle valmistuttuaan.

Kuvat: tarkistukset/tiedotteet-kuvat-2026-12-06/ sisältää neljä ylläpidon kuvaa: Android-puhelin, iPhone, tabletti ja tietokone. Puhelimen kuva tarkistettiin silmämääräisesti. Leveyden ylitystä ei ollut. Julkaisu ei edellytä uutta käyttäjätiliä tai tiedostojen käsittelyä.

## Julkaisu

Tietokannan rajapinta on käytössä. Käyttöliittymän GitHub-tarkistukset ja Pages-julkaisu varmistetaan ennen kuin työkalu ilmoitetaan julkiseksi. Käyttäjän tietosuojan yhteystietojen ja verkkotunnuksen myöhemmäksi jättämistä koskevat päätökset säilyvät.

## Commitiin kuuluvat tiedostot

notices.js, notices-admin.js, notices.css, toimintakunto.html, operations.js, yllapito.html, index.html, site-extras.js, storage-settings.js, tietosuoja.html, tools/notices.sql, tools/test-notices.cjs, tools/browser-tests/notices.spec.cjs, tools/browser-tests/operations.spec.cjs, tools/browser-tests/personal-tools.spec.cjs, tools/local-http.py, tools/export-pwa.cjs, package.json, pnpm-lock.yaml, pwa-assets.json ja sw.js sekä tämän ominaisuuden suunnitelma, raportti ja neljä tarkistuskuvaa.

Commit-viesti: Lisää suoraan ylläpidosta julkaistavat ja ajastettavat tiedotteet.
