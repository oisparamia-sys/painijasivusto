# Julkaisuvalmiuden varmistus 22.12.2026

Käyttäjän lista käsiteltiin tarkistettavina riskeinä, ei valmiiksi todettuina virheinä. Täsmälliset luvut, mittausolosuhteet ja kaikkien 19 odottavan ehdotuksen rivimuutokset ovat saman nimisessä JSON-raportissa. Hyväksyttyjä kilpailutietoja tai ylläpidon oikeuksia ei muutettu tässä tarkistuksessa. Tietosuojaselostetta ei viimeistelty käyttäjän myöhemmäksi jättämän päätöksen vastaisesti.

## Toteutetut korjaukset

1. **P1, palautus aidolla lähdearkistolla:** palautustyökalu linkitti lähdearkiston väliaikaisen palautuskansion ulkopuolelle. Tietokannan turvaraja hylkäsi linkin oikein. Vanha testi käytti tyhjää lähdehistoriaa eikä paljastanut tätä. Uusi ei-tyhjää arkistoa käyttävä regressiotesti epäonnistui vanhalla toteutuksella. Palautus tekee nyt yksityisen tavallisen tiedostokopion. Arkiston polku- ja tarkistussummasuoja säilyy.
2. **P1, puutteellinen otteluhaku:** sivukohtainen verkkovirhe saattoi näyttää aiemmat ottelut poistuneina ja muodostaa harhaanjohtavan poistoehdotuksen. Latausvirheille lisättiin koneellinen fetch-error-tyyppi. Jos tällainen haku muuttaisi tai poistaisi hyväksyttyjä otteluita, vanha aineisto säilyy eikä muutosehdotusta synny. Raportti säilyttää virhesivujen osoitteet. Täydellisestä lähteestä vahvistettu tulosmuutos menee edelleen hyväksyntään. Myös vanhan, aikakatkaisuja sisältävän ottelupoisto-/tulosmuutosehdotuksen hyväksyminen estyy sekä ylläpidon näkyvällä varoituksella ja lukitulla Hyväksy-painikkeella että samasta jaetusta tarkistuksesta palvelintyökalussa; sen voi edelleen hylätä. Mitään vanhaa ehdotusta ei hyväksytty eikä poistettu tästä tarkistuksesta.
3. **P2, suurennettu teksti:** alapalkin tekstit eivät rivittyneet, koska kalenterin yhteinen tyylisääntö pakotti ne yhdelle riville. Lisäksi tuloshaun Seuraava-painike saattoi ylittyä iPhonella. Tekstit rivittyvät nyt, ja alapalkin todellinen korkeus varataan sisällön alle ResizeObserverilla. Suljetun asetusvalikon sisältö piilotetaan myös nimenomaisella CSS-säännöllä WebKitin taittoa varten. Taulukon otsikoita tai sisältöä ei poistettu. Alkuperäiset release-readiness-testit säilyvät; uudet tarkistukset ovat erillisessä prelaunch-accessibility.spec.cjs-tiedostossa.

## P1-tarkistukset

| Kohde | Tulos |
| --- | --- |
| Ylläpidon tietoturva | Supabase terve. Yksityisten palaute-/tiedotetaulujen RLS käytössä; anon- ja authenticated-rooleilla ei suoria luku- tai kirjoitusoikeuksia. Tavallisen, ylläpitäjiin kuulumattoman kirjautuneen käyttäjän palaute- ja tiedotehallinnan RPC-kutsut hylättiin palvelimella. Kokeilu oli peruttava SQL-transaktio, ei tuotantoon lähetetty palaute tai tiedote. |
| Tietokannan palautus | Koko oikealla hyväksytyllä aineistolla tehty harjoitus onnistui vain väliaikaisessa kopiossa: 354 kilpailua, 41 244 sijoitusta, 58 183 ottelua, koko painijarekisteri ja kaikki kentät/tunnisteet samat. SQLite integrity_check=ok, foreign_key_check=0. Kaikki 42 tulososaa ja manifestin tarkistussummat täsmäsivät. Kaikki 18 878 lähdeversiota säilyivät samalla koko taulun tarkistussummalla, myös 999 Kisat-lähdeversiota, jotka eivät kuulu erillisen lähdehistorian 17 879 riviin. Alkuperäisen projektin aineistot, arkisto ja päätökset pysyivät samoina. |
| Automaattihaun virheet | Verkkokatkon, osittaisen sivuhaun, virheellisen viittauksen ja kirjoituskatkoksen suojat testattu. Vanhat ottelut säilyvät. Täydellinen oikea tulosmuutos tarvitsee edelleen hyväksynnän. Edellisen korjauserän vanhentuneen päähaaran ja GitHubin rajattujen uusintojen suojat säilyvät. |
| Aineiston käyttöoikeudet | **Avoin:** projektista ei löytynyt vahvistettua kirjallista uudelleenjulkaisu-/keruulupaa. RingerDB:n [palveluntarjoaja](https://www.ringerdb.de/en/Info/Impressum.aspx) ja [yhteydenottoreitti](https://www.ringerdb.de/en/Info/Kontakt.aspx) tarkistettiin. Julkinen tulossivu ei yksin ole lupa arkistoida ja uudelleenjulkaista kaikkea aineistoa. Aiemman 12.12. raportin lupapyyntöluonnos ja rajausvaihtoehdot ovat edelleen käytettävissä; viestejä ei lähetetty. |
| Julkaisuvarmistus | Korjaukset viedään normaaliin suojattuun muutospyyntöön ja päähaaran täydellisiin testeihin. Työn lopullinen valmistumisilmoitus edellyttää Pages-julkaisua ja oikean julkisen sivun tarkistusta; tämä paikallinen raportti ei yksin todista julkaisemista. |

**Julkisen aineiston raja:** yksityiset Supabase-palautteet ja kirjautumistiedot eivät kuulu Pages-pakettiin. Hyväksytty kilpailuaineisto, yhteinen SQLite, lähdearkisto ja indeksoidut palautusversiot ovat nykyisen sivuston ja julkisen Git-repositorion kautta saatavilla. Ylläpidon kirjautuminen ei tee näitä julkisia kilpailutiedostoja yksityisiksi. Alaikäisten tiedot ja loukkaantumiseen viittaavien voittotapojen esittäminen sekä lähdearkiston avoimuus tarvitsevat edelleen vahvistetun julkaisurajauksen; niitä ei muutettu huomaamatta.

## P2-tarkistukset

| Kohde | Tulos ja rajaus |
| --- | --- |
| Ylläpitäjän kaksivaiheinen kirjautuminen | **Kesken:** sivuston Supabase Auth -käyttäjille ei ole rekisteröity toista tekijää. Tämä on eri asia kuin Supabasen hallintatilin oma kaksivaiheinen kirjautuminen. Käyttöönotto tarvitsee ylläpitäjän oman todentajasovelluksen, kirjautumisen tukeman vahvistusvaiheen ja palvelinpuolen vaatimuksen. Nykyistä ylläpitäjää ei lukittu ulos. Kysytty todentajasovelluksen saatavuus. [Supabasen TOTP-ohje](https://supabase.com/docs/guides/auth/auth-mfa/totp). |
| Palautelomakkeen suojaus | Palvelin validoi tyypin/pituuden, sarjoittaa kiintiön lukolla ja estää saman lähetystunnisteen kaksinkertaisen tallennuksen. **Todettu jatkopuute:** raja 30 lähetystä / 5 min on yhteinen, joten yksi lähettäjä voi käyttää kiintiön. Luotettava lähettäjäkohtainen suoja tarvitsee hyväksytyn roskapostisuojan tai palvelinpuolen tunnistustavan. Pelkkää selainrajoitusta ei esitetä turvaksi suoria kutsuja vastaan. IP-tietojen keruuta, uutta käyttäjätilijärjestelmää tai kolmatta palvelua ei lisätty ilman tätä päätöstä. |
| Kaksoisprofiilit | Koko rekisterin validointi ja nykyinen namePlan: ei yhdistämättä jääneitä automaattisia nimiryhmiä eikä siivottavia numeronimiä. Yksi samannimisten ryhmä on tarkoituksella erotettu. Erottaminen säilyy myös kolmannen profiilin kautta, eikä uusia tunnuksia luotu. Tämä ei todista kaikkien eri tavalla kirjoitettujen henkilöiden olevan eri ihmisiä. |
| Lähderistiriidat | 19 odottavaa ehdotusta käytiin läpi. 13 otteluehdotuksen taustalla on epäonnistuneita sivulatauksia; uudet suojat estävät niiden käyttämisen poiston/tulosmuutoksen todisteena. Muut joukossa olevat sijoitus-, painimuoto- ja henkilötunnistusristiriidat eivät ole pelkkää esitystavan vaihtelua. Käyttäjän hyväksyntä säilyy tarpeellisena. Täydellinen erittely JSONissa; mitään epävarmaa tulosta ei hyväksytty. |
| PWA | Edellisen korjauserän 144 + 36 + 9 paikallista toistotestiä, mukaan lukien useat välilehdet, Myöhemmin, päivityksen epäonnistuminen, asetusten säilyminen ja offline. iPhone/WebKit, Android/Chromium ja pieni Chromium ovat selainympäristöjä, eivät fyysisiä puhelimia. Oikeiden puhelinten loppukoe tarvitsee laitteet. |
| Suorituskyky | Julkinen GitHub Pages, kylmä selainvälimuisti, 1,6 Mbit/s lataus, 0,75 Mbit/s lähetys, 150 ms viive, CPU 6×: HTML 2,7 s; suurin Helsinki Open -sijoitusnäkymä (468 sijoitusta) 15,7 s; jo ladatun aineiston suurin painijaprofiili (104 sijoitusta) 0,51 s. Mitattuun näkymään mennessä siirtyi noin 1,96 MB; tämä ei ole koko offline-välimuistin koko. Yksi hallittu mittaus, ei fyysisen puhelimen takuu. Paikallisen pakkaamattoman palvelimen 22 MB / 125 s on vertailuarvo, ei julkisen sivun tulos. Mittaus toistettavissa tools/measure-slow-network.cjs-työkalulla. |
| Saavutettavuus | Kaksinkertainen tekstikoko seitsemässä pää-/hakunäkymässä, kaikki viisi ulkoasua ja kolme kieltä: alapalkin nimet ja sivun leveys tarkistettu Android-, iPhone- ja 320 px -ympäristöissä. Näppäimistö ja saavutettavat nimet tarkistettu; WebKit käyttää Safarin luontaista Option-Tab-siirtymää kaikkien ohjainten välillä. Tämä ei korvaa oikeaa VoiceOver-/TalkBack-koetta. |
| Suorat linkit | Painija- ja kilpailulinkit suoraan avattuina, uudelleenlataus, profiiliin siirtyminen, Takaisin sekä uusi välilehti tarkistettu kolmella selainympäristöllä. Vanhat reititys-, suodatin- ja virheellisten osoitteiden regressiot säilyvät täydessä kokoelmassa. |

## Testit

- 254/254 Node-testiä, ei ohituksia.
- 78/78 toiminnallista puhelin-, julkaisuvalmius- ja offline-koetta sekä 21/21 ylläpidon muutoslista-/hyväksyntäkoetta onnistui ilman uusintayrityksiä.
- 9/9 uutta selainkoetta kolmella selainmoottorin/laitteen kokoonpanolla, retries=0. Olemassa olevia julkaisuvalmiustestejä ei korvattu.
- 16 ottelukeruun, 17 lähdevertailun, 3 yhteisen putken, 2 välimuistin ja 3 paikallisen suojauksen Python-testiä onnistui. Ottelukeruun ja lähdevertailun testit lisättiin myös pakolliseen mobile-työnkulkuun.
- Palautus uuden ei-tyhjän lähdearkiston regressiossa sekä koko oikean aineiston eristetyssä harjoituksessa. Lähdearkiston turvarajaa ei poistettu.
- Tuotantoon ei lähetetty testipalautteita tai testitiedotteita, eikä käyttöoikeuksia tai haarasuojausta muutettu.

## Keskeneräisten kohtien seuranta

Alkuperäinen suunnitelma säilyy suunnitelmat-kansiossa, koska aineiston käyttöluvat/julkaisurajaus, ylläpitäjän toisen tekijän käyttöönotto, palautekanavan vahvemman suojan valinta ja fyysisten laitteiden loppukokeet eivät ole vielä valmiit. Näitä ei merkitä tehdyiksi automaattisten testien perusteella.

## Commitin tiedostot

Commit-viesti: `Fix full-data restoration, incomplete source reviews and enlarged mobile text`.

- Palautus ja lähdehaku: tools/restore-data.cjs, tools/collect-bouts.py, tools/review-data.cjs, muutosjono.js.
- Puhelimen tekstikoko ja PWA-versio: mobile-ui.js, mobile.css, design.css, calendar.css, pwa-assets.json, sw.js.
- Pysyvät testit ja pakollinen testaus: tools/test-restore.cjs, tools/test-collect-bouts.py, tools/test-review.cjs, tools/test-review-ui.cjs, tools/browser-tests/review-disclosures.spec.cjs, tools/browser-tests/prelaunch-accessibility.spec.cjs, .github/workflows/mobile-tests.yml.
- Toistettavat tarkistustyökalut: tools/verify-real-restore.cjs ja tools/measure-slow-network.cjs.
- Seuranta ja tulokset: suunnitelmat/julkaisua-edeltava-varmistus-2026-12-22.md sekä tämä raportti ja samanniminen JSON.

Edellinen iPhone-/työnkulkukorjaus on commitissa 853d3d27, viesti `Fix iPhone profile taps and stabilize protected data publication`, yhdistetty PR:ssä #133. Sen tiedostot ovat nähtävissä commitin muutoksissa; tämän erän diff sisältää vain yllä listatut lisäkorjaukset. Molempien julkaisut varmistetaan pakollisilla testeillä ennen valmiiksi ilmoittamista.

## Jatkokorjaus 23.12.2026

PR:n #134 ensimmäinen pakollinen ajo [50997951928](https://github.com/oisparamia-sys/painijasivusto/actions/runs/50997951928) epäonnistui iPhone/WebKitin suurennetun tekstin testissä Profiili-näkymässä, myös uusintayrityksellä. Testin jäljityksen kuvakaappaus osoitti suosikkilaskurien tekstien ylivuodon. `profile-hub.css`-tiedoston tarkempi ulkoasusääntö kumosi aiemman `overflow-wrap:anywhere`-määrityksen. Se palautettiin ja tekstille annettiin kortin leveyden mukainen enimmäisleveys. Testi mittaa nyt erikseen laskurien tekstialueet ja odottaa myös viiveellä avautuvan suostumuskortin, joten suoritusnopeus ei jätä sitä satunnaisesti pois.

Käyttäjän samana päivänä pyytämä Painija-valikon **Tulokset → Sijoitukset** toteutettiin. **Ottelut** säilyy toisena vaihtoehtona. Englanniksi uusi nimi on **Placements**, ruotsiksi **Placeringar**. Reittejä, hakuja tai kilpailujen tulosvälilehtiä ei muutettu. Valinta testataan myös ennen aineiston latauksen valmistumista.

Jatkokorjauksen tiedostot: `index.html`, `translations.js`, `profile-hub.css`, `tools/browser-tests/athlete-navigation.spec.cjs`, `tools/browser-tests/prelaunch-accessibility.spec.cjs`, muodostetut `pwa-assets.json` ja `sw.js` sekä tämä raportti, sen JSON ja nykyinen suunnitelma. Commit-viesti: `Fix enlarged profile counters and rename athlete results to placements`.

Ensimmäinen erä #133 on todistetusti julkaistu commitissa `6cf885d551533f35c51ccd0555d7d233a57678f6` (päähaaran testit ja julkaisu 50996842437). Julkisen sivun tarkistuksessa kaikki 81 ohjelmistotiedostoa ja 42 tulososaa täsmäsivät, neljä selainkokoonpanoa läpäisi profiililinkit, päivitystarkistuksen ja tallennettujen tietojen käytön ilman verkkoa. WebKitin julkinen offline-koe käytti varmennettua oikeaa välimuistia ja verkon estävää lataajaa; oikean pysäytetyn palvelimen offline-koe on erillisessä pysyvässä regressiosarjassa.

Lisäksi olemassa oleva varmuuskopio nro 125 palautettiin eristetyssä harjoituksessa. Kaikki 41 244 sijoitusta, 58 183 ottelua, rekisteri ja 18 878 lähdeversiota säilyivät; SQLite-eheys oli `ok`, kaikki 42 tulososaa varmistettiin eikä alkuperäiseen aineistoon kirjoitettu.

Uuden erän julkaisua ei päätellä paikallisista testeistä. Lopullinen julkaisutunnus ja julkisen sivun tarkistus ilmoitetaan erikseen vasta onnistuneen Pages-julkaisun jälkeen.

Jatkokorjauksen paikalliset tarkistukset: **54/54 selainkoetta** (kolme kokoonpanoa, kolme toistoa, `retries=0`) ja **34/34 Node-testiä** onnistuivat. PWA-julkaisuluettelo muodostettiin vientityökalulla ja sen eheystarkistus onnistui. Epäonnistunutta GitHub-ajoa ei merkitty onnistuneeksi eikä tiukkaa testiasetusta muutettu.

## Kalenterin suoran linkin jatkokorjaus 23.12.2026

Erillisessä iPhone-diagnostiikassa ajo 51284863253 pysähtyi kalenteritapahtuman jaetun linkin kokeeseen. Kun aiemmin suljetun tapahtumaikkunan viivästynyt `close`-tapahtuma toimitettiin uuden avauksen jälkeen, vanha käsittelijä saattoi poistaa uuden tapahtuman tunnisteen osoitteesta. Sulkemistapahtuma ohitetaan, jos sama ikkuna on ehditty avata uudelleen. Tavallinen sulkeminen poistaa edelleen tapahtuman osoitteesta. Lisätty regressio toistaa myöhäisen tapahtuman tarkoituksellisesti ja tarkistaa myös normaalin sulkemisen. Kalenterin ja henkilökohtaisten toimintojen selainkokeet onnistuivat 63/63 kolmessa selainkokoonpanossa ilman uusintayrityksiä.

Tiedostot: `calendar.js`, `tools/browser-tests/calendar.spec.cjs` ja vientityökalun muodostamat `pwa-assets.json` ja `sw.js` sekä tämä raportti. Commit-viesti: `Keep reopened calendar events open after delayed close`.

## Kalenterin linkkitestin ajoitus 23.12.2026

Päähaaran ajossa 51414486715 iPhone/WebKitin kalenteritesti onnistui toisella yrityksellä. Ensimmäisellä yrityksellä testi luki osoitteen heti sulkemispainalluksen jälkeen ennen selaimen asynkronista `close`-tapahtumaa. Testi odottaa nyt osoitteen päivittymistä Playwrightin ehdollisella tarkistuksella. Tapahtumaikkunan avaaminen, sisältö, sulkeminen ja osoitteen puhdistuminen tarkistetaan edelleen; aikarajaa tai satunnaisten virheiden hylkäämistä ei muutettu.

Tiedostot: `tools/browser-tests/personal-tools.spec.cjs` ja tämä raportti. Commit-viesti: `Wait for calendar close event before checking the URL`.

## Selainkokeiden kokonaisaikaraja 23.12.2026

Korjauspyynnön ajo 51421534202 päättyi, koska koko selainkoesarjan 45 minuutin työnkulkuraja täyttyi testien yhä edetessä. Kyseessä ei ollut yksittäisen testin todettu aikakatkaisu. Kokonaisen sarjan enimmäisaika muutettiin 60 minuuttiin ja koko työn raja 95 minuuttiin, jotta selainten asennukselle ja kaikille kokeille jää erillinen aika. Yksittäisten kokeiden aikarajat, pakolliset kokeet, `failOnFlakyTests` ja haarasuojaus säilyvät. Aikarajan muutos ei korjaa aiemmin havaittua PWA:n satunnaista epäonnistumista, jonka juurisyy on edelleen avoin.

Tiedostot: `.github/workflows/mobile-tests.yml` ja tämä raportti. Commit-viesti: `Allow the complete browser suite to finish on slower runners`.
