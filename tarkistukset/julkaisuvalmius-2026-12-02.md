# Julkisen sivuston tarkistus 02.12.2026

## Toteutunut tila

Ohjelmamuutokset on tehty julkisen sivuston Git-työkansioon ja testattu siellä.
Julkaisu odottaa suojatun muutospyynnön testejä. Tätä raporttia ei saa tulkita
vahvistukseksi GitHub Pages -julkaisusta. PR: https://github.com/oisparamia-sys/painijasivusto/pull/23

Oikea Git-repositorio: oisparamia-sys/painijasivusto. Lähtö: 0e97f8fb.
Aineisto tarkistettiin nykyisestä Git-työkansiosta: **348 kilpailua,
40 529 sijoitusta ja 57 144 ottelua**. Hyväksyttyjä aineistotiedostoja ei muutettu.

## Käyttäjän tarkistuslista

| Kohta | Tarkistuksen tulos |
| --- | --- |
| 1. Päivitys muiden välilehtien ollessa auki | Nykyinen PWA-toteutus toimii. Testattu 1, 2 ja 5 välilehdellä kaikissa kolmessa selainprofiilissa. Vanhat ja uudet ohjelmatiedostot pidetään erillään. |
| 2. Päivitä myöhemmin asetuksista | Toimii. Myöhemmin-valinta, asetusten päivitys, peräkkäiset versiot, keskeneräiset haut ja luonnokset sekä offline päivityksen jälkeen testattu. |
| 3. Kisakalenterin päivittäinen haku | Olemassa oleva automaatio löytyi. Ajastus muutettu klo 5.30:stä klo 6.00:een. Tarkistetulle tuontitiedostolle lisätty vastaanotto. Koko korvaavan haun ja GitHub-julkaisun onnistunutta koetta ei ole vielä, joten vanhaa GitHub-ajastusta EI poistettu. |
| 4. Ilmoittautujamäärät tunnin välein | Liitetty Kisat-kehityksen yhteiseen hakuvaiheeseen yksityisessä versiossa. Julkista Kisat-toimintoa ei lisätty. Varmistettua lukua ei korvata nollalla virheessä. |
| 5. Kilpailutulosten keruu ja julkaisu | Yhteinen run-scan, hyväksyntä, tarkistus ja rajattu ehdotusputki säilyvät. Aineisto-PR:ien turhat hyväksyntää odottavat rinnakkaistestit poistettu tiedostorajauksella; erillinen täysi testiajo säilyy pakollisena. Uuden version GitHub-ketjun lopputulos odottaa palvelun palautumista. |
| 6. Aineiston oikeellisuus | Nykyinen rekisteri ja otteluviittaukset validoitiin. Tuonti-, lähde-, osittaisten tulosten ja hyväksyntäjonon testit läpäisty. Tuloksia ei korjattu arvaamalla. |
| 7. Painijaprofiilit | Nimiyhdistämisen suunnitelmassa 0 automaattisesti yhdistettävää ryhmää; 1 nimiryhmä säilyy erottamispäätöksen vuoksi erillään. Korjattiin lisäksi synkronoinnin kahden tiedoston tallennus atomiseksi. |
| 8. Puhelimet | 252 selaintestiä onnistui Android/Chromium-, iPhone/WebKit- ja 320 px Chromium -profiileilla. Fyysisiä puhelimia ei ollut käytössä. |
| 9. Ylläpidon tietoturva | Paikallisen palvelimen alkuperä-, Host-, polku- ja symlinkkirajat sekä HTML:n suojausten ja palautteen käyttöoikeusrajat testattu. Ylläpidon käyttöohjetekstejä ei poistettu. GitHub Pagesin palvelinkohtaisten HTTP-otsakkeiden rajoitus säilyy. |
| 10. Suojattu kehitysversio | Erillinen paikallinen kehityshaara ja avainlinkki. Julkisessa navigaatiossa ei ole Kisat-välilehteä tai testiversiopalkkia. |
| 11. Painija.fi ja HTTPS | Käyttäjän mukaan verkkotunnusta ei ole hankittu. Verkkotunnusta tai palveluja ei ostettu. Nykyinen julkinen osoite käyttää GitHub Pagesin HTTPS:ää. |
| 12. Tietosuoja ja käyttöoikeudet | Rekisterinpitäjän nimi ja yhteystiedot jätettiin käyttäjän päätöksellä myöhemmäksi. Tätä kokonaisuutta ei merkitty valmiiksi. Kuvan CC BY 3.0 -lähde ja tekijätiedot säilyvät. Kilpailulähteiden jatkokäyttöoikeuksien lopullista vahvistusta ei ole tämän työn perusteella. |
| 13. Varmuuskopiot ja palautus | Palautuksen tunnusten säilyttämisen ja epäonnistuneen tallennuksen regressiotestit läpäisty. Oikeaa aineistoa ei palautettu kokeeksi vanhaan versioon. |
| 14. Offline | Tulokset, ensi kertaa avattu otteluhaku ja kalenteri toimivat aiemman verkkokäynnin jälkeen myös ilman lähdepalvelinta. Ylläpitoa ja lähdearkistoa ei sisällytetä offline-sovellukseen. |
| 15. Toimintakuntotestit | 181 Node-testiä, 72 Python-testiä ja 252 selaintestiä. Pakollisia testejä tai haarasuojausta ei poistettu. |

## Käyttöliittymä ja nopeus

- Etusivu on vasemmalla, sitten Painija, Kalenteri ja Seurat.
- Julkisen tuloshaun ja otteluhaun ohjepaneelit sekä selittävät käyttöohjekappaleet
  poistettu. Myös asennuskohdan ohjekappaleet poistettu; varsinainen asennuspainike,
  tilaviestit, virheilmoitukset, lähteet ja tietosuojatiedot säilyvät.
- Täsmällinen kokonainen hakusana sijoittuu ennen etuliitettä ja epätarkkaa osumaa.
  Aiempi fuzzy-haku, hakuehdotukset ja tarkka päivämäärähaku säilyvät.
- Hidas alkulataus, otteluhaun välitön avaus, selaimen historian vieritys,
  rajatut jakolinkit, kalenterin mobiili ja kaikkien ulkoasujen leveys testattu.
- Suomen, englannin ja ruotsin staattisten julkisten tekstien tarkistukset läpäisty.
- Canonical- ja Open Graph -metatiedot sekä sivukartta lisätty nykyiseen HTTPS-osoitteeseen.
  painija.fi:tä ei asetettu palveluun ilman hankittua verkkotunnusta.
- Projektipolkuun tuleva robots.txt on täydentävä tiedosto; GitHub Pagesin
  käyttäjätason juuripolun robots.txt:tä tämä projekti ei hallitse.

## GitHub Actions: viisi tyhjää ajoa

46729968125, 46415110886, 46366046059, 46335941867, 46298686744.
Jokaisen jobs-luettelo oli tyhjä. Jokaisen GitHub-näkymässä vahvistettiin sama ilmoitus:
`This workflow run required approval but was not approved before it expired.`

Näissä ajoissa testejä ei aloitettu. Rinnakkainen workflow_dispatch ajaa jo koko
pakollisen sarjan. Automaattisten aineistotiedostojen pelkät muutokset eivät enää
käynnistä toista PR-esikatselua, joka vanhenisi hyväksyntäjonoon. Sovelluksen koodi,
testit, PWA-julkaisutiedostot ja työnkulut eivät kuulu ohitettaviin polkuihin.
Aineistoehdotuksen tarkka commit testataan edelleen kokonaan; merge-data-pr.cjs
varmistaa ajon alkuperän ja onnistumisen ennen yhdistämistä. Haarasuojaus säilyy.
Aineistoon käsin tehtävät muutokset on toimitettava saman tarkistetun
materiaalituonnin kautta; ohitettu esikatselu ei anna onnistunutta testimerkintää.

Nykyiset Actions-komponentit ovat jo tarkkoihin tarkistussummiin kiinnitettyjä
päivitettyjä versioita. Näiden viiden ajon syy ei ollut Node.js-varoitus.
Tämän työrupeaman aikana GitHub ilmoitti laajasta Actions/Webhooks-häiriöstä:
https://www.githubstatus.com/ . Se on erillinen ongelma hyväksynnän vanhenemisesta.

## Kalenterin uusi vastaanotto

`calendar-import.yml` on vain käsin/rajapinnasta käynnistettävä vastaanotto,
ei uusi ajastettu lähdehaku. Se lukee annetusta commitista vain JSON-tiedoston ja
käyttää päähaaran luotettua koodia. Tuonti tarkistaa lähtöaineiston SHA256:n,
tarkistusajan, tapahtumatunnukset ja lähteet. Osittainen tuonti säilyttää
puuttuvat vanhat tapahtumat eikä laajenna väitettyä kattavuutta. Kolme
kalenteritiedostoa tallennetaan yhtenä palautuvana tapahtumana. Ehdotus kulkee
nykyisen hyväksyntä-, testi- ja julkaisumekanismin kautta.

## Tallennuksen lisäkorjaus

`sync-identities.cjs` kirjoitti tulosaineiston ja uudelleen sidotut otteluviittaukset
erikseen. Virhe toistettiin testiaineistolla: toisen tiedoston kirjoitusvirhe jätti
ensimmäisen muuttuneeksi. Korjaus käyttää samaa lukittua ja palautuvaa transaktiota
kuin hyväksyntäjono. Uusi testi varmistaa sekä palautuksen että pysyvät tulostunnukset.

## Testauksen tarkennukset

Alkuvaiheen PWA-kokeissa vientiluettelo vanheni kesken lähdetiedostojen muokkauksen,
ja kuusi offline-koetta epäonnistui odotetusti eheystarkistukseen. Julkaisutiedostot
muodostettiin uudelleen työkalulla. Lopullinen erillisellä portilla ajettu koko sarja
tehtiin nykyisen Git-repositorion aineistolla: **252/252 onnistui (6,3 min)**.
Node-sarja: **181/181**. Yhdeksän Python-sarjaa: **72/72**.
Kalenterituonnin ristiriita-, vanha lähtöversio-, tunniste- ja rollback-kokeet läpäisty.
Suomen-, ruotsin- ja englanninkieliset käyttöliittymät tarkistettu automaatiolla.

## Commitin tiedostot

Julkinen käyttöliittymä:
index.html, site-features.js, translations.js, site-utils.js, search-assist.js,
pwa-assets.json, sw.js, robots.txt, sitemap.xml, tools/local-http.py,
tools/test-site-utils.cjs, tools/browser-tests/public-release.spec.cjs,
tools/browser-tests/pwa.spec.cjs.

Tuontien luotettavuus ja dokumentointi:
.github/workflows/mobile-tests.yml, .github/workflows/calendar-import.yml,
tools/import-calendar.cjs, tools/review-core.cjs, tools/sync-identities.cjs,
tools/test-calendar.cjs, tools/test-data-candidate.cjs, tools/test-sync-identities.cjs,
suunnitelmat/julkaisuvalmius-2026-12-02.md, tämä tarkistusraportti.

## Viimeisin tarkistus 2.12.2026

GitHubin Actions-häiriö on päättynyt. Julkisen sivun koodia ja nimiviittausten korjausta viedään samaan suojattuun muutospyyntöön #23. Paikalliset tarkistukset: 191 Node-testiä, 72 Python-testiä, 267 koko sivuston selaintestiä sekä viimeisten korjausten jälkeen 90 kohdennettua selaintestiä hyväksytty. Kaikki 40 529 alkuperäistä tulosriviä ja 57 144 ottelua säilyivät. Yksityisen Kisat-version commitit eivät kuulu tähän muutospyyntöön.

Painija.fi-verkkotunnusta ei ole hankittu ja rekisterinpitäjän yhteystiedot siirrettiin käyttäjän päätöksellä myöhemmäksi. GitHubin kalenterikeruun poistoehto ei ole vielä täyttynyt: korvaavan lähdehaun ja GitHubiin tallennuksen onnistunutta koetta ei ole osoitettu. Kilpailu- ja otteluhakua ei ole poistettu käytöstä. Uusimmasta kalenterivirheraportista puuttuvia kahta tarkkaa toisto-ohjetta pyydettiin käyttäjältä; niitä ei merkitä korjatuiksi ilman toistamista.
