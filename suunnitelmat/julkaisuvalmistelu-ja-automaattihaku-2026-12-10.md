# Julkaisun valmistelu ja automaattihaun toimintavarmuus

Kirjattu 10.12.2026, päivitetty 12.12.2026. Tila: Työn alla. Käyttäjä pyysi toteuttamaan itsenäisesti kaikki valmisteltavissa olevat julkaisutarkistukset sekä selvittämään ja korjaamaan epäonnistuneiden automaattihakujen syyt. Lähtöversio fe13bbaf. Työt kehityshaarassa kehitys/julkaisuvalmistelu-ja-automaattihaku-20261210. Alkuperäisen projektikansion kahdeksan keskeneräistä muutosta säilytetään.

## P1 – Automaattihakujen virheiden selvitys ja korjaus

Tutkitaan viimeisimmät kilpailuhaun, kalenterituonnin ja niiden testaus-/julkaisuketjun epäonnistumiset lokeista. Erotetaan jo korjatut vanhat virheet, hylätty epäkelpo aineisto, tarkoitukselliset ohitukset ja nykyiset korjaustarpeet. Lisätään toistettaviin juurisyihin kohdistuvat regressiot. Lähdehäiriöiden pitää säilyttää toimiva aineisto, ilmoittaa todellinen virhe ja tukea turvallista uutta yritystä. Ei uusia erillisiä kerääjiä, lähdesuojausten kiertoa, heikennettyä validointia tai haarasuojausten poistamista. Kaikkien tulevien ulkoisten häiriöiden estämistä ei luvata.

## P1 – Neljä odottavaa ottelumuutosta

Verrataan nykyistä hyväksyttyä aineistoa, ehdotuksia ja virallisia lähteitä. Vahvistetut korjaukset valmistellaan hyväksyntään; puuttuva tai epävarma lähde ei oikeuta vanhojen tulosten poistoon. Säilytetään tunnisteet, lähteet ja historia.

## P1 – Käyttöehdot ja julkisen aineiston rajaus

Selvitetään virallisista lähteistä RingerDB/LigaDB-, Brottlott- ja Painiliitto-aineiston käyttöehdot ja saatavilla olevat käyttöluvat. Julkinen luettavuus ei yksin ole lupa uudelleenjulkaisuun. Yhteydenottoja ei lähetetä ilman erillistä pyyntöä. Inventoidaan sivuston, ladattavien tiedostojen ja julkisen repositorion henkilötiedot, alaikäiset ja loukkaantumiseen viittaavat merkinnät. Valmistellaan rajausvaihtoehdot; olennaiset julkaisu- ja käyttöoikeusmuutokset jäävät käyttäjän päätettäviksi.

## P1 – Tietosuojaselosteen valmistelu

Täsmennetään tekninen kuvaus todellisten tallennusten, palautepalvelun, tiedotteiden ja palveluntarjoajien mukaan. Valmistellaan käsittelytarkoitusten, säilytysaikojen ja tietopyyntömenettelyn dokumentaatio. Rekisterinpitäjän nimeä, julkaistavaa sähköpostia ja käsittelyperustetta ei keksitä; nämä ovat aiemmin myöhemmäksi sovittuja tietoja. Ei uusia evästeitä tai käyttäjäprofiileja eikä tietokannan käyttöoikeuksien muutoksia.

## P2 – Suorituskyky, saavutettavuus, kielet ja hakukoneet

Etsitään mittaamalla vahvistettavat pullonkaulat ja korjataan tarkoituksenmukaisesti. Tarkistetaan suurennettu teksti, näppäimistö, nimet/tilat, kolme kieltä, metadata ja jaettavat osoitteet. Ei väitetä selainprofiilin CPU-hidastusta fyysisen laitteen kokeeksi. Nykyiset fuzzy-haut, nimivariaatiot ja päivämäärähaut säilytetään.

## P2 – Ylläpidon muutoslistojen tiivistäminen

Käyttäjän lisäpyyntö: kaikki Näytä rivien ja tietojen muutokset -listat ovat aluksi suljettuja. Kilpailun nimi, päivämäärä sekä lisäysten, korjausten, poistoehdotusten ja tietomuutosten määrät näkyvät myös suljettuna. Jokainen lista avataan erikseen, avausvalinta säilyy normaalin käytön aikana eikä avaus/sulkeminen siirrä vieritystä tarpeettomasti. Puhelinkäyttö tarkistetaan. Hyväksyntä, hylkäys, muutostiedot ja tietokanta pysyvät ennallaan. Käytetään nykyistä muutosjonon esityskoodia, ei uutta käsittelylogiikkaa.

## P1 – Lopullinen julkaisutarkistus

Tarkistetaan aineiston eheys, varmuuskopiointi ja palautus, automaattihaku ja hälytykset sekä vaikutukset muihin näkymiin. Kohdennetut ja vaaditut testit, täydellinen diff, tehtävään kuuluva commit ja normaali suojattu julkaisu. Kirjataan tulokset tarkistukset-kansioon ja varmennetaan todellinen julkinen versio. Valmiit suunnitelman osat arkistoidaan raporttiin; ulkoiset päätökset pidetään avoimina.

## P2 – Palautelomakkeen kontrasti

Lisätty 12.12.2026. Korjataan valkoisella palautelomakkeella liian vaalea ohjeteksti (havaittu 1,61:1). Asetetaan ohjeelle tumma väri ja tarkistetaan vaalea/tumma teema sekä kaikki ulkoasuvaihtoehdot. Tarkistetaan myös kirjoitetun tekstin erottuminen ja säilytetään lomakkeen toiminta. Kohdennettu saavutettavuusregressio.

## Toteutustilanne 12.12.2026

Koodikorjaukset, neljän kilpailun lähdetarkistus, aiheettomien ehdotusten peruminen, käyttöoikeus-/tietosuojan valmisteluraportti ja suorituskykymittaukset on tehty. Yksityiskohtaiset tulokset: tarkistukset/julkaisuvalmistelu-ja-automaattihaku-2026-12-12.md. Täysi selaintestistö ja suojattu GitHub-julkaisu odottavat valmistumista. Pidetään suunnitelma jäljellä olevien omistaja-/lupapäätösten sekä yksittäisen toistumattoman CI-PWA-havainnon vuoksi. Näitä ei merkitä tehdyiksi ilman näyttöä.
