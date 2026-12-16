# Hakujärjestys ja kilpailukortit 16.12.2026

Otteluhaun ehdotukset järjestetään nyt kokonimen, kokonaisten hakusanojen, alkuosumien ja kirjoitusvirheosumien mukaan. Enter käyttää samaa järjestystä. Aiemman vastustajan priorisointi säilyy saman osumatarkkuuden sisällä. Nimien alkuperäistä sisältöä ja epätarkkaa hakua ei muuteta.

Kisat-kortin linkitetty nimi ja seura olivat inline-flex-elementtejä saman rivin sisällä. Henkilön sisältö on nyt pystysuuntainen ja välissä on selvä rako; molemmat linkit säilyvät kosketettavina.

Viimeksi katsottujen vertailu käytti koko osoitetta, jolloin jokainen kilpailun välilehti oli uusi kohde. Vertailu käyttää kilpailutunnusta, säilyttää viimeisimmän osoitteen ja poistaa myös jo tallentuneet kaksoismerkinnät näyttölistasta. Muut katsotut kohteet ja suosikit säilyvät.

Kalenterihaun otsikko ja hakukenttä ilmoittavat haun koskevan valittua kuukautta. Tyhjä tulos kertoo saman ja ehdottaa kuukauden vaihtamista tai rajausten poistamista. Käännökset toimivat FI/EN/SV myös ilman uudelleenlatausta. Tietosuojaselostetta ei muutettu käyttäjän rajauksen mukaisesti.

Node-testit: 238/238. PWA-julkaisun tarkistussummat: kunnossa. Kohdennetut selaintestit: 84/84 kolmessa puhelinselaimessa. Mukana neljä uutta regressiota sekä aiemmat nimivariaatio-, kalenteri- ja henkilökohtaisten toimintojen sarjat. Nimien ja seurojen asettelu tarkistettiin 320 × 568 -koossa kaikissa neljässä ulkoasussa. Vanhojen kuuden kilpailumerkinnän palautuminen yhdeksi, toisen katsotun kohteen säilyminen ja viimeisimmän välilehden avaaminen testattiin. Ensimmäisen paikallisen koeluonnoksen väärät testi-id:t korjattiin ennen tätä onnistunutta sarjaa. PWA-tiedostot muodostettiin nykyisellä vientityökalulla.

Pakollisten GitHub-testien ja julkisen sivun tarkistuksen lopputulos kirjataan muutospyyntöön; paikallinen testi ei yksin tarkoita julkaistua muutosta.

## Alkuperäinen suunnitelma

# Hakujärjestys, ottelukortit ja viimeksi katsotut

P2/P3, 15.12.2026. Toteuta käyttäjän neljä ilmoittamaa korjausta: tarkat sana- ja alkuosumat ennen epätarkkoja otteluhaussa; painijan nimi ja seura eri riveille; viimeksi katsottujen kilpailujen yhdistäminen kilpailutunnuksen perusteella viimeisin näkymä säilyttäen; kalenterin kuukausirajauksen selventäminen FI/EN/SV. Älä muuta tietosuojaselostetta tai aineistoa. Lisää kohdennetut selaintestit, tarkista puhelinkoko ja julkaise pakollisten testien kautta.

## Yhdistetyn version lisävarmistus

Uusimpaan hyväksyttyyn aineistoon sovitetun kokonaisuuden kohdennetut selaintestit: 39/39. Neljän uuden regression loppuvarmistus: 36/36 (kolme peräkkäistä kierrosta kaikissa kolmessa selainkokoonpanossa, ei uusintayrityksiä). Myöhemmässä lisäajossa löytyi testin kahden erillisen boundingBox-kutsun ajoituskilpa WebKitissä: kortti saattoi vaihtua mittausten välissä. Testi mittaa nyt molemmat linkit yhdestä nykyisestä kortista samalla kertaa ja odottaa vaadittua näkyvää asettelua. Näkyvyys-, vähimmäisväli- ja ylivuototarkistuksia ei poistettu. Hakutesti varmentaa tarkat sanat/alkuosumat ja Enterin valinnan jäädyttämättä ensimmäiseksi yhtä nimettyä henkilöä; useat oikeat Arvi-/Arv-osumat sallitaan tulevissa aineistoissa.
