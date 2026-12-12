# Aineiston käyttöoikeudet ja tietosuojan julkaisuvalmistelu

Tarkistettu 12.12.2026. Tämä on valmisteluraportti ja päätöspohja, ei vahvistus julkaisuluvasta tai valmis oikeudellinen arvio. Julkaisurajausta, tietokannan käyttöoikeuksia tai Git-historiaa ei muutettu.

## Lähdeaineiston käyttöoikeudet

RingerDB:n [virallinen Impressum](https://www.ringerdb.de/en/Info/Impressum.aspx) yksilöi palveluntarjoajaksi NOVASoftware GmbH:n. [Yhteydenottosivu](https://www.ringerdb.de/en/Info/Kontakt.aspx) tarjoaa reitin lupa- ja rajapintakysymyksille. Tarkistetuista sivuista ei löytynyt avointa lisenssiä, joka nimenomaisesti kattaisi tulosten uudelleenjulkaisun, lähdesivujen arkistoinnin ja koneellisen toistuvan keruun. Tämä ei osoita luvan puuttumista palvelun kaikista sopimuksista; kirjallinen lupa tai soveltuva sopimus on vielä vahvistettava.

[Brottlottin suomenkielinen palvelu](https://brottlott.appspot.com/FI) hyödyntää RingerDB-kilpailuja. Sen toiminta ei yksin osoita Painija.fi:lle myönnettyä käyttöoikeutta. [Painiliiton kalenteri](https://www.painiliitto.fi/tapahtumia/) on erillinen lähde. Painiliiton palvelun teknistä suojausta ei kierretä. Indeksoitu maininta kalenteriviennistä ei vielä vahvista pysyvää sallittua koneluettavaa syötettä.

Nykyinen lähdekeruu on ajastettu tunnin välein ja kalenterin vastaanotto päivittäin. Tämä tekninen ajastus ei ole lähdepalvelun lupa. Minuutti- tai 30 sekunnin lähdekeruuta ei pidä ottaa käyttöön ilman lähdepalvelun vahvistusta. Julkinen Kisat kertoo julkaistusta aineistosta ja sen todellisesta tarkistusajasta.

### Valmis yhteydenottoluonnos lähdepalvelulle

Painija.fi kokoaa Suomessa järjestettyjen painikilpailujen julkisia kilpailutuloksia ja ottelutietoja. Haluaisimme vahvistaa luvan tietojen koneelliseen keräämiseen, pitkäaikaiseen lähdearkistointiin ja esittämiseen omassa verkkopalvelussa sekä tulevissa mobiilisovelluksissa. Mitä rajapintaa tai syötettä suosittelette? Mitkä ovat sallitut hakuvälit, välimuistin ja lähdearkiston ehdot sekä lähdemerkinnän vaatimukset? Lupa kattaisi nimet, seurat, sarjat, painoluokat, ottelulistat, pisteet, voittotavat ja sijoitukset, myös alaikäisten kilpailut. Voiko ilmoittautujamääriä tarkistaa tunnin välein ja käynnissä olevan kilpailun otteluita minuutin välein? Miten korjaukset ja tietojen poistopyynnöt välitetään? Pyydämme kirjallisen vahvistuksen soveltuvista käyttöehdoista.

Luonnosta ei lähetetty. Lähettäjän nimi ja yhteystiedot lisätään ennen lähettämistä.

## Todellinen julkinen aineisto

Koneellinen kenttäinventaario on tiedostossa julkisen-aineiston-inventointi-2026-12-12.json. Nykyisessä hyväksytyssä aineistossa on 350 kilpailua, 40 636 sijoitusriviä ja 57 286 ottelua. Sijoitusten varsinaiset kentät ovat nimi, seura, sarja, painoluokka, sijoitus ja pysyvät henkilö-/tulostunnisteet. Erillisiä syntymäaika-, osoite-, sähköposti-, puhelin- tai terveystietokenttiä ei löytynyt sijoitusriveistä. Tämä ei tarkoita, että kaikki lähdearkiston alkuperäiset sivut olisi todettu henkilötiedottomiksi.

Alaikäisten sarjoja on mukana. Hyväksytyissä otteluissa on 329 LOUK- ja 62 FI-koodia. Näistä käyttöliittymä voi ilmaista loukkaantumiseen liittyvän voittotavan. Tällaisen tiedon julkaisutarve ja käsittelyedellytykset on arvioitava erikseen ennen virallista julkaisua; pelkkä kilpailulähteen julkisuus ei ratkaise asiaa.

Sivusto tarjoaa yhteisen SQLite-tiedoston ja julkiset hakuaineistot ladattaviksi. Pages-julkaisun sallittujen tiedostojen lista sisältää myös lähdearkiston ja tarkasti indeksoidut varmuuskopiot. Git-repositorio sisältää alkuperäiset lähteet ja historian. Näkymästä poistaminen ei poista tietoa tiedostoista tai Git-historiasta. Ylläpidon kirjautuminen suojaa palvelinpuolen palautteita ja tiedotteiden muokkaamista; se ei tee julkista kilpailuaineistoa salaiseksi.

### Päätettävät rajausvaihtoehdot

1. Säilytetään kilpailutuloskentät, mutta arvioidaan loukkaantumiskoodien julkinen esitystapa ja lähdearkiston/varmuuskopioiden julkinen jakelu erikseen.
2. Siirretään alkuperäiset lähteet ja palautusversiot yksityiseen säilytykseen ja jaetaan vain hyväksytty julkinen vienti. Tämä tarvitsee erillisen säilytys- ja käyttöoikeusratkaisun; nykyisen julkisen Git-historian kopiot eivät poistu sillä automaattisesti.
3. Rajataan julkaistavia kilpailu-/ikäluokkia vahvistetun käyttötarkoituksen ja käsittelyedellytysten mukaan. Tämä on olennainen toimintaperiaatteen muutos eikä sitä tehty käyttäjältä huomaamatta.

## Tietosuojaselosteen valmis tekninen pohja

Julkisen tietosuoja.html-sivun tekninen kuvaus vastaa nykyistä toimintaa: valinnat ja suosikit ovat laitteella, laskurit ovat vapaaehtoisia, lomake lähetetään vain käyttäjän painalluksesta, tiedotteet luetaan ilman käyttäjäprofiilia ja asennettava sovellus käyttää varmennettua välimuistia. Sivusto ei itse aseta evästeitä. Verkkopalveluntarjoajien yhteyslokit voivat silti sisältää IP-osoitteita; koko palvelua ei kuvata täysin anonyymiksi.

Palautteen palvelinpuolen taulurakenne tarkistettiin lukematta käyttäjien palautesisältöjä: id, created_at, category, message ja read_at. UUID on lähetyksen tunniste, ei käyttäjäprofiili. Lähetys- ja listausfunktioista ei löytynyt palautteiden automaattista poistamista; lähetyksen viiden minuutin sääntö on käyttörajoitus, ei säilytysaika. Palautteen lopullinen säilytysaika ja poistokäytäntö on päätettävä. Mahdollista muualla toteutettua poistotyötä ei tämän rajatun metatietotarkistuksen perusteella suljeta pois.

Täydennettävät tiedot ennen valmista selostetta:

- Rekisterinpitäjän nimi ja julkaistava yhteysosoite: käyttäjän päätös odottaa.
- Julkisten kilpailutietojen käyttötarkoitus, käsittelyperuste sekä alaikäisten ja loukkaantumiseen viittaavien tietojen arvio: vahvistettava, ei keksitty.
- Palautteiden, lähdetodisteiden ja varmuuskopioiden säilytysajat sekä poisto-/rajoitusmenettely: vahvistettava.
- Tietopyynnön vastaanotto, henkilöllisyyden kohtuullinen tarkistus, korjauksen toteutus kaikissa vienneissä/varmuuskopioissa ja vastausmenettely: nimettävä vastuuhenkilö ja toimintatapa.
- Palveluntarjoajien sopimukset, sijainnit ja mahdolliset siirrot: tarkistettava ylläpitäjän sopimuksista; niitä ei päätellä pelkästä projektiosoitteesta.

[Tietosuojavaltuutetun ohje informoinnista](https://www.tietosuoja.fi/organisaatiot/kerro-kasittelysta-rekisteroidylle/) ja [käsittelyperusteista](https://www.tietosuoja.fi/organisaatiot/henkilotietojen-kasittelyperusteet/) toimivat tarkistuslähteinä. Käyttäjä on siirtänyt rekisterinpitäjän yhteystietojen antamisen myöhemmäksi. Julkista sivua ei muutettu näyttämään keskeneräistä selostetta valmiina.
