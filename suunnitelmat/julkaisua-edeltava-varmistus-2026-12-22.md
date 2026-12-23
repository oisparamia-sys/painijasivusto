# Julkaisua edeltävä varmistus

Kirjattu 22.12.2026, päivitetty 23.12.2026. Toteutustila: Työn alla. Kohdat ovat tarkistettavia riskejä, eivät ennalta varmistettuja virheitä.

## P1 – ennen julkaisua

- Varmista ylläpidon palvelinpuolen käyttöoikeudet ja yksityisten tietojen julkaisurajaus.
- Palauta varmuuskopio eristetyssä kopiossa ja varmista hyväksyttyjen tulosten, otteluiden, tunnisteiden ja historian säilyminen. Älä korvaa tuotantoa testissä.
- Testaa epäonnistunut ja keskeytynyt yhteinen automaattihaku; aiempi hyväksytty aineisto säilyy.
- Selvitä aineiston avoimet käyttöluvat ja julkinen rajaus. Älä keksi lupia tai viimeistele käyttäjän myöhemmäksi jättämää tietosuojaselostetta.
- Varmista korjaukset oikealla julkisella sivulla pakollisten testien ja Pages-julkaisun jälkeen.

## P2 – tarkista ja korjaa todetut puutteet

- Ylläpitäjän kaksivaiheisen tunnistautumisen nykytila ja turvallinen käyttöönotto tarvittaessa. Henkilökohtaisen toisen tekijän rekisteröinti edellyttää ylläpitäjää; älä lukitse nykyistä ylläpitäjää ulos.
- Palautekanavan palvelinpuolen kuormitusrajoitus.
- Mahdolliset kaksoisprofiilit: säilytä pysyvät erottamispäätökset ja tunnisteet. Älä yhdistä epävarmoja henkilöitä.
- Aiemmat lähderistiriidat: tarkista nykytila, erottele todelliset muutokset muotoilusta, säilytä hyväksyntäjono.
- PWA:n päivitys ja offline: selainmoottorit sekä mahdollisuuksien mukaan oikeat puhelimet; emulointi ei ole fyysisen laitteen testi.
- Suurten kilpailujen ja painijaprofiilien lataus hitaalla yhteydellä; mittaa ja korjaa todettu pullonkaula.
- Suurennettu teksti, näppäimistö ja ruudunlukijan semantiikka; erittele automaattinen testi ja oikea ruudunlukijakoe.
- Painija- ja kilpailulinkit suoraan avattuina, takaisin/eteenpäin ja aineiston päivityksen jälkeen.

Hyödynnä nykyistä toteutusta. Älä muuta tietokannan käyttöoikeuksia tai turvallisuusvaatimuksia huomaamatta. Älä lähetä tuotantoon testipalautteita tai -tiedotteita, kuormita lähteitä tai kierrä teknisiä suojauksia. Kirjaa todetut tulokset ja ulkoiset esteet tarkistukset-kansioon; arkistoi alkuperäinen teksti vasta toteutettujen kohtien valmistuttua.

## Tarkistettu 22.12.2026

- Korjattu ja paikallisesti testattu palautuksen lähdearkistovirhe, puutteellisen otteluhaun virheelliset muutos-/poistoehdotukset ja suurennetun tekstin navigointi/sivutus.
- Koko oikean aineiston palautuskoe onnistui eristetyssä kopiossa. Mittaus tehty myös julkisella sivulla hitaalla yhteydellä. Ei automaattisia kaksoisprofiileja nykyisessä nimiryhmittelyssä. Ylläpidon palvelinrajat tarkistettu ilman palautesisältöjen lukemista tai tuotantotestiviestejä.
- Erittely: tarkistukset/julkaisuvalmiuden-varmistus-2026-12-22.md ja .json.
- Vielä avoinna: kirjalliset lähde-/uudelleenjulkaisuluvat ja olennainen julkaisurajaus, ylläpitäjän henkilökohtainen toinen tekijä ja sitä tukevan kirjautumisen käyttöönotto, palautekanavan vahvemman lähettäjäkohtaisen suojan ratkaisu sekä fyysisten puhelinten / oikean ruudunlukijan kokeet. Suunnitelmaa ei poisteta keskeneräisenä.

## Täsmennys ja jatkotesti 23.12.2026

- Käyttäjän uusi pyyntö: Painija-valikon valinnat ovat **Sijoitukset** ja **Ottelut**. Muutos koskee valitsinta; kilpailuprofiilien Tulokset-välilehtiä ei nimetä uudelleen. Kielivastineet Placements / Placeringar. Prioriteetti: Avoin, toteutetaan tässä korjauserässä.
- Pakollinen GitHub-koe 50997951928 pysäytti PR:n #134 julkaisun: iPhonen Profiili-laskureiden pitkä teksti ei rivittynyt kaksinkertaisella tekstikoolla. Korjataan yliajava tyylisääntö ja tarkistetaan myös laskuritekstien todelliset tekstirajat, ei vain sivun leveys.
- Julkaise vasta uusien pakollisten testien jälkeen. Aiemman erän #133 julkaisu ja julkiset neljän selainkokoonpanon tarkistukset onnistuivat 22.12.2026. Käyttöluvat ja muut yllä listatut ulkoiset avoimet kohdat säilyvät keskeneräisinä.
