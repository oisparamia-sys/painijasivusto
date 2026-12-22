# iPhonen profiililinkki ja GitHub-ajojen toimintavarmuus – 21.12.2026

Toteutus ja paikalliset tarkistukset valmiit 22.12.2026. Julkaisuvahvistus tehdään saman muutospyynnön kautta pakollisten testien jälkeen.

## Varmistetut syyt ja korjaukset

| Ajo | Löydös | Korjaus tai rajaus |
| --- | --- | --- |
| 50669877908 (#287) | Kisat-tuloslistan linkki irtosi DOM:sta taustapäivityksen rakentaessa muuttumattoman kortin uudelleen. WebKit saattoi menettää napautuksen jo kohteeseen vierittämisen aikana. | Muuttumattomat sisältökortit säilyvät samoina elementteinä. Uudelleenpiirto siirtyy käynnissä olevan kosketuksen ja selaimen oman klikkauksen jälkeen. Pointer cancel, ikkunan vaihto ja näkymästä poistuminen vapauttavat odotuksen. |
| 50669487872 (#124) | Päähaara muuttui keruun ja tallennuksen välissä. Suoja esti vanhentuneen paketin kirjoittamisen oikein. | Tunnistetaan turvalliseksi ohitukseksi ennen tiedostokirjoituksia. Tyhjä versionumero estää jatkotestauksen/julkaisun kaikissa kolmessa kutsujassa. Seuraava nykyinen yhteinen haku muodostaa tuoreen ehdotuksen. |
| 50647521243 (#284) | Juuri testatun ehdotuksen mobile-tarkistus ja vastaava tilamerkintä olivat onnistuneet. Tiukka päähaaran ajantasaisuusvaatimus jäi täyttymättä toisen muutoksen yhdistyttyä. | Tarkistetaan todellinen ajantasainen heads/main ja ehdotuksen polveutuminen ennen yhdistämistä ja jokaisella odotuskierroksella. Vanhentunutta ehdotusta ei yhdistetä eikä toisteta turhaan mobile expected -yrityksiä. |
| 50376908462 (#262) | GitHubin HTTPS-yhteys katkesi checkout-vaiheessa, git 128. Testit eivät alkaneet. | Yksi rajattu toinen checkout samalla lukitulla komponentilla ja täsmälleen samalla viitteellä. Jos sekin epäonnistuu, työ pysähtyy. Testeillä ei ole continue-on-error-asetusta. |
| 50094696338 (#245) | Aineiston korjatun tarkistussumman testivaihe saattoi kilpailla 30 s uusintavälin kanssa samanpituisen 30 s odotuksen sisällä. | Korjauksen jälkeen annetaan testissä yhteyden palautumistapahtuma. Aiempi vaihe testaa edelleen aidon katkenneen palvelimen automaattisen palautumisen ilman tapahtumaa. Rajattu tausta-uusinta ja tarkistussummat säilyvät. |
| 50044515078 (#244) | Kahden välilehden PWA-jälki pysähtyi PREPARE-vaiheen jälkeen: molemmat jäivät A-versioon. Lokki ei todista selaimen sisäistä syytä yksinään. Koodissa oli päällekkäisen natiivin tarkistuksen ja aktivoinnin mahdollisuus. | Automaattinen paluutarkistus ei aloita kilpailevaa natiivipäivitystä jo odottavan version aikana. Aktivointi odottaa käynnissä olevan tarkistuksen valmistumista. Manuaalinen tarkistus voi edelleen löytää uudemman version. Aikakatkaisu säilyttää toimivan version; myöhäinen tarkistus ei aktivoi sitä yllättäen. |
| 50018867560 (#243) | Sama aineiston palautumistestin kilpailu sekä ylläpidon painijatunnussivun goto odotti koko load-tapahtumaa 90 s. | Sama palautumistestin korjaus. Ylläpidossa odotetaan dokumenttia ja oikeasti käyttövalmista hakua; varsinaiset haku-, erottamis- ja taulukkotestit säilyvät. |

## Yhdistämisen ja julkaisun suojaus

GitHubin HTTP 500/502/503/504 -yhdistämisvirhe saa enintään kolme rajattua uusintaa. Jokainen uusi yritys tarkistaa saman PR:n pään ja tilan; kadonnut onnistumisvastaus tunnistetaan GitHubin vahvistamasta yhdistämisestä. Lopuksi testataan ja julkaistaan nykyinen päähaara, jonka täytyy sisältää yhdistetty muutos. Muu hyväksyntä-, tiedosto-, eheys- tai testivirhe ei saa ohitusta.

Haarasuojauksen strict=true, mobile-vaatimus ja GitHub Actions -sovelluksen tunnus 15368 säilyvät. failOnFlakyTests on edelleen CI:ssä käytössä. Aikarajoja ei nostettu eikä oikeita virheilmoituksia piilotettu.

## Vanha aineistopyyntö #124

Vertailtu muuttumaton pää a87879f910ea1ecbf36b88b7d5e5e3be5e2ee29a päähaaraan 3c17e2e6dd3f50b759ddea6326a25763b34f37d0:

- Kaikki 58 096 ottelua löytyvät päähaarasta samoilla tunnuksilla ja täsmälleen samoilla kentillä. Päähaarassa on lisäksi 87 ottelua, yhteensä 58 183.
- Kaikki 41 047 tulos–painija-otteluviittausta löytyvät muuttumattomina. Päähaarassa on 41 100.
- Kaikki 386 muutosehdotustunnusta löytyvät. Vanhaan PR:ään yksin jääviä odottavia ehdotuksia ei ole. Tilan ja lastSeen-kenttien vanheneminen ei oikeuta palauttamaan koko vanhaa muutosjonoa.
- PR suljettiin 22.12.2026 vanhentuneena; sen alkuperäinen haara säilyy. PR sisältää 33 vanhaa lähdehistoriariviä, joita ei ole päähaaran lokissa. Alkuperäinen PR ja sen haara säilytetään todisteena; niitä ei poisteta eikä vanhaa tietokantapakettia yhdistetä uusien tietojen päälle.
- PR:n Kisat-aineisto muodostui 20.12. klo 16.00 UTC; vertailun päähaaran uudempi aineisto 21.12. klo 15.52 UTC.

Tarkka alkuperäinen vertailulähde: https://github.com/oisparamia-sys/painijasivusto/pull/124 .

## Jo korjatut tai ulkoiset epäonnistumiset

- Vanhentunutta GitHubin hyväksyntää ei voi ohittaa. Nykyinen data-PR-polku jo jättää tarpeettoman rinnakkaisen PR-esikatselun pois ja ajaa täyden oikeaan commitiin kohdistetun testin. Varsinaiset pakolliset hyväksynnät säilyvät.
- Painiliiton 403/Imunify360 on lähteen pääsyrajoitus. Sitä ei kierretä eikä GitHubin vanhaa kalenterikeruuta palauteta ajastukseen.
- Kalenteriehdotuksen rerun käyttää jo omaa -rN-haaraa; ensimmäisen yrityksen etähaaraa ei ylikirjoiteta.
- Yhteinen keruuketju muodostaa jo tietokannan ennen vientiaineistoa. Versio-/tietokantatarkistuksia ei poisteta.
- Pitkittynyt GitHubin verkko- tai palvelinvirhe voi edelleen pysäyttää työn rajattujen yritysten jälkeen. Todellinen rikkoutunut testi tai epävarma aineisto kuuluu edelleen pysäyttää.

## Testitulokset

- Vanha Kisat-koodi: pakotettu kosketuksen aikainen uudelleenpiirto irrotti linkin; regressiotesti epäonnistui odotetusti. Korjatulla koodilla sama linkki säilyy ja oikea profiili avautuu.
- Vanha PWA-koodi: molemmat uudet päällekkäisyyden regressiotestit epäonnistuivat odotetusti. Korjattu koodi: 14/14 PWA-käyttöliittymätestiä onnistui.
- Koko Node-testikokoelma: 251/251 onnistui, ei ohituksia.
- Kohdennetut PWA-, offline-, yhteyden palautumis- ja profiililinkkitestit: 144/144 onnistui (kolme kierrosta jokaisessa Android Chromium-, iPhone WebKit- ja 320 px Chromium -ympäristössä), retries=0.
- Lopulliset profiililinkkien kosketus-, oikea taustapäivitys-, pointercancel- ja ikkunanvaihtotestit sekä ylläpidon toiminnalliset testit: 36/36 onnistui samoissa kolmessa ympäristössä, kolme kierrosta, retries=0.
- Julkaisun täysi CI testaa myös Python-tarkistukset ja koko puhelinselainkokoelman. Muutospyyntö ja päähaaran Pages-julkaisu hyväksytään vain pakollisten testien jälkeen. Lopulliset ajotunnukset, commit ja oikean julkisen sivun varmennus ilmoitetaan työn valmistuessa; tämä raportti ei yksin väitä paikallisia testejä julkaistuksi versioksi.
- Hyväksyttyjä sijoituksia, otteluita, tunnisteita, muutosjonon päätöksiä tai tietosuojaselostetta ei muutettu.

## Alkuperäinen suunnitelma (arkistoitu muuttamattomana)

# iPhonen profiililinkki ja automaation toimintavarmuus

Prioriteetti: Avoin, julkaisun estävät virheet ensin. Kirjattu ja päivitetty 21.12.2026. Toteutustila: Työn alla.

Selvitä ja korjaa iPhone/WebKitin satunnainen Kisat-tuloslistan painijalinkin tehottomuus. Toista ajoituksen häiriö pysyvästi testissä, korjaa todellinen syy, säilytä normaali navigointi ja julkaise testien jälkeen.

Tarkista myös käyttäjän nimeämät ajot 50669877908, 50669487872, 50647521243, 50376908462, 50094696338, 50044515078 ja 50018867560 sekä aineistopyyntö #124. Erota sovelluksen virheet, testien ajoitusvirheet, suojausten oikeat pysäytykset, GitHubin palvelu-/verkkohäiriöt ja vanhat jo korjatut ongelmat. Paranna turvallista toipumista todetuissa korjattavissa tapauksissa.

Säilytä failOnFlakyTests, haarasuojaus, aineiston lähtöversion ja tarkistussummien tarkistukset, hyväksyntäjono sekä kaikki hyväksytyt tulokset/tunnisteet. Älä kierrä hyväksyntävaatimuksia tai Painiliiton botinestoa. Älä ota GitHubin vanhaa kalenterikeruuta takaisin ajastukseen. Älä käynnistä päällekkäisiä tai rajattomasti toistuvia hakuja.

Testaa kohdennetusti, aja pakolliset julkaisutarkistukset ja varmista oikea julkinen sivu. Kirjaa syyt, tehdyt muutokset, ulkoiset rajoitteet ja testitulokset tarkistukset-kansioon; arkistoi tämä alkuperäinen teksti valmiin raportin yhteyteen.
