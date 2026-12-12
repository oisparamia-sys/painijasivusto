# Helsinki Openin julkaisu ja osittaisen aineiston testi

Kirjattu 12.12.2026. Prioriteetti P1: julkaisun estävä testivirhe. Tila: Työn alla.

Käyttäjän osoittama PR #73 sisälsi 137 Helsinki Openin otteluriviä, mutta ajo 48828608320 vaati muuttumattoman tarkistusajan viestin myös osittaiselta aineistolta. Erotetaan ehjän ja osittaisen syötteen regressiot. Osittaisuuden varoitusta, lähdetarkistuksia tai pakollisia testejä ei heikennetä.

Käytetään nykyistä yhteistä hakutyökalua Helsinki Openin ajantasaisten tietojen keräämiseen nykyistä hyväksyttyä tietokantaa vasten. Ei vanhan PR:n koko SQLite-tiedoston kopiointia uuden kalenterin päälle. Säilytetään hyväksytyt sijoitukset, ottelut, tunnisteet ja kalenteri; epävarmat lähdetiedot säilyvät varoituksina/hyväksyntäjonossa.

Kohdennettu testi ehjällä ja osittaisella aineistolla, vaaditut normaalit julkaisutarkistukset sekä oikean julkisen sivun toiminta. Tulokset tarkistukset-kansioon. Oma kiireellinen muutos ei korvaa laajempaa keskeneräistä julkaisuvalmistelua ja ylläpidon/kontrastin korjauksia.
