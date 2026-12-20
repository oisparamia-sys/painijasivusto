# Arvo Haaviston ottelunumerot – 20.12.2026

## Juurisyyt

PR:n #95 hyväksytyssä Arvo Haavisto -aineistossa on 87 ottelua, mutta Kisat-viennissä vain seitsemällä oli numero. Numero täydentyy erillisen virallisen ottelulistan arkistoversiosta. Vertailu epäonnistui kahdesta syystä: hyväksytyissä sijoituksissa seuran maamerkintä on esimerkiksi FIN ja ottelulistassa (FIN); lisäksi osa virallisista numeroiduista listoista ei sisällä sarjaotsikkoa. Pelkkä FIN-vertailun korjaaminen palautti numerot vasta 15 ottelulle.

## Korjaus ja rajaukset

Seuravertailu yhtenäistää vain lopussa olevan kolmikirjaimisen maamerkinnän sulut. Maamerkintää ei poisteta: FIN ja EST pysyvät eri arvoina. Sama pätee aineiston SWE-merkintään. Nimiä tai alkuperäisiä seuroja ei muuteta.

Sarjaotsikon puuttuessa virallisesta listasta hyväksytyn painijaparin pitää kuulua kyseisellä painolla täsmälleen yhteen yhteiseen sarjaan. Sarja päätellään vain hyväksytyistä kilpailukohtaisista tulosriveistä. Nimet, seurat, punainen/sininen järjestys, paino, kierros, voittaja, voittotapa ja pisteet tarkistetaan edelleen. Jos otsikko on annettu, sen pitää täsmätä. Jos sopivia lähderivejä tai yhteisiä sarjoja on useita, numeroa ei täydennetä.

Vienti tehtiin nykyisellä yhteisellä työkalulla erillisessä puhtaassa työkopiossa pelkästään jo arkistoidusta aineistosta. Uusia lähdehakuja tai hyväksyntäpäätöksiä ei tehty.

## Tulokset ja testaus

- Kaikilla 87 Arvon ottelulla on nyt lähteestä vahvistettu yksilöllinen numero: 80 numeroa palautui, aiemmat seitsemän säilyivät.
- Ottelu 87: Otto Ketonen – Jonni Sarkkinen. Ottelu 8: Tino Ojala – Mauno Kaura. Molemmat löytyvät puhelinhaulla.
- Kaikki 87 ottelua säilyivät täsmälleen samoina numeroa ja numeron lähdeviitettä lukuun ottamatta. Kaikkien muidenkin vientinäkymien ottelut ja aiemmat numerot säilyivät.
- Sama rajattu vertailukorjaus palautti arkistosta myös 153 Helsinki Openin ja 14 Kooveen aiemmin hyväksytyn ottelun numeroa. Näidenkään tuloksia tai tunnisteita ei muutettu.
- SQLite-tietokannan kaikki taulut säilyivät riveittäin ennallaan lukuun ottamatta johdettuja live_documents-näyttökuvia. Niissä muuttuvat vain numerot ja niiden lähdeviitteet sekä katalogin päivänäkymän päivämäärä. Eheys ja viiteavaimet tarkistettiin.
- data.js, ottelut-data.js, muutosjono.json ja hyvaksyntapaatokset.json säilyivät muuttumattomina.
- Python-testit: 7/7 kilpailusyötteen, 16/16 kilpailuindeksin ja 14/14 ottelukerääjän testiä läpäisivät. Mukana ovat maamerkinnän erot, väärä seura/nimi/paino/sarja/kierros/voittaja/pisteet, kaksinkertainen lähdeosuma ja puuttuvan sarjaotsikon epäselvä tapaus.
- Selaintestit: 9/9 läpäisi ilman uusintayrityksiä Android Chromiumissa, iPhone WebKitissä ja 320 pikselin Chromiumissa. Uusi regressio hakee numerot 87 ja 8, tarkistaa oikeat vastustajat, kaikkien ottelunumeroiden olemassaolon sekä vaakaylivuodon puuttumisen. Hyväksyttyjen historiatulosten rajaus säilyy.

Korjaus lähetetään olemassa olevaan PR:ään #95. Se ei ole tällä tarkistuksella julkaistu julkiselle sivulle. Pakollisen GitHub-testisarjan ja mahdollisen myöhemmän yhdistämisen tilanne näkyy PR:ssä; historiatulosten hyväksyntää ei muuteta tämän korjauksen vuoksi.

## Alkuperäinen suunnitelma

# Arvo Haaviston ottelunumerot

P2. Kirjattu 20.12.2026. Toteutustila: Työn alla.

Korjaa avoimessa PR:ssä #95 oleva ottelunumeroiden kohdistus: seuran lopun (FIN) ja FIN vastaavat toisiaan vain numeroiden täydentämisessä, kun muut ottelutiedot täsmäävät yksiselitteisesti. Säilytä kaikki 87 ottelutulosta ja alkuperäiset nimet, seurat, tunnisteet sekä hyväksyntäpäätökset. Käytä jo arkistoitua virallista lähdettä. Lisää puhelinselaintestit hakuihin 87 ja 8. Älä julkaise epävarmoja ottelutuloksia tai muuta hyväksyntää.
