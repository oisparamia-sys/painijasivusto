# Seuralistan iPhone-painallus – 9.12.2026

Päähaaran ajo 48328871800 pysäytti julkaisun oikein: 494 selaintestiä hyväksyttiin ja yksi iPhone/WebKit-sivutustesti onnistui vasta uudelleenyrityksellä (flaky). Pakollista failOnFlaky-vaatimusta ei muutettu. Uutta versiota ei julkaistu tämän epäonnistuneen ajon perusteella.

Selainjälki ja kuvat luettiin ajon artefaktista 16299774335. Painallus käytti Näytä lisää -painikkeen sijaintia, mutta näkymä oli siirtynyt pois odotetusta sijainnista ja seuralista jäi 40 korttiin. Mobiilityylin content-visibility:auto ja contain-intrinsic-size:auto 800px antoivat koko listalle väliaikaisen korkeuden, vaikka todellinen lista on jo rajattu 40 kortin sivuihin. Tämä optimointi poistettiin: listan oikea korkeus on nyt käytettävissä myös sen ollessa ruudun ulkopuolella. Haku kaikkiin seuroihin, sivutus, fokus ja muut asetukset säilyvät.

Uusi kosketusregressio vie listan ruudun ulkopuolelle jokaisen lisäyksen välillä, painaa painiketta todellisista kosketuskoordinaateista ja varmistaa 80, 120 ja 160 korttia. Aiemman virheen havainnut 40→80-testi säilyy muuttumattomana. CSS:n URL-versio ja eheystarkistettu offline-paketti muodostettiin uudelleen. Kilpailuaineistoa ei muutettu.

## Testit

- 218 JavaScript-testiä hyväksytty.
- Vanha sivutus- ja uusi kosketustesti: 30 hyväksyttyä ajoa (kolme selainprofiilia, viisi toistoa kummallekin testille).
- Profiilin, mobiiliasettelun, suostumuksen ja vakauden kaikki 111 selaintestiä hyväksyttiin (1,2 minuuttia).
- Pakolliset GitHubin koko testit ja Pages-julkaisu seurataan suojatulla muutospyynnöllä. Lopulliset ajot ja julkisen sivun tarkistukset kirjataan sen kuvaukseen.

## Commit

Viesti: **Korjaa seuralistan sivutuspainallus iPhonella**.

Tiedostot: mobile.css, index.html, pwa-assets.json, sw.js, tools/browser-tests/stability.spec.cjs ja tämä raportti. Käyttäjän kahdeksan keskeneräistä muutosta säilyvät erillään.

## Alkuperäinen suunnitelma

```markdown
# Seuralistan mobiilipainallus

P1: päähaaran julkaisu 48328871800 pysähtyi iPhone/WebKit-seuralistan sivutukseen (40 riviä 80:n sijaan). Selainjäljestä tarkistetaan sijainti ja korjataan listan todellisen korkeuden ohittava content-visibility/contain-intrinsic-size-optimointi. Lista on jo rajattu 40 kortin sivuihin. Säilytetään haku kaikkiin seuroihin, sivutus, fokus ja pakolliset testit. Lisätään kosketuspainalluksen regressio listan käytyä näkymän ulkopuolella. Testataan kohdennetusti, muodostetaan offline-paketti ja julkaistaan suojatulla muutospyynnöllä. Tulokset tarkistukset-kansioon.
```
