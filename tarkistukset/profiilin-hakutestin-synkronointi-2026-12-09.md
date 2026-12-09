# Profiilin hakutestin synkronointi – 9.12.2026

Päähaaran ajo 48345688533 hyväksyi seuralistan korjauksen, mutta pysäytti julkaisun saman uuden account.spec.cjs-testin virheen vuoksi: pienessä Chromiumissa 1 failed, Androidissa 1 flaky ja muissa testeissä 496 passed. Sivustoa ei julkaistu epäonnistuneen ajon perusteella.

Testi täytti hakukenttään Tahir ja luki välittömästi vielä aiemman tulosrivin seuran (Ylä-Tikkurilan Kipinä). Sovelluksen 120 ms:n hakupäivitys valmistui ennen Playwrightin painallusta, joten napsautettu ensimmäinen rivi kuului jo oikeaan Tahir-hakuun (Vantaan Sampo). Testi vertasi eri hakujen rivejä keskenään.

Korjaus odottaa sovelluksen nykyistä aria-busy=false-tilaa ja varmistaa Tahir-osuman ennen seuran nimen lukemista. Seuranimen täsmääminen, Takaisin, hakuehdon säilyminen, painijaprofiilin seuralinkki ja paluu painijaan tarkistetaan ennallaan. Lisättiin kaksi toimintaa varmistavaa odotusta; aikarajoja, uudelleenyrityksiä, failOnFlaky-vaatimusta tai haarasuojausta ei muutettu.

## Testit

Korjattu navigointitesti hyväksyttiin 60 kertaa: 20 toistoa kussakin kolmessa selainprofiilissa (Android/Chromium, iPhone/WebKit, 320 px Chromium). Todellisia linkkipainalluksia ja selaimen Takaisin-toimintoa ei korvattu ohjelmallisella navigoinnilla.

Tuotantokoodi, kilpailuaineisto, ohjelmistoversion tarkistussumma ja offline-paketti säilyvät täsmälleen eea0d25d-version mukaisina. Muutos koskee vain testiä ja tätä raporttia. Koko pakollinen GitHub-tarkistus ja päähaaran julkaisu seurataan loppuun; lopulliset ajot ja julkisen sivun varmennus kirjataan muutospyynnön kuvaukseen ilman uutta pelkkien raporttien julkaisukierrosta.

## Commit

Viesti: **Synkronoi Profiilin seuralinkkitesti valmistuneeseen hakuun**.

Tiedostot: tools/browser-tests/account.spec.cjs ja tarkistukset/profiilin-hakutestin-synkronointi-2026-12-09.md.

## Alkuperäinen suunnitelma

```markdown
# Profiilin hakutestin synkronointi

P1: päähaaran ajo 48345688533 pysähtyi uuteen account.spec.cjs-seuranavigointitestiin. Testi lukee vanhan hakurivin seuran ennen 120 ms:n hakupäivityksen valmistumista ja napsauttaa päivittynyttä riviä. Odotetaan sovelluksen olemassa olevaa aria-busy=false-tilaa ja varmistetaan Tahir-osuma ennen rivin lukemista. Säilytetään seuranimen, paluuhaun ja painijaprofiilin linkkien tarkistukset. Tuotantokoodia, aineistoa, PWA-versiota, uudelleenyrityksiä tai testivaatimuksia ei muuteta. Testataan toistuvasti kaikissa selainprofiileissa, dokumentoidaan ja julkaistaan suojatulla muutospyynnöllä.
```
