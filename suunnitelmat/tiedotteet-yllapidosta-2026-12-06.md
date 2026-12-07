# Tiedotteet suoraan ylläpidosta

Tiedotteiden hallinta sijaitsee Toimintakunto-sivun Tiedotteet-osassa. Ylläpidosta on suora linkki. Nykyisen Supabase-projektin palauteylläpitäjälistaa käytetään myös tiedotteiden käyttöoikeuteen; uusia käyttäjätilejä tai ylläpitäjiä ei luoda.

## Toiminnot

Otsikko ja sisältö suomeksi, englanniksi ja ruotsiksi; suomi on pakollinen ja puuttuva käännös käyttää suomea. Tyypit: tiedote, huolto, häiriö ja päivitys. Kiireellisyys: tavallinen, tärkeä ja kiireellinen. Kohdistus: koko sivusto tai etusivu, tulokset, ottelut, seurat, kalenteri, Kisat tai painijaprofiilit.

Esikatselu ei tallenna eikä julkaise. Luonnoksen tallentaminen, välitön julkaiseminen, ajastettu julkaisu, julkaistun muokkaaminen ja näkyvistä poistaminen toimivat suoraan tietokantaan. Näkyvistä poistaminen säilyttää tiedotteen ja historian. Vanheneminen on valinnainen. Päivämäärät syötetään laitteen ilmoitetussa aikavyöhykkeessä, tallennetaan UTC-aikoina ja tarkistetaan palvelimella.

Yhtä tiedotetta muokataan revision perusteella. Vanhentunut tallennus estetään ja keskeneräiset kentät säilytetään. Nopeat toistopainallukset eivät lähetä rinnakkaisia tallennuksia. Ylläpidon luettelot ja historia on sivutettu 25 riviin.

## Tietokanta ja rajapinta

Toteutus: tools/notices.sql. Supabasen migraatio: 20261206085829_paini_notices_admin_publication ja 20261206090926_paini_notice_finite_dates.

Taulut paini_notices_private.notices ja paini_notices_private.history ovat yksityisessä skeemassa, RLS käytössä ja suorat oikeudet peruttu. Julkisen skeeman RPC:t käyttävät SECURITY INVOKER -oikeuksia. Tarvittavat tarkoin rajatut SECURITY DEFINER -toteutukset sijaitsevat yksityisessä skeemassa tyhjällä search_path-asetuksella. Julkinen luku palauttaa vain voimassa olevat julkaisut. Ylläpidon toiminnot tarkistavat palvelimella auth.uid()-tunnuksen jäsenyyden nykyisessä paini_palaute_private.admin-taulussa jokaisella kutsulla.

- paini_public_notices(): version 2, checkedAt ja notices-taulukko. Julkaisukentät: id, revision, kind, priority, targets, translations, publishAt ja expiresAt. Ei ylläpitäjätunnuksia, luonnoksia tai historiaa.
- paini_notice_list(p_offset): kirjautuneen ylläpitäjän 26 rivin sivu (käyttöliittymä näyttää 25 ja tunnistaa seuraavan sivun).
- paini_notice_history(p_id, p_offset): ylläpitäjän historia, sisältää edellisen ja uuden version.
- paini_notice_write(p_id, p_expected_revision, p_action, p_notice): draft, publish, schedule, update tai withdraw. Otsikot enintään 120 ja sisällöt 4000 merkkiä. Tiedote ja triggerin kirjoittama historia tallentuvat samassa tietokantatapahtumassa.

Sama rajapinta soveltuu myöhemmille iOS- ja Android-sovelluksille. Julkista avainta saa käyttää lukemiseen; ylläpito vaatii nykyisen käyttäjän käyttöoikeuksiltaan tarkistetun istunnon. Service role -avainta ei käytetä selaimessa.

## Julkinen sivu

notices.js tarkistaa tiedotteet 30 sekunnin välein näkyvällä sivulla sekä sivulle palattaessa ja verkkoyhteyden palautuessa. Ajastus tarkistetaan palvelimella, vanheneminen myös selaimessa yhteyskatkon aikana. Uusi tiedote ei tarvitse GitHub Pages -julkaisua, ohjelmistopäivitystä tai käyttäjän sivupäivitystä. Ajastuksen näkyvyys alkaa viimeistään seuraavassa onnistuneessa tarkistuksessa. Kuljetusvirhe ei hävitä aiempia voimassa olevia tiedotteita. Tyhjä onnistunut vastaus poistaa näkyvistä perutut tiedotteet eikä herätä vanhaa tiedostoa uudelleen.

Aiempi tiedotteet.json säilyy muuttamattomana yhteensopivana varalähteenä, kunnes selain on saanut ensimmäisen oikean palvelinvastauksen. Nykyinen tiedosto oli tyhjä, joten siirrettäviä julkaisuja ei ollut. Vain julkaistu luku tallennetaan selaimeen offline-käyttöä varten. Ylläpitosivua tai istuntoavainta ei tallenneta offline-välimuistiin.

## Käyttö ylläpitäjälle

Avaa ylläpidosta Toimintakunto ja tiedotteiden julkaiseminen, kirjaudu nykyisellä ylläpitotunnuksella ja valitse Uusi tiedote. Täytä suomen otsikko ja sisältö, tarvittavat käännökset sekä tyyppi, kiireellisyys ja kohdistus. Esikatsele haluamallasi kielellä. Valitse Tallenna luonnos, Julkaise nyt tai anna tuleva julkaisuajankohta ja valitse Ajasta julkaisu. Vanhenemisajan voi jättää tyhjäksi. Avaa vanha tiedote luettelosta muokkaamista varten. Poista näkyvistä lopettaa julkisen näyttämisen, mutta säilyttää historian. Tiedostoja ei tarvitse ladata tai lähettää GitHubiin.

Testit ja julkaisutulos: tarkistukset/tiedotteet-yllapidosta-2026-12-06.md.

Viimeistely 7.12.2026: palvelimen ilmoittama oikeuden päättyminen tyhjentää myös aiemmin ladatut ylläpidon luonnokset ja istunnon. Vanhan kirjautumisen myöhäinen vastaus ei muuta uudempaa istuntoa. Suostumusasetuksen voi perua myös palveluyhteyden puuttuessa. Koetulokset: tarkistukset/julkaisun-viimeistely-2026-12-07.md.
