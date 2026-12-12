# Julkaisuvalmistelun ja automaattihaun tarkistus

12.12.2026. Kehityshaara kehitys/julkaisuvalmistelu-ja-automaattihaku-20261210. Alkuperäisen projektin keskeneräisiin tiedostoihin ei koskettu. Kiireellinen Helsinki Openin korjaus 3ab31be7 on tämän muutoksen pohjana.

## Korjatut nykyiset juurisyyt

1. Aineiston automaattinen yhdistäminen: ajon 48357674256 lokissa GitHub vastasi ”Required status check mobile is expected”, vaikka täsmälleen kyseisen commitin onnistunut mobile-ajo oli tarkistettu ja sen tila lähetetty GitHubiin. Rajattu odotus kattaa nyt myös mobile-tuloksen rekisteröitymisen. Aikaraja säilyy, head tarkistetaan joka yrityksellä, eikä epäonnistunutta/puuttuvaa testiä ohiteta. Regressiot kattavat onnistuneen rekisteröitymisen, pysyvästi puuttuvan tuloksen, muuttuneen commitin ja luvattoman ehdotuksen.
2. Kalenterituonnin uusintayritys: ajon 48240591269 yritys 2 yritti työntää uudelleen saman haaranimen eri sisältöä ja sai non-fast-forward-virheen. Uusinta käyttää yritysnumeron omaa -r2-haaraa, alkuperäinen säilyy, eikä force pushia käytetä. Oikeaa paikallista Git-etärepositoriota käyttävä regressio tarkisti molemmat yritykset, päähaaran säilymisen ja molempien pakollisen testin käynnistymisen. Haun tai työnkulun nimeä ei muutettu.
3. Neljä otteluiden poistoehdotusta: yksittäinen lähteen mahdoton sijoitus (99., 21./22. kahden osallistujan sarjassa tai 4. kolmen osallistujan sarjassa) hylkäsi aiemmin kokonaisen sarjaluettelon myös otteluiden osallistujatarkistuksessa. Sijoitusten tuonti on edelleen tiukka. Vain erillinen osallistujaluettelon luku saa tunnistaa henkilöt ja vaatii epävarman sijoituksen kohdalla lisäksi täsmäävän henkilöprofiilin. Osallistujamäärän ristiriita hylätään edelleen.
4. Offline-Kisat-välimuisti: ajossa 48109546045 rinnakkaiset tallennukset jättivät 21 merkintää 20:n rajan sijaan. Tallennukset ja vanhimpien näkymien poisto ovat nyt saman sivun jonossa. Luettelo säilyy, ja rinnakkaisen 26 kilpailun kirjoituksen regressio varmistaa rajan.
5. Kilpailun välilehdet: uusin ajo 48942257787 palautui Joulumaapainien Tulokset-painalluksen jälkeen Ottelulistat-tilaan. Näkymä loi välilehtipainikkeet uudestaan taustapäivityksissä. Samojen välilehtien painikkeet säilytetään nyt, jotta pointerdownin ja clickin väliin osuva päivitys ei kadota painallusta tai näppäimistökohdistusta. Regressio pakottaa tämän tapahtumajärjestyksen.
6. Palautelomakkeen ohjeen väri on #475569 valkoisella taustalla. Myös kirjoituskentän teksti ja valkoinen pohja määritellään yhdessä. Testi mittaa sekä ohjeen että kirjoitetun tekstin kontrastin vähintään 4,5:1:ksi nykyisen ulkoasun vaaleassa/tummassa teemassa ja neljässä muussa ulkoasussa, kolmella selaimella. Palautepalvelun logiikka ei muuttunut.
7. Ylläpidon muutoslistat ovat aluksi suljettuja myös poistoehdotuksissa. Otsikko, päiväys ja kaikki neljä muutosmäärää säilyvät näkyvissä. Erillinen avausvalinta säilyy hakusuodatuksessa ja jonon uudelleenlatauksessa, mutta uusi sivun avaus aloittaa suljettuna. Hyväksynnät, hylkäykset ja päätöstiedoston tarkistussummat säilyvät. Avaus/sulkeminen testattiin ilman tarpeetonta vierityssiirtymää.

## Neljän kilpailun todellinen lähdetarkistus

Jyväskylä 26.11.2022: 259 ottelua; Kuortane OTC 19.–21.5.2023: 415; Rauma 28.–29.11.2026: 131; Tampere 6.5.2023: 211. Korjatulla kerääjällä suoritettu kohdennettu verkkotarkistus vahvisti kaikkien neljän aiemmin hyväksytyt ottelut. Kaikki koko aineiston 57 286 ottelua säilyivät tavallisina tietueina täsmälleen samoina. Uusia otteluita tai muuttuneita tuloksia ei tullut. Neljä aiheettomaksi osoittautunutta poistoehdotusta siirrettiin nykyisen jonon perumistoiminnolla withdrawn-tilaan; niiden sisältö, tunnisteet ja historia säilyivät. Muut 47 odottavaa ehdotusta jäivät ennalleen. Tietokannan hyväksyttyä kilpailu- tai otteluaineistoa ei kirjoitettu uudelleen tämän tarkistuksen vuoksi.

Koneellinen yhteenveto: neljan-otteluehdotuksen-lahdetarkistus-2026-12-12.json. Väärää sijoitusta ei hyväksytty oikeaksi eikä puuttuvia profiileja arvattu.

## Hakunopeus ja säilytetty toiminta

Epätarkan sanavertailun koko etäisyysmatriisi korvattiin kolmen rivin rajatulla laskennalla. Alkuperäiset toleranssit, vierekkäisten kirjainten vaihdot, nimivariaatiot, numerot ja päivämäärähaut säilyvät. Riippumaton vanha vertailu tarkisti 131 769 lyhyttä sanaparia sekä 1 800 pidempää muokattua sanaa.

7 172 aineistosta löytyneen eri nimen kuuden kyselyn laskentaydin nopeutui noin 173–181 millisekunnista 18–21 millisekuntiin, tulosmäärät samoina. Tämä ei ole lupaus koko sivun yhdeksänkertaisesta nopeutumisesta. Oikean käyttöliittymän kuusinkertaisesti CPU-hidastetussa Chromium-kokeessa haut kestivät vanhalla toteutuksella noin 579–693 ms ensimmäisen haun jälkeen ja uudella noin 518–642 ms. Ensimmäiset haut kestivät noin 1,8 sekuntia molemmissa. Kaikkien kuuden haun tulosmäärät täsmäsivät. Kyseessä on selainemulointi, ei fyysisen vanhan puhelimen mittaus.

## Jo korjatut tai ulkoiset epäonnistumiset

Ajon 47373773587 lähdehistoria muuttui yhteisen tietokannan rakentamisen jälkeen; nykyinen yhteinen kerääjä rakentaa tietokannan lähdearkistoinnin jälkeen ja sen järjestys on jo korjattu. Ei päällekkäistä korjausta. Vanha kovakoodattu kilpailumäärän testi (46175175826) käyttää nykyisin todellista aineistoa. Aiempi GitHubin Painiliitto-haku törmäsi Imunify360-suojaukseen; sitä ei kierretä eikä poistettua erillistä ajastusta palauteta. Nykyinen ChatGPT-kalenterituonti on sittemmin onnistunut, viimeksi 12.12.2026.

Uusimman ajon 48942257787 Androidin kahden ikkunan PWA-testissä ensimmäinen päivitysyritys jäi A-versioon ja odottava B-worker säilyi; testi onnistui uusinnalla. Tämä ei ole sama vika kuin Helsinki Openin väärä viestiodotus. Nykyisen päivityksen erillinen viiden peräkkäisen Android-kokeen sarja läpäisi 5/5, samoin kiireellisen haaran koko selaintestistö (532/532, viisi tarkoituksellista ohitusta, ei flaky-tuloksia). Satunnaisen CI-tilanteen juurisyytä ei näillä tiedoilla vahvistettu eikä sitä väitetä korjatuksi. Testin virheraporttiin lisättiin lähtevien aktivointipyyntöjen ja saapuvien päivitysviestien aikaleimat. Vanhan toimivan offline-version säilyttäminen, usean ikkunan mekanismi ja pakollinen flaky-virheiden esto säilyvät. WebKitin vanha sisäinen navigointivirhe on myös ulkoinen/ajoittainen havainto, ei peruste ohittaa testiä.

## Testit

Node 230/230. Ottelulähteet 17/17 ja osittaiset tulokset 16/16. Ylläpidon selaintestit 9/9. Kontrasti 3/3 (kuusi yhdistelmää jokaisessa). Kisat-välimuistin kaksi tilannetta 6/6 ja painallus/kohdistus 3/3. PWA Myöhemmin → asetuksista päivitys → seuraava versio → offline, viisi peräkkäistä Android-koetta: 5/5. Muut normaalit Python- ja selaintestit sekä GitHubin pakolliset tarkistukset ajetaan. Lopulliset tulokset ja todellinen julkaisu kirjataan muutospyyntöön; paikallinen testi ei ole julkaisuvahvistus.

## Julkaisua vielä rajoittavat päätökset

Käyttöoikeuksien selvitys, lähdepalvelulle valmis lähettämätön yhteydenottoluonnos ja todellisen julkisen aineiston inventaario on erillisessä kayttooikeudet-ja-tietosuojan-julkaisurajaus-2026-12-12.md-raportissa. Rekisterinpitäjän nimeä, yhteysosoitetta, käsittelyperustetta tai palvelusopimusten tietoja ei keksitty. Painija.fi-verkkotunnusta ei ostettu. Lähdepalveluiden katkojen tai GitHubin kaikkien tulevien häiriöiden täydellistä estämistä ei luvata.
