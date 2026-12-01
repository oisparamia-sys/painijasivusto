# P1 – Sivustopäivitykset useassa välilehdessä

Kirjattu ja päivitetty: 01.12.2026
Prioriteetti: P1
Toteutustila: Toteutettu (koodi ja paikalliset tarkistukset 01.12.2026)

Käyttäjän pyyntö: korjataan ohjelmistopäivitys ennen muiden ominaisuuksien jatkamista.
Uusi versio tunnistetaan automaattisesti ja voidaan ottaa käyttöön sulkematta muita
välilehtiä tai asennettua PWA-sovellusta. Muut avoimet näkymät siirtyvät hallitusti
uuteen versioon. Säilytetään yhtenäiset, tarkistetut sivustoversiot, aiempi toimiva
versio virhetilanteessa, offline-käyttö ja suojaus uudelleenlataussilmukoilta.

Ilmoituksessa ovat Päivitä nyt ja Myöhemmin. Myöhemmin sulkee saman version
ilmoituksen, mutta asetuksista voi edelleen päivittää ja tarkistaa päivitykset.
Asetukset näyttävät nykyisen version ja uuden version saatavuuden.
Näkymät, haut, rajaukset, profiilit, kalenteri, vieritys, suosikit, ilmoitukset,
kieli, ulkoasu, etusivun valinnat ja palauteluonnos säilytetään mahdollisuuksien mukaan.
Tarkistukset avattaessa, palatessa, verkon palautuessa ja 15 minuutin välein.
Ohjelmisto-, kilpailuaineisto- ja kalenteripäivitykset pysyvät erillisinä.

Toteutus erillisessä kehityshaarassa korjaus/pwa-paivitys-20261201.
Testataan yksi, kaksi ja viisi välilehteä, PWA, lykkäys ja asetuksista päivitys,
tilan säilyminen, katkennut ja epäonnistunut päivitys, offline ja peräkkäiset versiot
Androidilla, iPhonella ja tietokoneella. Lisätään pysyvät regressiotestit.
Tulokset ja juurisyy kirjataan tarkistukset-kansioon. Julkaistaan vain pakolliset
testit läpäissyt versio nykyisellä GitHubin suojatulla julkaisupolulla.

Keskeneräinen yksityinen Kisat-kehitysversio on erillisessä paikallisessa haarassa
kehitys/kisat-yksityinen-20261201 eikä kuulu tähän julkiseen korjaukseen.

Toteutus ja paikalliset testitulokset: tarkistukset/pwa-paivitys-P1-2026-12-01.txt.
Julkaisuehtona pysyvät GitHubin täydet pakolliset testit ennen yhdistämistä ja
Pages-julkaisua. Ensimmäisen vanhasta koodista siirtymisen tilarajoitus on
kuvattu tarkistusraportissa ja kerrottu käyttäjälle.
