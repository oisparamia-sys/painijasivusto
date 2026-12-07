# Mestarit-testiulkoasu

Käyttäjän 5.12.2026 tehtävänanto: koko julkisen käyttöliittymän oma sinikultaiseen peli-ilmeeseen pohjautuva testiulkoasu nykyisten neljän vaihtoehdon rinnalle. Oletus pysyy nykyisenä. Uusi ilme on vapaaehtoinen testivalinta. Oletusilme ei vaihdu ilman käyttäjän myöhempää hyväksyntää.

Toteutus käyttää samoja näkymiä, hakuja, tunnisteita, aineistoa ja suosikkeja. Ulkoasu on data-appearance=champions, osoiteparametri ilme=mestarit. Ei uutta palvelua, tietokantaa tai rinnakkaista hakulogiikkaa.

Visuaalinen rakenne: kuvitettu etusivu ja reittikortit; areenapäät kilpailuissa ja kalenterissa; neutraali painijakuvake, alkuperäiset mitalisijoitusluvut ja saavutuspokaalit; yleiskatsaus/tulokset/historia saman profiilin sisällä; yhtenäiset lomakkeet, hakuvalinnat, ilmoitukset, dialogit ja alapalkki. Oma SVG-kuvakejärjestelmä, ei tekstiemojia. Vähennetty liike, näkyvä kohdistus ja pienet näyttökoot huomioidaan.

Grafiikka: kaksi alkuperäistä sisäänrakennetulla kuvageneraattorilla tuotettua kuvitusta (kuvitteellinen aikuinen painija ja tyhjä painiareena). Pakatut 800/1536-kuvat tallennetaan assets/champions-kansioon; neutraali profiilikuvake ei väitä esittävänsä oikeaa urheilijaa. Generointikehotteet ja alkuperäseloste kirjataan samaan kansioon.

Testit: kaikkien näkymien toiminnalliset Chromium-/WebKit-puhelinkokeet, 320/390/768/1280-leveydet, vaaka-asento, tekstin suurennus, kieli- ja ulkoasunvaihto, profiilin laskettujen lukujen säilyminen, suosikit ja hakuehdotukset, dialogit, vähennetty liike sekä PWA-vientitarkistus ja offline-kuori. Tarkat toteutuneet tulokset: tarkistukset/mestarit-ulkoasu-2026-12-05.md. Kuvakaappaukset samaan tarkistukset-kansioon.

Käyttäjän tarkennukset: hahmot ovat selvästi animaatiohahmoja, eivät realistisia ihmisiä. Uudessa testiulkoasussa erilliset Tuloshaku- ja Avaa otteluhaku -kortit yhdistetään Painija-kortiksi, joka avaa olemassa olevan Painija-valikon. Molemmat haut ja nykyinen alapalkki säilyvät.
