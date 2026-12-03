# ChatGPT-kisakalenteriautomaation yhdistäminen

Prioriteetti: P1. Kirjattu ja päivitetty 3.12.2026. Tila: Työn alla.

Vastaanota päivittäin klo 6 Suomen aikaa ChatGPT:n tarkistama osittainen kalenteriaineisto suojatulla GitHub-ketjulla. Julkaistaan vastaanottotyökalu ja työnkulku päähaaraan, määritellään JSON ja tarkat käyttöohjeet, sisällytetään tapahtumat samaan SQLite-tietokantaan ja varmistetaan säilyvä historia sekä pysyvät tunnisteet. Puutteellisen haun poissaolo ei ole peruutus. Ajantasainen täysi lähde selvitetään; suojauksia ei kierretä. Vanha kalenterin ajastettu lähdehaku poistetaan vasta todistetun korvaavan haun ja julkaisun jälkeen. Kilpailujen ja otteluiden yhteinen automaattihaku säilyy.

Lähtötilanne vahvistettu 3.12.: 173 tapahtumaa ja 61 tulevaa kilpailua. Päähaarasta puuttuvat vastaanottotiedostot ovat jo aiemmassa kehityshaarassa, jonka julkaisu viimeistellään ensin. Virallisen etusivun kalenteri näyttää joulukuun 8 tapahtumaa, mutta varsinainen kalenterin hakutulos lokakuuta. Koko kalenterin ajantasaista syötettä ei ole vahvistettu. Yksittäisille tapahtumille näkyy ICS-lataus, jonka toimivuutta ei ole vielä vahvistettu.

Vanhan ajastetun lähdehaun sammutus toteutetaan valmiusmuuttujalla PAINI_CHATGPT_CALENDAR_READY. Arvo true asetetaan vasta oikean koetuonnin ja julkisen kalenterimanifestin tarkistuksen jälkeen. Manuaalinen haku ja kaikki yhteiset tarkistus- ja julkaisutoiminnot jäävät käyttöön.
