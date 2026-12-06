# Tiedotteiden hallinta – tarkistus 6.12.2026

## Toteutettu

Suora kirjautunut ylläpito Toimintakunto-sivulla. Luonnokset, FI/EN/SV-otsikot ja sisällöt, tyyppi, kiireellisyys, kohdistus, esikatselu, julkaiseminen, ajastus, vanheneminen, muokkaus, näkyvistä poistaminen ja sivutettu historia. Tiedostolataukseen perustuva julkaisulomake korvattiin. Aiempi tiedotteet.json säilyi muuttumattomana (0 merkintää).

Julkinen sivu lukee voimassa olevat julkaisut 30 sekunnin välein sekä sivulle palattaessa ja yhteyden palautuessa. Näkymänvaihto päivittää kohdistuksen myös history.pushState-polussa. Vain muuttunut näkyvä sisältö rakennetaan uudelleen; muuttumaton tiedote ei toista ruudunlukijailmoitusta jokaisella tarkistuksella. Julkaistu sisältö renderöidään tekstinä. Offline-välimuisti säilyttää julkiset tiedotteet, mutta ei luonnoksia, muutoshistoriaa tai ylläpitoistuntoa. Vanhentunut tiedote poistuu myös offline-tilassa.

## Tietokannan oikea palvelinkoe

Supabase-migraatiot: 20261206085829_paini_notices_admin_publication ja paini_notice_finite_dates. Jälkimmäinen täydentää palvelimen päiväystarkistusta hylkäämään PostgreSQL:n erityiset äärettömät aikaleimat. Lopullinen skeema ja funktiot ovat tiedostossa tools/notices.sql.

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


## Lopullinen paikallinen yhteistulos

Yhdistetty versio 19f0ca83 läpäisi kaikki 214 JavaScript-testiä ja kaikki 438 selaintestiä ilman uusintoja (12,6 minuuttia). Tämän jälkeen lisättiin ylläpitolomakkeen varasuojaus upotettuja sivuja vastaan. Lopulliset 57 tiedotteiden, toimintakunnon, suosikkien ja tietosuojan kohdistettua selaintestiä läpäistiin kaikissa kolmessa selainprofiilissa (54,6 sekuntia). Upotustestissä simuloidaan GitHub Pagesia poistamalla vain testivastauksesta paikallisen palvelimen X-Frame-Options- ja frame-ancestors-otsakkeet; palvelimen varsinaisia suojauksia ei poisteta. Kaikki kolme paikallisen palvelimen turvatestiä hyväksyttiin edelleen.

Rinnakkaisten paikallisten komentojen tilapäinen testipalvelin ehti yhdessä välitarkistuksessa sammua toisen tarkistuksen alta. Viimeinen 57 testin ajo tehtiin erillisellä jatkuvalla portin 8891 testipalvelimella ja omalla raporttihakemistolla. Tämä oli paikallisen koejärjestelyn ongelma, ei muutoksia tuotantopalvelimen toimintaan.

Kaikkien 10 tietokantafunktion palvelimelle tallennettu sisältö vastasi tools/notices.sql-tiedostoa tarkistussummavertailussa. Päiväystarkistuksen täydentävä migraatio on 20261206090926_paini_notice_finite_dates. Alkuperäisten käyttäjätiedostojen muutoksia ei sisällytetty. Tarkat koneelliset tulokset: tiedotteet-yllapidosta-2026-12-06-tulokset.json.


## Ajantasainen aineisto ja testiajan varaus

Päähaaran yön aikana hyväksytyt aineisto- ja kalenteripäivitykset (#45, #46 ja #47, pääversio f0241a73) yhdistettiin normaalilla merge-commitilla a01f54cb. Hyväksyttyjä aineistomuutoksia ei korvattu vanhalla kopiolla. Pakollisen GitHub-kokotestityön enimmäisaika nostettiin 30 minuutista 45 minuuttiin, jotta kasvaneen 441 selaintestin kokonaisuus ja virheraporttien tallennus ehtivät valmistua hitaammassakin ajossa. Testien väitteet, testikohtaiset rajat, epäluotettavan läpäisyn esto, haarasuojaus ja julkaisun riippuvuus testituloksesta säilyvät.


## Kielentarkistus ja päähaaran suojaus

Uuden selaintallennusta ja tiedotteita koskevan tietosuojakappaleen englannin- ja ruotsinkieliset käännökset lisättiin. Kaikki kolme ulkoasu-/näyttökoko-/kieliregressiota läpäistiin tämän jälkeen.

Muutospyynnön #40 koko GitHub-ajo 47631659717 onnistui. Sen yhdistäminen pysähtyi silti suojauksen ajantasaisuusvaatimukseen: päähaaralla oli jo uudempi hyväksytty aineisto. Suojaus luettiin ja todettiin `strict: true`, pakollinen mobile-tarkistus GitHub Actionsilta (app 15368). Suojausta tai tarkistusten alkuperää ei muutettu eikä onnistumismerkintää luotu käsin. Lopullinen julkaisu jatkuu muutospyynnössä #48, joka sisältää #40:n ja #44:n historian sekä uusimman aineiston.
