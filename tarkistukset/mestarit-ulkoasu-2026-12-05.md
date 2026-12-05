# Mestarit-testiulkoasu – tarkistus 5.12.2026

## Toteutettu muutos

Viides ulkoasuvalinta **Mestarit · testi**, URL-parametri **ilme=mestarit**. Nykyinen oletus ja muut neljä vaihtoehtoa säilyvät. Uusi valinta käyttää samoja näkymiä ja samaa aineistoa; mitään rinnakkaista hakua, tunnisterekisteriä tai tietokantaa ei luotu.

Kuvitettu etusivu, sinikultaisten reittikorttien rakenne, urheilulliset pyöristetyt otsikot, kolmiulotteisia materiaaleja käyttävä alkuperäinen SVG-kuvakejärjestelmä, kilpailujen ja kalenterin areenapäät, yhtenäiset lomakkeet/hakuehdotukset/suodattimet/dialogit/ilmoitukset/virhetilat. Alapalkin järjestys ja toiminnot säilyvät: Etusivu, Painija, Kisat, Kalenteri, Seurat.

Käyttäjän tarkennuksen jälkeen realistinen hahmoluonnos hylättiin. Uudessa ilmeessä on vain selvästi kuvitteellinen animaatiopainija, tyhjä kuvitettu areena ja neutraali profiilikuvake. Alkuperäisten muiden ulkoasujen kuvat säilyvät. Kuvien generointikehotteet, alkuperä ja optimointi: assets/champions/ALKUPERA.txt. Sisäänrakennettu kuvageneraattori; ei erillistä API-palvelua, lisäavainta tai grafiikkakirjastoa. Uudet kuvat on tallennettu projektiin, ei pelkästään generointipalvelun tiedostopolkuun.

Etusivun Tuloshaku ja Avaa otteluhaku yhdistettiin uudessa testiulkoasussa **Painija**-kortiksi. Kortti kutsuu olemassa olevaa alapalkin Painija-valikkoa. Molemmat haut säilyvät saman valikon sisällä. Etusivun yleishaku, suosikit, uudet tulokset, viimeksi katsotut ja mukautukset säilyvät.

Painijaprofiilin yleiskatsaus/tulokset/historia jakavat nykyiset DOM-elementit ja laskennan. Kilpailujen ja sijoitusten määrät lasketaan nykyisellä renderProfile-funktiolla. Pokaalit ovat 1./2./3. sijojen kuvitusta; uusia mestaruuksia, henkilötietoja, ikää tai maata ei päätellä. Vuosi- ja lajittelurajaukset, suosikkitähti, palautelinkki, jakolinkki, nimihistoria ja kuvaajat toimivat samoilla tunnisteilla kuin aiemmin. Valittu profiilivälilehti on mukana nykyisessä aineisto-/sovelluspäivityksen tilantallennuksessa.

Tarpeettomia opastuslauseita poistettiin Painija-valikosta, etusivun mukautuksista, seuraluettelosta, kalenterin otsikon alta ja profiilin vuosirajauksen selitteestä. Vuosirajauksen tosiasiallinen tila, osittaisuudet, lähteet, ajantasaisuus, virheet, tietosuojatekstit ja lataustilat säilytettiin. Ylläpidon käyttöliittymään tai käyttöoikeuksiin ei tehty muutoksia. Tietosuojasivulle lisättiin vain uuden ilmeen tyylit ja valinta.

Paikallisen esikatselupalvelimen /api/kisat vastaa nyt täsmällisesti 404, koska se ei tarjoa live-palvelua. Tällöin olemassa oleva asiakas käyttää samaa tarkistettua staattista Kisat-vientiä kuin GitHub Pages. Muut API- ja tiedostorajoitukset säilyvät. Paikallinen sallittujen resurssien lista sisältää täsmällisesti kaksi uutta ulkoasutiedostoa.

PWA-kuori muodostettiin työkalulla uudelleen. Uusi CSS, esityskoodi ja neljä pakattua kuvatiedostoa kuuluvat tarkistussummilla suojattuun offline-kuoreen. Vanhojen välilehtien päivitysmekanismia ei muutettu. data.js, ottelut-data.js ja varsinaiset kilpailu-/kalenteriaineistot säilyivät muokkaamatta tässä tehtävässä.

## Testit

- 210 JavaScript-testiä hyväksyttiin lopullisen koodimuutoksen jälkeen.
- Paikallisten tiedostorajojen ja HTTP-suojauksen kaikki 3 Python-testiä hyväksyttiin. Ensimmäinen yritys ei saanut avata koepalvelinta ympäristön rajoituksen vuoksi; luvallisessa testiajossa kaikki onnistuivat.
- Ensimmäinen koko sivuston 378 selaintestin kierros onnistui ilman uusintayrityksiä. Myös käyttäjän viimeisen Painija-korttimuutoksen, välilehden tilanpalautuksen ja viimeistelyn jälkeinen lopullinen koko kierros onnistui: 378/378, ei uusintoja, 5,5 minuuttia.
- Kohdistetut 21 uuden ilmeen/PWA:n selaintapausta onnistuivat kolmella profiililla: Androidia vastaava Chromium, iPhonea vastaava WebKit ja 320 pikselin Chromium. Näihin kuuluu oikean testipalvelimen pysäyttäminen ja uuden ilmeen, kuvan sekä tuloshaun avaaminen offline-tilassa.
- Uuden ilmeen omat tapaukset vertaavat profiilin 1./2./3. sijojen lukuja oikeaan tuloslistaan; säilyttävät suosikin ulkoasun vaihdossa ja uudelleenlatauksessa; kokeilevat näppäimistöllä toimivat profiilivälilehdet, vuoden vaihdon, tilan palautuksen, fuzzy-ehdotukset, kaikki päänäkymät, dialogit, kielivalinnat, vaakakoon, 320 pikselin näkymän ja 125 % juuritekstikoon. Vähennetty liike on mukana.
- Kuvakaappauksista löytyneet ja korjatut asetteluristiriidat: vanha puhelinsääntö nosti reittikortit pystysarakkeiksi, vanha profiilin ID-sääntö rikkoi kuuden sarakkeen tilastoruudukon, ja 320 pikselin WebKitissä etusivun negatiivinen marginaali oli 4 pikseliä liian suuri. Myös keltaisella painikkeella erottuva hakukuvake ja kilpailuvälilehtien tumma valintateksti korjattiin.
- PWA:n muodostetun kuoren tarkistus, JavaScriptin syntaksi ja koko diff-tarkistus tehtiin. Julkaisuvalmistelu hyväksyi kaikki 75 offline-kuoren resurssia; julkiseen pakettiin tuli 16 689 sallittua tiedostoa ja tarkistusraportit/kehityssuunnitelmat jäivät pois. Tilapäinen koepaketti poistettiin tarkistuksen jälkeen.
- Fyysisiä iPhone-/Android-laitteita ei käytetty. Selaimet emuloivat laitteiden näyttökokoa ja kosketuskäyttöä. Nämä tarkistukset eivät ole täydellinen WCAG-sertifiointi tai verkon kuormitustesti.

## Vertailukuvat

39 todellista selainkuvaa hakemistossa **tarkistukset/mestarit-kuvat-2026-12-05/**. Luettelo: index.json. Näyttökoot 320×740, 390×844, 768×1024 ja 1280×900. Kuvat sisältävät etusivun, tuloshaun, ottelut, Kisat, kilpailuprofiilin, kalenterin, tapahtumadialogin, seurat, seuraprofiilin, painijaprofiilin kolme välilehteä, suosikit, ilmoitukset, asetukset ja tietosuojasivun. Kuvissa käytetään oikeaa olemassa olevaa aineistoa. Palaute- tai tilastopalveluun ei lähetetty koetietoja.

Kuvat voi muodostaa uudelleen työkalulla tools/capture-champions.cjs. Työkalu sallii vain paikallisen esikatselun; se ei käytä kirjautumisia tai lähetä palautetta. Valokuvaa muistuttavaa hylättyä luonnosta ei tallennettu projektiin.

## Commitin tiedostot ja viesti

Viesti: **Lisää Mestarit-testiulkoasu ja yhteinen Painija-hakukortti**.

- appearance.js
- champions.css
- champions.js
- home-settings.js
- index.html
- script.js
- tietosuoja.html
- translations.js
- pwa-assets.json
- sw.js
- tools/export-pwa.cjs
- tools/local-http.py
- tools/dev-server.py
- tools/test-appearance.cjs
- tools/browser-tests/champions.spec.cjs
- tools/browser-tests/pwa.spec.cjs
- tools/capture-champions.cjs
- assets/champions/ALKUPERA.txt
- assets/champions/wrestler-800.jpg
- assets/champions/wrestler-1536.jpg
- assets/champions/arena-800.jpg
- assets/champions/arena-1536.jpg
- suunnitelmat/mestarit-ulkoasu-2026-12-05.md
- tarkistukset/mestarit-ulkoasu-2026-12-05.md
- tarkistukset/mestarit-kuvat-2026-12-05/index.json ja 39 vertailukuvaa

## Julkaisu

Toteutunut GitHub-testien ja julkaisun tulos kirjataan alle. Oletusilme ei vaihdu.

## Suoran esikatselulinkin sivunvaihto

Erillinen tietosuojasivu ei aiemmin säilyttänyt pelkällä URL-parametrilla avattua testiulkoasua, koska esikatselulinkki ei tarkoituksella kirjoita selaimen pysyvää ulkoasuvalintaa. Uusi valinta välittää parametrin erillisten julkisten sivujen keskinäisiin linkkeihin. Muihin osoitteisiin tai tallennettuun mieltymykseen ei kosketa. Uusi regressio avaa tietosuojasivun ja palaa etusivulle samalla ilmeellä sekä tarkistaa, että pysyvä ulkoasuvalinta säilyy tyhjänä.

Korjauksen jälkeen kaikki 210 JavaScript-testiä ja 87 kohdistettua selaintestiä hyväksyttiin ilman uusintoja. Kierros kattaa uuden ilmeen, sivunvaihdon, mobiilinavigoinnin, kaikki vanhat ulkoasut, manuaalisen päivitystarkistuksen ja offline-toiminnot. Koko GitHub-sarja sisältää uuden kolmen selainprofiilin regression myötä 381 tapausta.

Ensimmäinen commit: c5a0fd5e2cd332ec275ac0bc7d8ace6e3184a52c, Lisää Mestarit-testiulkoasu ja yhteinen Painija-hakukortti. Sivunvaihtokorjauksen commitviesti: Säilytä Mestarit-esikatselu julkisten sivujen välillä. Sen tiedostot: appearance.js, pwa-assets.json, sw.js, tools/browser-tests/champions.spec.cjs ja tämä raportti.

## Lopullinen yhdistetty paikallinen tarkistus

Päähaaran kriittinen aineiston palautumiskorjaus 4351ad3f yhdistettiin tähän kehityshaaraan normaalilla merge-commitilla b858738e. Generoidut PWA-tiedostot muodostettiin uudelleen; molempien muutosten käännökset säilytettiin.

Yhdistetty versio läpäisi kaikki 212 JavaScript-testiä, kaikki 411 selaintestiä ilman uusintoja (6,1 minuuttia) ja kaikki kolme paikallisen palvelimen suojaustestiä. Lisäksi suostumuskortin erillinen yhteensopivuuskierros läpäisi 108 PWA-, kalenteri- ja mobiilitestiä. Suostumuskortin 27 kohdistettua regressiota ja 15 kuvakaappausta kattavat kaikki viisi ulkoasua. Koekäyttö ei lähettänyt tuotantoon tilastorivejä.

GitHubin tämän yhdistetyn version pakolliset tarkistukset ja julkaisu varmistetaan ennen muutospyynnön yhdistämistä. Aineiston korjaus julkaistaan ja tarkistetaan ensin erikseen. Tämän toteutusvaiheen commitit: c5a0fd5e, 272c88a6, fa1ae1e2 ja b858738e. Aiemmat keskeneräiset käyttäjän tiedostot eivät kuulu näihin muutoksiin.
