# Vapaaehtoisten käyttötilastojen suostumuskortti

Käyttäjän 5.12.2026 tehtävänanto: noin 2–3 sekunnin jälkeen näkyvä pieni, ei-estävä kysely. Käyttäjän antamat tekstit säilytetään, Salli/Älä salli ovat yhtä näkyviä, sulkeminen ei ole suostumus ja valinta on muutettavissa asetuksissa.

Käytetään nykyistä anonymous-stats.js-omistajaa ja samaa rajattua Supabase-laskuria. Ei rinnakkaista tilastojärjestelmää, käyttäjätunnisteita, henkilöprofiileja tai uusia käyttöoikeuksia. Positiivinen/negatiivinen valinta tallentuu nykyiseen paini-stats-consent-avaimeen. Pelkkä sulkeminen lykkää kyselyä seitsemän päivää erillisellä paikallisella aikaleimalla; se ei anna lupaa.

Kysely on sivun rakenteessa oleva kortti, ei taustatoimintoja peittävä modal. Alapalkki ja muut toiminnot jäävät käytettäviksi. Sama kortti sopeutuu nykyiseen, sinikultaiseen, Kuulas-, Kupari- ja Mestarit-ilmeeseen. Normaali näppäimistökäyttö, ruudunlukijan nimi ja vähennetty liike huomioidaan. Suostumusta ei palauteta vanhasta PWA-lomaketilasta paikallisen päätöksen päälle.

Ennen lupaa ei tehdä laskuripyyntöjä. DNT/GPC estävät laskurit. Lähetetään vain sallittu näkymätyyppi; koontitaulussa on päivä, tyyppi ja määrä. Supabasen tekniset yhteyslokit voivat silti sisältää IP-osoitteen ja teknisiä selaintietoja. Seloste ei lupaa kaikkien verkkolokien täydellistä anonymiteettiä. Rekisterinpitäjän tiedot ovat erikseen myöhemmäksi sovittu asia, eikä niitä keksitä.

Toteutus ja toteutuneet testit: tarkistukset/tilastolupa-2026-12-05.md. Vertailukuvat: tarkistukset/tilastolupa-kuvat-2026-12-05/. Julkaisu odottaa kriittisen aineistokorjauksen valmistumista.
