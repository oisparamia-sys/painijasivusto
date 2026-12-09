# Profiili alapalkkiin ja viisi käyttövirhettä – 9.12.2026

## Toteutettu

Julkisen alapalkin järjestys on Etusivu, Painija, Kisat, Kalenteri ja Profiili. Vain Seurat-kohta korvattiin. Omat tiedot toimivat Vierailijana ilman käyttäjätiliä. Sivuston oma animaatiopainija on oletuskuvitus; ulkopuolista kuvapalvelua ei käytetä.

Profiilikortti näyttää nykyisen rekisterin yhdistämiset huomioivan suosikkipainijoiden määrän, suosikkiseurat ja lukemattomat suosikkitulokset. Profiili kokoaa suosikit, niiden haun ja poistamisen, ilmoitukset, kiinnostavat tapahtumat, viimeksi katsotut painijat/seurat/kilpailut, seurojen selaamisen, ulkoasun ja kielen, ohjelmistopäivitykset, tilastoluvan, palautteen, tietosuojan, palvelukuvauksen sekä nykyisen suosikkien varmuuskopioinnin ja palauttamisen.

Nykyisiä asetusten elementtejä siirretään Profiiliin näkymän avautuessa ja palautetaan otsakkeen pikakäyttöön muissa näkymissä. Samoja kenttiä ja tapahtumakäsittelijöitä ei kahdenneta. Suosikkien omistaja on edelleen home-settings.js ja ilmoitusten notifications.js. Olemassa olevat tallennukset eivät tarvitse muunnosta. Myös aineistosta poistunut vanha suosikki säilyy laskettuna ja käyttäjän poistettavana; siitä ei tehdä toimimatonta profiilipainiketta.

Oman Profiilin reitti on `#nakyma=account`, jotta painijaprofiilin nykyinen `profile`-tila ja `#painija=`-linkit säilyvät erillisinä. Vanhat `#seura=`-linkit, Seurat-näkymä ja seurahaut säilyvät. Seuraprofiilin voi avata myös tulosrivin tai painijaprofiilin seuranimestä. Nopea siirtyminen tallentaa keskeneräisen hakureitin ennen seuralinkkiä; selaimen Takaisin palauttaa haun ja vierityksen. Omaan Profiiliin palaaminen palauttaa sen vierityksen.

Etusivulta poistettiin pyydetty Tallennetun aineiston kattavuus -kortti ja sen näyttövalinta. Käyttäjän vanha osioasetus säilyy tallennuksessa yhteensopivuutta varten. Profiilien ja ylläpidon kattavuustiedot säilyvät.

## Viisi erikseen ilmoitettua virhettä

| Kohde | Juurisyy ja korjaus | Pysyvä varmistus |
| --- | --- | --- |
| Viimeksi lisättyjen tulosten linkit | Linkki käytti lähdeosoitetta ja vastaanotto vain otsikko/päivä-tunnusta. Vastaanotto hyväksyy nykyisen lähdeosoitteen, sen FIN/ENG-version ja vanhan tunnuksen samaan hyväksyttyyn kilpailuun. | Linkin napsautus, uusi välilehti ja vanhan tunnuksen suora osoite. |
| Kaksi Joulumaapainit-profiilia | Kalenterissa oli kilpailukutsu mutta ei suoraa RingerDB-linkkiä. Yhteinen vastaavuusfunktio yhdistää yksiselitteisen koko nimen, täsmällisen päivävälin ja paikkakunnan; suora lähdeviittaus on ensisijainen. Moniselitteisiä tai ristiriitaisia viittauksia ei yhdistetä. Sama funktio toimii SQLite-suhteissa ja Kisat-luettelossa. | Yksiselitteinen yhdistäminen, moniselitteinen tapaus ja ristiriitaiset lähdelinkit; vanha tunnus avaa tuloksia sisältävän profiilin. |
| Seurainfon kalenteriaika | Vienti osasi vain koko päivän tapahtuman. Kalenteriin lisättiin jo vahvistetun kuvauksen täsmällisestä päivämäärästä ja kellosta johdettu `startTime`, `timeZone` ja lähdenäyttö. Automaattinen päättely rajattiin liiton Teams-kokouksiin; ulkomaisille tai paikan päällä pidettäville tapahtumille ei oleteta Suomen aikavyöhykettä. Tuonnin skeema ja tarkistukset tukevat erikseen vahvistettuja kellonaikoja myös jatkossa. | UTC-vienti, kesä/talviaika, puuttuva ja virheellinen loppuaika, epäselvä/olematon kesäaikasiirtymän kellonaika ja oikean tapahtuman lataus. |
| Peräkkäiset tyhjät haut | Vaihtoehdot päivittyivät vain tyhjän tilan näkyvyyden muuttuessa. Valmistunut tuloshaku ilmoittaa nyt vaihtoehtojen päivittämisestä jokaisella kierroksella. | Tahir → Arvi -haku, molemmissa nolla tulosta; vanhat ehdotukset poistuvat. |
| Helsinki Openin ikävaroitus | Julkinen lataaja ja paikallinen lukurajapinta muuttivat onnistuneen vanhemman aineiston iän perusteella virhetilaan. Ikä ei enää merkitse epäonnistumista. Oikeat lähde- ja välimuistivirheet säilyvät näkyvinä; onnistunut tarkistusaika näytetään edelleen. Päivitysajastuksia ei muutettu. | Kaksi tuntia vanha onnistunut julkinen aineisto, vanha paikallinen luettelo/ottelukuva ja erikseen todellinen stale-virhe. |

Joulumaapainien aiempi kalenteripohjainen tunnus `eecc1bb9877347b2d2807c64` ohjautuu tunnukseen `abb0f2ce4a428bfbca21d18f`. Kalenteritapahtumaa ei poistettu. Kilpailukutsu, kalenterilähde ja hyväksytyt tulokset ovat samassa profiilissa.

Seurainfon `painiliitto-21523-0r` lähteessä jo talletettu vahvistus on **9.12.2026 klo 19:30**. Aineistossa säilyy alkuperäinen tarkistusaika. Virallinen sivu suojautui uuden verkkotarkistuksen aikana, eikä suojausta kierretty tai tarkistusaikaa väitetty uudeksi. Aiemmin vahvistettu kuvaus ja sen lähdeosoite säilyvät. ICS käyttää kyseisen päivän **17:30 UTC** -alkua. Loppuaikaa ei lisätä. Aidot koko päivän tapahtumat käyttävät edelleen DATE-muotoa. Vientimuoto perustuu [RFC 5545:n](https://www.rfc-editor.org/rfc/rfc5545) UTC DATE-TIME -esitykseen.

## Aineiston säilyminen ja vienti

`data.js` ja `ottelut-data.js` säilyivät tavuntarkasti muuttumattomina ennen/jälkeen-tarkistussummien perusteella. Kaikki 173 kalenteritunnusta säilyivät; vain Seurainfon aloitusajan kolme metatietokenttää lisättiin. Alkuperäisiä nimiä, sijoituksia, tulostunnuksia, painijatunnuksia tai otteluita ei korjattu arvaamalla.

Täydennys muodostettiin työkalulla `tools/enrich-calendar-times.cjs`, joka käyttää nykyistä lukitusta ja atomista tallennusta. Yhteinen SQLite ja julkiset aineistot muodostettiin nykyisillä `tools/shared-database.py build`- ja `tools/export-bouts.cjs`-työkaluilla. Kisat-vienti käyttää samaa hyväksyttyä tietokantaa. Julkisia ottelutiedostoja ei käsin muokattu. Tietokannan eheys- ja viitetarkistukset läpäistiin.

Ohjelmistopaketti muodostettiin `tools/export-pwa.cjs`-työkalulla. Muuttuneiden ohjelmatiedostojen URL-versiot nostettiin, jotta tavallinen selainvälimuisti ei sekoita vanhaa ja uutta käyttöliittymää. Uudet Profiili-tiedostot ja tietosuojasivun paikallinen tyhjennystoiminto sisältyvät offline-pakettiin. Ohjelmisto-, tulos- ja kalenteripäivitykset säilyvät erillisinä.

## Paikallinen tallennus ja tietosuoja

- Nykyiset `paini-home-v1`, `paini-notifications-v1`, kieli-, ulkoasu- ja tilastolupavalinnat säilyvät nykyisillä omistajillaan.
- `paini-recent-v1` laajeni seuraprofiileihin ja kilpailun lähdelinkkeihin, enintään kymmenen kohdetta.
- Uusi `paini-interests-v1` sisältää enintään sata tapahtuman otsikkoa ja paikallista reittiä. Sitä ei lähetetä palvelimelle.
- Kiinnostavat tapahtumat ja viimeksi katsotut kuvataan tietosuojasivulla ja poistuvat nykyisellä selaimen tietojen tyhjennystoiminnolla. Suosikkivarmuuskopio säilyttää nykyisen yhteensopivan version 1 ja yhdistää tuonnin korvaamatta vanhoja suosikkeja.
- Tilastoluvan käsittely, kieltäytyminen, peruminen toisessa välilehdessä ja DNT/GPC säilyvät. Oman Profiilin käyntiä ei yhdistetä painijaprofiilien laskuriin eikä uutta verkkolaskuria tai tietokantaoikeutta perustettu.
- Rekisterinpitäjän yhteystietoja tai verkkotunnusta ei keksitty. Ne ovat edelleen käyttäjän erikseen myöhemmäksi jättämiä asioita.

## Tulevien käyttäjätilien suunnitelma – ei toteutettu tässä

Nykyinen vierailijanäkymä toimii esityskerroksena. Paikalliset suosikit, ilmoitukset ja ulkoasu pysyvät nykyisissä moduuleissa. Tuleva tilitietojen tarjoaja voidaan liittää niiden eteen versionhallittuna rajapintana: identiteetti/kuva, asetusten lukeminen ja kirjoittaminen sekä muutoksista ilmoittaminen. Nykyisiä painija- ja tulostunnuksia ei vaihdeta käyttäjätilin tunnuksiksi.

Salasanaton sähköpostitunnistautuminen, tilin nimi/kuva ja laitteiden synkronointi toteutetaan vasta erillisestä pyynnöstä. Ensimmäinen synkronointi yhdistää käyttäjän valitsemalla tavalla vanhat paikalliset ja palvelimen suosikit; sitä ei tehdä hiljaisesti paikallisten päälle. Muutokset tarvitsevat tilikohtaiset oikeudet, revision, toistettavien pyyntöjen tunnisteet ja poistojen merkinnät, jotta offline-laitteen vanha suosikki ei herää takaisin.

Oman painijaprofiilin liittäminen tarvitsee erikseen vahvistetun omistajuusmenettelyn. Pelkkä nimi, suosikkitähti tai sama sähköposti ei anna oikeutta painijan kilpailutietoihin. Saavutukset, pokaalit ja tilastot johdetaan vasta hyväksytystä painijaliitoksesta ja hyväksytystä aineistosta; Vierailijalle ei näytetä keksittyjä saavutuksia.

Laitteiden hallinta ja tilin poistaminen edellyttävät palvelimen istuntojen perumista ja erillistä tiedon säilytysratkaisua. Ylläpitopaneeli näytetään vasta palvelimen varmistaman ylläpito-oikeuden perusteella; paikallinen asetus ei anna oikeuksia. Nykyinen palautteen ja tiedotteiden ylläpito ei muutu. Sama rajapinta voidaan myöhemmin ottaa iOS- ja Android-sovelluksiin ilman toista suosikkimallia.

## Testit

- **218 JavaScript-testiä hyväksyttiin** lopullisen ohjelmistopaketin muodostamisen jälkeen.
- **106 Python-testiä / 13 tiedostoa hyväksyttiin**, mukana yhteinen tietokanta, tuonnit, kalenteri, lähdeviittaukset ja automaattihaku.
- **495 selaintestiä hyväksyttiin** Chromium/Android-, WebKit/iPhone- ja 320 pikselin Chromium-profiileissa. Profiilin oma matriisi kattaa myös 390, 768 ja 1280 pikseliä, viisi ulkoasua ja suomen, englannin sekä ruotsin. Näkymä ja sen kuvakkeet tarkistettiin myös kuvista.
- Viimeisen URL-version ja offline-paketin päivityksen jälkeen **72 PWA-, monen välilehden päivitys- ja suostumustestiä hyväksyttiin uudelleen** kaikilla kolmella selaintyypillä. Todellinen testipalvelin pysäytettiin: kiinnostava tapahtuma säilyi uudelleenlatauksissa ja tietosuojasivun tyhjennys poisti tiedot myös offline-tilassa. Päivityksen yhden, kahden ja viiden välilehden testit, Myöhemmin, peräkkäiset julkaisut ja virheistä palautuminen säilyvät.
- Kehityskierroksella löytynyt uuden seuralinkin paluuvirhe korjattiin ennen hyväksyttyä 495 testin kierrosta. Vanhat testit muutettiin kulkemaan oikean uuden Profiili → Selaa seuroja -reitin kautta; niiden toimintavarmistus säilyi. Testien määräaikoja, uudelleenyrityksiä tai failOnFlaky-vaatimusta ei lievennetty.
- Kyse on automaattisista selainten laiteprofiileista ja todellisista Service Worker -kokeista. Erillistä fyysistä iPhonea tai Android-laitetta ei kytketty minille tämän työn aikana.

Ensimmäisessä GitHub-ajossa 48258582028 hyväksyttiin 494 testiä. Yksi kuvavarmistus pysähtyi testiin jääneeseen Macin `/private/tmp`-polkuun, jota Linuxissa ei ole. Kuvien polku vaihdettiin Playwrightin `test.info().outputPath`-tuloshakemistoon. Tuotanto-ohjelmiston tiedostot ja ohjelmistoversion tarkistussumma eivät muuttuneet tässä korjauksessa. Pakollinen koko tarkistus ajetaan uudelleen.

Kellonajan johtaminen rajattiin lopuksi liiton Teams-kokouksiin; ulkomaisiin ja paikan päällä pidettäviin tapahtumiin ei oleteta Suomen aikavyöhykettä. Rajauksen jälkeen 218 JavaScript-testiä ja 42 kalenteri-/kilpailusivun selaintestiä hyväksyttiin.

Pakollinen GitHubin koko `mobile`-tarkistus ja päähaaran testit sekä Pages-julkaisu suoritetaan suojatulla muutospyynnöllä. Lopulliset ajot ja julkaisutila kirjataan sen kuvaukseen, jotta raportin jälkeinen julkaisu on todennettavissa ilman uutta pelkkien raporttien julkaisukierrosta.

## Commit-tiedostot ja viesti

Viesti: **Lisää Profiili alapalkkiin ja korjaa kilpailujen käyttövirheet**.

Tarkka polkulista on tämän raportin JSON-versiossa. Mukana ovat vain käyttöliittymän, reitityksen, nykyisten moduulien, kalenteriajan ja kilpailuvastaavuuden muutokset, niiden työkalulla muodostetut jakelutiedostot sekä testit ja raportit. Käyttäjän alkuperäisen kansion kahdeksaa keskeneräistä muutosta ei oteta mukaan.

Suunnitelma kirjattiin työn alussa suunnitelmat-kansioon. Valmis tehtäväkohtainen suunnitelma arkistoidaan alla käyttäjän aiemman kirjauskäytännön mukaan; kansio ja jatkuva kirjausohje säilyvät.

## Alkuperäinen suunnitelmakirjaus

````markdown
# Profiili alapalkkiin

Prioriteetti P1. Kirjattu ja päivitetty 9.12.2026. Tila: Työn alla.

Korvataan julkisen alapalkin Seurat-kohde Profiililla; muut alapalkin kohteet ja vanhat seurareitit säilyvät. Profiili toimii paikallisesti Vierailijana ilman kirjautumista. Käytetään nykyistä animaatiopainijan kuvitusta ja nykyisiä suosikki-, ilmoitus-, asetusten, tilastoluvan, palautteen, tietosuojan ja varmuuskopioinnin toteutuksia. Kootaan niiden käyttö Profiiliin, lisätään kiinnostavat kilpailut ja seuraprofiilit viimeksi katsottuihin. Ei rinnakkaista suosikki- tai käyttäjätilijärjestelmää. Säilytetään selaimen tallennukset ja offline-käyttö.

Profiilikortti näyttää suosikkipainijoiden ja seurojen määrät sekä lukemattomat ilmoitukset. Mukana Selaa seuroja, henkilökohtaiset listat, ulkoasu/kieli, päivitykset, palaute, palvelun tiedot ja varmuuskopiointi. Etusivun Tallennetun aineiston kattavuus -kortti poistetaan käyttäjän 9.12. lisäpyynnön mukaisesti; ylläpidon tiedot säilyvät.

Reittinimi account erottaa oman Profiilin nykyisestä painijaprofiilin profile-tilasta. Tuleva käyttäjätilirajapinta suunnitellaan, mutta sähköpostikirjautumista, synkronointia, omistajuusväitteitä, saavutuksia, laitehallintaa, tilin poistamista tai ylläpitäjätunnusten muutoksia ei toteuteta nyt. Nykyiset laitekohtaiset tiedot eivät saa kadota myöhemmässä siirrossa.

Testataan viisi ulkoasua, kolme kieltä, puhelin/tabletti/tietokone, suorat ja vanhat seuraprofiililinkit, paluu ja vieritys, suosikit/varmuuskopiot, ilmoitukset, offline ja PWA-päivitys. Tulokset ja tulevan tilirajapinnan rajaus tarkistukset-kansioon. Julkaisu suojatulla muutospyynnöllä ja pakollisten testien jälkeen.

## Samassa työssä 9.12. pyydetyt korjaukset

1. Viimeksi lisättyjen kilpailujen lähdeosoitelinkit ja vanhat kilpailutunnukset avaavat saman hyväksytyn kilpailun myös uudessa välilehdessä.
2. Samanniminen ja yksiselitteisesti saman päivän/paikkakunnan kalenteritapahtuma liittyy hyväksyttyyn kilpailuun; ristiriitaisia tai moniselitteisiä viittauksia ei yhdistetä. Vanha kalenteripohjainen kilpailutunnus säilyy aliaksena.
3. Vahvistetun kalenterikuvauksen täsmällinen aloitusaika ja aikavyöhyke säilyvät aineistossa ja ICS-viennissä. Päättymisaikaa ei päätellä. Koko päivän tapahtumat säilyvät koko päivän tapahtumina.
4. Vaihtoehtoiset hakuehdotukset päivittyvät jokaisesta valmistuneesta tuloshausta, myös kahden tyhjän haun välillä.
5. Kisat-aineiston yli tunnin ikä ei tarkoita lähdehaun virhettä. Näytetään onnistunut tarkistusaika; virhetila varataan oikealle epäonnistumiselle ja säilytetään välimuistin varoitukset.

````
