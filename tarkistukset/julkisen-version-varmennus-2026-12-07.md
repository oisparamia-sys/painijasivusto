# Julkisen version varmistus 7.12.2026

Tila: ohjelmistomuutokset on julkaistu ja julkinen sivu varmistettu 7.12.2026. Julkaistu commit on a295ec74910bae44c2890f339b544c5615099a5f ja ohjelmistoversio 35707ae56377. Sekä muutospyynnön että päähaaran pakolliset tarkistukset hyväksyttiin ennen Pages-julkaisua. Koneelliset tarkistukset ovat saman nimisessä JSON-tiedostossa.

## Toimitettu kokonaisuus

PWA pitää yhden todellisen selaimen päivitysoperaation hallinnassaan myös käyttöliittymän aikakatkaisun jälkeen. Myöhäinen onnistuminen korjaa tilan ja viimeisen onnistuneen tarkistuksen ajan. Päivitys säilyttää käyttäjän näkymän ja valinnat. Avoimia välilehtiä ei tarvitse sulkea tavallista päivitystä varten. Vanhojen PWA-sivujen siirtymisellä on aktivoinnin varareitti, ja uuden sivun alustusviesti odottaa jäljelle jäävien navigointien valmistumisen. Rinnakkaiset pyynnöt jakavat saman työn.

Mestarit on valinnainen viides ulkoasu omalla animaatiokuvituksella. Etusivun Painija-kohta avaa yhteisen valinnan tulos- ja otteluhakuun. Muut ulkoasut, aineisto ja hakutoiminnot säilyvät. Tilastoluvan pyyntö on käyttöä estämätön, painikkeet ovat yhtä näkyviä ja sulkeminen ei anna suostumusta. Luvan voi perua myös palveluyhteyden puuttuessa. Päivitys ei palauta vanhaa suostumusrastia käyttäjän uudemman valinnan päälle.

Tiedotteet julkaistaan suoraan kirjautuneesta ylläpidosta nykyisen Supabasen kautta: luonnokset, FI/EN/SV, esikatselu, tyyppi, kiireellisyys, kohdistus, julkaisu, ajastus, vanheneminen, muokkaus, näkyvistä poistaminen ja historia. Julkinen sivu tarkistaa tiedotteet 30 sekunnin välein aktiivisessa käytössä. Tulevat tiedotteet eivät tarvitse uutta Pages-julkaisua. Aiempi tiedotteet.json säilyy varalähteenä.

Palvelin tarkistaa olemassa olevan ylläpitäjäjäsenyyden jokaisella muokkauksella. Tiedote ja historia tallennetaan atomisesti. Vanhentunut muokkaus ei ylikirjoita uutta versiota. Istunto säilyy vain muistissa ja aiemmat luonnokset poistuvat näkyvistä oikeuden päättyessä. Kaksi Supabase-migraatiota on asennettu. Kaikkien 10 tietokantafunktion vastaavuus SQL-tiedostoon sekä oikean palvelimen käyttöoikeudet ja peruttu koetallennus tarkistettiin 6.12. Koetiedotteita ei jätetty tietokantaan.

## Testit

| Tarkistus | Tulos |
| --- | --- |
| Lopullisen ohjelmiston JavaScript-testit | 215 hyväksytty |
| Lopullisen työntekijän päivitys-, tarkistuspainike- ja offline-selaintestit | 48 hyväksytty kolmessa selainprofiilissa |
| Varsinaisen iPhone-siirtymäregression toisto | 20/20 hyväksytty ilman uusintayrityksiä |
| Erilliset iPhone-siirtymät tapahtumatallennuksella | 30/30 hyväksytty |
| Erilliset iPhone-siirtymät ilman lisättyjä kuuntelijoita | 20/20 hyväksytty |
| GitHubin lopullinen muutospyyntöajo 47842370686 | 453 hyväksytty, 28,3 minuuttia, ei epäluotettavia läpäisyjä |
| Päähaaran ajo 47848572788 ja Pages | 453 hyväksytty, 23,2 minuuttia; Pages onnistui |
| Julkisen sivun tiedostojen vertailu Git-committiin | Kaikki 19 vertailtua tiedostoa täsmäsivät |
| Julkisen ohjelmiston ja aineiston 124 SHA-256-tarkistusta | Kaikki hyväksytty; myös tietokannan ja tulosaineiston versiot vastasivat toisiaan |
| Neljän vanhan julkisen välilehden päivitys | Ei varmennettu tässä live-kokeessa: odottanut testiselain sulkeutui ennen päivityspainallusta. Pysyvät 1/2/5 välilehden regressiot hyväksyttiin. |
| Julkisen sivun puhtaat selainympäristöt ja offline-uudelleenavaus | Chromium ja WebKit hyväksytty; ajantasainen aineisto, välimuistista avaus, online-palautuminen, päivityspainike ja tarkistusaika toimivat |

Selainprofiilit ovat Android/Chromium, iPhone/WebKit ja 320 pikselin Chromium. Ne ovat automatisoituja selainprofiileja, eivät fyysisiä puhelimia. PWA-testit kattavat yhden, kahden ja viiden välilehden päivityksen, asennetun sovelluksen tilan, Myöhemmin-valinnan, peräkkäiset versiot, säilyvät haut ja asetukset, virheelliset tiedostot sekä katkeavan yhteyden. Julkaisun loppukoe käytti oikeita julkisia osoitteita ja erillisiä Chromium- ja WebKit-ympäristöjä. Molemmilla avattiin myös otteluhaku, esimerkkipari, kalenteri, seurat ja Mestarit-ulkoasu. Julkinen tiedoterajapinta vastasi oikeasti 200 ja version 2 tietorakenteella. Verkkokatko rajattiin vain testiselaimen HTTP CONNECT -yhteyksiin; HTTPS-salausta, varmenteita tai minin verkkoasetuksia ei muutettu. Välimuistista avaus ja verkkoyhteyden palautuminen onnistuivat, eikä online-tilaan jäänyt vanhojen tietojen ilmoitusta. Päivityspainike löysi ohjelmistoversion 35707ae56377 ja näytti viimeisen onnistuneen tarkistuksen ajan.

Aiempi paikallinen 453 testin kokoajo sekä 126 kalenteri-/Kisat-/PWA-/suostumuskoetta ja 69 ylläpidon ja suostumuksen koetta hyväksyttiin ennen viimeistä työntekijäkorjausta. GitHubin lopullinen kokoajo suoritettiin myös tämän korjauksen jälkeen. Ajo 47834309287 pysähtyi aiemmin iPhonen vanhan version siirtymän epäluotettavaan läpäisyyn; tätä tulosta ei hyväksytty julkaistavaksi. Uudet regressiot toistivat korjattuja puutteita ennen korjaamista. Testiväitteitä, eheystarkistuksia tai haarasuojausta ei poistettu.

## Julkisen loppukokeen rajaukset ja testitekniikka

Service Worker -ohjatun WebKitin pyyntöjä ei saatu simuloidun tiedotevastauksen reititykseen: callbackia kutsuttiin nolla kertaa ja selain sai oikean tyhjän palvelinvastauksen. Tuotantokoodia ei muutettu tämän vuoksi. Julkaistun käyttöliittymän tiedotteen vaihtuminen, kohdistus, näkyvistä poistuminen ja ylläpidon kirjautuminen testattiin siksi erillisessä selaintilassa, jossa vain nämä verkkovastaukset simuloitiin ja Service Worker oli estetty. Oikean PWA:n ja offline-käytön koe säilyi erillisenä Service Worker sallittuna. Kummankin selaimen molemmat vaiheet hyväksyttiin. Koetiedotteita, käyttäjiä tai tilastopyyntöjä ei tallennettu tuotantoon. Oikeaa ylläpitäjän salasanaa ei käytetty tässä käyttöliittymäsimulaatiossa; palvelinpuolen oikeuskokeet on dokumentoitu erikseen.

WebKitin setOffline(true)-kokeessa ilmeni selaimen sisäinen navigointivirhe. Lopputulos varmistettiin tämän sijasta oikealla, vain oman testiselaimen liikenteen katkaisevalla välittäjällä. Julkisen ohjelmiston pysyvät offline-testit katkaisevat vastaavasti erillisen testilähteen yhteyden. Näitä testitekniikan keskeytyksiä ei merkitty ohjelmiston onnistuneiksi kokeiksi eikä peitetty ilmoituksia poistamalla.

## Paikallinen projektikansio ja testiversio

Alkuperäinen painijasivusto-kansio päivitettiin committiin a295ec74910bae44c2890f339b544c5615099a5f vain eteenpäin siirtymisellä. Kaikkien kahdeksan aiemman keskeneräisen muutoksen tila ja sisältö vastasivat tarkistussummineen lähtötilannetta. Niitä ei sisällytetty tämän työn committeihin.

Yksityiseen testiversioon vietiin sama päivityslogiikka. Sen työntekijän yksityinen ero on edelleen avainlinkin käsittely palvelimella. Kaikki 26 PWA-testiä ja 14 pääsynrajaustestiä hyväksyttiin. Viimeinen paikallinen commit on a3f69031. Yksityistä haaraa ei lähetetty GitHubiin.

Macin asennetun PWA:n erillistä näkyvän ikkunan käsitestiä ei saatu 7.12. automaation kautta tehtyä: sovellus ei palauttanut luettavaa ikkunaa. Tallennettuja sovellustietoja ei poistettu. Asennetun sovelluksen päivitystila on testattu automaattisissa PWA-regressioissa. Macin julkisen PWA:n aiempi palautuminen versioon ce38949240ba tarkistettiin 6.12.; se ei korvaa tämän lopullisen version erillistä näkyvän ikkunan testiä.

## Käyttöohjeet

1. Avaa [julkinen sivu](https://oisparamia-sys.github.io/painijasivusto/). Kun uusi ohjelmistoversio ilmoitetaan, valitse **Päivitä nyt**. **Myöhemmin** jättää päivityksen asetusten **Päivitä sovellus** -painikkeeseen. Muita välilehtiä ei tarvitse sulkea eikä selaimen tietoja tyhjentää.
2. Kokeile [Mestarit-ulkoasua](https://oisparamia-sys.github.io/painijasivusto/?ilme=mestarit). Pysyvä valinta: **Asetukset → Ulkoasuversio → Mestarit · testi**.
3. Tiedotteet: avaa [Toimintakunto ja tiedotteet](https://oisparamia-sys.github.io/painijasivusto/toimintakunto.html#notice-admin) ja kirjaudu nykyisellä ylläpitotunnuksella. Valitse **Uusi tiedote**, täytä suomen otsikko ja sisältö sekä tarvittavat käännökset, tyyppi, kiireellisyys ja kohdistus. Valitse **Esikatsele**.
4. Valitse **Tallenna luonnos**, **Julkaise nyt** tai anna tuleva julkaisuajankohta ja valitse **Ajasta julkaisu**. Aika on laitteen paikallista aikaa, joka kerrotaan lomakkeella. Vanhenemisajan voi jättää tyhjäksi. Vanhan tiedotteen saa muokattavaksi luettelosta. **Poista näkyvistä** lopettaa julkisen näyttämisen ja säilyttää historian. Tiedostoja ei tarvitse ladata tai lähettää GitHubiin.

## Commitit ja tiedostot

Julkiset ohjelmistomuutokset on jo tallennettu ja lähetetty GitHubiin. Käyttäjän ei tarvitse tehdä niille omaa committia.

- Muutospyyntö: [#48](https://github.com/oisparamia-sys/painijasivusto/pull/48). Myös siihen sisältyneet #40 ja #44 merkittiin yhdistetyiksi.
- Päähaaran merge-commit: **a295ec74910bae44c2890f339b544c5615099a5f** — **Julkaise päivityskorjaukset, Mestarit-ulkoasu ja tiedotteet (#48)**.
- Viimeinen ohjelmistokorjaus: **b95c9c5f122b1118d5d3c2d619bdf817be693006** — **Viimeistele vanhojen PWA-välilehtien siirtyminen**. Tiedostot: tools/service-worker-template.js, tools/test-pwa.cjs, tools/browser-tests/pwa-update.spec.cjs, vientityökalun pwa-assets.json ja sw.js sekä tarkistukset/julkaisun-viimeistely-2026-12-07.md.
- Edeltävä viimeistely: **cb8bdc4e** — **Vakauta suostumuksen ajoitus ja ylläpidon istuntojen palautuminen**. Tarkka tiedostoluettelo on raportissa julkaisun-viimeistely-2026-12-07.md. Tiedotteiden, ulkoasun ja suostumuksen aiemmat tiedostoluettelot ovat omissa raporteissaan ja [muutospyynnön koko diffissä](https://github.com/oisparamia-sys/painijasivusto/pull/48/files).
- Tämän loppuraportin tiedostot: tarkistukset/julkisen-version-varmennus-2026-12-07.md ja tarkistukset/julkisen-version-varmennus-2026-12-07.json. Ne tallennetaan ja lähetetään erilliseen dokumentointihaaraan, jotta testattua ohjelmistoversiota ei muuteta raportin vuoksi. Raportticommit lisätään myös alkuperäiseen paikalliseen kansioon eteenpäin siirtymisellä säilyttäen samat keskeneräiset muutokset. Commit-viesti: **Kirjaa julkaisun lopulliset varmennukset**.

Rekisterinpitäjän yhteystiedot ja verkkotunnuksen hankinta jäivät käyttäjän aiemman päätöksen mukaisesti myöhemmäksi. Yksityisen siniseksi muuttuvan näkymän tutkiminen jätettiin käyttäjän pyynnöstä pois.
