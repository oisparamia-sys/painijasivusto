# Kalenterin aluemestaruusrajaus – 20.12.2026

## Syy ja korjaus

Tapahtumalla painiliitto-19570-0r on lähdeaineistossa Cup-luokitus, koska sen nimessä on Nuorten Suomi Cup. Rajaus tarkisti vain tämän yhden luokituksen, vaikka vahvistetussa otsikossa on myös Länsi-Suomen aluemestaruuskilpailut.

Kalenterin yhteinen rajaus tunnistaa nyt kilpailun otsikosta rinnakkaisen alue-/piirinmestaruusluokituksen. Lähteen Cup-luokitus, tapahtumatunnus, ajankohta ja kaikki muut tiedot säilyvät. Tapahtuma löytyy kerran kussakin rajauksessa: Kaikki kilpailut, Alue- ja piirinmestaruudet ja Cup-kilpailut. Myös rinnakkaisen luokan suomen-, englannin- ja ruotsinkieliset nimet kuuluvat hakutekstiin. Leiri-, koulutus-, kokous- ja muut tapahtumat eivät tule mestaruusrajaukseen pelkän otsikossa mainitun kilpailun perusteella.

## Tarkistukset

- Ennen korjausta oikea 9.1.2027 tapahtuma löytyi kaikista kilpailuista ja Cupista, mutta ei alue-/piirinmestaruuksista. Korjauksen jälkeen kaikki kolme rajausta löytävät sen kerran.
- 16/16 Node-kalenteritestiä ja 10/10 Python-kalenteritestiä läpäisivät. Mukana ovat lähdetietojen muuttumattomuus ja oheistapahtumien poissulkeminen.
- 30/30 selaintestiä läpäisi ilman uusintayrityksiä: Android Chromium, iPhone WebKit ja 320 pikselin Chromium. Uusi regressio tarkisti tammikuun todellisen tapahtuman kaikilla kolmella kielellä, molemmat yksittäiset rajaukset, kaikki kilpailut, rajaamattoman listan, tapahtumaikkunan, sivun päivittämisen ja vaakaylivuodon puuttumisen.
- PWA-ohjelmistoluettelo ja Service Worker muodostettiin nykyisellä vientityökalulla. Kalenteri-, kilpailu- tai henkilötietoja ei muutettu.

Pakollinen GitHub-testisarja ja julkaisu tarkistetaan korjauksen omasta muutospyynnöstä. Muutos tehtiin erillisessä kehityshaarassa pääversiosta 34752e21; aiempi korjaushaara säilyy erillään. Tietosuojaselostetta ei muutettu.

## Alkuperäinen suunnitelma

# Kalenterin aluemestaruusrajaus

P2. Kirjattu 20.12.2026. Toteutustila: Työn alla.

Mannin Matsit ja Länsi-Suomen aluemestaruuskilpailut – Nuorten Suomi Cup (9.1.2027) pitää löytyä sekä Cup- että alue- ja piirinmestaruusrajauksella. Säilytä lähdetiedot ja nykyinen Cup-luokitus. Käytä kilpailun vahvistetun otsikon mestaruustietoa rinnakkaiseen rajaukseen; älä ota valmistavia leirejä tai koulutuksia mestaruuskilpailuiksi. Testaa oikea tammikuun tapahtuma, molemmat rajaukset, tyhjennys sekä puhelinkäyttö kaikilla kolmella kielellä.
