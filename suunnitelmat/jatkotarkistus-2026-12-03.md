# Käyttäjän jatkotarkistuslista 3.12.2026

Kisat-julkaisun aikana saatu uusi lista. Toteutustila tarkistetaan koodista ja testeistä ennen muutoksia. Käyttäjä hyväksyi kaikki listan puuttuvat kohdat: sekä P1 että P2 toteutetaan Kisat-julkaisun jälkeen.

P1: virheen ilmoitus painijasta, ottelusta ja tuloksesta; tarkistusajat; puuttuvan kilpailun ilmoitus; ylläpidon häiriötiedotteet; automaattinen häiriöilmoitus; hakujen onnistumishistoria; viimeisen toimivan ohjelmaversion palautus; tietokannan varmuuskopio ja palautus; aineistovirheiden hyväksyntäjono.

P2: kilpailujen jakolinkit; omaan kalenteriin lisääminen; viimeksi katsotut; suosikkien siirto ilman tiliä; uusimmat tulokset etusivulla; palautteiden käsittely; anonyymit kävijätilastot; suosituimpien sivujen tilastot; päivittäinen tietokannan kuntoraportti.

Käytettävyystarkistukset: paluun näkymä ja vieritys; kirjoitusvirheet ja nimivariaatiot; tyhjän haun ehdotukset; nopeat painallukset; lataustilat; rajausten nollaus; kaikki kieliversiot; tummien ulkoasujen kontrasti; vaakatila; suorat linkit; suurennettu teksti; virheellisten osoitteiden näkymä ja paluu.

Uutta kävijäseurantaa, toimitustapaa häiriöilmoituksille tai maksullisia palveluita ei oteta tämän kirjauksen perusteella käyttöön. Palautetoimintojen nykyinen toteutus ja käyttöoikeudet selvitetään ensin.

## Toteutus 4.12.2026

Käyttäjä hyväksyi kaikki puuttuvat kohdat sekä rajatun Supabase-laskurimuutoksen. Toteutus tehdään erillisessä ominaisuudet/julkaisuvalmius-20261203-haarassa. Olemassa olevia virheilmoitus-, hyväksyntä-, palautelaatikko-, varmuuskopio-, haku- ja PWA-toimintoja laajennetaan tarvittavilta osin. Päivittäinen kuntotarkistus ei ole uusi kilpailujen lähdehaku. Kalenterin ChatGPT-keruuta ei muuteta.

Lisätyt toiminnot: ottelukohtainen ja puuttuvan kilpailun palaute, hakuyrityksen ajankohta, häiriötiedote ja sen ylläpidon vienti, kalenterin ICS ja tapahtumalinkki, kilpailun jakaminen, viimeksi katsotut, suosikkien yhdistävä vienti/tuonti, tuloslisäyshistorian keruu, kuntoraportti/hakuhistoria ja hälytys GitHub-issuena. Viimeisen testatun sivustoversion palautus käyttää alkuperäistä hyväksyttyä pakettia tai testaa saman commitin uudelleen, jos paketti on vanhentunut. Päähaaran tietokanta säilyy palautuksessa. Tulosaineiston palautus säilyttää nykyisen kalenterin, Kisat-tarkistusjonon ja tunnistenumeroinnin sekä muodostaa Kisat-viittaukset uudelleen.

Vapaaehtoiset Supabase-laskurit keräävät vain päivän, näkymätyypin ja lukumäärän. Ne eivät mittaa yksilöllisiä kävijöitä. Oletus on pois päältä, DNT/GPC estää keruun, eikä nimien, hakujen, painijatunnusten tai tarkkojen osoitteiden lähettämistä tarvita. Ylläpidon lukeminen käyttää samaa hyväksyttyä ylläpitäjärajausta kuin palautelaatikko. Tekninen tietosuojakuvaus päivitetään; aiemmin myöhemmäksi sovittuja rekisterinpitäjän yhteystietoja ei keksitä.

Lopulliset testit ja julkaisu kirjataan tarkistukset/julkaisuvalmius-P1-P2-2026-12-04.md.
