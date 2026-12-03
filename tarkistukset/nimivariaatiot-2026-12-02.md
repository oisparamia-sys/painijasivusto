# Numeropäätteet ja yhdysmerkilliset nimet, 2.12.2026

Käyttäjän pyytämä korjaus: saman nimen numerolliset sarjamerkinnät ja yhdysmerkilliset kirjoitusasut tunnistetaan samaksi henkilöksi. Korjaus on olemassa olevassa yhteisessä rekisteri- ja automaattihakuketjussa, ei erillisessä haussa.

NFC-normalisointi, kirjainkoon ja välilyöntien yhtenäistäminen säilyvät. Täyden etu- ja sukunimen lopusta poistetaan positiivinen numeropääte myös ilman välilyöntiä. Kirjainten väliset yhdysmerkit huomioidaan vertailussa; itse nimen oikeinkirjoitusta ei arvata. Aksentteja, muita numeroita tai roomalaisia jälkiliitteitä ei poisteta henkilöiden tunnistuksesta. Lähteen tulosrivin name-kenttä pysyy alkuperäisenä. Profiilin näyttönimi puhdistetaan numeropäätteestä, ja tuloslista sekä hakuehdotukset käyttävät profiilin nimeä. Alkuperäiset nimimuodot jäävät haettaviksi.

114 nimiryhmässä yhdistettiin 124 profiilia, 167 tuloksen henkilöviittausta kohdistui olemassa olevaan tunnisteeseen ja 9 säilyvän profiilin numeropääte siistittiin. Kaikki vanhat tunnisteet jäävät rekisterihistoriaan ja linkit ohjautuvat oikeaan aktiiviseen tunnisteeseen. Uusia tunnuksia ei varattu. Yhdistäminen ja nimen siistintä kirjattiin yhdeksi peruttavaksi historiatapahtumaksi. Yksi pysyvästi erotettu nimiryhmä jäi ennalleen; kolmas profiili ei voi yhdistää sitä välillisesti.

Oliver Isokorpi, Oliver Iso-Korpi ja Oliver Isokorpi1 kohdistuvat tunnisteeseen painija-000067. Hakuehdotukset eivät toista saman tunnisteen eri lähdenimiä. Eri henkilöiksi erotetut saman nimiset tunnisteet säilyvät erillisinä.

Aineiston säilymistarkistus: 348 kilpailua, 40 529 tulosriviä ja 57 144 ottelua. Kaikkien tulosrivien kentät henkilöviittausta lukuun ottamatta vertailtiin täsmälleen ennen–jälkeen; myös alkuperäiset nimet, tulostunnisteet, sijoitukset ja lähdetiedot säilyivät. Kaikki ottelut vertailtiin kokonaisuudessaan ja säilyivät ennallaan. Otteluiden osallistujaviittaukset sidottiin pysyvien tulostunnusten kautta. Tunnuslaskurit eivät muuttuneet. Yhteinen SQLite-tietokanta ja julkiset aineistot muodostettiin työkaluilla uudelleen.

Lisäksi korjattiin AM-kilpailujen luokittelu aluemestaruuskilpailuiksi ja otteluhaun pois jätettyjen otteluiden ilmoitus käyttämään samaa vuosirajausta kuin näkyvät ottelut. Näillä on omat regressiotestit.

33 kohdennettua selaintestiä hyväksytty Android-, iPhone- ja kapean puhelimen profiileilla. Kaikki 191 Node-testiä ja 72 Python-testiä hyväksyttiin. Koko sivuston 267 selaintestiä hyväksyttiin ennen viimeistä otteluhaun ja palautelomakkeen korjausta; niiden jälkeen kaikki 90 kyseisiin muutoksiin, PWA-päivityksiin, offline-käyttöön, turvallisuuteen ja julkaisuvalmiuteen kohdistuvaa selaintestiä hyväksyttiin. Otteluhaun hakusanat yhdistävät yhdysmerkilliset osat, mutta hakemisto säilyttää myös osat erikseen. Palautelomake sulkeutuu selaimen historiaa käytettäessä, ei siirrä kohdistusta poistuneeseen profiiliin ja säilyttää luonnostekstin. Julkaisua ei päätellä paikallisista testeistä.

## Tämän commitin tiedostot

- `aineisto-manifest.json`
- `athlete-registry.js`
- `data.js`
- `database-public-index.json`
- `etusivu-aineisto.json`
- `index.html`
- `kattavuus.json`
- `kattavuushistoria.json`
- `ottelut-data.js`
- `ottelut-manifest.json`
- `ottelut-public.json`
- `ottelut.js`
- `palaute.js`
- `pwa-assets.json`
- `pwa.js`
- `script.js`
- `search-assist.js`
- `site-utils.js`
- `sw.js`
- `tarkistukset/julkaisuvalmius-2026-12-02.md`
- `tarkistukset/nimivariaatiot-2026-12-02.md`
- `tarkistukset/pwa-paivityspainike-2026-12-02.md`
- `tietokanta-tila.json`
- `tietokanta.sqlite.gz`
- `tietosuoja.html`
- `tools/browser-tests/name-variants.spec.cjs`
- `tools/browser-tests/pwa-check.spec.cjs`
- `tools/sync-identities.cjs`
- `tools/test-bouts-ui.cjs`
- `tools/test-identities.cjs`
- `tools/test-pwa-ui.cjs`
- `tools/test-site-utils.cjs`
- `translations.js`
- `tulokset/athletes-0a4a9aac7ce2840c10321791c5b60659188b00f68cd4f63b3a3744b30f44de4c.json`
- `tulokset/athletes-1ca7591b2b8506d3c15eb76b55392217c4d201ec56f89eec9bff1249962d6a76.json`
- `tulokset/athletes-292b3672f9bbd45fec12c92dcc58566b437d9609fe395d968edbc3b389ff2ea7.json`
- `tulokset/athletes-2cbd427652c8b60fc3c619e302b49a82abd1d420abe1580f389d4efd324517b4.json`
- `tulokset/athletes-3eb1fdd1213bba0ab98ee005d1ae4ac31c409d42a75f6174a62deaa41f0a6e9e.json`
- `tulokset/athletes-48dc69444f1ece054b05471a329023d9614c343784c6149af935d38c7164f196.json`
- `tulokset/athletes-4d22ae0707190ec726c95dad2aa8851258ecf9fceb4f38dd6f503ebe6298cd9b.json`
- `tulokset/athletes-52bb77330ab1a47cbe01a800e826037be2ea56ff44491ac0e35121f915c0e1b5.json`
- `tulokset/athletes-54b25af4718901854b0f1064cb8ab2ff1acfa1947f4faa3ee5d041fe623b2d9d.json`
- `tulokset/athletes-5b2ef027b6ef73895869943a0d75e9d26c819fe6fee07af90265c1c4d3ad8244.json`
- `tulokset/athletes-5d4fe6fe0011a5ef37f2ddc43835f5b5fe5c6d9307bc4580d7acd1435561632b.json`
- `tulokset/athletes-5dbb7a62cfc29592f0253d15516b45f771b8414b396a14fc7c3d325d852ff331.json`
- `tulokset/athletes-6726aa285c51e3c6993f0ee3b96e77e0882bc051256789206a30689816edad55.json`
- `tulokset/athletes-85e08edaf96750ab434411242b0c2b504e51215c74caae781279370571d701ed.json`
- `tulokset/athletes-89fc9fcad6ba9365318755dde866689bbf945ae9afc2d78f1a4213e56277fd5a.json`
- `tulokset/athletes-9271a269d45b618dce4d80f66e561fadc743a95af51a42faffb1a92d46d7475f.json`
- `tulokset/athletes-9aadfcfe871c9958aef1e9f2ba4bf55a5147e7b042084a3256c15e21c7da7881.json`
- `tulokset/athletes-b3791e45a2a514382bffb6a0c62a0cd237a4d496563ae9d2798d15827a1805a4.json`
- `tulokset/athletes-cea07be72a4023ee4181ed26aabbe6c1aa66a475376a4014c37a14bf778e7703.json`
- `tulokset/athletes-dea8cc8e1eaa9bbf67c8a8545510fa42b59aa11a348dc9f6b2dfdf26a889a0cf.json`
- `tulokset/athletes-f37f58b5d29bf0b3139331d3f5041f881cc5aa53b46bcd3a8d0d553c84c880e3.json`
- `tulokset/competitions-09048ae06bcca0b4c412c2bc0becae0fb580f9b91d2192aaecb04b94dc98a643.json`
- `tulokset/competitions-1864a7799ccac91480cc2b4406f5f7a9b458188314c34f8f6e6b039dfb73987b.json`
- `tulokset/competitions-1973e9de8e9e8b10ebe732b5be547afd30da5be4bad4a9895f93172dc1664cf2.json`
- `tulokset/competitions-21c6ab5f1943aeebd4a168843d286db4c21e904bb90042e7e0a2fa4a8689d0f7.json`
- `tulokset/competitions-491ab817997655d2069be64714d4412e72690cda9b27f1361b928116e9e3aad2.json`
- `tulokset/competitions-530e3e606763ec6a43e052adac619cb363197835b97923bfc25df5d527a0ab56.json`
- `tulokset/competitions-559497482a71ed7af7c8d4a574b976bb18bf39357497b017559ee70bb639ed50.json`
- `tulokset/competitions-5a9f91a5a2a9d2ad87a573bc17cc0ff9511e6e79d8ae99e9c6e315630bacb9e4.json`
- `tulokset/competitions-8eb4275fa91f669d69b9c01604eed514b85fc48644a08660b6dd8de49cb8b366.json`
- `tulokset/competitions-8f0bf4fefbcc5b0fc478683d3893a1c248a7c9d0c9b7606010bf5a1080fd2417.json`
- `tulokset/competitions-b79205e7be109a65d10b9ac0d2ac3adfebe895046b65fc8f2bdc37b2f258f28b.json`
- `tulokset/competitions-c5021b8085e65b0b8e1fae1bbcce4be8542826e62b02da798ab3745a673f4326.json`
- `tulokset/competitions-cc2d4ebbeb6949e3468e85a5424139fe520bc0fffee26f0e7f91c0e0e8ee6bb9.json`
- `tulokset/competitions-e64eb8088e99d01b1c58ff60205e70bc20df0d5fcb233432601670053134194c.json`
- `tulokset/competitions-f38d4077e6934f11a4306bef7da55d134c5bc5d915bf219ba4db3cc3296ba4f9.json`
- `tulokset/index.json`
- `tulokset/previous-index.json`
