# Etusivun pikapainikkeet 18.12.2026

Kolmen sarakkeen asettelu jätti 320 pikselin näytössä liian vähän tilaa pitkille ruotsinkielisille sanoille. Lisäksi enintään 350 pikselin vanha sääntö pakotti overflow-wrap:normal!important-asetuksen, joten sana ei päässyt rivittymään.

Enintään 400 pikselin leveillä näytöillä neljän aiemman ulkoasun pikatoiminnot ovat nyt kahdessa sarakkeessa. Seurojen painike käyttää seuraavan rivin koko leveyttä. Pitkät sanat saavat rivittyä painikkeen sisällä ja sisältö saa kasvattaa korkeutta; mitään tekstiä ei leikata pois. Jo valmiiksi yksisarakkeinen Mestarit-ulkoasu säilyy omassa asettelussaan.

Kohdennettu Playwright-regressio läpäisi 3/3 selainkokoonpanoa. Kukin tarkisti suomen, englannin ja ruotsin kaikissa viidessä ulkoasussa 320 × 568 ja 390 × 568 -koossa (yhteensä 90 yhdistelmää). Tarkistuksissa mitattiin todellisten tekstirivien rajat, painikkeen sisäinen leveys/korkeus, vähintään 44 pikselin kosketuskorkeus ja koko sivun vaakaylivuodon puuttuminen. Tulokset- ja Ottelut-pikatoimintojen siirtymät testattiin myös. PWA-tiedostot muodostettiin nykyisellä vientityökalulla.

Myös lopullisen sovitetun aineiston 42 kohdennettua selaintestiä läpäisivät kaikissa kolmessa selainkokoonpanossa ilman uusintayrityksiä. Node-testeistä läpäisi 238/238 ja Python-testeistä 85/85.

Pakollinen koko GitHub-testisarja ja julkisen sivun tarkistus tehdään yhdistetylle julkaisuversiolle. Niiden lopputulos merkitään muutospyyntöön #95. Tietosuojaselostetta ei muutettu.

## Alkuperäinen suunnitelma

# Etusivun ruotsinkieliset pikapainikkeet

P2. Kirjattu 18.12.2026. Toteutustila: Työn alla.

Korjaa nykyisen ulkoasun Resultatsökning- ja Öppna matchsökning -painikkeiden päällekkäiset tekstit 320 × 568 -puhelinkoossa. Käytä pienillä näytöillä yhtä tai kahta saraketta, hallittua sanan rivittymistä ja riittävää korkeutta. Tarkista suomi, englanti ja ruotsi sekä nykyiset muut ulkoasut. Säilytä pikatoimintojen toiminta. Lisää kohdennettu regressiotesti ja kirjaa tulokset tarkistukset-kansioon. Tietosuojaselostetta ei muuteta.
