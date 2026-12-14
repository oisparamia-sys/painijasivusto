# Työnkulkujen toimintavarmuus 14.12.2026

Tarkista viimeisimmät 100 GitHub-ajoa ja kaikkien epäonnistuneiden ajojen lokit. Erota tiedonkeruu, aineiston muodostaminen, pakolliset testit, yhdistäminen ja julkaisu sekä tarkoitukselliset ohitukset ja vanhentuneiden versioiden keskeytykset.

## Toteutetut korjaukset

- Säilytä kerätty kilpailun tilannevedos myös kilpailun päätyttyä ja alkuperän vaihtuessa hyväksytyksi tulosaineistoksi. Ottelunumerot, ilmoittautujatiedot, tarkistusajat ja varoitukset eivät saa kadota maanantain tai pelkän kalenterituonnin yhteydessä. Historialliset kilpailut, joista ei ole kerättyä tilannevedosta, käyttävät edelleen nykyistä hyväksyttyä tulosaineistoa.
- Rajaa tietokantaikkunan paikallisen käynnistyspyynnön odotus kahdeksaan sekuntiin, yritä vain tämä lukupyyntö kerran uudelleen ja käytä tarvittaessa nykyistä tarkistussummilla varmennettua julkista aineistoa. Älä jätä ikkunaa ikuiseen lataustilaan.
- Lisää pysyvät testit viikonlopun vaihtumiselle, peräkkäisille vienneille, jumiutuneen paikallispyynnön uudelleenyritykselle ja yhteysvirheen varavaihtoehdolle.
- Kirjaa vanhemmat, jo korjatut syyt. Älä tee samoja korjauksia uudelleen tai muuta vanhojen ajojen tuloksia jälkikäteen.

## Julkaisu

Normaali kehityshaara, täydet pakolliset testit, suojattu muutospyyntö ja lopullinen päähaaran testaus ennen Pages-julkaisua. Korjauksen jälkeen varmista uudella aineistoajolla myös muodostaminen, hyväksytty yhdistäminen ja julkaisu. Säilytä haarasuojaus, eheystarkistukset, failOnFlakyTests ja kaikki nykyiset testit. Tarkat lopulliset ajo- ja julkaisutunnukset kirjataan muutospyynnön kuvaukseen ilman uutta aineistoon vaikuttavaa dokumentointijulkaisua.

Ulkoisen lähteen katkoksia ja GitHubin palveluhäiriöitä ei voi estää kokonaan. Oikeaa virhettä ei saa muuttaa onnistumiseksi tai julkaista epävarmaa aineistoa pelkän vihreän ajohistorian vuoksi.
