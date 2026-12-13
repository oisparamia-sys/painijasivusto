# P1/P2 – Tiedotteet, kieliversiot ja Kisat-julkaisun este

13.12.2026. Toteutus omassa kehityshaarassa, normaali muutospyyntö ja pakolliset testit ennen julkaisua. Ei tuotantotiedotteiden kirjoittamista, tietokannan käyttöoikeusmuutoksia tai testivaatimusten heikentämistä.

Tiedotteiden välilehtisynkronointi: validoitu uusi paikallinen aineisto otetaan vastaan storage-tapahtumasta kirjoittamatta sitä takaisin. Sulkemisvalinnat ja poistaminen päivittyvät muihin välilehtiin; taustavälilehti näyttää uuden tiedotteen aktivoituessaan. Tuore yhteinen aineisto estää ylimääräisen taustahaun, manuaalinen tarkistus säilyy. Vanhempi tai virheellinen aineisto ei syrjäytä uudempaa. Eri selainprofiilien ja laitteiden sulkemisvalinnat pysyvät erillisinä. Ulkoasu ja Supabase-palvelu säilyvät.

Kielikorjaukset: nykyiset kokonaiset tietosuojakappaleet, pysyvät suomenkieliset lähdeavaimet henkilökohtaisissa painikkeissa, viimeksi katsotut ja hakuaikaleima, kilpailutilat, erikseen käännetty voittotapa, Näytä lisää ja tyhjä lista, seurakorttien yksikkö/monikko, palautekontekstin kenttänimet, ilmoittautujien tarkistusajan locale sekä sivuotsikot. Alkuperäisiä nimiä ja osoitteita ei käännetä. Testataan myös alun perin ruotsiksi avattu sivu ja FI → EN → SV → FI ilman uudelleenlatausta.

Kisat P1: aineistoehdotuksen #83 testi odotti koko elävästä aineistosta vain yhtä Oliver Isokorpi -hakuehdotusta. Tuonti lisäsi erillisen lähdenimen Olivers Isokorpi; fuzzy-haku palauttaa sen oikein. Alias-deduplikoinnin koe eristetään omiin riveihin ja nykyisen aineiston kokeessa säilytetään myös samankaltainen nimi. Henkilöitä ei yhdistetä arvaamalla eikä testiä ohiteta.

Helsinki Openin hyväksyttyyn tulokseen voidaan liittää puuttuva näyttönumero vain yksiselitteisesti saman arkistoidun vertailusivun rivistä: kulmat, lähdenimet, seurat, sarja, painoluokka, kierros, voittaja, voittotapa ja pisteet täsmäävät. Epäselvä vastaavuus jää ilman numeroa. Voittajia, sijoituksia ja pysyviä tunnisteita ei muuteta. Arkiston luku käyttää tietokannan lukuyhteyttä ja säilyttää käyttöliittymän riippumattomuuden verkkohakulukosta. Vienti synkronoi numerometatiedot samaan tietokantaan ja julkiseen aineistoon.

Tulokseton kortti kertoo jatkossa, että tulosta ei ole tässä tallennetussa aineistossa. Se ei väitä, ettei tulosta olisi lähteessä. Osittaisuuden ja epäonnistuneiden lähdeosien varoitukset säilyvät.

Julkaisuvarmistus: kaikki pakolliset GitHub-testit, juuri testatun pääversion Pages-julkaisu, julkisen sivun ottelu 556 (Aleksius Lampila, selätys, 0–6), aineistoversiot ja alkuperäisten käyttäjämuutosten säilyminen. Tulokset kirjataan tarkistukset-kansioon sekä lopulliset julkaisutiedot muutospyyntöön.

Taustalla avatun välilehden ensikäynnistys tarkistetaan erikseen: levyltä luettu vanha välimuisti ei ole juuri verkosta tai toisesta välilehdestä vastaanotettu tarkistus. Sen lukeminen ei saa aloittaa verkkotarkistuksen 30 sekunnin odotusaikaa.
