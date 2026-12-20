# Kilpailuaineiston tuonnin P1-tarkistus 15.12.2026

## Löydös ja korjaus

RingerDB:n HTML-muoto käyttää seuran maatunnuksessa sulkeita (esim. `Seura (FIN)`), TXT-muoto kirjoittaa saman `Seura FIN`. Lisäksi saman osallistujamerkinnän numero voi olla HTML:ssä `(1)` ja TXT:ssä `1`. Aiempi vertailu hylkäsi yhdeksän kilpailun lähteet näiden esitystapaerojen takia. Korjattu vertailu säilyttää maatunnuksen kaikki kirjaimet ja osallistujamerkinnän numeron. Eri nimet, numerot, maat, seurat, painoluokat ja sijoitukset hylätään edelleen. Alkuperäisiä lähderivejä ei muokata vertailun takia.

Toinen virhe oli painimuotokoodien vertailu: julkinen vienti tulkitsee naisten sarjan legacy-freestyle-koodin jo women-luokitukseksi, mutta tuonti vertasi raakakoodeja keskenään. Jonon 260 odottavasta ehdotuksesta 256 oli tällä jo käytössä olevalla luokituksella samaa tietoa. Vertailu käyttää nyt samaa `site-utils.categoryStyle`-toimintoa kuin julkinen vienti. Ekvivalentit ehdotukset merkitään withdrawn-tilaan vain, jos nykyinen hyväksytty kilpailu vastaa alkuperäistä beforeHash-tarkistussummaa ja kaikki ehdotuksen tunniste-/sisältötarkistussummat ovat ehjät. Alkuperäiset before/after-sisällöt ja kaikki päätöshistoria säilyvät. Aitoja painimuodon muutoksia, tulosmuutoksia, lähdepolkujen muutoksia, varoitusten poistoja tai tunnisteiden vaihtoja ei hyväksytä automaattisesti.

## Avoimet 12 aineistopyyntöä

Tarkistettiin #43, #50, #51, #53, #54, #58, #61, #66, #73, #78, #87 ja #88. Niiden lisäämät hyväksytyt sijoitus- ja ottelutiedot löytyvät jo nykyisestä aineistosta myöhempien tuontien kautta. #43:n 68 sijoitusta / 76 ottelua ja #78:n 162 sijoitusta / 202 ottelua verrattiin sisällön perusteella: yhtään niistä ei puutu eikä sijoitus eroa. Muissa ei ollut näitä lisääviä hyväksytyn aineiston muutoksia. Kaikkien haarojen odottavat ehdotustunnukset ja kalenteritapahtumat löytyivät nykyisestä aineistosta/historiasta.

Pelkkä tunnistenumero ei riitä vanhan yhdistämättömän haaran vertailuun: #43:n ja #78:n luonnosten 68 + 162 tulostunnusta ovat nykyisessä hyväksytyssä haarassa eri riveillä. Nämä ovat eri lähtöversioista muodostuneita yhdistämättömiä luonnoksia. Vertailussa käytettiin kilpailun lähdettä, nimeä, seuraa, sarjaa, painoa ja sijoitusta sekä ottelun osapuolia, kierrosta, voittajaa, voittotapaa ja pisteitä. Vanhoja haaroja ei yhdistetty sellaisenaan eikä hyväksyttyjen tunnisteita kierrätetty.

Vanhoissa haaroissa oli 353 alkuperäistä lähdeversiota, joita ei ollut nykyisessä lähdearkistossa tai yhteisen tietokannan source_versions-taulussa. Ne palautettiin nykyiseen arkistoon SHA-256-, polku- ja tavumäärätarkistusten jälkeen. Lähteen alkuperäinen havaintoaika säilytettiin: palauttaminen ei väitä vanhaa havaintoa tämän päivän uudeksi lähdetarkistukseksi. Pelkkä arkistopalautus ei luonut hyväksyttyjä tuloksia eikä siirtänyt vanhaa havaintoa uusimman live-välimuistin tilalle. Luettelo lähdeversioista ja PR-vertailut ovat saman nimisessä JSON-raportissa.

## Ajantasainen luettelo ja jäljelle jäävät lähdeongelmat

Vuoden 2026 virallisessa luettelossa oli 73 kilpailuosoitetta. Kaikki osoitteet käsiteltiin nykyisellä yhteisellä hakuketjulla. Korjauksen jälkeen 68 lähdettä voitiin lukea. Kolmessa on vain osallistujalistat: Oulu 22.8., Lahti 7.11. ja Kotka 10.10. Niiden englanninkieliset index-vastineet vastasivat 404. Vahvistettuja sijoituksia ei keksitty.

Kahdessa lähteessä on aito virheellinen sijoitus: Rauman 28.11. U17 WW 69 kg -listalla sijoitus 99, vaikka osallistujamäärä on 3; Helsingin 31.10. 41 kg -listalla sijoitus 4, vaikka osallistujamäärä on 3. Määrä- ja sijoitustarkistukset säilytettiin, eikä aiemmin hyväksyttyjä tuloksia poistettu.

## Hyväksytty aineisto ja neljä jäljellä olevaa ehdotusta

Korjattu normaali tuonti lisäsi uuden Arvo Haavisto Tournament -kilpailun (5.12.2026, Ilmajoki): 53 sijoitusta vahvistettiin HTML- ja TXT-listoista, 87 ottelua hyväksyttiin nykyisen ottelukeruun lähdetarkistuksilla. Tämä oli aiemmin kokonaan puuttunut kilpailu, ei vanhan kilpailun epävarman muutoksen hyväksyminen.

Kaikki 351 vanhaa kilpailua, 41 104 sijoitusriviä, 58 014 ottelua ja 40 715 painijatunnusta viittauksineen säilyivät. Rekisterihistoria ja päätöshistoria säilyivät. Lopputulos on 352 kilpailua, 41 157 sijoitusta ja 58 101 hyväksyttyä ottelua. Tietokannassa on 18 609 lähdeversiota.

Odottaa edelleen neljä ehdotusta: Turun Voimamiesten ja Symppispainit+Piirinmestaruuskisojen lähdepolkumuutokset sekä Helsinki Openin sijoitus- ja ottelumuutokset. Helsingin sijoitusehdotuksessa on 265 lisäystä ja yksi poistoehdotus; otteluehdotus ehdottaa kahta aiemman ottelun poistoa sekä kattavuusmetadataa. Näitä ei hyväksytty. Kaikki alkuperäiset ehdotukset säilyvät arkistossa.

## Kuinka usein haku toimii

Sama Kilpailujen automaattihaku käynnistyy tunnin välein minuutilla 23. Tunnin välein käynnistyminen ei tarkoita koko historian uudelleenlukua: kevyet Kisat-ilmoittautumis- ja listatarkistukset käyttävät omaa välimuistia ja tarkistusvälejä. `run-scan.full_scan_due` valitsee nykyvuoden täydellisen tuloshaun ma–to ensimmäisessä klo 04 jälkeen tehtävässä ajossa ja pe–su kolmen tunnin jaksoissa. `years.years_for('auto')` laajentaa sunnuntain täydet ajot kaikkiin vuosiin 2020–kuluva vuosi. GitHubin jonotus voi siirtää todellista alkamista.

Haun checkedAt ja hyväksytyn aineiston updatedAt tarkoittavat eri asioita. Tarkistus ei muuta hyväksytyn aineiston päivämäärää, jos hyväksytyt sijoitukset eivät muutu. Vanhojen kilpailujen muutokset jäävät jonoon, joten changed voi olla nolla onnistuneessakin haussa. Tässä korjauksessa aineiston päivitysaika muuttui 15.12.2026 todellisen uuden kilpailun 53 sijoituksen takia.

## Testit ja säilymisvarmistus

- Node: 238/238.
- Python: 85/85 kahdeksassa lähde-, tuonti-, tietokanta- ja putkitestisarjassa.
- Kohdennetut selaintestit: 27/27 kolmessa selainkokoonpanossa, mukaan lukien uuden kilpailun sijoitusmäärän vertailu hyväksyttyyn aineistoon, 87 ottelua, painijaprofiilin linkki, Takaisin, hyväksyntärajaus ja puhelinasettelu.
- Negatiiviset testit: väärä maa/seura/nimi/merkintänumero/sijoitus ei muutu vastaavaksi; todellinen greco/women-muutos, lähdepolku, varoitus, vanhentunut beforeHash ja pysyvän tunnisteen vaihto jäävät tarkistettaviksi.
- Arkiston tarkistussummat ja alkuperäiset havaintoajat testattiin, myös virheelliset ja tulevat ajat. Uusi arkistotesti lisättiin sekä mobiili- että keruutyönkulun pakollisiin testeihin.
- Julkiset tiedostot muodostettiin nykyisillä vientityökaluilla. Kaksi koevientiä ei saanut korvata säilytettävää julkaistua lähtöversiota: lopullinen tulosvienti muodostettiin oikeaa julkaistua tuloshakemistoa vasten ja kaikki säilytettävät osat tarkistettiin nykyisellä result-parts-suojauksella. Tiedostorajoituksia ei löysennetty.

Lopullinen pakollinen GitHub-testiajo, Pages-julkaisu ja julkisen sivun tarkistus kirjataan muutospyynnön kuvaukseen. Paikallinen testitulos ei yksin tarkoita julkaistua korjausta.

## Arkistoitu alkuperäinen suunnitelma

# Uusimpien kilpailutietojen puuttuminen hyväksytystä aineistosta

Prioriteetti: P1. Kirjattu ja päivitetty 15.12.2026. Toteutustila: Työn alla.

Selvitä kaikki avoimet aineistopyynnöt, 260 odottavaa ehdotusta, oikeat tulos- ja metatietomuutokset, uusimpien kilpailujen löytyminen ja täydellisen haun aikataulu. Tarkista HTML/TXT-ristiriitojen syyt sekä yhteisen tietokannan, julkisen aineiston ja Kisat-näkymän vastaavuus.

Korjaa toistetut tekniset virheet olemassa olevaan yhteiseen hakuketjuun. Säilytä kaikki hyväksytyt tulokset, tunnisteet, lähdehavainnot ja päätöshistoria. Älä hyväksy epävarmoja sijoitus- tai ottelumuutoksia automaattisesti. Älä poista vanhoja hyväksyttyjä rivejä tai heikennä lähde- ja julkaisutarkistuksia.

Kirjaa tarkat kilpailu- ja ehdotuskohtaiset löydökset tarkistukset-kansioon. Testaa muutokset ja käytä normaalia suojattua julkaisuketjua. Valmiin suunnitelman alkuperäinen teksti arkistoidaan raporttiin projektin ohjeen mukaisesti.

## Julkaisutestin aikarajan korjaus 16.12.2026

Ensimmäinen pakollinen ajo 49626325978 keskeytyi työn 45 minuutin rajaan 15.12.2026 klo 20.07 UTC. Selainten asennus alkoi klo 19.22 ja kesti noin 15 minuuttia; kaikki sitä seuranneet Node- ja Python-vaiheet onnistuivat, mutta koko selaintestisarja ei ehtinyt loppuun. Työn kokonaisraja on nyt 75 minuuttia; asennuksella on oma 20 minuutin raja ja varsinaisilla selaintesteillä oma 45 minuutin raja. Yhtään testiä, virheen hylkäämistä tai haarasuojauksen vaatimusta ei poistettu. Lopputulos varmennetaan uudella täydellä ajolla.

## Päähaaran uusien tuontien säilyttäminen 16.12.2026

Päähaaraan ehtivät automaattiset aineistopyynnöt #96, #97 ja #98. Sovitus tehtiin pääversiota 34ae7b3c vasten. Kaikki kummankin haaran hyväksytyt ottelut ja osallistujaviittaukset säilyivät; data.js ja rekisteri säilyivät tavulleen korjauksen hyväksyttyyn versioon nähden. Alkuperäisten 717 ehdotusvertailun before/after-sisällöt ja päätöshistoria säilyivät. Myös molempien haarojen varmuuskopiohistoria säilyi. Säilytettävät 44 nykyisen ja edellisen julkaisun tulososaa tarkistettiin nykyisellä result-parts-suojauksella.

Yhteinen täydellinen vuoden 2026 kilpailu- ja otteluhaku ajettiin uudelleen 16.12.2026. Sijoituslähteitä luettiin edelleen 68/73 ja samat viisi todellista lähdeongelmaa säilyivät. Uusien päähaarapäivitysten viisi otteluehdotusta vedettiin normaalin tuoreen otteluvertailun jälkeen takaisin: lähteet vahvistivat hyväksyttyjen ottelujen säilyneen ennallaan. Niitä ei hyväksytty eikä niillä korvattu yhtään ottelua. Ehdotussisällöt säilyvät. Jonossa on edelleen neljä alkuperäistä todellista ehdotusta, kaikkiaan 272 withdrawn-merkintää ja 82 vanhaa hyväksyntää; uusia hyväksyntäpäätöksiä ei tehty.

Yhteisen SQLite-tietokannan eheys ja viiteavaimet tarkistettiin. Päähaaran 2 028 raakaa Kisat-ottelua ja niiden lähdetiedot säilyivät. Uuden vahvistetun Arvo Haavisto -aineiston avulla 21 aiemmin tunnistamatonta osallistujaa sai linkin hyväksyttyyn painijatunnukseen; 69 ottelun osapuolen johdettuihin linkkitietoihin tuli vastaava täydennys. Nimet, seurat, painoluokat, lähdenumerot, pisteet, tulokset ja alkuperäiset lähteet säilyivät. Kaikki 353 palautettua lähdeversiota ja niiden alkuperäiset havaintoajat sekä sisältötarkistussummat varmennettiin uudesta tietokannasta. Muut 89 aiempaa johdettua kilpailukuvaa säilyivät versionumeroita lukuun ottamatta. Hyväksytty kokonaisuus on yhä 352 kilpailua, 41 157 sijoitusta ja 58 101 ottelua.

## Uuden julkaistun kilpailun säilyttäminen 18.12.2026

Pakollinen ajo 49819678294 onnistui 16.12.2026: 619 selaintestiä läpäisi, viisi aiemmin määriteltyä ympäristökohtaista ohitusta, ei epäluotettavasti läpäisseitä testejä. Korjaushaaran yhdistämistä odotettaessa päähaara kuitenkin päivittyi versioon c166cb1e. Siinä oli uutena julkaistuna kilpailuna Kooveen jäsentenväliset (16.12.2026): 28 sijoitusta ja 33 ottelua.

Sovitus aloitettiin uusimmasta julkaistusta aineistosta. Kaikki julkaistut kilpailut, tulosrivit, ottelut, osallistujaviittaukset ja henkilötunnisteet säilyivät, samoin julkaistun rekisterin ja päätösten historia. Julkaisematon Arvo-luonnos oli käyttänyt osin samoja numeroita kuin myöhemmin päähaaraan tuotu Koovee. Arvo tuotiin siksi uudelleen nykyisellä yhteisellä tuontityökalulla vapailta numeroalueilta; lähtölaskurit nostettiin molempien versioiden käytettyjen numeroiden yläpuolelle. Yhtään julkaistua tunnusta ei annettu toiselle henkilölle tai tulokselle. Arvon kaikkien 53 sijoituksen ja 87 ottelun nimet, seurat, sarjat, painot, sijoitukset, kierrokset, voittajat, voittotavat ja pisteet verrattiin aiempaan tarkistettuun luonnokseen ja ne säilyivät sisällöltään samoina.

Kaikki varmuuskopioiden alkuperäiset versiotiedostot säilytettiin. Kuusi vain julkaisemattomassa korjaushaarassa ollutta palautuspistettä siirrettiin saman tietovarasto/index.json-tiedoston retiredRuns-auditointiluetteloon alkuperäisine run-sisältöineen. Niitä ei tarjota normaalissa palautusvalikossa, koska niiden tunnistenumerot voivat nyt tarkoittaa julkisessa aineistossa muita henkilöitä. Versiot säilyvät myös numeroinnin ylärajan tarkistusta varten. Kaikki päähaaran julkaistut palautuspisteet säilyivät alkuperäisessä järjestyksessään. Uuden yhteensopivan tuonnin ennen/jälkeen-pisteet muodostettiin normaalisti.

Yhteinen täydellinen haku ajettiin puhtaassa projektikopiossa: 74 lähdettä, 69 luettavaa ja samat viisi todellista lähdeongelmaa. Hyväksytty kokonaisuus on nyt 353 kilpailua, 41 185 sijoitusta ja 58 134 ottelua. Odottamassa ovat edelleen samat neljä ehdotusta; hyväksyntöjä on edelleen 82 eikä uusia päätöksiä tehty. Nykyisen ja edellisen julkaisun 44 säilytettävää tulososaa varmistettiin suojauksia muuttamatta.

SQLite-tarkistus varmisti kaikki päähaaran 2 065 Kisat-raakaottelua muuttumattomiksi, kaikki vanhat raakalähdeversiot ja 353 palautetun lähteen alkuperäiset havaintoajat/tarkistussummat. Lähdeversioita on yhteensä 18 669. Arvon johdetut henkilölinkit päivittyivät uusiin hyväksyttyihin tunnisteisiin; alkuperäistä tulostekstiä tai pisteitä ei muutettu. Uuden sovitetun version pakollinen testaus ja julkaisu seurataan loppuun erikseen.

## Lopullinen sovitus ja pienimmän etusivun korjaus 18.12.2026

Päähaaran versio 7004fb35 sisälsi uuden lähdehakupäivityksen. Se sovitettiin normaaliin yhdistämiseen säilyttäen kaikkien julkaistujen ja korjaushaaran hyväksyttyjen kilpailujen rivit ja tunnisteet sekä kaikki ottelut ja osallistujaviittaukset. Molempien haarojen ehdotusten alkuperäiset vertailusisällöt, päätökset, historia, varmuuskopioiden versiot ja kuusi aiemmin erikseen arkistoitua luonnospalautuspistettä säilyivät.

Nykyinen yhteinen vuoden 2026 täysi haku ajettiin uudelleen puhtaassa projektikopiossa. Hyväksytty aineisto säilyi: 353 kilpailua, 41 185 sijoitusta ja 58 134 ottelua. Jonossa on edelleen neljä ehdotusta, 82 aiempaa hyväksyntää ja 272 takaisin vedettyä ehdotusta; uusia hyväksyntöjä ei tehty. Nykyisen ja edellisen julkaisun 44 säilytettävää osatiedostoa tarkistettiin nykyisillä suojauksilla. SQLite-eheys, viiteavaimet, kaikki 2 065 aiempaa raakaa ottelua ja kaikkien 353 palautetun lähteen alkuperäiset havaintoajat ja tarkistussummat varmistettiin.

Etusivun ruotsinkielisten pikapainikkeiden asettelukorjaus ja sen 90 näyttö-/kieli-/ulkoasuyhdistelmää kattava regressio sisältyvät samaan julkaisuun. Tarkempi erittely: etusivun-pikapainikkeet-2026-12-18.md. Paikallinen Node-testisarja: 238/238 läpäisi; kahdeksan kohdennettua Python-testisarjaa (85 testiä) läpäisivät. Lopullisen yhdistetyn aineiston ja viiden käyttöliittymäkorjauksen kohdennetut selaintestit: 42/42 läpäisi Android Chromiumissa, iPhone WebKitissä ja 320 pikselin Chromiumissa ilman uusintayrityksiä. Pakollisen GitHub-testisarjan ja julkisen sivun varmennuksen lopputulos kirjataan muutospyyntöön #95. Tietosuojaselostetta ei muutettu.

## Lopullinen sovitus uusimpaan päähaaraan 20.12.2026

Päähaara f084f121 sisälsi uuden HPM Puuropainien 59 sijoituksen ja 49 ottelun aineiston sekä julkaistun kalenterin aluemestaruuskorjauksen. Puuropainien julkaistut henkilö- ja tulostunnisteet olivat osin samoja kuin aiemmassa julkaisemattomassa Arvo-luonnoksessa. Sovitus aloitettiin julkaistusta aineistosta, molempien versioiden käytetyt numerot varattiin (nextAthlete vähintään 40822, nextResult vähintään 41212), ja Arvo tuotiin nykyisellä yhteisellä tuontiketjulla uudelleen vapaille numeroille. Kaikki julkaistut kilpailut, tulosrivit, ottelut, osallistujaviittaukset ja tunnisteet sekä rekisterihistorian alku säilyivät. Arvon 53 sijoituksen ja 87 ottelun sisällöt verrattiin aiemmin tarkistettuun PR-versioon ja säilyivät samoina. Kaikilla 87 ottelulla on edelleen numero; haut 87 ja 8 kohdistuvat oikeisiin painijapareihin.

Kaikki varmuuskopioiden versiot säilytettiin. Neljä uutta julkaisemattoman luonnoksen palautuspistettä siirrettiin samaan retiredRuns-auditointiluetteloon alkuperäisine run-sisältöineen tunnisteiden päällekkäisyyden vuoksi. Aiemmat kuusi arkistoitua luonnospistettä ja kaikki päähaaran julkaistut palautuspisteet säilyivät. Julkaistuja tunnisteita ei kierrätetty.

Yhteinen vuoden 2026 täydellinen haku tarkisti 75 kilpailulähdettä: 70 luettavaa ja samat viisi todellista lähdeongelmaa. Hyväksytty kokonaisuus on 354 kilpailua, 41 244 sijoitusta ja 58 183 ottelua. Uusimmassa päähaarassa oli 276 odottavaa ehdotusta; sovituksen ja nykyisten tarkistusten jälkeen niitä on 19. Niihin sisältyvät myös päähaaran uudemmat historialliset otteluehdotukset ja Puuropainien tarkistettavat muutokset. Alkuperäiset vertailusisällöt ja kaikki päätökset säilyivät. Hyväksyntöjä on edelleen 82 eikä uusia hyväksyntäpäätöksiä tehty. Epävarmoja muutoksia ei julkaistu hyväksyttyinä tuloksina.

Nykyisen ja edellisen julkaisun 44 säilytettävää osatiedostoa tarkistettiin nykyisillä suojauksilla. SQLite-eheys ja viiteavaimet, kaikki päähaaran 2 182 raakaa ottelua sekä kaikki 353 palautetun lähteen alkuperäiset havaintoajat ja tarkistussummat varmennettiin. Lähdeversioita on 18 878. Uuden Arvo-tuonnin johdetut henkilölinkit päivitettiin hyväksyttyihin tunnisteisiin; alkuperäisiä nimiä, seuroja, tulostekstejä tai pisteitä ei muutettu.

Lopullisen sovituksen paikalliset Node-testit: 239/239. Kahdeksan kohdennettua Python-testisarjaa: 86/86. Kohdennetut mobiiliselaintestit: 72/72 läpäisi ilman uusintayrityksiä Android Chromiumissa, iPhone WebKitissä ja 320 pikselin Chromiumissa, mukaan lukien ottelut 87 ja 8 sekä julkaistu kalenterikorjaus. Pakollisen GitHub-testauksen ja oikean julkisen sivun varmennus kirjataan PR:ään #95. Tietosuojaselostetta ei muutettu.

Alkuperäinen jatkotehtävä: ”jatka loppuun sovita PR #95 uusimpaan päähaaraan, testaa ja julkaise korjaukset ja varmista että ottelut 87 ja 8 löytyvät julkiselta sivulta”.
