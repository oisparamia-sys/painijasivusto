# Aineiston automaattisen päivittymisen palautuminen

Kriittinen selvitys asetettiin ulkoasujulkaisun ja tilastosuostumuksen edelle 5.12.2026. Julkinen sivusto ja aiemmin tallennettu aineisto tarkistetaan erikseen. Eheystarkistuksia tai varoituksia ei poisteta.

Ensihavainnot: julkinen uusi selain lataa aineiston Chromiumissa ja WebKitissä. Kaikkien 46 manifestissa/indeksissä viitatun tiedoston SHA-256 vastaa julkista aineistoa. Minin aiempi testipalvelin portissa 8876 ei vastannut; se käynnistettiin normaalilla suojatulla käynnistimellä uudelleen. Avaimia tai käyttöoikeuksia ei muutettu. Uusi testiselaimen yhteys latautuu kummassakin selaimessa virheittä.

Selvitetään välimuistin palautuminen, lyhyen katkon jälkeinen automaattinen uudelleenyritys ilman uutta focus/online-tapahtumaa, toistettavat ajoitusvirheet sekä epäonnistunut 47478221748. Sen loki osoitti suosikkitestin kutsuneen rajapintaa ennen asetustilan alustusta; sitä ei pidetä aineiston tarkistussummavirheenä.

Tarkka juurisyy, korjaus ja toteutuneet testit kirjataan tarkistukset-kansioon. Tiedonkeruun, julkaisun ja selaimen verkkoyhteyden ongelmia ei sekoiteta toisiinsa.
