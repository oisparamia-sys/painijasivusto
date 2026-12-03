# Julkisen sivuston toimintavarmuus
Kirjattu ja päivitetty: 02.12.2026. Tila: Työn alla.

Käyttäjän päätös: julkisen sivuston korjaukset julkiseen versioon.
Kisat-kehitys ja kiinteä testiversiomerkintä vain yksityiseen kehitysversioon.
Poistetaan julkiset käyttöohjetekstit; ylläpitonäkymiä ei muuteta tämän takia.

Tarkistettavat kokonaisuudet:
1. Usean välilehden PWA-päivitys ja asetusten myöhempi päivitys.
2. Kisakalenterin päivittäinen ajastus klo 6 Suomen aikaa; GitHub-ajastus
   poistetaan vasta korvaavan haun JA GitHub-tallennuksen hyväksytyn kokeen jälkeen.
3. Ilmoittautujamäärien tunnittainen tarkistus yhteisen hakukokonaisuuden kautta.
4. Kilpailu- ja ottelutietojen keruu, hyväksyntä, tarkistus ja julkaisu.
5. Pysyvät tunnisteet, henkilöhistorian säilyttäminen ja kaksoiskappaleiden esto.
6. Mobiili, hakuehdotukset, nopeus, vieritys, välittömästi toimiva otteluhaku.
7. Kielten yhtenäisyys, tumma tila, virheet, jakolinkit ja hakukonenäkyvyys.
8. Suuri aineisto, varmuuskopio ja palautus, offline ja automaattiset testit.
9. Ylläpidon tietoturva ja eristetty kehitysversio.
10. GitHubin tyhjät automaattisten aineisto-PR:ien testiajot (P2):
46729968125, 46415110886, 46366046059, 46335941867, 46298686744.

Vahvistetut ulkoiset rajaukset 02.12.2026:
- Rekisterinpitäjän nimi ja yhteystiedot täydennetään käyttäjän päätöksellä myöhemmin.
- Painija.fi ei ole vielä hankittu. Verkkotunnusta ei osteta tämän työn osana.
- Pakollisia testejä, päähaaran suojausta tai lähdepalveluiden suojauksia ei ohiteta.
- Aiemmin hyväksyttyjä kilpailutietoja ei muuteta arvaamalla. Ristiriidat jonoon.

Kohtia ei merkitä tehdyiksi ennen koodin ja testien tarkistusta. Todisteet ja
julkaisun toteutunut tila kirjataan tarkistukset-kansioon.
