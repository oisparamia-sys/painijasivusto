# Hyväksytyn päähaaran aineiston yhdistäminen 3.12.2026

Automaattihaku yhdisti päähaaraan commitin a7bf39a9 (#24) kesken julkisten korjausten. Ristiriitainen muutospyyntö #23 ei voinut käynnistää uutta PR-testiä. Haarasuojausta tai testivaatimuksia ei muutettu.

Uusin päähaara yhdistettiin korjaushaaraan. Kaikki uusimman päähaaran 57 144 ottelua säilytettiin täsmälleen. Nimikorjauksen 40 529 tulosriviä ja henkilöhistoria säilytettiin täsmälleen. Vain otteluiden henkilöviittaukset sidottiin pysyvien tulostunnusten kautta korjattuihin profiileihin. Molempien haarojen oikeat kattavuushavainnot yhdistettiin: 18 + 18 havaintoa, 19 yksilöllistä havaintoa. Julkinen aineisto ja tietokanta muodostettiin työkaluilla uudelleen.

Tietokannan tarkistus ja kaikki 193 Node-testiä hyväksyttiin. Käyttäjän data-3.js-poisto sekä tehtävään kuulumattomat teksti-, ZIP- ja lähdetiedostot jäivät ulkopuolelle. Tämän yhdistämiscommitin pakolliset GitHub-testit on vielä läpäistävä ennen julkaisua.
