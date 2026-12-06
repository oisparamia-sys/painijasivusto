# PWA:n päivitysjonon palautuminen 5.12.2026

Macille asennetussa oikeassa Safari-PWA:ssa ohjelmistotiedosto latautui nopeasti, mutta selaimen ServiceWorkerRegistration.update-operaatio jäi kesken. Käyttöliittymän aikakatkaisu ei keskeytä tätä natiivia operaatiota. Sivuston aiempi koodi vapautti vain oman checking-lippunsa, jolloin seuraava painallus tai paluu sivulle saattoi aloittaa uuden päivitystyön edelleen keskeneräisen työn rinnalle.

Säilytetään erikseen yhden oikean selaintason päivitystyön omistajuus, kunnes myös asennus ja version varmistus valmistuvat tai epäonnistuvat. Käyttöliittymän määräaika saa palauttaa painikkeen käyttöön mutta ei saa hukata keskeneräistä työtä. Jo asentuvan työn aikana ei aloiteta uutta update-kutsua. Myöhäinen onnistuminen päivittää käyttöliittymän ja onnistuneen tarkistuksen ajan ilman uutta verkkotarkistusta.

Säilytetään ohjelmiston tarkistussummat, monen välilehden tilanpalautus, atominen aktivointi ja offline-aineistot. Erotetaan edelleen käynnissä oleva lataus selaimen vastaamattomasta päivitysyhteydestä. Asennetulle sovellukselle annetaan viimeksi mainitussa tilanteessa ohje avata vain kyseinen sovellus uudelleen; muita ikkunoita tai välimuisteja ei tarvitse poistaa.

Lisätään pysyvä yksikkö- ja selaintesti tilanteelle, jossa alkuperäinen päivityspyyntö ylittää käyttöliittymän määräajan, käyttäjä yrittää toistuvasti uudelleen ja alkuperäinen pyyntö valmistuu lopulta. Testin tulee todistaa, ettei syntynyt uusia selaintason päivitystöitä ja että uusi versio on lopulta käytettävissä.

Sama korjaus sovelletaan myös minin yksityiseen kehityshaaraan sen omalla PWA-vientityökalulla. Yksityisiä tiedostoja, avaimia tai kehityshaaraa ei julkaista. Sinisen testinäkymän selvitys rajattiin käyttäjän pyynnöstä pois tästä jatkotyöstä. Muut aiemmat ulkoasu-, suostumus- ja tiedotetyöt säilyvät erillisinä.
