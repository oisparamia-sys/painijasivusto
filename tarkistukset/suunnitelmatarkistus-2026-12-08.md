# Suunnitelmien toteutus- ja arkistointitarkistus 8.12.2026

Kaikki painijasivusto-kansion suunnitelmatiedostot luettiin ja verrattiin nykyiseen lähdekoodiin, testituloksiin ja GitHubin toteutuneisiin julkaisuihin. Kaksitoista tehtäväkohtaista suunnitelmaa on toteutettu ja niiden alkuperäistekstit säilytetään tämän raportin lopussa. Suunnitelmat-kansio ja sen jatkuva kirjauskäytäntö säilyvät.

## Tässä työssä viimeistellyt kohdat

- Päivittäisen olemassa olevan ChatGPT/Codex-kalenteritehtävän ajastus sidottiin klo **6.00 Europe/Helsinki** -aikaan, ensimmäinen uusi ajankohta 9.12.2026. Tehtävän nimi, ohje, aktiivisuus ja kohdekeskustelu säilyivät; uutta rinnakkaista tehtävää ei luotu. Ajastuksen sisältämä nimetty aikavyöhyke säilyttää Suomen paikallisen kellonajan.
- Vanhan GitHub-kalenterihaun ajastettu laukaisin poistettiin. Manuaalinen kalenterihaku, vastaanotto, tarkistukset ja julkaisu säilyvät. Kilpailujen ja otteluiden yhteinen automaattihaku sekä sen tunnittainen ajastus säilyvät. Valmiusmuuttuja oli jo tosi; sitä ei tarvinnut muuttaa.
- PWA-päivityskokeiden epäonnistumisesta tallentuu nyt yhtenäinen, erillinen **pwa-update-state.json**-artefakti: molempien ikkunoiden ohjelmistoversio, näkyvyys, päivitystila sekä aktiivisen, odottavan ja asentuvan työntekijän tilat. Diagnostiikka on määräaikainen eikä peitä alkuperäistä testivirhettä. Lomakkeiden sisältöä, salasanoja tai istuntotunnuksia ei tallenneta.
- Valmiit suunnitelmat arkistoitiin ja poistettiin vasta toteutuksen ja tarkistusten varmistamisen jälkeen. Vanhoja toimivia ominaisuuksia ei rakennettu uudelleen.

## Kalenterin oikea toimitusketju

Tämän aamun tuonti on oikea ChatGPT:n tarkistama JSON-versio 2: commit **70136ac4f8be681680e7e88e67141ef127ce2f66**. [Vastaanotto 47971986626](https://github.com/oisparamia-sys/painijasivusto/actions/runs/47971986626) onnistui, [muutospyyntö #55](https://github.com/oisparamia-sys/painijasivusto/pull/55) yhdistettiin ja viimeisin hyväksytty [päähaaran julkaisu 47998310180](https://github.com/oisparamia-sys/painijasivusto/actions/runs/47998310180) onnistui.

Julkisen calendar-data.json:n tavut vastasivat hyväksyttyä päähaaraa ja sen SHA-256 vastasi julkista calendar-manifest.json:ää. Sama payload toistettiin alkuperäistä hyväksyttyä lähtöversiota vasten pelkässä muistissa: tulos vastasi täsmälleen julkaistua aineistoa. Kaikki **173** vanhaa tapahtumatunnusta säilyivät; **172** tuontiin kuulumatonta tapahtumaa säilyivät muuttumattomina. Yksi Helsinki Open -tapahtuma vahvistettiin osittaisessa tuonnissa. Tätä ei merkitä koko kalenterin kattavaksi lähdetarkistukseksi.

[Painiliiton kalenteri](https://www.painiliitto.fi/tapahtumakalenteri/) näytti tarkistuksessa oikean joulukuun 2026. Tapahtumakohtaiset ICS-linkit löytyivät, mutta kahden lataaminen ei onnistunut käytetyllä verkkotyökalulla. Kattavaa, luotettavasti haettavaa koko kalenterin ICS-syötettä ei vahvistettu. Suojauksia ei kierretty. Osittainen lähdetieto ei poista tai peru aiempia tapahtumia.

Yhteinen kilpailu- ja otteluhaku sekä Kisat-vienti on vahvistettu myös tämän aamun [muutospyynnössä #56](https://github.com/oisparamia-sys/painijasivusto/pull/56) ja sen onnistuneessa päähaaran julkaisussa. Tämä täydentää vanhan Kisat-lähdehistoriasuunnitelman puuttuneen todellisen toimitusketjun varmistuksen.

## Toteutusnäyttö tiedostoittain

| Suunnitelma | Toteutusnäyttö ja lopputulos |
| --- | --- |
| `suunnitelmat/aineiston-palautuminen-2026-12-05.md` | Varmennetun välimuistin säilyminen, rajatut automaattiset uusintayritykset ja alustuksen valmistumisen tarkistus ovat toteutettuja. Julkinen ohjelmistoversio tarkistettiin 7.12. kahdella selaimella. Toteutuskohdat: `fresh-data.js`, `data-access.js`, `tools/browser-tests/data-recovery.spec.cjs`, `tools/test-data-access.cjs`. |
| `suunnitelmat/chatgpt-kalenterituonti-P1.md` | Tämän aamun oikea JSON-vastaanotto 47971986626, PR55, päähaaran julkaisu 47998310180 ja julkisen kalenterin tavut sekä SHA vahvistettiin. Kaikki 173 tapahtumaa säilyivät; haku on rehellisesti osittainen. Vanha kalenteriajastus poistetaan työnkulusta, manuaalihaku säilyy. Toteutuskohdat: `tools/import-calendar.cjs`, `tools/calendar-import.schema.json`, `.github/workflows/calendar-import.yml`, `.github/workflows/calendar-scan.yml`. |
| `suunnitelmat/jatkotarkistus-2026-12-03.md` | Palaute, ajantasaisuus, tiedotteet, ICS ja jakolinkit, viimeksi katsotut, suosikkien siirto, uudet tulokset, laskurit, häiriöilmoitukset, kuntoraportit ja palautus ovat toteutettuja. Uusi tiedotetyökalu korvaa aiemman tiedostoviennin. Käytettävyyden regressiot ja palautuksen tunnistesuojaukset säilyvät. Toteutuskohdat: `site-extras.js`, `personal-tools.js`, `operations.js`, `notices.js`, `notices-admin.js`, `tools/ops-health.py`, `tools/ops-alert.cjs`, `tools/restore-data.cjs`, `.github/workflows/palauta-sivusto.yml`. |
| `suunnitelmat/julkaisuvalmius-2026-12-02.md` | Yhteinen haku ja tunnittainen Kisat-kierros, pysyvät tunnisteet, mobiili, hakutilat, kieliversiot, offline, suojattu ylläpito ja suojatut testit ennen julkaisua tarkistettiin. Automaattinen kilpailu- ja ottelupäivitys julkaistiin tänään PR56:ssa. Yksityiset tiedostot pysyvät julkisen viennin ulkopuolella. Toteutuskohdat: `.github/workflows/kilpailuhaku.yml`, `.github/workflows/mobile-tests.yml`, `tools/merge-data-pr.cjs`, `athlete-registry.js`, `responsive.css`, `script.js`, `ottelut.js`. |
| `suunnitelmat/kirjauskaytanto.md` | Jatkuva kirjausohje; säilytetty alkuperäisenä. |
| `suunnitelmat/kisat-julkinen-2026-12-03.md` | Tulevat, käynnissä olevat ja päättyneet kilpailut sekä aineistoon perustuvat profiilit, osallistujat, ottelut, sijoitukset ja lähdelinkit ovat julkisessa versiossa. Yhteinen kerääjä ja SQLite säilyvät. Tässä suunnitelmassa ulkopuolelle rajatut minuuttilive ja interaktiiviset kaaviot eivät ole tämän siivouksen tehtäviä. Toteutuskohdat: `kisat.js`, `kisat-data.js`, `kisat.css`, `tools/competition-feed.py`, `tools/competition-index.py`, `.github/workflows/kilpailuhaku.yml`. |
| `suunnitelmat/kisat-lahdehistoria-2026-12-04.md` | Kerääjä muodostaa ytimen version haun jälkeen ennen vientiä. Kahden peräkkäisen lähdehistoriamuutoksen regressio hyväksyttiin. Tämän aamun yhteinen kilpailuhaku, PR56 ja päähaaran julkaisu todistavat oikean ketjun toiminnan. Toteutuskohdat: `tools/competition-feed.py`, `tools/shared-database.py`, `tools/test-competition-feed.py`. |
| `suunnitelmat/mestarit-ulkoasu-2026-12-05.md` | Viides valinnainen ilme omalla animaatiokuvituksella, yhteinen Painija-kortti ja saman aineiston profiilit ovat julkaistu. Oletusulkoasua ei vaihdettu. Vertailukuvat ja julkisen sivun selainvarmistukset ovat 5.–7.12. raporteissa. Toteutuskohdat: `champions.js`, `champions.css`, `appearance.js`, `assets/champions/ALKUPERA.txt`, `tools/browser-tests/champions.spec.cjs`. |
| `suunnitelmat/pwa-aktivointi-2026-12-04.md` | Version sisältävä aktivointikuittaus ja enintään kolme yritystä ovat toteutettuja. Kadonneen yhden ja kaikkien pyyntöjen sekä offline-käytön regressiot säilyvät. Puuttunut kaikkien päivityskokeiden yhtenäinen JSON-diagnostiikka lisättiin ja sen oikea virhepolku varmennettiin kahdella ikkunalla. Toteutuskohdat: `pwa.js`, `tools/service-worker-template.js`, `tools/browser-tests/pwa-update.spec.cjs`, `tools/browser-tests/calendar.spec.cjs`. |
| `suunnitelmat/pwa-paivitys-P1-2026-12-01.md` | Yhden, kahden ja viiden välilehden atominen päivitys, lykkäys ja asetusten painike, tilan palautus, version eheys, offline ja epäonnistumisesta palautuminen ovat toteutettuja ja testattuja. Ohjelmisto-, tulos- ja kalenteripäivitykset säilyvät erillisinä. Toteutuskohdat: `pwa.js`, `tools/service-worker-template.js`, `tools/browser-tests/pwa-update.spec.cjs`, `tools/browser-tests/pwa.spec.cjs`. |
| `suunnitelmat/pwa-paivitysjono-2026-12-05.md` | Todellisen selaintyön omistajuus säilyy käyttöliittymän aikakatkaisun yli; myöhäinen onnistuminen korjaa tilan. Yksikkö- ja selaintestit toistuville painalluksille säilyvät. Sama pwa.js on paikallisessa yksityisessä haarassa; työntekijän yksityinen ero on avainlinkin käsittely. Toteutuskohdat: `pwa.js`, `tools/test-pwa-ui.cjs`, `tools/browser-tests/pwa-check.spec.cjs`. |
| `suunnitelmat/tiedotteet-yllapidosta-2026-12-06.md` | Suora ylläpitojulkaisu, luonnokset, ajastus, vanheneminen, kohdistus, kieliversiot ja historia ovat käytössä. Aiemmat tiedot ja varalähde säilyvät. Kaksi migraatiota ja RLS/oikeudet tarkistettiin 6.12.; ohjelmiston SQL ei ole muuttunut sen jälkeen. Toteutuskohdat: `notices.js`, `notices-admin.js`, `toimintakunto.html`, `tools/notices.sql`, `tools/test-notices.cjs`, `tools/browser-tests/notices.spec.cjs`. |
| `suunnitelmat/tilastolupa-2026-12-05.md` | Viivästetty ei-estävä kysely, yhtä näkyvät valinnat, seitsemän päivän lykkäys, asetuksista peruuttaminen, DNT/GPC, viisi ulkoasua sekä puuttuvan tallennuksen käsittely ovat toteutettuja. Mitään keruuta ei sallita vanhan PWA-lomaketilan perusteella. Toteutuskohdat: `anonymous-stats.js`, `stats-consent.css`, `translations.js`, `tietosuoja.html`, `tools/browser-tests/stats-consent.spec.cjs`. |

## Testit

- Kaikki **215 JavaScript-testiä** hyväksyttiin.
- Kaikki **102 Python-testiä / 13 testitiedostoa** hyväksyttiin: tulosten ja otteluiden tuonti, vuodet, osittaiset tulokset, yhteinen tietokanta, Kisat-keräys, lähdevälimuisti, kalenteri, palvelinten suojaus ja kuntoraportti.
- Kaikki **75 PWA- ja kalenteriselaintestiä** hyväksyttiin Android/Chromium-, iPhone/WebKit- ja 320 pikselin Chromium-profiileissa.
- Kalenteriajastuksen uusi regressio epäonnistui ennen vanhan ajastuksen poistamista ja hyväksyttiin sen jälkeen. Samalla varmistetaan manuaalihaun ja kilpailujen yhteisen ajastuksen säilyminen.
- Diagnostiikan oikea virhepolku testattiin väliaikaisella, tarkoituksella epäonnistuvalla kokeella. Artefaktissa oli kaksi ikkunaa ja kummankin aktiivinen sekä odottava työntekijä. Tämä kontrolloitu virhe ei kuulu tuotantotesteihin; väliaikainen testitiedosto poistettiin.
- Paikallisen yksityisen haaran pwa.js on sama kuin julkisen version; työntekijämallin ainoa yksityinen ero on edelleen avainlinkin käsittely.
- Nykyisen päähaaran täydet 453 selaintestiä ja Pages-julkaisu hyväksyttiin tänään ennen tämän viimeistelyn aloittamista. Tämän muutoksen pakollinen GitHub-tarkistus ja julkaisu seurataan omalla suojatulla muutospyynnöllä. Toteutunut julkaisutila näkyy sen tarkistuksista ja commit-historiasta.

## Säilytetyt rajaukset

Rekisterinpitäjän nimi ja yhteystiedot sekä verkkotunnuksen hankinta ovat käyttäjän aiemman päätöksen mukaan myöhempiä asioita; niitä ei merkitä tehdyiksi. Alkuperäisen Kisat-julkaisusuunnitelman ulkopuolelle rajatut minuuttilive ja interaktiiviset kaaviot säilyvät erillisenä jatkokehityksenä. Sinisen yksityisen näkymän tutkiminen on käyttäjän pyynnöstä rajattu pois. Aiemman Macin asennetun PWA:n näkyvän ikkunan käsitestausrajoitusta ei muuteta onnistuneeksi testiksi tämän arkistoinnin yhteydessä. Ominaisuuksien koodi, automaattiset regressiot ja julkisen sivun selainvarmistukset on dokumentoitu 7.12. raportissa.

Käyttäjän alkuperäisen kansion kahdeksaa keskeneräistä muutosta ei sisällytetä committiin. Suunnitelmien alkuperäiset sisällöt säilyvät alla ja Git-historiassa.

## Commit-tiedostot ja viesti

Commit-viesti: **Viimeistele kalenteriajastus ja arkistoi toteutetut suunnitelmat**.

Muutettavat tiedostot: `.github/workflows/calendar-scan.yml`, `tools/test-calendar.cjs`, `tools/browser-tests/pwa-update.spec.cjs` sekä tämän raportin `.md`- ja `.json`-tiedostot. Poistettavat tehtäväkohtaiset suunnitelmat on lueteltu yllä ja koneellisessa JSON-raportissa. `suunnitelmat/kirjauskaytanto.md` säilyy. Kaikki tehdyt commitit ja julkaisut hoidetaan tämän työn yhteydessä; käyttäjälle ei jää terminaalikomentoja.

## Arkistoidut alkuperäistekstit

Seuraavat tekstit ovat historiallisia alkuperäisasiakirjoja. Niiden vanhat Työn alla -merkinnät eivät kuvaa tämän raportin jälkeistä tilaa; nykyinen toteutusnäyttö on yllä.

### suunnitelmat/aineiston-palautuminen-2026-12-05.md

````markdown
# Aineiston automaattisen päivittymisen palautuminen

Kriittinen selvitys asetettiin ulkoasujulkaisun ja tilastosuostumuksen edelle 5.12.2026. Julkinen sivusto ja aiemmin tallennettu aineisto tarkistetaan erikseen. Eheystarkistuksia tai varoituksia ei poisteta.

Ensihavainnot: julkinen uusi selain lataa aineiston Chromiumissa ja WebKitissä. Kaikkien 46 manifestissa/indeksissä viitatun tiedoston SHA-256 vastaa julkista aineistoa. Minin aiempi testipalvelin portissa 8876 ei vastannut; se käynnistettiin normaalilla suojatulla käynnistimellä uudelleen. Avaimia tai käyttöoikeuksia ei muutettu. Uusi testiselaimen yhteys latautuu kummassakin selaimessa virheittä.

Selvitetään välimuistin palautuminen, lyhyen katkon jälkeinen automaattinen uudelleenyritys ilman uutta focus/online-tapahtumaa, toistettavat ajoitusvirheet sekä epäonnistunut 47478221748. Sen loki osoitti suosikkitestin kutsuneen rajapintaa ennen asetustilan alustusta; sitä ei pidetä aineiston tarkistussummavirheenä.

Tarkka juurisyy, korjaus ja toteutuneet testit kirjataan tarkistukset-kansioon. Tiedonkeruun, julkaisun ja selaimen verkkoyhteyden ongelmia ei sekoiteta toisiinsa.
````

### suunnitelmat/chatgpt-kalenterituonti-P1.md

````markdown
# ChatGPT-kisakalenteriautomaation yhdistäminen

Prioriteetti: P1. Kirjattu ja päivitetty 3.12.2026. Tila: Työn alla.

Vastaanota päivittäin klo 6 Suomen aikaa ChatGPT:n tarkistama osittainen kalenteriaineisto suojatulla GitHub-ketjulla. Julkaistaan vastaanottotyökalu ja työnkulku päähaaraan, määritellään JSON ja tarkat käyttöohjeet, sisällytetään tapahtumat samaan SQLite-tietokantaan ja varmistetaan säilyvä historia sekä pysyvät tunnisteet. Puutteellisen haun poissaolo ei ole peruutus. Ajantasainen täysi lähde selvitetään; suojauksia ei kierretä. Vanha kalenterin ajastettu lähdehaku poistetaan vasta todistetun korvaavan haun ja julkaisun jälkeen. Kilpailujen ja otteluiden yhteinen automaattihaku säilyy.

Lähtötilanne vahvistettu 3.12.: 173 tapahtumaa ja 61 tulevaa kilpailua. Päähaarasta puuttuvat vastaanottotiedostot ovat jo aiemmassa kehityshaarassa, jonka julkaisu viimeistellään ensin. Virallisen etusivun kalenteri näyttää joulukuun 8 tapahtumaa, mutta varsinainen kalenterin hakutulos lokakuuta. Koko kalenterin ajantasaista syötettä ei ole vahvistettu. Yksittäisille tapahtumille näkyy ICS-lataus, jonka toimivuutta ei ole vielä vahvistettu.

Vanhan ajastetun lähdehaun sammutus toteutetaan valmiusmuuttujalla PAINI_CHATGPT_CALENDAR_READY. Arvo true asetetaan vasta oikean koetuonnin ja julkisen kalenterimanifestin tarkistuksen jälkeen. Manuaalinen haku ja kaikki yhteiset tarkistus- ja julkaisutoiminnot jäävät käyttöön.
````

### suunnitelmat/jatkotarkistus-2026-12-03.md

````markdown
# Käyttäjän jatkotarkistuslista 3.12.2026

Kisat-julkaisun aikana saatu uusi lista. Toteutustila tarkistetaan koodista ja testeistä ennen muutoksia. Käyttäjä hyväksyi kaikki listan puuttuvat kohdat: sekä P1 että P2 toteutetaan Kisat-julkaisun jälkeen.

P1: virheen ilmoitus painijasta, ottelusta ja tuloksesta; tarkistusajat; puuttuvan kilpailun ilmoitus; ylläpidon häiriötiedotteet; automaattinen häiriöilmoitus; hakujen onnistumishistoria; viimeisen toimivan ohjelmaversion palautus; tietokannan varmuuskopio ja palautus; aineistovirheiden hyväksyntäjono.

P2: kilpailujen jakolinkit; omaan kalenteriin lisääminen; viimeksi katsotut; suosikkien siirto ilman tiliä; uusimmat tulokset etusivulla; palautteiden käsittely; anonyymit kävijätilastot; suosituimpien sivujen tilastot; päivittäinen tietokannan kuntoraportti.

Käytettävyystarkistukset: paluun näkymä ja vieritys; kirjoitusvirheet ja nimivariaatiot; tyhjän haun ehdotukset; nopeat painallukset; lataustilat; rajausten nollaus; kaikki kieliversiot; tummien ulkoasujen kontrasti; vaakatila; suorat linkit; suurennettu teksti; virheellisten osoitteiden näkymä ja paluu.

Uutta kävijäseurantaa, toimitustapaa häiriöilmoituksille tai maksullisia palveluita ei oteta tämän kirjauksen perusteella käyttöön. Palautetoimintojen nykyinen toteutus ja käyttöoikeudet selvitetään ensin.

## Toteutus 4.12.2026

Käyttäjä hyväksyi kaikki puuttuvat kohdat sekä rajatun Supabase-laskurimuutoksen. Toteutus tehdään erillisessä ominaisuudet/julkaisuvalmius-20261203-haarassa. Olemassa olevia virheilmoitus-, hyväksyntä-, palautelaatikko-, varmuuskopio-, haku- ja PWA-toimintoja laajennetaan tarvittavilta osin. Päivittäinen kuntotarkistus ei ole uusi kilpailujen lähdehaku. Kalenterin ChatGPT-keruuta ei muuteta.

Lisätyt toiminnot: ottelukohtainen ja puuttuvan kilpailun palaute, hakuyrityksen ajankohta, häiriötiedote ja sen ylläpidon vienti, kalenterin ICS ja tapahtumalinkki, kilpailun jakaminen, viimeksi katsotut, suosikkien yhdistävä vienti/tuonti, tuloslisäyshistorian keruu, kuntoraportti/hakuhistoria ja hälytys GitHub-issuena. Viimeisen testatun sivustoversion palautus käyttää alkuperäistä hyväksyttyä pakettia tai testaa saman commitin uudelleen, jos paketti on vanhentunut. Päähaaran tietokanta säilyy palautuksessa. Tulosaineiston palautus säilyttää nykyisen kalenterin, Kisat-tarkistusjonon ja tunnistenumeroinnin sekä muodostaa Kisat-viittaukset uudelleen.

Vapaaehtoiset Supabase-laskurit keräävät vain päivän, näkymätyypin ja lukumäärän. Ne eivät mittaa yksilöllisiä kävijöitä. Oletus on pois päältä, DNT/GPC estää keruun, eikä nimien, hakujen, painijatunnusten tai tarkkojen osoitteiden lähettämistä tarvita. Ylläpidon lukeminen käyttää samaa hyväksyttyä ylläpitäjärajausta kuin palautelaatikko. Tekninen tietosuojakuvaus päivitetään; aiemmin myöhemmäksi sovittuja rekisterinpitäjän yhteystietoja ei keksitä.

Lopulliset testit ja julkaisu kirjataan tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md.
````

### suunnitelmat/julkaisuvalmius-2026-12-02.md

````markdown
# Julkisen sivuston toimintavarmuus
Kirjattu ja päivitetty: 02.12.2026. Tila: Työn alla.

Käyttäjän päätös: julkisen sivuston korjaukset julkiseen versioon.
Kisat-kehitys ja kiinteä testiversiomerkintä vain yksityiseen kehitysversioon.
Poistetaan julkiset käyttöohjetekstit; ylläpitonäkymiä ei muuteta tämän takia.

Tarkistettavat kokonaisuudet:
1. Usean välilehden PWA-päivitys ja asetusten myöhempi päivitys.
2. Kisakalenterin päivittäinen ajastus klo 6 Suomen aikaa; GitHub-ajastus
   poistetaan vasta korvaavan haun JA GitHub-tallennuksen hyväksytyn kokeen jälkeen.
3. Ilmoittautujamäärien tunnittainen tarkistus yhteisen hakukokonaisuuden kautta.
4. Kilpailu- ja ottelutietojen keruu, hyväksyntä, tarkistus ja julkaisu.
5. Pysyvät tunnisteet, henkilöhistorian säilyttäminen ja kaksoiskappaleiden esto.
6. Mobiili, hakuehdotukset, nopeus, vieritys, välittömästi toimiva otteluhaku.
7. Kielten yhtenäisyys, tumma tila, virheet, jakolinkit ja hakukonenäkyvyys.
8. Suuri aineisto, varmuuskopio ja palautus, offline ja automaattiset testit.
9. Ylläpidon tietoturva ja eristetty kehitysversio.
10. GitHubin tyhjät automaattisten aineisto-PR:ien testiajot (P2):
46729968125, 46415110886, 46366046059, 46335941867, 46298686744.

Vahvistetut ulkoiset rajaukset 02.12.2026:
- Rekisterinpitäjän nimi ja yhteystiedot täydennetään käyttäjän päätöksellä myöhemmin.
- Painija.fi ei ole vielä hankittu. Verkkotunnusta ei osteta tämän työn osana.
- Pakollisia testejä, päähaaran suojausta tai lähdepalveluiden suojauksia ei ohiteta.
- Aiemmin hyväksyttyjä kilpailutietoja ei muuteta arvaamalla. Ristiriidat jonoon.

Kohtia ei merkitä tehdyiksi ennen koodin ja testien tarkistusta. Todisteet ja
julkaisun toteutunut tila kirjataan tarkistukset-kansioon.
````

### suunnitelmat/kisat-julkinen-2026-12-03.md

````markdown
# Kisat julkiseen versioon 3.12.2026

Käyttäjä hyväksyi yksityisessä testiversiossa tarkistettujen Kisat-ominaisuuksien siirron julkiselle sivustolle. Julkaisu tehdään uusimpaan päähaaraan perustuvassa erillisessä haarassa ja suojatussa muutospyynnössä.

Siirretään Tulevat / Käynnissä / Päättyneet, kilpailuprofiilit, lähteistä vahvistetut osallistujat, ottelut ja sijoitukset, kutsu-/ilmoittautumislinkit, henkilöviittaukset, mobiili sekä offline-välimuisti. Nykyinen Kilpailujen automaattihaku saa saman yhteisen tietokannan Kisat-viennin ja tunnittaisen kevyen ajon. Hyväksyttyjä tuloksia ei muuteta. Painiliiton ChatGPT-kalenterikeruu säilyy.

Yksityiset avaimet, pääsyn tarkistus, banneri, private-preview-moduuli ja tunnelityökalut eivät kuulu julkiseen julkaisuun. P2-liveseuranta ja interaktiiviset kaaviot eivät kuulu tähän julkaisuun.

Pakolliset testi- ja Pages-työnkulut säilyvät. Varmistetaan julkaistu aineisto ja sivu vasta onnistuneen julkaisun jälkeen. Testitulokset kirjataan tarkistukset/kisat-julkaisu-2026-12-03.md.
````

### suunnitelmat/kisat-lahdehistoria-2026-12-04.md

````markdown
# Kisat-haun lähdehistorian versiokorjaus

Oikea GitHub-ajo 47373773587 haki kaksi kilpailua ja 919 osallistujamerkintää, mutta vienti pysähtyi: tietokannan archive_sha256 ei vastannut haussa täydennettyä tietovarasto/lahdehistoria.jsonl-tiedostoa.

Yhteinen kerääjä päivittää lähdehaun jälkeen SQLite-ytimen version olemassa olevalla muodostajalla. Sen tarkistettu välivarmistus säilyttää Kisat-taulut ja hyväksyntäjonon. Julkinen vienti suoritetaan vasta tämän jälkeen. Tarkistussummien vaatimuksia tai aineiston hyväksyntää ei ohiteta.

Regressiotesti tekee kaksi peräkkäistä lähdehistorian lisäystä, tarkistaa tietokannan ja julkisen Kisat-aineiston versiot sekä alkuperäisten tulosten, otteluiden, osallistujien ja hyväksyntäjonon säilymisen. Korjaus julkaistaan suojatulla muutospyynnöllä. Lopuksi sama yhteinen haku suoritetaan GitHubissa ja seurataan aineistoehdotuksen, testauksen, yhdistämisen ja Pages-julkaisun ketju.

Tulokset: tarkistukset/kisat-lahdehistoria-2026-12-04.md.
````

### suunnitelmat/mestarit-ulkoasu-2026-12-05.md

````markdown
# Mestarit-testiulkoasu

Käyttäjän 5.12.2026 tehtävänanto: koko julkisen käyttöliittymän oma sinikultaiseen peli-ilmeeseen pohjautuva testiulkoasu nykyisten neljän vaihtoehdon rinnalle. Oletus pysyy nykyisenä. Uusi ilme on vapaaehtoinen testivalinta. Oletusilme ei vaihdu ilman käyttäjän myöhempää hyväksyntää.

Toteutus käyttää samoja näkymiä, hakuja, tunnisteita, aineistoa ja suosikkeja. Ulkoasu on data-appearance=champions, osoiteparametri ilme=mestarit. Ei uutta palvelua, tietokantaa tai rinnakkaista hakulogiikkaa.

Visuaalinen rakenne: kuvitettu etusivu ja reittikortit; areenapäät kilpailuissa ja kalenterissa; neutraali painijakuvake, alkuperäiset mitalisijoitusluvut ja saavutuspokaalit; yleiskatsaus/tulokset/historia saman profiilin sisällä; yhtenäiset lomakkeet, hakuvalinnat, ilmoitukset, dialogit ja alapalkki. Oma SVG-kuvakejärjestelmä, ei tekstiemojia. Vähennetty liike, näkyvä kohdistus ja pienet näyttökoot huomioidaan.

Grafiikka: kaksi alkuperäistä sisäänrakennetulla kuvageneraattorilla tuotettua kuvitusta (kuvitteellinen aikuinen painija ja tyhjä painiareena). Pakatut 800/1536-kuvat tallennetaan assets/champions-kansioon; neutraali profiilikuvake ei väitä esittävänsä oikeaa urheilijaa. Generointikehotteet ja alkuperäseloste kirjataan samaan kansioon.

Testit: kaikkien näkymien toiminnalliset Chromium-/WebKit-puhelinkokeet, 320/390/768/1280-leveydet, vaaka-asento, tekstin suurennus, kieli- ja ulkoasunvaihto, profiilin laskettujen lukujen säilyminen, suosikit ja hakuehdotukset, dialogit, vähennetty liike sekä PWA-vientitarkistus ja offline-kuori. Tarkat toteutuneet tulokset: tarkistukset/mestarit-ulkoasu-2026-12-05.md. Kuvakaappaukset samaan tarkistukset-kansioon.

Käyttäjän tarkennukset: hahmot ovat selvästi animaatiohahmoja, eivät realistisia ihmisiä. Uudessa testiulkoasussa erilliset Tuloshaku- ja Avaa otteluhaku -kortit yhdistetään Painija-kortiksi, joka avaa olemassa olevan Painija-valikon. Molemmat haut ja nykyinen alapalkki säilyvät.
````

### suunnitelmat/pwa-aktivointi-2026-12-04.md

````markdown
# PWA-aktivoinnin vastaanoton varmistus

Päähaaran aineistojulkaisu 47423798599 pysähtyi kahteen uusinnalla läpäistyyn testiin. Vanha julkinen versio säilyi oikein. PWA-testissä aktivointi ei valmistunut 20 sekunnissa, ja kalenterin WebKit-testissä uusi navigointi alkoi heti natiivin dialogin sulkemisen jälkeen.

Varmista aktivointipyynnön vastaanotto version sisältävällä MessageChannel-kuittauksella. Lähetä kuittaamaton pyyntö uudelleen enintään kolmesti. Säilytä vanha aktivoinnin aikakatkaisu, täydellinen tiedostojen tarkistaminen, vanhojen välilehtien versiosidonta ja virheestä palautuminen. Testaa sekä yhden pyynnön katoaminen että kaikkien yritysten katoaminen ja offline-käytön säilyminen. Kirjaa epäonnistumisesta myös molempien välilehtien ja työntekijän tiladiagnostiikka testiartefaktiin.

Odota kalenteritestissä close-tapahtuman URL-muutosta ennen seuraavaa page.goto-kutsua. Älä korvaa toiminnallisia tarkistuksia uusintayrityksillä tai pidemmillä aikarajoilla.

Tulokset: tarkistukset/pwa-aktivointi-2026-12-04.md.
````

### suunnitelmat/pwa-paivitys-P1-2026-12-01.md

````markdown
# P1 – Sivustopäivitykset useassa välilehdessä

Kirjattu ja päivitetty: 01.12.2026
Prioriteetti: P1
Toteutustila: Toteutettu (koodi ja paikalliset tarkistukset 01.12.2026)

Käyttäjän pyyntö: korjataan ohjelmistopäivitys ennen muiden ominaisuuksien jatkamista.
Uusi versio tunnistetaan automaattisesti ja voidaan ottaa käyttöön sulkematta muita
välilehtiä tai asennettua PWA-sovellusta. Muut avoimet näkymät siirtyvät hallitusti
uuteen versioon. Säilytetään yhtenäiset, tarkistetut sivustoversiot, aiempi toimiva
versio virhetilanteessa, offline-käyttö ja suojaus uudelleenlataussilmukoilta.

Ilmoituksessa ovat Päivitä nyt ja Myöhemmin. Myöhemmin sulkee saman version
ilmoituksen, mutta asetuksista voi edelleen päivittää ja tarkistaa päivitykset.
Asetukset näyttävät nykyisen version ja uuden version saatavuuden.
Näkymät, haut, rajaukset, profiilit, kalenteri, vieritys, suosikit, ilmoitukset,
kieli, ulkoasu, etusivun valinnat ja palauteluonnos säilytetään mahdollisuuksien mukaan.
Tarkistukset avattaessa, palatessa, verkon palautuessa ja 15 minuutin välein.
Ohjelmisto-, kilpailuaineisto- ja kalenteripäivitykset pysyvät erillisinä.

Toteutus erillisessä kehityshaarassa korjaus/pwa-paivitys-20261201.
Testataan yksi, kaksi ja viisi välilehteä, PWA, lykkäys ja asetuksista päivitys,
tilan säilyminen, katkennut ja epäonnistunut päivitys, offline ja peräkkäiset versiot
Androidilla, iPhonella ja tietokoneella. Lisätään pysyvät regressiotestit.
Tulokset ja juurisyy kirjataan tarkistukset-kansioon. Julkaistaan vain pakolliset
testit läpäissyt versio nykyisellä GitHubin suojatulla julkaisupolulla.

Keskeneräinen yksityinen Kisat-kehitysversio on erillisessä paikallisessa haarassa
kehitys/kisat-yksityinen-20261201 eikä kuulu tähän julkiseen korjaukseen.

Toteutus ja paikalliset testitulokset: tarkistukset/pwa-paivitys-P1-2026-12-01.txt.
Julkaisuehtona pysyvät GitHubin täydet pakolliset testit ennen yhdistämistä ja
Pages-julkaisua. Ensimmäisen vanhasta koodista siirtymisen tilarajoitus on
kuvattu tarkistusraportissa ja kerrottu käyttäjälle.
````

### suunnitelmat/pwa-paivitysjono-2026-12-05.md

````markdown
# PWA:n päivitysjonon palautuminen 5.12.2026

Macille asennetussa oikeassa Safari-PWA:ssa ohjelmistotiedosto latautui nopeasti, mutta selaimen ServiceWorkerRegistration.update-operaatio jäi kesken. Käyttöliittymän aikakatkaisu ei keskeytä tätä natiivia operaatiota. Sivuston aiempi koodi vapautti vain oman checking-lippunsa, jolloin seuraava painallus tai paluu sivulle saattoi aloittaa uuden päivitystyön edelleen keskeneräisen työn rinnalle.

Säilytetään erikseen yhden oikean selaintason päivitystyön omistajuus, kunnes myös asennus ja version varmistus valmistuvat tai epäonnistuvat. Käyttöliittymän määräaika saa palauttaa painikkeen käyttöön mutta ei saa hukata keskeneräistä työtä. Jo asentuvan työn aikana ei aloiteta uutta update-kutsua. Myöhäinen onnistuminen päivittää käyttöliittymän ja onnistuneen tarkistuksen ajan ilman uutta verkkotarkistusta.

Säilytetään ohjelmiston tarkistussummat, monen välilehden tilanpalautus, atominen aktivointi ja offline-aineistot. Erotetaan edelleen käynnissä oleva lataus selaimen vastaamattomasta päivitysyhteydestä. Asennetulle sovellukselle annetaan viimeksi mainitussa tilanteessa ohje avata vain kyseinen sovellus uudelleen; muita ikkunoita tai välimuisteja ei tarvitse poistaa.

Lisätään pysyvä yksikkö- ja selaintesti tilanteelle, jossa alkuperäinen päivityspyyntö ylittää käyttöliittymän määräajan, käyttäjä yrittää toistuvasti uudelleen ja alkuperäinen pyyntö valmistuu lopulta. Testin tulee todistaa, ettei syntynyt uusia selaintason päivitystöitä ja että uusi versio on lopulta käytettävissä.

Sama korjaus sovelletaan myös minin yksityiseen kehityshaaraan sen omalla PWA-vientityökalulla. Yksityisiä tiedostoja, avaimia tai kehityshaaraa ei julkaista. Sinisen testinäkymän selvitys rajattiin käyttäjän pyynnöstä pois tästä jatkotyöstä. Muut aiemmat ulkoasu-, suostumus- ja tiedotetyöt säilyvät erillisinä.
````

### suunnitelmat/tiedotteet-yllapidosta-2026-12-06.md

````markdown
# Tiedotteet suoraan ylläpidosta

Tiedotteiden hallinta sijaitsee Toimintakunto-sivun Tiedotteet-osassa. Ylläpidosta on suora linkki. Nykyisen Supabase-projektin palauteylläpitäjälistaa käytetään myös tiedotteiden käyttöoikeuteen; uusia käyttäjätilejä tai ylläpitäjiä ei luoda.

## Toiminnot

Otsikko ja sisältö suomeksi, englanniksi ja ruotsiksi; suomi on pakollinen ja puuttuva käännös käyttää suomea. Tyypit: tiedote, huolto, häiriö ja päivitys. Kiireellisyys: tavallinen, tärkeä ja kiireellinen. Kohdistus: koko sivusto tai etusivu, tulokset, ottelut, seurat, kalenteri, Kisat tai painijaprofiilit.

Esikatselu ei tallenna eikä julkaise. Luonnoksen tallentaminen, välitön julkaiseminen, ajastettu julkaisu, julkaistun muokkaaminen ja näkyvistä poistaminen toimivat suoraan tietokantaan. Näkyvistä poistaminen säilyttää tiedotteen ja historian. Vanheneminen on valinnainen. Päivämäärät syötetään laitteen ilmoitetussa aikavyöhykkeessä, tallennetaan UTC-aikoina ja tarkistetaan palvelimella.

Yhtä tiedotetta muokataan revision perusteella. Vanhentunut tallennus estetään ja keskeneräiset kentät säilytetään. Nopeat toistopainallukset eivät lähetä rinnakkaisia tallennuksia. Ylläpidon luettelot ja historia on sivutettu 25 riviin.

## Tietokanta ja rajapinta

Toteutus: tools/notices.sql. Supabasen migraatio: 20261206085829_paini_notices_admin_publication ja 20261206090926_paini_notice_finite_dates.

Taulut paini_notices_private.notices ja paini_notices_private.history ovat yksityisessä skeemassa, RLS käytössä ja suorat oikeudet peruttu. Julkisen skeeman RPC:t käyttävät SECURITY INVOKER -oikeuksia. Tarvittavat tarkoin rajatut SECURITY DEFINER -toteutukset sijaitsevat yksityisessä skeemassa tyhjällä search_path-asetuksella. Julkinen luku palauttaa vain voimassa olevat julkaisut. Ylläpidon toiminnot tarkistavat palvelimella auth.uid()-tunnuksen jäsenyyden nykyisessä paini_palaute_private.admin-taulussa jokaisella kutsulla.

- paini_public_notices(): version 2, checkedAt ja notices-taulukko. Julkaisukentät: id, revision, kind, priority, targets, translations, publishAt ja expiresAt. Ei ylläpitäjätunnuksia, luonnoksia tai historiaa.
- paini_notice_list(p_offset): kirjautuneen ylläpitäjän 26 rivin sivu (käyttöliittymä näyttää 25 ja tunnistaa seuraavan sivun).
- paini_notice_history(p_id, p_offset): ylläpitäjän historia, sisältää edellisen ja uuden version.
- paini_notice_write(p_id, p_expected_revision, p_action, p_notice): draft, publish, schedule, update tai withdraw. Otsikot enintään 120 ja sisällöt 4000 merkkiä. Tiedote ja triggerin kirjoittama historia tallentuvat samassa tietokantatapahtumassa.

Sama rajapinta soveltuu myöhemmille iOS- ja Android-sovelluksille. Julkista avainta saa käyttää lukemiseen; ylläpito vaatii nykyisen käyttäjän käyttöoikeuksiltaan tarkistetun istunnon. Service role -avainta ei käytetä selaimessa.

## Julkinen sivu

notices.js tarkistaa tiedotteet 30 sekunnin välein näkyvällä sivulla sekä sivulle palattaessa ja verkkoyhteyden palautuessa. Ajastus tarkistetaan palvelimella, vanheneminen myös selaimessa yhteyskatkon aikana. Uusi tiedote ei tarvitse GitHub Pages -julkaisua, ohjelmistopäivitystä tai käyttäjän sivupäivitystä. Ajastuksen näkyvyys alkaa viimeistään seuraavassa onnistuneessa tarkistuksessa. Kuljetusvirhe ei hävitä aiempia voimassa olevia tiedotteita. Tyhjä onnistunut vastaus poistaa näkyvistä perutut tiedotteet eikä herätä vanhaa tiedostoa uudelleen.

Aiempi tiedotteet.json säilyy muuttamattomana yhteensopivana varalähteenä, kunnes selain on saanut ensimmäisen oikean palvelinvastauksen. Nykyinen tiedosto oli tyhjä, joten siirrettäviä julkaisuja ei ollut. Vain julkaistu luku tallennetaan selaimeen offline-käyttöä varten. Ylläpitosivua tai istuntoavainta ei tallenneta offline-välimuistiin.

## Käyttö ylläpitäjälle

Avaa ylläpidosta Toimintakunto ja tiedotteiden julkaiseminen, kirjaudu nykyisellä ylläpitotunnuksella ja valitse Uusi tiedote. Täytä suomen otsikko ja sisältö, tarvittavat käännökset sekä tyyppi, kiireellisyys ja kohdistus. Esikatsele haluamallasi kielellä. Valitse Tallenna luonnos, Julkaise nyt tai anna tuleva julkaisuajankohta ja valitse Ajasta julkaisu. Vanhenemisajan voi jättää tyhjäksi. Avaa vanha tiedote luettelosta muokkaamista varten. Poista näkyvistä lopettaa julkisen näyttämisen, mutta säilyttää historian. Tiedostoja ei tarvitse ladata tai lähettää GitHubiin.

Testit ja julkaisutulos: tarkistukset/tiedotteet-yllapidosta-2026-12-06.md.

Viimeistely 7.12.2026: palvelimen ilmoittama oikeuden päättyminen tyhjentää myös aiemmin ladatut ylläpidon luonnokset ja istunnon. Vanhan kirjautumisen myöhäinen vastaus ei muuta uudempaa istuntoa. Suostumusasetuksen voi perua myös palveluyhteyden puuttuessa. Koetulokset: tarkistukset/julkaisun-viimeistely-2026-12-07.md.
````

### suunnitelmat/tilastolupa-2026-12-05.md

````markdown
# Vapaaehtoisten käyttötilastojen suostumuskortti

Käyttäjän 5.12.2026 tehtävänanto: noin 2–3 sekunnin jälkeen näkyvä pieni, ei-estävä kysely. Käyttäjän antamat tekstit säilytetään, Salli/Älä salli ovat yhtä näkyviä, sulkeminen ei ole suostumus ja valinta on muutettavissa asetuksissa.

Käytetään nykyistä anonymous-stats.js-omistajaa ja samaa rajattua Supabase-laskuria. Ei rinnakkaista tilastojärjestelmää, käyttäjätunnisteita, henkilöprofiileja tai uusia käyttöoikeuksia. Positiivinen/negatiivinen valinta tallentuu nykyiseen paini-stats-consent-avaimeen. Pelkkä sulkeminen lykkää kyselyä seitsemän päivää erillisellä paikallisella aikaleimalla; se ei anna lupaa.

Kysely on sivun rakenteessa oleva kortti, ei taustatoimintoja peittävä modal. Alapalkki ja muut toiminnot jäävät käytettäviksi. Sama kortti sopeutuu nykyiseen, sinikultaiseen, Kuulas-, Kupari- ja Mestarit-ilmeeseen. Normaali näppäimistökäyttö, ruudunlukijan nimi ja vähennetty liike huomioidaan. Suostumusta ei palauteta vanhasta PWA-lomaketilasta paikallisen päätöksen päälle.

Ennen lupaa ei tehdä laskuripyyntöjä. DNT/GPC estävät laskurit. Lähetetään vain sallittu näkymätyyppi; koontitaulussa on päivä, tyyppi ja määrä. Supabasen tekniset yhteyslokit voivat silti sisältää IP-osoitteen ja teknisiä selaintietoja. Seloste ei lupaa kaikkien verkkolokien täydellistä anonymiteettiä. Rekisterinpitäjän tiedot ovat erikseen myöhemmäksi sovittu asia, eikä niitä keksitä.

Toteutus ja toteutuneet testit: tarkistukset/tilastolupa-2026-12-05.md. Vertailukuvat: tarkistukset/tilastolupa-kuvat-2026-12-05/. Julkaisu odottaa kriittisen aineistokorjauksen valmistumista.
````
