"use strict";
const PAINI_TRANSLATIONS = [
 ["Hae","Search","Sök"],
 ["Julkaistu ottelu · tulosta ei ole tässä tallennetussa aineistossa","Published bout · no result in this saved dataset","Publicerad match · resultat saknas i det sparade materialet"],
 ["Näillä rajauksilla ei löytynyt tuloksia.","No results match these filters.","Inga resultat matchar filtren."],
["Suosikkipainijat, suosikkiseurat, etusivun järjestys ja näkyvät osiot tallennetaan vain käyttämääsi selaimeen. Kiinnostavat kilpailut ja viimeksi katsotut painijat, seurat ja kilpailut tallennetaan samoin vain tälle laitteelle. Myös kieli, ulkoasu, ulkoasuversio ja suosikkitulosten ilmoitusten lukutila muistetaan. Ilmoitukset ovat vain tämän selaimen sisäisiä. Ilmoituslista säilyttää enintään 200 uusinta merkintää. Näitä valintoja ei lähetetä sivuston ylläpitäjälle.", "Favourite wrestlers and clubs, the home page order and its visible sections are saved only in the browser you use. Competitions of interest and recently viewed wrestlers, clubs and competitions are likewise saved only on this device. Language, theme, visual design and the read status of favourite-result notifications are also remembered. Notifications are limited to this browser. The notification list retains up to 200 recent entries. These choices are not sent to the site administrator.", "Favoritbrottare och favoritföreningar samt startsidans ordning och synliga avsnitt sparas endast i den webbläsare du använder. Intressanta tävlingar och senast visade brottare, föreningar och tävlingar sparas också bara på denna enhet. Även språk, tema, utseende och lässtatus för meddelanden om favoritresultat sparas. Meddelandena finns endast i denna webbläsare. Listan behåller högst 200 nya poster. Dessa val skickas inte till webbplatsens administratör."],
["Selain muistaa myös viimeisimmän onnistuneen sovelluspäivityksen tarkistusajan sekä enintään kymmenen viimeksi katsottua painija-, seura- tai kilpailuprofiilia. Viimeksi katsotut voi tyhjentää Viimeksi katsotut -osiosta. Suosikit voi viedä omaksi tiedostoksi ja tuoda toiselle laitteelle. Tiedostoa ei lähetetä palvelimelle.", "The browser also remembers the last successful app update check and up to ten recently viewed wrestler, club or competition profiles. You can clear recently viewed profiles under Recently viewed. Favourites can be exported to a file and imported on another device. The file is not sent to a server.", "Webbläsaren minns också den senaste lyckade uppdateringskontrollen och högst tio senast visade brottar-, förenings- eller tävlingsprofiler. Du kan rensa dem under Senast visade. Favoriter kan exporteras till en fil och importeras på en annan enhet. Filen skickas inte till någon server."],
["Siirretty", "Postponed", "Uppskjuten"],
["Peruttu", "Cancelled", "Inställd"],
["Näytä lisää", "Show more", "Visa fler"],
["Linkki:", "Link:", "Länk:"],
 ["Tilastojen keruu ei ole käytössä. Voit silti muuttaa valintaasi.", "Statistics collection is inactive. You can still change your choice.", "Statistikinsamlingen är inte aktiv. Du kan ändå ändra ditt val."],
 ["Selain voi tallentaa tarkistettuja kilpailutietoja, kisakalenterin tapahtumia ja julkaistuja palvelutiedotteita välimuistiin. Tiedotteet haetaan Supabase-palvelusta ilman käyttäjätunnistetta. Ylläpidon kirjautumistunnusta käytetään vain ylläpitotoimintoihin eikä istuntoavainta tallenneta selaimen pysyvään muistiin. Asennettava sovellus tallentaa myös julkisen käyttöliittymän ja kuvakkeet. Aiemmin ladatut tiedot voivat silloin toimia yhteyskatkossa. Ylläpitosivuja, palautteita tai lähdearkistoa ei tallenneta sovelluksen offline-välimuistiin. Sovelluksen nykyinen ja edellinen käyttöliittymäversio säilytetään. Avoimen välilehden tarvitsema vanhempi versio säilyy turvallisen siirtymän ajan. Tallennus voi poistua esimerkiksi selaimen tilan loppuessa tai tyhjentäessäsi sivuston tiedot.", "The browser may cache verified competition data, calendar events and published service notices. Notices are fetched from Supabase without a user identifier. Administrator credentials are used only for administration, and the session token is not saved in persistent browser storage. The installable app also saves the public interface and icons. Previously downloaded data may then work without a connection. Administration pages, feedback and the source archive are not saved in the app’s offline cache. The current and previous interface versions are retained. An older version needed by an open tab remains available during a safe transition. Saved data may be removed, for example if browser storage runs out or you clear the site’s data.", "Webbläsaren kan lagra kontrollerade tävlingsuppgifter, kalenderhändelser och publicerade servicemeddelanden i cacheminnet. Meddelanden hämtas från Supabase utan användaridentifierare. Administratörens inloggningsuppgifter används bara för administration och sessionens token sparas inte i webbläsarens beständiga lagring. Den installerbara appen sparar även det offentliga gränssnittet och ikonerna. Tidigare hämtade uppgifter kan då fungera utan anslutning. Administrationssidor, respons och källarkivet sparas inte i appens offline-cache. Den nuvarande och föregående gränssnittsversionen behålls. En äldre version som behövs av en öppen flik finns kvar under en säker övergång. Sparade uppgifter kan tas bort, till exempel om webbläsarens lagring blir full eller du rensar webbplatsens data."],
 ["Salli","Allow","Tillåt"],
 ["Tietosuoja","Privacy","Integritet"],
 ["Auta parantamaan Painija.fi:tä", "Help improve Painija.fi", "Hjälp oss förbättra Painija.fi"],
 ["Sallimalla nimettömät käyttötilastot autat meitä kehittämään sivustoa entistä paremmaksi.", "By allowing anonymous usage statistics, you help us make the site better.", "Genom att tillåta anonym användningsstatistik hjälper du oss att förbättra webbplatsen."],
 ["Valintasi ei vaikuta sivuston käyttämiseen.", "Your choice does not affect using the site.", "Ditt val påverkar inte användningen av webbplatsen."],
 ["Älä salli", "Do not allow", "Tillåt inte"],
 ["Sulje tilastokysely", "Close statistics request", "Stäng statistikfrågan"],
 ["Voit muuttaa valintaasi myöhemmin asetuksissa.", "You can change your choice later in settings.", "Du kan ändra ditt val senare i inställningarna."],
 ["Selaimesi seurannanestovalinta estää tilastojen keruun.", "Your browser privacy setting blocks statistics collection.", "Webbläsarens integritetsinställning blockerar statistikinsamlingen."],
 ["Valinta koskee vain tätä sivua, koska selain esti tallennuksen.", "This choice applies only to this page because the browser blocked saving it.", "Valet gäller endast denna sida eftersom webbläsaren blockerade lagringen."],
 ["Tilastolupa tallennetaan tähän selaimeen. Jos suljet kyselyn valitsematta, uusi kysely voidaan näyttää aikaisintaan seitsemän päivän kuluttua. Sulkeminen ei anna suostumusta. Kieltäytyminen estää uudet tilastopyynnöt. Jos selain estää valinnan tallentamisen, valinta koskee vain avointa sivua.", "Your statistics choice is saved in this browser. If you close the request without choosing, it may be shown again no sooner than seven days later. Closing does not grant consent. Declining prevents new statistics requests. If saving is blocked, the choice applies only to the open page.", "Ditt statistikval sparas i denna webbläsare. Om du stänger frågan utan att välja kan den visas igen tidigast efter sju dagar. Stängning ger inte samtycke. Ett nej stoppar nya statistikförfrågningar. Om lagring blockeras gäller valet endast den öppna sidan."],
 ["Supabasen tekniset API-yhteyslokit voivat sisältää IP-osoitteen ja selaimen teknisiä tietoja. Näitä ei tallenneta Painija.fi:n näkymälaskureihin eikä yhdistetä hakuihin tai suosikkeihin. Palvelun kaikkia verkkolokeja ei siksi kuvata täysin anonyymeiksi.", "Supabase technical API connection logs may contain an IP address and technical browser information. This information is not stored in Painija.fi view counters or linked to searches or favourites. Not all network logs are therefore described as completely anonymous.", "Supabases tekniska API-anslutningsloggar kan innehålla IP-adress och teknisk webbläsarinformation. Dessa uppgifter lagras inte i Painija.fi:s visningsräknare och kopplas inte till sökningar eller favoriter. Alla nätverksloggar beskrivs därför inte som helt anonyma."],
 ["Supabasen lokien kuvaus", "Supabase log documentation", "Supabases loggdokumentation"],

["Animaatiokuvitus: Painija.fi","Animated illustrations: Painija.fi","Animationsillustrationer: Painija.fi"],
["Mestarit · testi","Champions · preview","Mästare · test"],
["Mestarit · testiulkoasu","Champions · preview design","Mästare · testutseende"],
["Painijan tiedot","Wrestler details","Brottarens uppgifter"],
["Historia","History","Historik"],

 ["Päivitystä ladataan edelleen. Voit jatkaa nykyisen version käyttöä.","The update is still downloading. You can continue using the current version.","Uppdateringen laddas fortfarande ner. Du kan fortsätta använda den nuvarande versionen."],
 ["Selaimen päivitysyhteys ei vastaa. Avaa vain tämä sovellus uudelleen. Muita ikkunoita ei tarvitse sulkea.","The browser update connection is not responding. Reopen only this app. Other windows can stay open.","Webbläsarens uppdateringsanslutning svarar inte. Öppna bara den här appen på nytt. Andra fönster kan vara öppna."],
 ["Selaimen päivitysyhteys ei vastaa. Nykyinen versio säilyy käytössä. Voit yrittää uudelleen.","The browser update connection is not responding. The current version remains available. You can try again.","Webbläsarens uppdateringsanslutning svarar inte. Den nuvarande versionen är fortfarande tillgänglig. Du kan försöka igen."],
 ["Testiversion avaus on vanhentunut. Avaa testiversio minin omalla avauspainikkeella. Aiemmat tiedot säilyvät käytössä.","Test access has expired. Reopen the preview using its launcher on the mini. Previously loaded data remains available.","Teståtkomsten har gått ut. Öppna testversionen med dess startknapp på minin. Tidigare inlästa uppgifter finns kvar."],
 ["Minin testipalvelimeen ei saada yhteyttä. Aiemmat tiedot ovat käytössä. Yhteyttä yritetään uudelleen automaattisesti.","Cannot reach the mini's test server. Previously loaded data remains available. The connection will be retried automatically.","Kan inte ansluta till minins testserver. Tidigare inlästa uppgifter används. Anslutningen försöks igen automatiskt."],
 ["Sivuston oma koodi ei aseta ev\u00e4steit\u00e4. Valinnainen n\u00e4kym\u00e4laskuri on oletuksena pois p\u00e4\u00e4lt\u00e4. Jos sallit sen asetuksista, Supabase-palveluun l\u00e4hetet\u00e4\u00e4n vain n\u00e4kym\u00e4n tyyppi (esimerkiksi etusivu tai Kisat). Laskureihin ei tallenneta nime\u00e4, hakusanoja, painijatunnusta, sivun tarkkaa osoitetta tai k\u00e4vij\u00e4tunnistetta. Palveluntarjoaja k\u00e4sittelee verkkopyynn\u00f6n IP-osoitteen omien k\u00e4yt\u00e4nt\u00f6jens\u00e4 mukaisesti. Laskureista n\u00e4ytet\u00e4\u00e4n viimeiset 90 p\u00e4iv\u00e4\u00e4. T\u00e4t\u00e4 vanhemmat laskurit poistuvat seuraavan laskurip\u00e4ivityksen yhteydess\u00e4. Laskurit mittaavat n\u00e4kym\u00e4avauksia, eiv\u00e4t yksil\u00f6llisi\u00e4 k\u00e4vij\u00f6it\u00e4. Do Not Track- ja Global Privacy Control -valinnat est\u00e4v\u00e4t keruun. Voit perua suostumuksen asetuksista. Palveluntarjoajat k\u00e4sittelev\u00e4t verkkopyynt\u00f6j\u00e4 omien k\u00e4yt\u00e4nt\u00f6jens\u00e4 mukaisesti.", "The site sets no cookies. Optional view counters are off by default. If you allow them in settings, only the view type is sent to Supabase. Counters do not store names, searches, athlete IDs, exact URLs or visitor IDs. The provider handles request IP addresses under its own policies. The latest 90 days are shown, and older counters are deleted on the next update. These are view counts, not unique visitors. Do Not Track and Global Privacy Control block collection. You can withdraw consent in settings.", "Webbplatsen anv\u00e4nder inga kakor. Valfria visningsr\u00e4knare \u00e4r avst\u00e4ngda som standard. Om du till\u00e5ter dem i inst\u00e4llningarna skickas endast vyns typ till Supabase. Inga namn, s\u00f6kord, brottar-ID:n, exakta webbadresser eller bes\u00f6kar-ID:n lagras i r\u00e4knarna. Leverant\u00f6ren behandlar IP-adresser enligt sina egna villkor. De senaste 90 dagarna visas och \u00e4ldre r\u00e4knare tas bort vid n\u00e4sta uppdatering. Visningar, inte unika bes\u00f6kare, r\u00e4knas. Do Not Track och Global Privacy Control blockerar insamling. Du kan \u00e5terkalla samtycket i inst\u00e4llningarna."],

 ["Viimeisin tuloshaku:","Latest result scan:","Senaste resultatsökning:"],
 ["Vaihtoehtoiset haut","Alternative searches","Alternativa sökningar"],
 ["Tyhjennä haku ja rajaukset","Clear search and filters","Rensa sökning och filter"],
 ["Salli nimettömät näkymälaskurit","Allow anonymous view counters","Tillåt anonyma visningsräknare"],
 ["Viimeksi lisätyt tulokset","Most recently added results","Senast tillagda resultat"],
 ["Ei uusia kirjattuja tuloslisäyksiä.","No newly recorded result additions.","Inga nya registrerade resultattillägg."],
  ["Jaettava linkki", "Shareable link", "Delningslänk"],
  ["Ilmoita puuttuvasta kilpailusta", "Report a missing competition", "Anmäl en saknad tävling"],
  ["Puuttuva kilpailu", "Missing competition", "Saknad tävling"],
  ["Vie suosikit", "Export favourites", "Exportera favoriter"],
  ["Suosikit tallennettu tiedostoon.", "Favourites saved to a file.", "Favoriter sparades i en fil."],
  ["Suosikkien tallennus epäonnistui.", "Could not save favourites.", "Favoriterna kunde inte sparas."],
  ["Tuo suosikit", "Import favourites", "Importera favoriter"],
  ["Suosikit yhdistetty nykyisiin suosikkeihin.", "Favourites merged with your current favourites.", "Favoriterna slogs ihop med dina nuvarande favoriter."],
  ["Suosikkitiedosto ei kelpaa tai suosikkiraja ylittyy. Nykyiset suosikit säilyivät.", "Invalid file or favourite limit exceeded. Your favourites were retained.", "Ogiltig fil eller för många favoriter. Dina favoriter bevarades."],
  ["Viimeksi katsotut", "Recently viewed", "Senast visade"],
  ["Tyhjennä viimeksi katsotut", "Clear recently viewed", "Rensa senast visade"],
  ["Lisää omaan kalenteriin", "Add to my calendar", "Lägg till i min kalender"],
  ["Tapahtuman tallennus epäonnistui.", "Could not save the event.", "Evenemanget kunde inte sparas."],
  ["Jaa tapahtuma", "Share event", "Dela evenemang"],
  ["Jaa kilpailu", "Share competition", "Dela tävling"],
  ["Ilmoita virheestä", "Report an error", "Anmäl ett fel"],
  ["Tulosaineisto tarkistettu: ", "Results checked: ", "Resultaten kontrollerades: "],
  ["Ilmoita ottelun virheestä", "Report a bout error", "Anmäl ett matchfel"],
  ["Osoitetta ei tunnistettu. Voit palata etusivulle.", "Address not recognised. You can return home.", "Okänd adress. Du kan gå till startsidan."],

  ["Haetaan kilpailutietoja…","Loading competition data…","Hämtar tävlingsuppgifter…"],
  ["Tulevat","Upcoming","Kommande"],
  ["Kilpailutiedot päivitetty.","Competition data refreshed.","Tävlingsuppgifterna uppdaterade."],
  ["Kilpailun lähde","Competition source","Tävlingens källa"],
  ["Takaisin kilpailuluetteloon","Back to competitions","Tillbaka till tävlingslistan"],
  ["Valitussa näkymässä ei ole kilpailuja.","There are no competitions in this view.","Det finns inga tävlingar i denna vy."],
  ["Valittua kilpailua ei löydy nykyisestä aineistosta.","The selected competition is not in the current data.","Den valda tävlingen finns inte i det aktuella materialet."],
  ["Kilpailujen tila","Competition status","Tävlingarnas status"],
  ["Käynnissä","In progress","Pågående"],
  ["Tuleva kilpailu","Upcoming competition","Kommande tävling"],
  ["Lähteen mukaan käynnissä","In progress according to the source","Pågår enligt källan"],
  ["Lähteen mukaan päättynyt","Finished according to the source","Avslutad enligt källan"],
  ["Kilpailun ajankohta päättynyt","Competition dates have ended","Tävlingens datum har passerat"],
  ["Tänään · käynnistymistä ei vahvistettu","Today · start not confirmed","I dag · starten inte bekräftad"],
  ["Lähteessä ei ole vahvistettuja käynnissä olevia kilpailuja.","The source has no confirmed competitions in progress.","Källan har inga bekräftade pågående tävlingar."],
  ["Kilpailuja ei löytynyt näillä rajauksilla.","No competitions match these filters.","Inga tävlingar matchar filtren."],
  ["Hae kilpailua tai paikkakuntaa","Search by competition or location","Sök tävling eller ort"],
  ["Kilpailun nimi tai paikkakunta…","Competition name or location…","Tävlingens namn eller ort…"],
  ["Näytä lisää kilpailuja","Show more competitions","Visa fler tävlingar"],
  ["Näytä lisää otteluita","Show more bouts","Visa fler matcher"],
  ["Tuloksiin kirjatut osallistujat","Participants recorded in results","Deltagare i resultaten"],
  ["Kilpailut ennen tapahtumaa, kilpailupäivänä ja sen jälkeen","Competitions before, during and after the event","Tävlingar före, under och efter evenemanget"],
  ["viimeisin päivitys ei onnistunut","the latest refresh failed","den senaste uppdateringen misslyckades"],
  ["Päivityksiä ei voitu tarkistaa. Yritä uudelleen. Nykyinen versio säilyy käytössä.", "Updates could not be checked. Try again. Your current version remains available.", "Uppdateringar kunde inte kontrolleras. Försök igen. Den nuvarande versionen är fortfarande tillgänglig."],
  ["Tämä selain ei salli päivitystarkistusta. Avaa sivusto omassa selaimessa.", "This browser does not allow update checks. Open the site in your browser.", "Den här webbläsaren tillåter inte uppdateringskontroller. Öppna webbplatsen i din webbläsare."],
  ["Päivitysten tarkistus kesti liian kauan. Yritä uudelleen.", "The update check took too long. Try again.", "Uppdateringskontrollen tog för lång tid. Försök igen."],
  ["Verkkoyhteyttä ei ole. Päivityksiä ei voitu tarkistaa.", "You are offline. Updates could not be checked.", "Du är offline. Uppdateringar kunde inte kontrolleras."],
  ["Tämä selain ei tue päivitystarkistusta. Avaa sivusto Safarissa tai Chromessa.", "This browser does not support update checks. Open the site in Safari or Chrome.", "Den här webbläsaren stöder inte uppdateringskontroller. Öppna webbplatsen i Safari eller Chrome."],
  ["Päivityksiä ei voi tarkistaa upotetussa näkymässä. Avaa sivusto omassa selaimessa.", "Updates cannot be checked in an embedded view. Open the site in your browser.", "Uppdateringar kan inte kontrolleras i en inbäddad vy. Öppna webbplatsen i din webbläsare."],
  ["Tarkistus on jo käynnissä…", "An update check is already in progress…", "En uppdateringskontroll pågår redan…"],
  ["Viimeisin onnistunut tarkistus:", "Last successful check:", "Senaste lyckade kontroll:"],
  ["Palaute näkyy sivuston ylläpitäjälle.", "Feedback is visible to the site administrator.", "Responsen visas för webbplatsens administratör."],

  ["Ilmoittautujat tarkistettu", "Registration checked", "Anmälningarna kontrollerade"],
  ["Ilmoittautujia:", "Registered participants:", "Anmälda deltagare:"],
  ["Tarkistettavat tulokset", "Results needing review", "Resultat som behöver granskas"],
  ["Kilpailun tiedot", "Competition details", "Tävlingsuppgifter"],
  ["Ottelukaaviot", "Brackets", "Tävlingsscheman"],
  ["Ottelulistat", "Bout lists", "Matchlistor"],
  ["Osallistujat", "Participants", "Deltagare"],
  ["Yleiskatsaus", "Overview", "Översikt"],
  ["Päättynyt · Voittaja:","Finished · Winner:","Avslutad · Vinnare:"],
  ["Tuloksen tulkinta vaatii tarkistuksen","The result needs verification","Resultatet behöver granskas"],
  ["Tarkista tulos lähteestä","Check the result at its source","Kontrollera resultatet i källan"],
  ["Ladataan valitun kilpailun otteluita…","Loading bouts for the selected competition…","Laddar den valda tävlingens matcher…"],
  ["minuuttia sitten","minutes ago","minuter sedan"],

  ["Tämä testiversio käyttää pääsyn tarkistamiseen välttämätöntä istuntoevästettä. Internetlinkin eväste on suojattu HTTPS-yhteydellä, eikä sivun JavaScript voi lukea sitä. Testiversio ei käytä kävijäseurantaa. Internetlinkin liikenne kulkee Cloudflaren kautta.","This preview uses an essential session cookie to verify access. The Internet link’s cookie is protected by HTTPS and cannot be read by page JavaScript. The preview does not use visitor tracking. Internet link traffic passes through Cloudflare.","Testversionen använder en nödvändig sessionskaka för att kontrollera åtkomst. Internetlänkens kaka skyddas med HTTPS och kan inte läsas av sidans JavaScript. Testversionen spårar inte besökare. Internetlänkens trafik går via Cloudflare."],
  ["Testiversion palautelomake on pois käytöstä. Testisivustolta ei lähetetä palautetta julkisen sivuston palautepalveluun.","Feedback is disabled in this preview. The preview does not send feedback to the public site’s feedback service.","Responsformuläret är avstängt i testversionen. Testversionen skickar inte respons till den offentliga webbplatsens responstjänst."],
  ["Linkillä suojattu testiversio · julkinen sivusto ei muutu","Link-protected preview · the public site stays unchanged","Länkskyddad testversion · den offentliga webbplatsen är oförändrad"],
  ["1 ottelu","1 bout","1 match"],
  ["Yksityinen testiversio · vain tällä minillä · julkinen sivusto ei muutu","Private preview · only on this mini · the public site stays unchanged","Privat testversion · endast på denna mini · den offentliga webbplatsen är oförändrad"],
  ["Kisat","Competitions","Tävlingar"],
  ["Kisat – Painija.fi","Competitions – Painija.fi","Tävlingar – Painija.fi"],
  ["Viikonlopun kisat","Weekend competitions","Helgens tävlingar"],
  ["Viikonlopun kilpailut ja julkaistut ottelulistat","Weekend competitions and published bout lists","Helgens tävlingar och publicerade matchlistor"],
  ["Kehitysversio","Preview","Testversion"],
  ["Näytä seuran ottelut","Show a club’s bouts","Visa en förenings matcher"],
  ["Hae painijaa, seuraa tai ottelunumeroa","Search by wrestler, club or bout number","Sök efter brottare, förening eller matchnummer"],
  ["Kaikki julkaistut ottelut","All published bouts","Alla publicerade matcher"],
  ["Ilman tulosta","Without a result","Utan resultat"],
  ["Päättyneet","Completed","Avslutade"],
  ["Päivitysväli","Refresh interval","Uppdateringsintervall"],
  ["1 minuutti","1 minute","1 minut"],
  ["30 sekuntia","30 seconds","30 sekunder"],
  ["Tarkista nyt","Check now","Kontrollera nu"],
  ["Ottelulistat haetaan, kun avaat Kisat-näkymän.","Bout lists load when you open Competitions.","Matchlistorna hämtas när du öppnar Tävlingar."],
  ["Katso Brottlottissa","Open Brottlott","Öppna Brottlott"],
  ["Alkuperäiset ottelulistat","Original bout lists","Ursprungliga matchlistor"],
  ["Nimi, seura tai ottelunumero…","Name, club or bout number…","Namn, förening eller matchnummer…"],
  ["vain tämän viikonlopun kilpailut","only this weekend’s competitions","endast denna helgs tävlingar"],
  ["Näillä rajauksilla ei löytynyt otteluita. Tyhjennä rajaukset tai muuta hakua.","No bouts match these filters. Clear the filters or change your search.","Inga matcher matchar filtren. Rensa filtren eller ändra sökningen."],
  ["Ottelulistoja ei ole vielä julkaistu. Uudet listat tulevat tähän automaattisesti.","Bout lists have not been published yet. New lists will appear here automatically.","Matchlistorna har ännu inte publicerats. Nya listor visas här automatiskt."],
  ["Punainen","Red","Röd"],
  ["Sininen","Blue","Blå"],
  ["Päättynyt","Completed","Avslutad"],
  ["Julkaistu ottelu · tulosta ei vielä lähteessä","Published bout · no result in the source yet","Publicerad match · inget resultat i källan ännu"],
  ["Haetaan viikonlopun kilpailuja ja ottelulistoja…","Loading weekend competitions and bout lists…","Hämtar helgens tävlingar och matchlistor…"],
  ["Aiemmin valittu kilpailu ei enää kuulu tähän viikonloppuun. Valitse kilpailu uudelleen.","The selected competition is no longer part of this weekend. Select another competition.","Den valda tävlingen hör inte längre till denna helg. Välj en annan tävling."],
  ["Kilpailuluetteloa ei juuri nyt voitu päivittää.","The competition list could not be refreshed right now.","Tävlingslistan kunde inte uppdateras just nu."],
  ["Tälle viikonlopulle ei löytynyt kilpailuja Brottlottista.","No competitions for this weekend were found in Brottlott.","Inga tävlingar för denna helg hittades i Brottlott."],
  ["Lähde tarkistettu","Source checked","Källan kontrollerad"],
  ["Aiempi seura ei enää ole listassa. Seurarajaus poistettiin.","The previous club is no longer listed. The club filter was cleared.","Den tidigare föreningen finns inte längre i listan. Föreningsfiltret rensades."],
  ["Lähteen päivitys ei onnistunut. Näytetään viimeksi ladatut tiedot.","The source could not be refreshed. Showing the last loaded data.","Källan kunde inte uppdateras. Visar de senast hämtade uppgifterna."],
  ["Osa lähteen riveistä jäi tarkistettavaksi. Kaikkia otteluita ei voida vahvistaa.","Some source rows need checking. Not all bouts can be confirmed.","Vissa källrader behöver kontrolleras. Alla matcher kan inte bekräftas."],
  ["Ottelulistat päivittyvät automaattisesti. Tuloksen puuttuminen ei vahvista, että ottelu on juuri nyt käynnissä.","Bout lists refresh automatically. A missing result does not confirm that a bout is currently in progress.","Matchlistorna uppdateras automatiskt. Ett saknat resultat bekräftar inte att matchen pågår just nu."],
  ["Verkkoyhteyttä ei ole. Viimeksi ladatut ottelut säilyvät näkyvissä.","You are offline. The last loaded bouts remain visible.","Du är offline. De senast hämtade matcherna visas fortfarande."],
  ["Ottelulähdettä ei juuri nyt tavoiteta. Viimeksi ladatut ottelut säilyvät näkyvissä.","The bout source is unavailable right now. The last loaded bouts remain visible.","Matchkällan kan inte nås just nu. De senast hämtade matcherna visas fortfarande."],
  ["Sovelluksen nykyinen ja edellinen käyttöliittymäversio säilytetään. Avoimen välilehden tarvitsema vanhempi versio säilyy turvallisen siirtymän ajan.","The current and previous app interface versions are kept. An older version needed by an open tab remains available during the safe transition.","Appens nuvarande och föregående gränssnittsversion sparas. En äldre version som behövs av en öppen flik bevaras under den säkra övergången."],
  ["Päivitä nyt","Update now","Uppdatera nu"],
  ["Sivustopäivitykset","Site updates","Webbplatsuppdateringar"],
  ["Sivustoversio","Site version","Webbplatsversion"],
  ["Tarkistetaan päivityksiä…","Checking for updates…","Söker efter uppdateringar…"],
  ["Tarkista päivitykset","Check for updates","Sök efter uppdateringar"],
  ["Uusi versio saatavilla","New version available","Ny version tillgänglig"],
  ["Käytössäsi on uusin versio","You are using the latest version","Du använder den senaste versionen"],
  ["Päivitetään avoimet näkymät…","Updating open views…","Uppdaterar öppna vyer…"],
  ["Ladataan uutta sivustoversiota…","Downloading the new site version…","Hämtar den nya webbplatsversionen…"],
  ["Päivityksiä ei voitu tarkistaa. Nykyinen versio säilyy käytössä.","Updates could not be checked. The current version remains available.","Det gick inte att söka efter uppdateringar. Den nuvarande versionen finns kvar."],
  ["Päivitys ei valmistunut. Aiempi näkymä säilytettiin. Yritä päivittää uudelleen.","The update did not finish. The previous view was kept. Please try again.","Uppdateringen slutfördes inte. Den tidigare vyn bevarades. Försök igen."],
  ["Päivitys valmistui. Kaikkia aiemman näkymän valintoja ei voitu palauttaa.","The update finished. Some previous view settings could not be restored.","Uppdateringen slutfördes. Alla tidigare vyval kunde inte återställas."],
  ["Päivitys ei valmistunut. Aiempi versio on käytössä. Voit yrittää uudelleen.","The update did not finish. The previous version is in use. You can try again.","Uppdateringen slutfördes inte. Den tidigare versionen används. Du kan försöka igen."],
  ["Päivitys ei valmistunut. Aiempi versio on käytössä.","The update did not finish. The previous version is in use.","Uppdateringen slutfördes inte. Den tidigare versionen används."],
  ["Sivustopäivityksen ajaksi avoimen näkymän tila ja keskeneräinen palauteluonnos voidaan tallentaa tämän välilehden istuntomuistiin. Ne palautetaan päivityksen jälkeen ja poistetaan palautuksen valmistuttua. Luonnosta ei lähetetä automaattisesti.","During a site update, this tab may save its current view and unfinished feedback in session storage. They are restored after the update and removed when restoration finishes. The draft is not sent automatically.","Under en webbplatsuppdatering kan den öppna vyn och ett ofärdigt feedbackutkast sparas i flikens sessionsminne. De återställs efter uppdateringen och tas bort när återställningen är klar. Utkastet skickas inte automatiskt."],

  ["Kilpailutulokset ja ottelut on tallennettu tähän selaimeen offline-käyttöä varten.","Competition results and bouts are saved in this browser for offline use.","Tävlingsresultat och matcher har sparats i denna webbläsare för användning offline."],
  ["Tallennetut tulokset, ottelut ja kalenteri toimivat myös ilman verkkoyhteyttä. Ylläpito ja lähdearkisto tarvitsevat verkkoyhteyden.","Saved results, bouts and calendar events also work offline. Administration and the source archive need a connection.","Sparade resultat, matcher och kalenderhändelser fungerar även offline. Administrationen och källarkivet behöver nätanslutning."],
  ["Sulje Painija-valikko","Close wrestler menu","Stäng brottarmenyn"],
  ["Valitse tulokset tai ottelut.","Choose results or bouts.","Välj resultat eller matcher."],
  ["Seuroja ei löytynyt. Tyhjennä haku tai muuta rajauksia.","No clubs found. Clear the search or change the filters.","Inga föreningar hittades. Rensa sökningen eller ändra filtren."],
  ["Tyhjennä seurahaku","Clear club search","Rensa föreningssökning"],
  ["Painijoita ei löytynyt. Tyhjennä nimi tai muuta seuran rajauksia.","No wrestlers found. Clear the name or change the club filters.","Inga brottare hittades. Rensa namnet eller ändra föreningens filter."],
  ["Päivitys ei valmistunut. Voit yrittää uudelleen.","The update did not finish. You can try again.","Uppdateringen slutfördes inte. Du kan försöka igen."],
  ["Kilpailutulokset – Painija.fi","Competition results – Painija.fi","Tävlingsresultat – Painija.fi"],
  ["Seurat – Painija.fi","Clubs – Painija.fi","Föreningar – Painija.fi"],
  ["Ottelut – Painija.fi","Bouts – Painija.fi","Matcher – Painija.fi"],
  ["Kisakalenteri – Painija.fi","Event calendar – Painija.fi","Tävlingskalender – Painija.fi"],
  ["Näytä lisää seuroja","Show more clubs","Visa fler föreningar"],
  ["Tyhjennä seurahaun rajaukset","Clear club search filters","Rensa föreningssökningens filter"],
  ["Avattua seuramerkintää ei enää löydy päivitetyistä tiedoista. Voit etsiä seuraa uudelleen.","The opened club entry is no longer in the updated data. You can search for the club again.","Den öppnade föreningsposten finns inte längre i de uppdaterade uppgifterna. Du kan söka efter föreningen igen."],
  ["Aiemmin valittua kilpailua ei enää löydy päivitetyistä tiedoista. Kilpailurajaus poistettiin; voit etsiä kilpailua uudelleen.","The previously selected competition is no longer in the updated data. Its filter was cleared; you can search again.","Den tidigare valda tävlingen finns inte längre i de uppdaterade uppgifterna. Tävlingsfiltret togs bort; du kan söka igen."],
  ["Ladataan seuraavaa tapahtumaa…","Loading the next event…","Laddar nästa evenemang…"],
  ["Painijat","Wrestlers","Brottare"],
  ["Tänään ja seuraavaksi","Today and next","Idag och framåt"],
  ["Tyhjennä rajaukset","Clear filters","Rensa filter"],
  ["Yhteenveto", "Overview", "Översikt"],
  ["Seuran tiedot", "Club details", "Föreningens uppgifter"],
  ["Etsi seuran painijaa", "Search this club’s wrestlers", "Sök bland föreningens brottare"],
  ["Painijan nimi…", "Wrestler’s name…", "Brottarens namn…"],
  ["Näytä lisää painijoita", "Show more wrestlers", "Visa fler brottare"],
  ["Ohjeet otteluhakuun", "Bout search instructions", "Anvisningar för matchsökning"],
  ["Kilpailutulokset: RingerDB/LigaDB · Kisakalenteri: Suomen Painiliitto", "Competition results: RingerDB/LigaDB · Event calendar: Finnish Wrestling Federation", "Tävlingsresultat: RingerDB/LigaDB · Evenemangskalender: Finlands Brottningsförbund"],
  ["Tietosuoja – Painija.fi", "Privacy – Painija.fi", "Integritet – Painija.fi"],
  ["Takaisin sivustolle", "Back to the site", "Tillbaka till webbplatsen"],
  ["Mitä selain muistaa?", "What does the browser remember?", "Vad kommer webbläsaren ihåg?"],
  ["Selain voi tallentaa tarkistettuja kilpailutietoja ja kisakalenterin tapahtumia välimuistiin. Asennettava sovellus tallentaa myös julkisen käyttöliittymän ja kuvakkeet. Aiemmin ladatut tiedot voivat silloin toimia yhteyskatkossa. Ylläpitosivuja, palautteita tai lähdearkistoa ei tallenneta sovelluksen offline-välimuistiin. Sovelluksen käyttöliittymän enintään kaksi versiota säilytetään. Tallennus voi poistua esimerkiksi selaimen tilan loppuessa tai tyhjentäessäsi sivuston tiedot.", "The browser may cache verified competition data and calendar events. The installable app also saves the public interface and icons. Previously downloaded data may then work without a connection. Administration pages, feedback and the source archive are not saved in the app’s offline cache. Up to two versions of the app interface are retained. Saved data may be removed, for example if browser storage runs out or you clear the site’s data.", "Webbläsaren kan lagra kontrollerade tävlingsuppgifter och kalenderhändelser i cacheminnet. Den installerbara appen sparar även det offentliga gränssnittet och ikonerna. Tidigare hämtade uppgifter kan då fungera utan anslutning. Administrationssidor, respons och källarkivet sparas inte i appens offline-cache. Högst två versioner av appens gränssnitt behålls. Sparade uppgifter kan tas bort, till exempel om webbläsarens lagring blir full eller du rensar webbplatsens data."],
  ["Sivuston oma koodi ei aseta evästeitä eikä käytä kävijäseurantaa. Palveluntarjoajat käsittelevät verkkopyyntöjä omien käytäntöjensä mukaisesti.", "The site’s own code does not set cookies or use visitor analytics. Service providers process web requests according to their own policies.", "Webbplatsens egen kod placerar inga kakor och använder ingen besökarspårning. Tjänsteleverantörerna behandlar webbförfrågningar enligt sina egna riktlinjer."],
  ["Poista tämän selaimen suosikit, valinnat ja aineistovälimuisti", "Delete favorites, preferences and cached data from this browser", "Ta bort favoriter, inställningar och cachade uppgifter från denna webbläsare"],
  ["Julkiset kilpailutiedot", "Public competition data", "Offentliga tävlingsuppgifter"],
  ["Sivusto näyttää kilpailulähteiden nimi-, seura-, sarja-, painoluokka-, sijoitus- ja ottelutietoja sekä kilpailun ajan ja paikan. Aineistossa on myös alaikäisten kilpailutuloksia. Tulokset eivät ole painijan koko kilpailuhistoria.", "The site displays names, clubs, categories, weight classes, placements and bouts from competition sources, together with competition dates and locations. The data also includes minors’ competition results. The results do not represent a wrestler’s full competition history.", "Webbplatsen visar namn, föreningar, klasser, viktklasser, placeringar och matcher från tävlingskällor samt tävlingens tid och plats. Materialet innehåller även minderårigas tävlingsresultat. Resultaten utgör inte brottarens fullständiga tävlingshistorik."],
  ["Suosikkivalinta ei tee kilpailutiedoista yksityisiä. Julkiselta sivustolta ja julkisesta lähdekoodivarastosta saatavia tietoja voidaan ladata.", "Adding a favorite does not make competition data private. Data available on the public site and in the public source repository can be downloaded.", "Ett favoritval gör inte tävlingsuppgifterna privata. Uppgifter som finns på den offentliga webbplatsen och i det offentliga kodarkivet kan laddas ned."],
  ["Palautelomakkeen käyttäminen lähettää kirjoittamasi tiedot palautepalveluun. Älä kirjoita palautteeseen henkilötunnuksia, terveystietoja tai muita tarpeettomia henkilökohtaisia tietoja. Pelkkä sivuston käyttö ei lähetä palautetta.", "Using the feedback form sends the information you enter to the feedback service. Do not include personal identity numbers, health information or other unnecessary personal information. Merely using the site does not send feedback.", "När du använder responsformuläret skickas de uppgifter du skriver till responstjänsten. Skriv inte personbeteckningar, hälsouppgifter eller andra onödiga personuppgifter. Att enbart använda webbplatsen skickar ingen respons."],
  ["Tämä sivu kuvaa teknistä tallennusta. Rekisterinpitäjän tiedot, käsittelyperuste ja tietopyyntöjen yhteystiedot odottavat ylläpitäjän vahvistusta.", "This page describes technical storage. The data controller’s details, the legal basis for processing and contact details for data requests await confirmation from the administrator.", "Denna sida beskriver teknisk lagring. Uppgifter om den personuppgiftsansvariga, grunden för behandlingen och kontaktuppgifter för begäran om uppgifter väntar på administratörens bekräftelse."],
  ["Suosikit, valinnat ja aineistovälimuisti poistettu. Avaa sivusto uudelleen, jotta oletusvalinnat tulevat käyttöön.", "Favorites, preferences and cached data have been deleted. Reopen the site to use the default preferences.", "Favoriter, inställningar och cachade uppgifter har tagits bort. Öppna webbplatsen igen för att använda standardinställningarna."],
  ["Kaikkia tallennuksia ei voitu poistaa. Voit poistaa sivuston tiedot selaimen asetuksista.", "Some stored data could not be deleted. You can remove the site’s data in your browser settings.", "Alla sparade uppgifter kunde inte tas bort. Du kan radera webbplatsens data i webbläsarens inställningar."],

  ["Tallennetut tulokset eivät välttämättä kata kaikkia kilpailuja tai painijoiden koko historiaa.","The saved results may not cover every competition or a wrestler’s full history.","De sparade resultaten omfattar inte nödvändigtvis alla tävlingar eller brottarnas hela historik."],
  ["Kuulas · vaalea","Clarity · light","Klar · ljus"],
  ["Kupari · tumma","Copper · dark","Koppar · mörk"],
  ["Kuulas on vaalea ulkoasu.","Clarity is a light design.","Klar är ett ljust utseende."],
  ["Kupari on tumma ulkoasu.","Copper is a dark design.","Koppar är ett mörkt utseende."],
  ["Ulkoasuversio","Visual design","Utseendeversion"],
  ["Nykyinen · punainen","Current · red","Nuvarande · röd"],
  ["Vertailu · sinikulta","Alternative · blue and gold","Alternativ · blå och guld"],
  ["Sinikulta on tumma ulkoasu.","Blue and gold is a dark design.","Blått och guld är ett mörkt utseende."],
  ["Mittauspäivä","Measurement date","Mätdatum"],
  ["Aiempien mittausten ajankohta perustuu tallennettuun julkaisuversioon.","Historical measurement times are based on saved publication versions.","Tidpunkterna för tidigare mätningar baseras på sparade publiceringsversioner."],
  ["Ei tallennettuja mittauspisteitä.", "No recorded measurements.", "Inga sparade mätpunkter."],
  ["Yksi mittauspäivä. Viiva muodostuu seuraavan mittauspäivän jälkeen.", "One measurement day. A line will appear after the next measurement day.", "En mätdag. En linje visas efter nästa mätdag."],
  ["Mittauspisteet taulukkona", "Measurements as a table", "Mätpunkter som tabell"],
  ["Kattavuuden mittaushistoria", "Coverage measurement history", "Täckningens mäthistorik"],
  ["Mittausaika (Suomen aika)", "Measurement time (Finnish time)", "Mättid (finsk tid)"],
  ["Punaiset viivat näyttävät tallennettujen mittausten kehityksen. Kuvaajassa näkyy kunkin päivän viimeisin mittaus. Kuvaajien pystyakselit on sovitettu mittauksiin. Aineiston laajentuminen voi myös laskea prosenttia.", "Red lines show the recorded measurements over time. The chart uses the last measurement of each day. Each chart has a vertical scale fitted to its measurements. Expanding the collection can also lower the percentage.", "Röda linjer visar de sparade mätningarnas utveckling. Diagrammet visar varje dags sista mätning. Diagrammens vertikala axlar är anpassade till mätningarna. Ett utökat material kan också sänka procentandelen."],
  ["Kilpailusijoitukset, ottelut ja seurat. Löydä painijasi ja seuraa suosikkejasi.","Competition placements, bouts and clubs. Find your wrestler and follow your favorites.","Tävlingsplaceringar, matcher och föreningar. Hitta din brottare och följ dina favoriter."],
  ["Painija – tulokset ja tilastot", "Painija – results and statistics", "Painija – resultat och statistik"],
  ["Painija – etusivu", "Painija – home", "Painija – startsida"],
  ["Suomalaisten painijoiden tulokset ja tilastot", "Results and statistics of Finnish wrestlers", "Finländska brottares resultat och statistik"],
  ["TULOKSET & TILASTOT", "RESULTS & STATISTICS", "RESULTAT & STATISTIK"],
  ["Kuvan tiedot", "Photo credits", "Bildinformation"],
  ["Kuva: © Marie-Lan Nguyen / Wikimedia Commons.", "Photo: © Marie-Lan Nguyen / Wikimedia Commons.", "Foto: © Marie-Lan Nguyen / Wikimedia Commons."],
  ["Alkuperäinen kuva", "Original photo", "Originalbild"],
  ["Kuvaa on pienennetty ja sen päällä on tumma sävytys. Kuvituskuva kansainvälisestä painista.", "The photo has been resized and has a dark overlay. Illustrative photo of international wrestling.", "Bilden har förminskats och har ett mörkt överlägg. Illustrationsbild av internationell brottning."],
  ["Ilmoitukset toimivat tällä sivulla, mutta selain ei salli niiden tallentamista.", "Notifications work on this page, but the browser does not allow saving them.", "Aviseringarna fungerar på denna sida, men webbläsaren tillåter inte att de sparas."],
  ["Painijan kilpailutulokset", "Wrestler competition results", "Brottarens tävlingsresultat"],
  ["Kuvaajat ja vuosittaiset tilastot", "Charts and yearly statistics", "Diagram och årlig statistik"],
  ["Nimet, seurat ja lähdetiedot", "Names, clubs and source details", "Namn, klubbar och källuppgifter"],
  ["Uusi tulos", "New result", "Nytt resultat"],
  ["Ei uusia suosikkituloksia. Nykyiset tulokset muodostavat seurannan lähtötason.", "No new favorite results. Current results form the starting point for tracking.", "Inga nya favoritresultat. Nuvarande resultat utgör utgångspunkten för bevakningen."],
  ["Tyhjennä ilmoituslista", "Clear notifications", "Töm aviseringarna"],
  ["Merkitse kaikki luetuiksi", "Mark all as read", "Markera alla som lästa"],
  ["Seuraa suosikkipainijoiden uusia tuloksia", "Follow new results of favorite wrestlers", "Följ favoritbrottarnas nya resultat"],
  ["Näet täällä suosikkipainijoiden uudet julkaistut sijoitukset. Ilmoitukset näkyvät tässä selaimessa sivuston ollessa käytössä.", "New published placements of your favorite wrestlers appear here while you use the site in this browser.", "Här visas nya publicerade placeringar för dina favoritbrottare när du använder webbplatsen i denna webbläsare."],
  ["Uudet suosikkitulokset", "New favorite results", "Nya favoritresultat"],
  ["Rajaa suosikkihakua", "Filter favorite search", "Filtrera favoritsökning"],
  ["Rajaa hakua", "Filter search", "Filtrera sökning"],
  ["Lähdemerkinnän tyyppi", "Source entry type", "Typ av källpost"],
  ["Kaikki merkinnät", "All entries", "Alla poster"],
  ["Seuramerkinnät", "Club entries", "Klubbposter"],
  ["Vain KLL-merkinnät", "KLL entries only", "Endast KLL-poster"],
  ["Hakuehdotukset", "Search suggestions", "Sökförslag"],
  ["Painija valittu suosikiksi.", "Wrestler added to favorites.", "Brottaren har lagts till i favoriter."],
  ["Painija poistettu suosikeista.", "Wrestler removed from favorites.", "Brottaren har tagits bort från favoriter."],
  ["Tietosuoja ja selaimen tallennukset", "Privacy and browser storage", "Integritet och webbläsarlagring"],

  ["Sijoituksia", "Placements", "Placeringar"],
  ["Jaa painijan profiili", "Share wrestler profile", "Dela brottarprofil"],
  ["Ohjeet tuloshakuun", "Result search help", "Hjälp för resultatsökning"],
  ["Valittuja hakuehtoja", "Selected search options", "Valda sökvillkor"],
  ["Rajaa ja järjestä tuloksia", "Filter and sort results", "Filtrera och sortera resultat"],
  ["Tulokset", "Results", "Resultat"],
  ["Sijoitukset", "Placements", "Placeringar"],
  ["Asetukset", "Settings", "Inställningar"],
  ["Ei hakutuloksia.", "No search results.", "Inga sökresultat."],
  ["Suosikkilista on täynnä. Poista ensin jokin suosikki.", "Your favorites list is full. Remove a favorite first.", "Favoritlistan är full. Ta först bort en favorit."],
  ["Oletusnäkymä palautettu.", "Default home restored.", "Standardvyn har återställts."],
  ["Valinnat toimivat tällä sivulla, mutta selain ei salli niiden tallentamista.", "Your choices work on this page, but the browser does not allow saving them.", "Dina val fungerar på den här sidan, men webbläsaren tillåter inte att de sparas."],
  ["Etusivun valinnat tallennettu.", "Home choices saved.", "Startsidesvalen har sparats."],
  ["Poista seura suosikeista", "Remove club from favorites", "Ta bort föreningen från favoriter"],
  ["Lisää seura suosikiksi", "Add club to favorites", "Lägg till föreningen som favorit"],
  ["Poista painija suosikeista", "Remove wrestler from favorites", "Ta bort brottaren från favoriter"],
  ["Lisää painija suosikiksi", "Add wrestler to favorites", "Lägg till brottaren som favorit"],
  ["Valitse suosikkipainijat ja -seurat Muokkaa etusivua -kohdasta.", "Select favorite wrestlers and clubs under Customize home.", "Välj favoritbrottare och föreningar under Anpassa startsidan."],
  ["Suosikkia tai sen tuloksia ei löydy nykyisestä aineistosta.", "This favorite or its results are unavailable in the current collection.", "Favoriten eller dess resultat finns inte i det aktuella materialet."],
  ["Et ole vielä valinnut suosikkeja.", "You have not selected any favorites yet.", "Du har inte valt några favoriter ännu."],
  ["Lisää suosikiksi", "Add to favorites", "Lägg till som favorit"],
  ["Poista suosikeista", "Remove from favorites", "Ta bort från favoriter"],
  ["Siirrä alaspäin", "Move down", "Flytta ned"],
  ["Siirrä ylöspäin", "Move up", "Flytta upp"],
  ["Palauta oletusnäkymä", "Restore default home", "Återställ standardvyn"],
  ["Valitut suosikit", "Selected favorites", "Valda favoriter"],
  ["Kirjoita vähintään kaksi merkkiä…", "Enter at least two characters…", "Skriv minst två tecken…"],
  ["Etsi suosikkiseuraa", "Find a favorite club", "Sök en favoritförening"],
  ["Etsi suosikkipainijaa", "Find a favorite wrestler", "Sök en favoritbrottare"],
  ["Suosikkien uusimmat tulokset", "Latest results from favorites", "Favoriternas senaste resultat"],
  ["Aineiston määrät", "Collection totals", "Materialets omfattning"],
  ["Etusivun osiot ja järjestys", "Home sections and order", "Startsidesavsnitt och ordning"],
  ["Valinnat tallentuvat vain tähän selaimeen. Kirjautumista ei tarvita.", "Your choices are saved only in this browser. No sign-in is needed.", "Dina val sparas endast i den här webbläsaren. Ingen inloggning behövs."],
  ["Muokkaa etusivua", "Customize home", "Anpassa startsidan"],
  ["Tiedot päivittyvät automaattisesti.", "Data updates automatically.", "Uppgifterna uppdateras automatiskt."],
  ["Uusia tietoja ei voitu ladata. Aiemmat tiedot ovat käytössä.", "New data could not be loaded. Previous data remains available.", "Nya uppgifter kunde inte laddas. Tidigare uppgifter är tillgängliga."],
  ["Tietoja ei voitu ladata. Tarkista verkkoyhteys. Latausta yritetään uudelleen yhteyden palattua.", "Data could not be loaded. Check your connection. Loading will resume when the connection returns.", "Uppgifterna kunde inte laddas. Kontrollera anslutningen. Laddningen återupptas när anslutningen återställs."],
  ["Aiemmin ladatut tiedot ovat käytössä.", "Previously loaded data is available.", "Tidigare laddade uppgifter är tillgängliga."],

  ["Yleishaku", "General search", "Allmän sökning"],
  ["Nimi, seura, kilpailu tai paikkakunta…", "Name, club, competition or location…", "Namn, förening, tävling eller ort…"],
  ["Hae tuloksia nimellä, seuralla, kilpailulla tai paikkakunnalla ja tarkenna hakua suodattimilla.", "Search results by name, club, competition or location and refine your search using the filters.", "Sök resultat med namn, förening, tävling eller ort och avgränsa sökningen med filtren."],
  ["Kattavuus kuvaa valittuja kilpailuja kokonaisuudessaan. Nimi-, seura-, ikäluokka- ja painimuotorajaus eivät muuta kattavuuslukuja.", "Coverage describes the selected competitions as a whole. Name, club, age and style filters do not change these figures.", "Täckningen beskriver de valda tävlingarna som helhet. Filter för namn, förening, ålder och stil ändrar inte dessa tal."],
  ["Painijan kattavuus koskee kaikkia aineiston vuosia.", "Wrestler coverage includes every year in the collection.", "Brottarens täckning gäller alla år i materialet."],

  ["Takaisin seuran profiiliin", "Back to club profile", "Tillbaka till föreningsprofilen"],
  ["Takaisin etusivulle", "Back to home", "Tillbaka till startsidan"],
  ["Takaisin kilpailuihin", "Back to competitions", "Tillbaka till tävlingar"],
  ["Takaisin otteluihin", "Back to bouts", "Tillbaka till matcher"],

  ["Ulkoasu", "Appearance", "Utseende"],
  ["Järjestelmän mukaan", "Use system setting", "Enligt systemet"],
  ["Vaalea", "Light", "Ljust"],
  ["Tumma", "Dark", "Mörkt"],
  ["Etusivu", "Home", "Startsida"],
  ["Seurat", "Clubs", "Föreningar"],
  ["Vertailu", "Compare", "Jämför"],
  ["SUOMALAINEN PAINI · 2020–2027", "FINNISH WRESTLING · 2020–2027", "FINLÄNDSK BROTTNING · 2020–2027"],
  ["Painin tulokset yhdessä paikassa", "Wrestling results in one place", "Brottningsresultat på ett ställe"],
  ["Kilpailusijoitukset, ottelut ja seurojen saavutukset. Tutustu tallennettuun aineistoon tai etsi oma painijasi.", "Placements, bouts and club achievements. Explore the collection or find a wrestler.", "Placeringar, matcher och föreningarnas framgångar. Utforska materialet eller hitta en brottare."],
  ["Etsi painijan tuloksia", "Find a wrestler's results", "Hitta en brottares resultat"],
  ["Kirjoita painijan nimi…", "Enter the wrestler's name…", "Skriv brottarens namn…"],
  ["Hae tuloksia", "Search results", "Sök resultat"],
  ["Avaa otteluhaku", "Open bout search", "Öppna matchsökning"],
  ["Tutustu seuroihin", "Explore clubs", "Utforska föreningar"],
  ["Vertaile kilpailuja", "Compare competitions", "Jämför tävlingar"],
  ["Tallennetun aineiston määrät", "Collection totals", "Materialets omfattning"],
  ["Tallennetun aineiston kattavuus", "Coverage of stored data", "Täckning av sparade uppgifter"],
  ["Uusimmat tallennetut kilpailut", "Latest stored competitions", "Senast sparade tävlingar"],
  ["Seurat perustuvat tulosten lähdemerkintöihin. KLL-paikkakuntia ei yhdistetä seuroihin eikä kirjoitusasuja arvata samoiksi.", "Clubs use the original result labels. KLL locations are not merged into clubs, and different spellings are not assumed to be the same club.", "Föreningarna bygger på källornas uppgifter. KLL-orter slås inte ihop med föreningar och olika stavningar antas inte avse samma förening."],
  ["Etsi seuraa tai lähdemerkintää", "Find a club or source label", "Sök förening eller källbeteckning"],
  ["Kirjoita seuran nimi…", "Enter a club name…", "Skriv föreningens namn…"],
  ["Takaisin seuroihin", "Back to clubs", "Tillbaka till föreningar"],
  ["Rajaa seuran tuloksia vuodella", "Filter club results by year", "Filtrera föreningens resultat efter år"],
  ["Vuosittaiset sijoitukset", "Yearly placements", "Årliga placeringar"],
  ["Seuran sijoitukset koko aineistossa", "Club placements in the full collection", "Föreningens placeringar i hela materialet"],
  ["Painijat valitussa aineistossa", "Wrestlers in the selected data", "Brottare i valt material"],
  ["Kilpailut valitussa aineistossa", "Competitions in the selected data", "Tävlingar i valt material"],
  ["Kilpailujen vertailu", "Competition comparison", "Tävlingsjämförelse"],
  ["Vertaile kahta tallennettua kilpailua. Painijatunnusten määrä voi poiketa tulosrivien määrästä, jos painija esiintyy useassa sarjassa.", "Compare two stored competitions. Wrestler identifiers and result rows may differ when a wrestler enters multiple categories.", "Jämför två sparade tävlingar. Antalet brottar-ID:n kan skilja sig från antalet resultatrader när en brottare deltar i flera klasser."],
  ["Etsi ensimmäistä kilpailua", "Find the first competition", "Sök den första tävlingen"],
  ["Ensimmäinen kilpailu", "First competition", "Första tävlingen"],
  ["Etsi toista kilpailua", "Find the second competition", "Sök den andra tävlingen"],
  ["Toinen kilpailu", "Second competition", "Andra tävlingen"],
  ["Valittujen kilpailujen vertailu", "Comparison of selected competitions", "Jämförelse av valda tävlingar"],
  ["Vertailtava tieto", "Metric", "Uppgift"],
  ["Kattavuusluvut koskevat tallennettuja tietoja. Kilpailujen puuttuvia osallistujia tai otteluita ei arvioida.", "Coverage figures describe stored data. Missing participants or bouts are not estimated.", "Täckningen gäller sparade uppgifter. Saknade deltagare eller matcher uppskattas inte."],
  ["Valitun kilpailuaineiston kattavuus", "Coverage of selected competitions", "Täckning för valda tävlingar"],
  ["Painijan ottelutietojen kattavuus", "Coverage of the wrestler's bout data", "Täckning av brottarens matchuppgifter"],
  ["Kilpailusijoituksia", "Competition placements", "Tävlingsplaceringar"],
  ["Vahvistettuja otteluita", "Confirmed bouts", "Bekräftade matcher"],
  ["Pisteet ilmoitettu", "Points reported", "Poäng angivna"],
  ["Voittotapa vahvistettu", "Victory method confirmed", "Segersätt bekräftat"],
  ["Hyväksytyt käsitellyistä otteluista", "Accepted out of processed bouts", "Godkända av behandlade matcher"],
  ["Ei laskettavissa", "Cannot be calculated", "Kan inte beräknas"],
  ["Kattavuustietoja ladataan…", "Loading coverage information…", "Laddar täckningsinformation…"],
  ["Ei tallennettuja ottelutietoja.", "No stored bout information.", "Inga sparade matchuppgifter."],
  ["Prosentit koskevat tallennettuja ja käsiteltyjä tietoja. Ne eivät osoita, että kaikki kilpailut tai niiden kaikki ottelut olisivat löytyneet.", "Percentages apply to stored and processed data. They do not establish that every competition or every bout has been found.", "Procenttalen gäller sparade och behandlade uppgifter. De visar inte att alla tävlingar eller alla matcher har hittats."],
  ["Vain KLL-lähteissä esiintyvä merkintä.", "A label appearing only in KLL sources.", "En beteckning som endast förekommer i KLL-källor."],
  ["Avaa seuran profiili", "Open club profile", "Öppna föreningsprofil"],
  ["Seuran tilastot lasketaan vain tämän seuramerkinnän tulosriveistä. Painijan muiden seurojen tuloksia ei lasketa seuran saavutuksiksi.", "Club statistics use only results under this club label. Results for other clubs are not counted as this club's achievements.", "Föreningens statistik omfattar endast resultat under denna föreningsbeteckning. Brottarens resultat för andra föreningar räknas inte som denna förenings framgångar."],
  ["Painijatunnuksia", "Wrestler identifiers", "Brottar-ID:n"],
  ["Mitalisijoituksia", "Podium placements", "Medaljplaceringar"],
  ["Valitse kilpailu", "Select a competition", "Välj en tävling"],
  ["Valitse kaksi eri kilpailua.", "Select two different competitions.", "Välj två olika tävlingar."],
  ["Valitse kaksi kilpailua vertailuun.", "Select two competitions to compare.", "Välj två tävlingar att jämföra."],
  ["Seura- ja paikkakuntamerkintöjä", "Club and location labels", "Förenings- och ortsbeteckningar"],
  ["Ikäluokkia", "Age groups", "Åldersklasser"],
  ["Tuonnin kattavuusvaroituksia", "Import coverage warnings", "Varningar om importens täckning"],
  ["Uran kohokohdat tässä aineistossa", "Career highlights in this collection", "Karriärhöjdpunkter i materialet"],
  ["Kilpailuvoittoja", "Competition wins", "Tävlingsvinster"],
  ["Paras SM-sijoitus", "Best Finnish championship placement", "Bästa FM-placering"],
  ["Viimeisimmät tulokset", "Latest results", "Senaste resultat"],
  ["Kohokohdat koskevat koko tallennettua aineistoa. Vuosirajaus ei muuta tätä yhteenvetoa.", "Highlights cover the full stored collection. The year filter does not change this summary.", "Höjdpunkterna gäller hela det sparade materialet. Årsfiltret ändrar inte denna sammanfattning."],
  ["Kattavuustiedot eivät ole saatavilla tälle aineistoversiolle. Yritä Päivitä tiedot -painiketta.", "Coverage information is unavailable for this data version. Try Refresh data.", "Täckningsinformation saknas för denna dataversion. Prova Uppdatera data."],
  ["Tuonnin kattavuusvaroituksia sisältäviä kilpailuja:", "Competitions with import coverage warnings:", "Tävlingar med varningar om importens täckning:"],
  ["Henkilöviittauksen tarkistusta odottavia otteluita:", "Bouts awaiting identity verification:", "Matcher som väntar på kontroll av personkopplingen:"],
  ["Lähdemerkintöjä:", "Source labels:", "Källbeteckningar:"],

  ["Otteluvoitot ja tappiot vuosittain", "Bout wins and losses by year", "Matchvinster och förluster per år"],
  ["Vihreä = voitot, vaaleanpunainen = tappiot, harmaa = epäselvät. Kuvaaja ja taulukko sisältävät kaikki hakuehtoihin sopivat ottelut. Pois jätettyjä otteluita ei lasketa mukaan.", "Green = wins, pink = losses, grey = unresolved. The chart and table include all bouts matching the filters. Omitted bouts are not counted.", "Grönt = vinster, rosa = förluster, grått = oklara. Diagrammet och tabellen omfattar alla matcher som matchar filtren. Utelämnade matcher räknas inte med."],
  ["Epäselvät", "Unresolved", "Oklara"],
  ["Ottelukortin vihreä tausta tarkoittaa valitun painijan voittoa ja vaaleanpunainen tappiota. Epäselvä tulos näkyy neutraalina. Tulos kerrotaan myös tekstinä.", "A green bout card means a win for the selected wrestler and pink means a loss. Unresolved results have a neutral background. The result is also shown as text.", "En grön matchruta betyder vinst för den valda brottaren och rosa betyder förlust. Oklara resultat har neutral bakgrund. Resultatet visas också som text."],

  ["Lista näyttää enintään 50 ottelua kerrallaan. Yhteenveto sisältää kaikki hakuehtoja vastaavat ottelut.","The list shows up to 50 bouts at a time. The summary includes all bouts matching your filters.","Listan visar högst 50 matcher åt gången. Sammanfattningen omfattar alla matcher som matchar sökvillkoren."],
  [
    "Painijatulokset",
    "Wrestling results",
    "Brottningsresultat"
  ],
  [
    "Suomalaisten painijoiden tulokset",
    "Results of Finnish wrestlers",
    "Finländska brottares resultat"
  ],
  [
    "Sivuston näkymät",
    "Site views",
    "Sidans vyer"
  ],
  [
    "Tuloshaku",
    "Results search",
    "Resultatsökning"
  ],
  [
    "Kilpailut",
    "Competitions",
    "Tävlingar"
  ],
  [
    "Ottelut",
    "Bouts",
    "Matcher"
  ],
  [
    "Anna palautetta",
    "Send feedback",
    "Ge respons"
  ],
  [
    "Palaute näkyy sivuston ylläpitäjälle. Jätä henkilötiedot ja yhteystiedot pois.",
    "Feedback is visible to the site administrator. Do not include personal or contact details.",
    "Responsen visas för sidans administratör. Ta inte med person- eller kontaktuppgifter."
  ],
  [
    "Aihe",
    "Topic",
    "Ämne"
  ],
  [
    "Kehitysidea",
    "Suggestion",
    "Utvecklingsidé"
  ],
  [
    "Virhe sivustolla",
    "Site error",
    "Fel på sidan"
  ],
  [
    "Muu palaute",
    "Other feedback",
    "Övrig respons"
  ],
  [
    "Palaute",
    "Feedback",
    "Respons"
  ],
  [
    "Enintään 2 000 merkkiä.",
    "Up to 2,000 characters.",
    "Högst 2 000 tecken."
  ],
  [
    "Lähetä palaute",
    "Send feedback",
    "Skicka respons"
  ],
  [
    "Sulje",
    "Close",
    "Stäng"
  ],
  [
    "Hae painijan tuloksia nimellä ja rajaa niitä vuoden, painimuodon, kilpailun tai seuran mukaan.",
    "Search by wrestler name and filter by year, wrestling style, competition or club.",
    "Sök på brottarens namn och filtrera efter år, brottningsstil, tävling eller förening."
  ],
  [
    "Aineiston päivittäminen",
    "Updating the data",
    "Uppdatering av data"
  ],
  [
    "Tarkistetaan, onko uusia tietoja saatavilla…",
    "Checking for updates…",
    "Söker efter uppdateringar…"
  ],
  [
    "Päivitä tiedot",
    "Refresh data",
    "Uppdatera data"
  ],
  [
    "Kilpailu",
    "Competition",
    "Tävling"
  ],
  [
    "Hae kilpailun nimellä, paikalla tai vuodella…",
    "Search by competition, location or year…",
    "Sök på tävling, ort eller år…"
  ],
  [
    "Pienet kirjoitusvirheet sallitaan. Valitse kilpailu alla olevasta valikosta. Tyhjä haku näyttää kaikki kilpailut.",
    "Minor typos are allowed. Select a competition from the list below. An empty search shows all competitions.",
    "Små skrivfel tillåts. Välj en tävling i listan nedan. En tom sökning visar alla tävlingar."
  ],
  [
    "Sopivat kilpailut",
    "Matching competitions",
    "Matchande tävlingar"
  ],
  [
    "Painimuoto",
    "Wrestling style",
    "Brottningsstil"
  ],
  [
    "Kaikki painimuodot",
    "All wrestling styles",
    "Alla brottningsstilar"
  ],
  [
    "Kreikkalais-roomalainen",
    "Greco-Roman",
    "Grekisk-romersk"
  ],
  [
    "Vapaapaini",
    "Freestyle",
    "Fristil"
  ],
  [
    "Naispaini",
    "Women's wrestling",
    "Dambrottning"
  ],
  [
    "Ei vahvistettu",
    "Unconfirmed",
    "Ej bekräftad"
  ],
  [
    "Vuosi",
    "Year",
    "År"
  ],
  [
    "Tulosten järjestys",
    "Sort results",
    "Resultatordning"
  ],
  [
    "Uusimmat ensin",
    "Newest first",
    "Nyaste först"
  ],
  [
    "Vanhimmat ensin",
    "Oldest first",
    "Äldsta först"
  ],
  [
    "Paras sijoitus ensin",
    "Best placement first",
    "Bästa placering först"
  ],
  [
    "Arvokkuus: SM, KLL, alue, muut",
    "Importance: Finnish championships, KLL, regional, other",
    "Betydelse: FM, KLL, regionala, övriga"
  ],
  [
    "Painijan nimi",
    "Wrestler name",
    "Brottarens namn"
  ],
  [
    "Kirjoita nimi…",
    "Enter a name…",
    "Skriv ett namn…"
  ],
  [
    "Seura",
    "Club",
    "Förening"
  ],
  [
    "Ikäluokka",
    "Age group",
    "Åldersklass"
  ],
  [
    "Tyhjennä hakuehdot",
    "Clear filters",
    "Rensa sökvillkor"
  ],
  [
    "Tyhjentää hakuehdot ja palauttaa kaikki tulokset näkyviin. Tuloksia ei poisteta.",
    "Clears filters and shows all results. No results are deleted.",
    "Rensar sökvillkoren och visar alla resultat. Inga resultat raderas."
  ],
  [
    "Avaa painijan tulosnäkymä napsauttamalla hänen nimeään. Päivämäärättömät kilpailut ovat aikajärjestyksessä viimeisinä. Painijan omassa näkymässä näkyvät kaikkien vuosien tulokset.",
    "Click a wrestler's name to open their profile. Undated competitions appear last when sorted by date. The profile shows results from all years.",
    "Klicka på brottarens namn för att öppna profilen. Tävlingar utan datum visas sist i datumordning. Profilen visar resultat från alla år."
  ],
  [
    "Painimuoto perustuu lähdesivun sarjatietoon. Puuttuva tieto näkyy muodossa ”Ei vahvistettu”.",
    "Wrestling style is based on the source category. Missing information is shown as “Unconfirmed”.",
    "Brottningsstilen bygger på källans klassuppgifter. Saknad information visas som ”Ej bekräftad”."
  ],
  [
    "Ilmoita kilpailun tiedoissa olevasta virheestä",
    "Report an error in this competition",
    "Anmäl ett fel i tävlingsuppgifterna"
  ],
  [
    "Tulosaineiston kattavuus",
    "Results coverage",
    "Resultatens täckning"
  ],
  [
    "Kilpailutulokset",
    "Competition results",
    "Tävlingsresultat"
  ],
  [
    "Tuloslistan sivut ylhäällä",
    "Result pages, top",
    "Resultatsidor, överst"
  ],
  [
    "← Edellinen",
    "← Previous",
    "← Föregående"
  ],
  [
    "Seuraava →",
    "Next →",
    "Nästa →"
  ],
  [
    "Kilpailujen sijoitukset",
    "Competition placements",
    "Tävlingsplaceringar"
  ],
  [
    "Sija",
    "Place",
    "Placering"
  ],
  [
    "Painija",
    "Wrestler",
    "Brottare"
  ],
  [
    "Painoluokka",
    "Weight class",
    "Viktklass"
  ],
  [
    "Paikka ja aika",
    "Location and date",
    "Ort och datum"
  ],
  [
    "Tuloslistan sivut alhaalla",
    "Result pages, bottom",
    "Resultatsidor, nederst"
  ],
  [
    "Hakuehdoilla ei löytynyt tuloksia. Kokeile poistaa rajauksia.",
    "No results match your filters. Try removing some filters.",
    "Inga resultat matchar sökvillkoren. Prova att ta bort några filter."
  ],
  [
    "Etsi kilpailun nimellä, paikkakunnalla tai päivämäärällä. Tässä näkyvät sivuston kilpailuaineistoon kuuluvat kilpailut.",
    "Search by competition name, location or date. This list contains the competitions included on this site.",
    "Sök på tävlingens namn, ort eller datum. Här visas tävlingarna som ingår på sidan."
  ],
  [
    "Etsi kilpailua",
    "Find a competition",
    "Sök tävling"
  ],
  [
    "Esimerkiksi Tampere tai 2026…",
    "For example Tampere or 2026…",
    "Till exempel Tampere eller 2026…"
  ],
  [
    "Voit hakea nimellä, paikkakunnalla tai vuodella. Haku sietää pieniä kirjoitusvirheitä.",
    "Search by name, location or year. Minor typos are allowed.",
    "Sök på namn, ort eller år. Små skrivfel tillåts."
  ],
  [
    "Järjestys",
    "Sort order",
    "Sortering"
  ],
  [
    "Nimen mukaan",
    "By name",
    "Efter namn"
  ],
  [
    "Hakuehdoilla ei löytynyt kilpailuja. Kokeile toista hakusanaa.",
    "No competitions found. Try another search.",
    "Inga tävlingar hittades. Prova ett annat sökord."
  ],
  [
    "Laajeneva aineisto",
    "Growing collection",
    "Växande material"
  ],
  [
    "Hae painijan vastustajia ja ottelutuloksia tai vertaile kahden painijan keskinäisiä otteluita.",
    "Find opponents and bout results, or compare bouts between two wrestlers.",
    "Sök motståndare och matchresultat eller jämför inbördes matcher mellan två brottare."
  ],
  [
    "Ottelutietojen kattavuus",
    "Bout coverage",
    "Matchernas täckning"
  ],
  [
    "Avaa viimeisin otteluhaun raportti",
    "Open the latest bout collection report",
    "Öppna den senaste matchrapporten"
  ],
  [
    "Ladataan mukana olevien kilpailujen tietoja…",
    "Loading competition information…",
    "Laddar tävlingsuppgifter…"
  ],
  [
    "Ladataan ottelutietoja…",
    "Loading bouts…",
    "Laddar matcher…"
  ],
  [
    "Yritä otteluiden lataamista uudelleen",
    "Retry loading bouts",
    "Försök ladda matcherna igen"
  ],
  [
    "Mitä haluat tarkastella?",
    "What would you like to see?",
    "Vad vill du se?"
  ],
  [
    "Yhden painijan ottelut",
    "One wrestler's bouts",
    "En brottares matcher"
  ],
  [
    "Kahden painijan vertailu",
    "Compare two wrestlers",
    "Jämför två brottare"
  ],
  [
    "Kirjoita nimi ja valitse painija alle avautuvasta valikosta. Haku sietää pieniä kirjoitusvirheitä. Valikossa ovat mukana olevien kilpailujen painijat.",
    "Enter a name and select a wrestler from the list below. Minor typos are allowed. The list contains wrestlers from the included competitions.",
    "Skriv ett namn och välj en brottare i listan nedan. Små skrivfel tillåts. Listan innehåller brottare från de tävlingar som ingår."
  ],
  [
    "Kun ensimmäinen painija on valittu, ehdotamme ensin hänen aiempia vastustajiaan mukana olevasta aineistosta. Muut painijat löytyvät tarkemmalla nimellä. Tyhjennä hakukenttä nähdäksesi aiemmat vastustajat.",
    "After selecting the first wrestler, their previous opponents in this collection appear first. Use a more precise name to find other wrestlers. Clear the field to see previous opponents.",
    "När den första brottaren valts visas tidigare motståndare i materialet först. Sök med ett mer exakt namn för att hitta andra brottare. Töm fältet för att se tidigare motståndare."
  ],
  [
    "Kaikki mukana olevat kilpailut",
    "All included competitions",
    "Alla tävlingar som ingår"
  ],
  [
    "Hae painijan nimellä…",
    "Search by wrestler name…",
    "Sök på brottarens namn…"
  ],
  [
    "Painijan hakuehdotukset",
    "Wrestler suggestions",
    "Förslag på brottare"
  ],
  [
    "Vastustaja",
    "Opponent",
    "Motståndare"
  ],
  [
    "Hae vastustajan nimellä…",
    "Search by opponent name…",
    "Sök på motståndarens namn…"
  ],
  [
    "Vastustajan hakuehdotukset",
    "Opponent suggestions",
    "Förslag på motståndare"
  ],
  [
    "Vaihda painijat keskenään",
    "Swap wrestlers",
    "Byt plats på brottarna"
  ],
  [
    "Kokeile esimerkkiparia",
    "Try an example pair",
    "Prova ett exempelpar"
  ],
  [
    "Tyhjennä valinnat",
    "Clear selections",
    "Rensa val"
  ],
  [
    "Valitse painija",
    "Select a wrestler",
    "Välj en brottare"
  ],
  [
    "Valitse painija nähdäksesi mukana olevat ottelut.",
    "Select a wrestler to see included bouts.",
    "Välj en brottare för att se matcherna som ingår."
  ],
  [
    "Valittujen painijoiden ottelut",
    "Selected wrestlers' bouts",
    "De valda brottarnas matcher"
  ],
  [
    "Kierros",
    "Round",
    "Omgång"
  ],
  [
    "Valittu painija",
    "Selected wrestler",
    "Vald brottare"
  ],
  [
    "Valitun tulos",
    "Selected wrestler's result",
    "Den valda brottarens resultat"
  ],
  [
    "Voittotapa",
    "Victory method",
    "Segersätt"
  ],
  [
    "Pisteet, valittu–vastustaja",
    "Points, selected–opponent",
    "Poäng, vald–motståndare"
  ],
  [
    "Lähde",
    "Source",
    "Källa"
  ],
  [
    "Mukana olevat kilpailut ja kattavuus",
    "Included competitions and coverage",
    "Tävlingar som ingår och täckning"
  ],
  [
    "Aineistossa on osa vuosien 2022–2026 kilpailuista. Pois jätetyt ottelut eivät sisälly näkyviin voittoihin tai tappioihin. Lähderistiriidat, tunnistamattomat painijat ja tarkistettavat voittotavat jätetään ulkopuolelle.",
    "The collection covers some competitions from 2022–2026. Omitted bouts are not counted as wins or losses. Conflicting sources, unidentified wrestlers and unverified victory methods are excluded.",
    "Materialet omfattar en del av tävlingarna 2022–2026. Utelämnade matcher räknas inte som vinster eller förluster. Motstridiga källor, oidentifierade brottare och obekräftade segersätt utesluts."
  ],
  [
    "Voittotapa ja tekniset pisteet ovat eri asioita: selätysvoiton voi saada myös pienemmillä pisteillä. Puuttuvia pisteitä ei päätellä eikä korvata luvulla 0–0.",
    "Victory method and technical points are different: a wrestler can win by fall with fewer points. Missing points are never inferred or replaced with 0–0.",
    "Segersätt och tekniska poäng är olika saker: en brottare kan vinna på fall med färre poäng. Saknade poäng uppskattas inte och ersätts inte med 0–0."
  ],
  [
    "← Takaisin hakutuloksiin",
    "← Back to search results",
    "← Tillbaka till sökresultaten"
  ],
  [
    "Ilmoita painijan tiedoissa olevasta virheestä",
    "Report an error in this wrestler's data",
    "Anmäl ett fel i brottarens uppgifter"
  ],
  [
    "Linkki tähän painijanäkymään",
    "Link to this wrestler profile",
    "Länk till brottarprofilen"
  ],
  [
    "Kopioi painijan linkki",
    "Copy profile link",
    "Kopiera profillänken"
  ],
  [
    "Tulokset on liitetty sivuston omaan pysyvään tunnukseen. Alkuperäiset nimi–seura-ryhmät ovat tarkistamattomia: samaan ryhmään voi kuulua samannimisiä henkilöitä. Ylläpito voi yhdistää tai erottaa merkintöjä tarkistuksen jälkeen.",
    "Results are linked to a permanent site identifier. Original name–club groups are unverified and may contain different people with the same name. Administrators can merge or separate entries after review.",
    "Resultaten är kopplade till ett permanent ID på sidan. Ursprungliga namn–föreningsgrupper är obekräftade och kan innehålla olika personer med samma namn. Administratören kan slå ihop eller skilja poster efter granskning."
  ],
  [
    "Näytä tulokset vuodelta",
    "Show results for year",
    "Visa resultat för år"
  ],
  [
    "Kaikki vuodet",
    "All years",
    "Alla år"
  ],
  [
    "Sijoitusten jakauma",
    "Placement distribution",
    "Fördelning av placeringar"
  ],
  [
    "Jokainen tulosrivi lasketaan kerran. Muut sijoitukset tarkoittavat sijoja 4 ja siitä eteenpäin.",
    "Each result row is counted once. Other placements means fourth place and below.",
    "Varje resultatrad räknas en gång. Övriga placeringar avser fjärde plats och lägre."
  ],
  [
    "tulosta",
    "results",
    "resultat"
  ],
  [
    "Ei tuloksia kuvaajaa varten.",
    "No results for the chart.",
    "Inga resultat för diagrammet."
  ],
  [
    "Sijoitukset vuosittain",
    "Placements by year",
    "Placeringar per år"
  ],
  [
    "Kaikkien vuosien tulosrivit. Värit: kulta = 1., hopea = 2., pronssi = 3., sininen = muut sijoitukset. Tarkat luvut ovat taulukossa.",
    "Result rows from all years. Colours: gold = first, silver = second, bronze = third, blue = other placements. Exact figures are in the table.",
    "Resultatrader från alla år. Färger: guld = första, silver = andra, brons = tredje, blått = övriga placeringar. Exakta tal finns i tabellen."
  ],
  [
    "Näytä vuosittaiset luvut",
    "Show yearly figures",
    "Visa årliga siffror"
  ],
  [
    "1. sija",
    "1st place",
    "1:a plats"
  ],
  [
    "2. sija",
    "2nd place",
    "2:a plats"
  ],
  [
    "3. sija",
    "3rd place",
    "3:e plats"
  ],
  [
    "Muut sijoitukset",
    "Other placements",
    "Övriga placeringar"
  ],
  [
    "Yhteensä",
    "Total",
    "Totalt"
  ],
  [
    "Samannimisiä erillisiä merkintöjä",
    "Separate entries with the same name",
    "Separata poster med samma namn"
  ],
  [
    "Näitä merkintöjä ei ole yhdistetty tähän tunnukseen. Kyseessä voi olla eri henkilö tai vahvistamaton seuranvaihdos.",
    "These entries have not been merged into this identifier. They may be a different person or an unverified club change.",
    "Dessa poster har inte kopplats till detta ID. Det kan vara en annan person eller ett obekräftat föreningsbyte."
  ],
  [
    "Kaikki tämän nimen ja seuran tulokset",
    "All results linked to this profile",
    "Alla resultat kopplade till profilen"
  ],
  [
    "Päivämäärättömät kilpailut ovat aikajärjestyksessä lopussa. Arvokkuus perustuu kilpailun nimeen: SM, KLL, alue- ja piirinmestaruudet, muut.",
    "Undated competitions appear last when sorted by date. Importance is based on the title: Finnish championships, KLL, regional and district championships, other.",
    "Tävlingar utan datum visas sist i datumordning. Betydelsen bygger på namnet: FM, KLL, region- och distriktsmästerskap, övriga."
  ],
  [
    "Valitun nimen ja seuran kilpailutulokset",
    "Results linked to the selected profile",
    "Resultat kopplade till den valda profilen"
  ],
  [
    "Tälle nimelle ja seuralle ei enää löydy tuloksia nykyisestä aineistosta.",
    "No results remain for this profile in the current data.",
    "Inga resultat finns längre för profilen i aktuella data."
  ],
  [
    "Aineiston päivitystiedot",
    "Data update information",
    "Information om datauppdateringar"
  ],
  [
    "Luetaan aineiston päivitystietoja…",
    "Loading update information…",
    "Laddar uppdateringsinformation…"
  ],
  [
    "Lähde: RingerDB / LigaDB. Tulokset ovat tallennettuja kilpailutuloksia. Aineistoa tarkistetaan ajastetusti.",
    "Source: RingerDB / LigaDB. These are stored competition results. The collection is checked on a schedule.",
    "Källa: RingerDB / LigaDB. Resultaten är sparade tävlingsresultat. Materialet kontrolleras enligt ett schema."
  ],
  [
    "Tämä sivu tarvitsee JavaScriptin.",
    "This page requires JavaScript.",
    "Den här sidan kräver JavaScript."
  ],
  [
    "Kaikki kilpailut",
    "All competitions",
    "Alla tävlingar"
  ],
  [
    "Kaikki seurat",
    "All clubs",
    "Alla föreningar"
  ],
  [
    "Kaikki ikäluokat",
    "All age groups",
    "Alla åldersklasser"
  ],
  [
    "Ei päivämäärää",
    "Undated",
    "Utan datum"
  ],
  [
    "Kilpailuja",
    "Competitions",
    "Tävlingar"
  ],
  [
    "Tulosrivejä",
    "Result rows",
    "Resultatrader"
  ],
  [
    "1. sijoja",
    "First places",
    "Förstaplatser"
  ],
  [
    "2. sijoja",
    "Second places",
    "Andraplatser"
  ],
  [
    "3. sijoja",
    "Third places",
    "Tredjeplatser"
  ],
  [
    "Voitot (1. sija)",
    "Wins (1st place)",
    "Segrar (1:a plats)"
  ],
  [
    "Näytä tulokset",
    "Show results",
    "Visa resultat"
  ],
  [
    "Sivuston kilpailuaineisto",
    "Site competition collection",
    "Sidans tävlingsmaterial"
  ],
  [
    "Alkuperäinen tulossivu ↗",
    "Original results page ↗",
    "Ursprunglig resultatsida ↗"
  ],
  [
    "Avaa alkuperäinen tulossivu ↗",
    "Open original results page ↗",
    "Öppna ursprunglig resultatsida ↗"
  ],
  [
    "Tulossivu ↗",
    "Results page ↗",
    "Resultatsida ↗"
  ],
  [
    "Ottelulista ↗",
    "Bout list ↗",
    "Matchlista ↗"
  ],
  [
    "Avaa lähde ↗",
    "Open source ↗",
    "Öppna källa ↗"
  ],
  [
    "Voitto",
    "Win",
    "Vinst"
  ],
  [
    "Tappio",
    "Loss",
    "Förlust"
  ],
  [
    "Voitot",
    "Wins",
    "Vinster"
  ],
  [
    "Tappiot",
    "Losses",
    "Förluster"
  ],
  [
    "Otteluita",
    "Bouts",
    "Matcher"
  ],
  [
    "Voittoprosentti",
    "Win percentage",
    "Vinstprocent"
  ],
  [
    "Pistevoitto",
    "Win by points",
    "Poängseger"
  ],
  [
    "Ylivoimainen pistevoitto",
    "Technical superiority",
    "Teknisk överlägsenhet"
  ],
  [
    "Selätys",
    "Fall",
    "Fall"
  ],
  [
    "Voitto vastustajan loukkaantumisen vuoksi",
    "Win due to opponent injury",
    "Seger på grund av motståndarens skada"
  ],
  [
    "Valitse myös vastustaja keskinäistä vertailua varten.",
    "Select an opponent for a head-to-head comparison.",
    "Välj även en motståndare för en inbördes jämförelse."
  ],
  [
    "Valitse kaksi eri painijaa",
    "Select two different wrestlers",
    "Välj två olika brottare"
  ],
  [
    "Painijaa ei voi verrata itseensä. Valitse toinen vastustaja.",
    "A wrestler cannot be compared with themselves. Select a different opponent.",
    "En brottare kan inte jämföras med sig själv. Välj en annan motståndare."
  ],
  [
    "Valinnalla ei löytynyt aineistoon mukaan otettuja otteluita. Tämä ei tarkoita, etteivät painijat olisi koskaan kohdanneet.",
    "No included bouts match this selection. This does not mean the wrestlers have never met.",
    "Inga matcher i materialet matchar valet. Det betyder inte att brottarna aldrig har mötts."
  ],
  [
    "Tälle painijalle ei löytynyt mukaan otettuja otteluita valituista kilpailuista. Muiden kilpailujen ottelut eivät vielä ole mukana.",
    "No included bouts were found for this wrestler in the selected competitions. Bouts from other competitions are not yet included.",
    "Inga matcher hittades för brottaren i de valda tävlingarna. Matcher från andra tävlingar ingår ännu inte."
  ],
  [
    "Ei keskinäisiä otteluita tässä aineistossa",
    "No head-to-head bouts in this collection",
    "Inga inbördes matcher i materialet"
  ],
  [
    "Kilpailurajaus päivitetty.",
    "Competition filter updated.",
    "Tävlingsfiltret uppdaterat."
  ],
  [
    "Painijat vaihdettu keskenään.",
    "Wrestlers swapped.",
    "Brottarna har bytt plats."
  ],
  [
    "Valinnat tyhjennetty.",
    "Selections cleared.",
    "Valen rensade."
  ],
  [
    "Esimerkkipari valittu.",
    "Example pair selected.",
    "Exempelpar valt."
  ],
  [
    "Linkki kopioitu.",
    "Link copied.",
    "Länken kopierad."
  ],
  [
    "Ylläpito tarkistanut yhdistämisen",
    "Merge reviewed by administrator",
    "Sammanslagningen granskad av administratören"
  ],
  [
    "Tarkistamaton tulosryhmä",
    "Unreviewed result group",
    "Ogranskad resultatgrupp"
  ],
  [
    "Nimet lähdetuloksissa:",
    "Names in source results:",
    "Namn i källresultaten:"
  ],
  [
    "Seurat tuloksissa:",
    "Clubs in results:",
    "Föreningar i resultaten:"
  ],
  [
    "Kaikkien vuosien tulokset.",
    "Results from all years.",
    "Resultat från alla år."
  ],
  [
    "Tulokset ilman tunnistettua päivämäärää.",
    "Results without a recognised date.",
    "Resultat utan identifierat datum."
  ],
  [
    "Yhteenveto, sijoitusten jakauma ja tuloslista koskevat valittua vuotta. Päähaun rajaukset eivät vaikuta tähän näkymään.",
    "The summary, placement distribution and results list cover the selected year. Main search filters do not affect this view.",
    "Sammanfattningen, placeringsfördelningen och resultatlistan gäller det valda året. Huvudsökningens filter påverkar inte denna vy."
  ],
  [
    "Osittaiset tulokset",
    "Partial results",
    "Delvisa resultat"
  ],
  [
    "Ladataan tuloksia…",
    "Loading results…",
    "Laddar resultat…"
  ],
  [
    "Käytössä on uusin tarkistettu aineisto. Tarkistettu",
    "The latest checked data is loaded. Checked",
    "De senast kontrollerade uppgifterna används. Kontrollerat"
  ],
  [
    "Tarkistettu",
    "Checked",
    "Kontrollerat"
  ],
  [
    "Viimeisin otteluhaku",
    "Latest bout collection",
    "Senaste matchinsamling"
  ],
  [
    "Aineistotiedosto tallennettu:",
    "Data file saved:",
    "Datafilen sparad:"
  ],
  [
    "Automaattihaku tarkistettu:",
    "Automatic collection checked:",
    "Automatisk insamling kontrollerad:"
  ],
  [
    "Voittoja",
    "Wins",
    "Vinster"
  ],
  [
    "Tappioita",
    "Losses",
    "Förluster"
  ],
  [
    "Pisteitä ei ilmoitettu",
    "Points not reported",
    "Poäng har inte angetts"
  ],
  [
    "Erota samannimiset",
    "Separate namesakes",
    "Skilj personer med samma namn"
  ],
  [
    "Erota henkilöt",
    "Separate people",
    "Skilj personer"
  ],
  [
    "Tulokset osittaiset",
    "Partial results",
    "Delvisa resultat"
  ],
  [
    "Poista kilpailurajaus",
    "Clear competition filter",
    "Ta bort tävlingsfilter"
  ],
  [
    "Valittuna:",
    "Selected:",
    "Vald:"
  ],
  [
    "Kilpailuja ei löytynyt. Kokeile lyhyempää hakua tai pelkkää paikkakuntaa.",
    "No competitions found. Try a shorter search or just a location.",
    "Inga tävlingar hittades. Prova en kortare sökning eller endast orten."
  ],
  [
    "Nimellä ei löytynyt ehdotuksia. Kokeile lyhyempää hakua tai eri kirjoitusasua.",
    "No name suggestions found. Try a shorter search or different spelling.",
    "Inga namnförslag hittades. Prova en kortare sökning eller annan stavning."
  ],
  [
    "Nimellä ei löytynyt ehdotuksia. Muista painijoista kirjoita nimi tai vähintään kolme kirjainta nimen alusta.",
    "No suggestions found. For other wrestlers, enter a name or at least its first three letters.",
    "Inga förslag hittades. För andra brottare, skriv namnet eller minst de tre första bokstäverna."
  ],
  [
    "Aiemmin valittua painijaa ei löydy päivitetystä otteluaineistosta. Valitse painija uudelleen.",
    "The previously selected wrestler is missing from the updated bout data. Select a wrestler again.",
    "Den tidigare valda brottaren saknas i uppdaterade matchdata. Välj en brottare igen."
  ],
  [
    "Aiempi kilpailurajaus ei ole saatavilla. Näytetään kaikki mukana olevat kilpailut.",
    "The previous competition filter is unavailable. Showing all included competitions.",
    "Det tidigare tävlingsfiltret är inte tillgängligt. Alla tävlingar som ingår visas."
  ],
  [
    "Tämä luettelo koskee kaikkia vuosia 2022–2026. Viimeisimmän haun yhteenveto voi koskea vain yhtä vuotta. Mukana olevista kilpailuistakin voi puuttua yksittäisiä otteluita.",
    "This list covers all years 2022–2026. The latest collection summary may cover only one year. Individual bouts may also be missing from included competitions.",
    "Listan gäller alla år 2022–2026. Den senaste insamlingens sammanfattning kan gälla endast ett år. Enskilda matcher kan saknas även från tävlingar som ingår."
  ],
  [
    "Kilpailussa on puutteellisia tai tarkistettavia tietoja. Alla näkyy, mitä on tuotu ja mitä on jätetty pois. Puuttuvia sijoituksia ei ole päätelty:",
    "This competition has incomplete or unverified information. Imported and omitted results are listed below. Missing placements have not been inferred:",
    "Tävlingen har ofullständiga eller obekräftade uppgifter. Importerade och utelämnade resultat visas nedan. Saknade placeringar har inte uppskattats:"
  ],
  [
    "Tuotuja sijoituksia:",
    "Imported placements:",
    "Importerade placeringar:"
  ],
  [
    "tuomatta jääneitä osallistujia:",
    "participants not imported:",
    "deltagare som inte importerats:"
  ],
  [
    "Painoluokka on jätetty pois tuonnista.",
    "This weight class was not imported.",
    "Viktklassen importerades inte."
  ],
  [
    "Kaikille osallistujille ei löytynyt vahvistettua sijoitusta.",
    "Confirmed placements were not found for all participants.",
    "Bekräftade placeringar hittades inte för alla deltagare."
  ],
  [
    "Lähteessä on vain osallistujalistat, ei vahvistettuja tuloksia",
    "The source contains only entry lists, not confirmed results",
    "Källan innehåller endast deltagarlistor, inga bekräftade resultat"
  ],
  [
    "Tulosluetteloissa ei ole vielä vahvistettuja sijoituksia",
    "The results lists do not yet contain confirmed placements",
    "Resultatlistorna innehåller ännu inga bekräftade placeringar"
  ],
  [
    "Alkuperäinen tulossivu:",
    "Original results page:",
    "Ursprunglig resultatsida:"
  ],
  [
    "Näytä tulokset:",
    "Show results:",
    "Visa resultat:"
  ],
  [
    "Avaa lähde:",
    "Open source:",
    "Öppna källa:"
  ],
  [
    "Linkki kopioitu leikepöydälle.",
    "Link copied to clipboard.",
    "Länken kopierad till urklipp."
  ],
  [
    "Kopiointi ei onnistunut. Voit kopioida linkin yllä olevasta kentästä.",
    "Copy failed. You can copy the link from the field above.",
    "Kopieringen misslyckades. Du kan kopiera länken från fältet ovan."
  ],
  [
    "Uusi aineisto löytyi. Päivitetään tuloksia…",
    "New data found. Refreshing results…",
    "Nya data hittades. Uppdaterar resultaten…"
  ],
  [
    "Päivityksiä ei voitu tarkistaa. Voit yrittää ladata uusimman sivun Päivitä tiedot -painikkeesta.",
    "Updates could not be checked. Use Refresh data to try loading the latest page.",
    "Uppdateringar kunde inte kontrolleras. Prova knappen Uppdatera data för att ladda den senaste sidan."
  ],
  [
    "Ladataan ottelukokeilua…",
    "Loading bouts…",
    "Laddar matcher…"
  ],
  [
    "Ottelukokeilua ei voitu avata. Tarkista verkkoyhteys ja että käytössä on uusin sivuversio. Tuloshaku toimii edelleen.",
    "Bouts could not be opened. Check your connection and that the page is up to date. Results search is still available.",
    "Matcherna kunde inte öppnas. Kontrollera anslutningen och att sidan är uppdaterad. Resultatsökningen fungerar fortfarande."
  ],
  [
    "Päivämäärää ja paikkaa ei tunnistettu.",
    "Date and location not recognised.",
    "Datum och ort kunde inte identifieras."
  ],
  [
    "Osa painoluokista puuttuu. Näytä tulokset nähdäksesi puuttuvat luokat.",
    "Some weight classes are missing. Open results to see which classes are missing.",
    "Vissa viktklasser saknas. Öppna resultaten för att se vilka klasser som saknas."
  ],
  [
    "Kilpailuaineisto ei latautunut. Päivitä sivu tai kokeile myöhemmin uudelleen.",
    "Competition data could not be loaded. Refresh the page or try again later.",
    "Tävlingsdata kunde inte laddas. Uppdatera sidan eller försök igen senare."
  ],
  [
    "Linkin kilpailua ei löytynyt. Voit etsiä sitä kilpailun nimellä.",
    "The linked competition was not found. Search for it by name.",
    "Den länkade tävlingen hittades inte. Sök på tävlingens namn."
  ],
  [
    "Linkin painijatunnusta ei löytynyt tästä aineistosta. Voit etsiä painijaa nimellä tai avata toisen linkin.",
    "The linked wrestler ID was not found in this collection. Search by name or open another link.",
    "Det länkade brottar-ID:t hittades inte i materialet. Sök på namn eller öppna en annan länk."
  ],
  [
    "Painijan linkki kopioitu. Voit liittää sen viestiin.",
    "Profile link copied. You can paste it into a message.",
    "Profillänken kopierad. Du kan klistra in den i ett meddelande."
  ],
  [
    "Kopioi valittu osoite käsin ja liitä se viestiin.",
    "Copy the selected address manually and paste it into a message.",
    "Kopiera den valda adressen manuellt och klistra in den i ett meddelande."
  ],
  [
    "Kilpailusta puuttuvat:",
    "Missing from competition:",
    "Saknas från tävlingen:"
  ],
  [
    "Katso alkuperäinen tulossivu ↗",
    "View original results page ↗",
    "Visa ursprunglig resultatsida ↗"
  ],
  [
    "Nimellä ei löytynyt painijaa valituista kilpailuista.",
    "No wrestler with that name was found in the selected competitions.",
    "Ingen brottare med namnet hittades i de valda tävlingarna."
  ],
  [
    "Ilmoitus koskee:",
    "Report concerns:",
    "Anmälan gäller:"
  ],
  [
    "Lähetetään palautetta…",
    "Sending feedback…",
    "Skickar respons…"
  ],
  [
    "Kiitos! Palautteesi on lähetetty.",
    "Thank you! Your feedback has been sent.",
    "Tack! Din respons har skickats."
  ],
  [
    "Palautteita on lähetetty paljon. Kokeile hetken kuluttua uudelleen.",
    "Too many feedback submissions. Please try again shortly.",
    "Många responsmeddelanden har skickats. Försök igen om en stund."
  ],
  [
    "Palautteen lähettämistä ei voitu vahvistaa. Teksti säilyi lomakkeessa, ja voit yrittää uudelleen.",
    "Feedback submission could not be confirmed. Your text remains in the form so you can try again.",
    "Det gick inte att bekräfta att responsen skickats. Texten finns kvar i formuläret så att du kan försöka igen."
  ],
  [
    "Hakutiedot päivittyvät julkaisun valmistuttua.",
    "Collection information will update when publication is complete.",
    "Insamlingsinformationen uppdateras när publiceringen är klar."
  ],
  [
    "Uusi aineisto on saatavilla. Paina sivun yläosan Päivitä tiedot -painiketta.",
    "New data is available. Use Refresh data at the top of the page.",
    "Nya data finns tillgängliga. Använd Uppdatera data överst på sidan."
  ],
  [
    "Päivitysten tarkistus ei latautunut. Voit silti käyttää Päivitä tiedot -painiketta.",
    "The update check could not be loaded. You can still use Refresh data.",
    "Uppdateringskontrollen kunde inte laddas. Du kan ändå använda Uppdatera data."
  ],
  [
    "ei tiedossa",
    "unknown",
    "okänt"
  ],
  ["Kisakalenteri","Event calendar","Tävlingskalender"],
  ["KILPAILUT · LEIRIT · TAPAHTUMAT","COMPETITIONS · CAMPS · EVENTS","TÄVLINGAR · LÄGER · EVENEMANG"],
  ["Lähde: Suomen Painiliitto ↗","Source: Finnish Wrestling Federation ↗","Källa: Finlands Brottningsförbund ↗"],
  ["Edellinen kuukausi","Previous month","Föregående månad"],
  ["Seuraava kuukausi","Next month","Nästa månad"],
  ["Valitse kuukausi","Choose month","Välj månad"],
  ["Tämä kuukausi","This month","Denna månad"],
  ["Hae valitun kuukauden tapahtumista","Search events in the selected month","Sök evenemang i den valda månaden"],
  ["Nimi, paikkakunta tai tapahtumatyyppi…","Name, location or event type…","Namn, ort eller evenemangstyp…"],
  ["Tapahtumatyyppi","Event type","Evenemangstyp"],
  ["Kaikki tapahtumat","All events","Alla evenemang"],
  ["Klikkaa tapahtumaa avataksesi lisätiedot","Choose an event for details","Välj ett evenemang för mer information"],
  ["Kuukauden tapahtumat","Events this month","Månadens evenemang"],
  ["Sulje tapahtuman tiedot","Close event details","Stäng evenemangets uppgifter"],
  ["Ajankohta","Date","Tidpunkt"],
  ["Kutsut ja linkit","Invitations and links","Inbjudningar och länkar"],
  ["Avaa alkuperäinen tapahtumasivu ↗","Open original event page ↗","Öppna evenemangets originalsida ↗"],
  ["Kilpailukutsut ja järjestelyt löytyvät tapahtuman lisätiedoista. Tiedot perustuvat Painiliiton kalenteriin.","Invitations and arrangements are available in the event details. Data comes from the federation calendar.","Inbjudningar och arrangemang finns i evenemangets uppgifter. Uppgifterna kommer från förbundets kalender."],
  ["KISAT JA LEIRIT","COMPETITIONS AND CAMPS","TÄVLINGAR OCH LÄGER"],
  ["Seuraava tapahtuma odottaa.","Find your next event.","Hitta ditt nästa evenemang."],
  ["Tutustu Painiliiton kisakalenteriin ja löydä kutsut samasta paikasta.","Browse the federation calendar and find the invitations in one place.","Bläddra i förbundets kalender och hitta inbjudningarna på samma ställe."],
  ["Avaa kisakalenteri →","Open event calendar →","Öppna tävlingskalendern →"],
  ["Kilpailukutsu","Competition invitation","Tävlingsinbjudan"],
  ["Leirikutsu","Camp invitation","Lägerinbjudan"],
  ["Kalenteri","Calendar","Kalender"],
  ["Ladataan kisakalenteria…","Loading calendar…","Laddar kalendern…"],
  ["Yritä uudelleen","Try again","Försök igen"],
  ["Paikka","Location","Plats"],
  ["Painiliiton tapahtumat kuukausi kerrallaan.","Federation events, one month at a time.","Förbundets evenemang, en månad i taget."],
  ["Rajaa tapahtumia","Filter events","Filtrera evenemang"],
  ["Tarkista mahdollinen kutsu alkuperäiseltä tapahtumasivulta.","Check the original event page for an invitation.","Kontrollera originalsidan för en eventuell inbjudan."],
  ["Uusi sivustoversio on valmis. Päivitä, kun olet valmis jatkamaan.", "A new site version is ready. Update when you are ready to continue.", "En ny webbplatsversion är klar. Uppdatera när du är redo att fortsätta."],
  ["Sivusto päivittyy automaattisesti.", "The site will update automatically.", "Webbplatsen uppdateras automatiskt."],
  ["Sivusto on päivitetty.", "The site has been updated.", "Webbplatsen har uppdaterats."],
  ["Päivitä sovellus", "Update app", "Uppdatera appen"],
  ["Myöhemmin", "Later", "Senare"],
  ["Asenna sovellus", "Install app", "Installera appen"],
  ["Voit lisätä Painija.fi:n puhelimen kotinäyttöön. Asennustapa riippuu selaimesta.", "You can add Painija.fi to your phone’s home screen. Installation depends on your browser.", "Du kan lägga till Painija.fi på telefonens hemskärm. Installationen beror på webbläsaren."],
  ["Asenna Painija.fi", "Install Painija.fi", "Installera Painija.fi"],
  ["iPhone: avaa sivusto Safarissa, paina Jaa ja valitse Lisää Koti-valikkoon.", "iPhone: open the site in Safari, tap Share, then Add to Home Screen.", "iPhone: öppna webbplatsen i Safari, tryck på Dela och välj Lägg till på hemskärmen."],
  ["Android: avaa sivusto Chromessa ja valitse valikosta Asenna sovellus tai Lisää aloitusnäyttöön.", "Android: open the site in Chrome and choose Install app or Add to Home screen from the menu.", "Android: öppna webbplatsen i Chrome och välj Installera app eller Lägg till på startskärmen i menyn."],
  ["Aiemmin ladatut tulokset toimivat myös ilman verkkoyhteyttä. Ylläpito ja lähdearkisto tarvitsevat verkkoyhteyden.", "Previously downloaded results also work offline. Administration and the source archive require a connection.", "Tidigare hämtade resultat fungerar också offline. Administration och källarkiv kräver nätanslutning."],
  ["Sovellus on avattu kotinäytöstä.", "The app was opened from the home screen.", "Appen har öppnats från hemskärmen."],
  ["Sovellus asennettu.", "App installed.", "Appen har installerats."],
  ["Asennusta ei voitu käynnistää. Käytä selaimen omaa asennusvalikkoa.", "Installation could not be started. Use the browser’s installation menu.", "Installationen kunde inte startas. Använd webbläsarens installationsmeny."],
  ["Tämä selain ei tue sovelluksen offline-asennusta. Voit silti käyttää sivustoa verkossa.", "This browser does not support the offline app. You can still use the website online.", "Webbläsaren stöder inte offline-appen. Du kan fortfarande använda webbplatsen online."],
  ["Sulje sivuston muut välilehdet ennen sovelluksen päivittämistä.", "Close the site’s other tabs before updating the app.", "Stäng webbplatsens övriga flikar innan du uppdaterar appen."],
  ["Offline-tallennusta ei voitu ottaa käyttöön. Sivustoa voi käyttää verkossa.", "Offline storage could not be enabled. You can use the site online.", "Offline-lagring kunde inte aktiveras. Webbplatsen kan användas online."],
  ["Verkkoyhteyttä ei ole, eikä tätä aineistoa ole vielä tallennettu. Yhdistä internetiin ja avaa sivu uudelleen.", "There is no connection and this data has not been saved yet. Connect to the internet and reopen the site.", "Nätanslutning saknas och uppgifterna har ännu inte sparats. Anslut till internet och öppna sidan igen."],
  ["Kaikkea aineistoa ei voitu tallentaa tähän selaimeen. Aiempi kokonainen offline-aineisto säilytettiin, jos sellainen oli ladattu.", "Some data could not be saved in this browser. The previous complete offline data was kept, if available.", "Alla uppgifter kunde inte sparas i webbläsaren. Tidigare fullständiga offline-uppgifter behölls om sådana fanns."],
  ["Avaa asennettu sovellus ensimmäisen kerran verkkoyhteydellä, jotta aineisto tallentuu myös sovellukseen.", "Open the installed app online once so that the data can also be saved in the app.", "Öppna den installerade appen med nätanslutning första gången så att uppgifterna sparas även i appen."],
  ["Profiili", "Profile", "Profil"],
  ["Vierailija", "Guest", "Gäst"],
  ["Suosikkipainijat", "Favourite wrestlers", "Favoritbrottare"],
  ["Suosikkiseurat", "Favourite clubs", "Favoritklubbar"],
  ["Lukemattomat ilmoitukset", "Unread notifications", "Olästa aviseringar"],
  ["Selaa seuroja", "Browse clubs", "Bläddra bland klubbar"],
  ["Ulkoasu ja kieli", "Appearance and language", "Utseende och språk"],
  ["Suosikit", "Favourites", "Favoriter"],
  ["Omat kiinnostavat kilpailut", "My competitions", "Mina tävlingar"],
  ["Suosikkien varmuuskopiointi ja palauttaminen", "Back up and restore favourites", "Säkerhetskopiera och återställ favoriter"],
  ["Tietoa palvelusta", "About the service", "Om tjänsten"],
  ["Painija.fi kokoaa painijoiden kilpailutulokset, ottelut, seurat ja kisakalenterin.", "Painija.fi brings together wrestling results, bouts, clubs and the event calendar.", "Painija.fi samlar brottningsresultat, matcher, klubbar och tävlingskalendern."],
  ["Suosikit ja omat valinnat tallennetaan tälle laitteelle.", "Favourites and personal choices are saved on this device.", "Favoriter och egna val sparas på den här enheten."],
  ["Etusivun valinnat", "Home preferences", "Val för startsidan"],
  ["Takaisin omaan profiiliin", "Back to my profile", "Tillbaka till min profil"],
  ["Valitse suosikkipainijat ja -seurat Profiili-kohdasta.", "Choose favourite wrestlers and clubs in Profile.", "Välj favoritbrottare och klubbar under Profil."],
  ["Ladataan suosikkeja…", "Loading favourites…", "Laddar favoriter…"],
  ["Ei viimeksi katsottuja.", "Nothing viewed recently.", "Inga senast visade."],
  ["Painija.fi – painijoiden tulokset, ottelut ja kisakalenteri", "Painija.fi – wrestling results, bouts and calendar", "Painija.fi – brottningsresultat, matcher och kalender"],
  ["Julkaistun aineiston tarkistusväli", "Published data check interval", "Kontrollintervall för publicerat material"],
  ["5 minuuttia", "5 minutes", "5 minuter"],
  ["15 minuuttia", "15 minutes", "15 minuter"],
  ["Julkaistu aineisto tarkistettu. Lähteen tarkistusaika ei muuttunut.", "Published data checked. The source check time is unchanged.", "Publicerat material kontrollerat. Källans kontrolltid är oförändrad."],
  ["Näytetään viimeksi julkaistu kilpailuaineisto.", "Showing the latest published competition data.", "Visar det senast publicerade tävlingsmaterialet."],
  ["Kilpailuaineisto tarkistettu.", "Competition data checked.", "Tävlingsmaterialet kontrollerat."],
  ["Selain muistaa, mitkä tiedoteversiot olet sulkenut. Sulkemisvalinta säilyy vain tällä laitteella, eikä sitä lähetetä ylläpitäjälle. Voimassa olevat tiedotteet voi avata uudelleen ilmoituksista.", "Your browser remembers which notice versions you have closed. This choice stays on this device and is not sent to the administrator. Active notices can be reopened from notifications.", "Webbläsaren kommer ihåg vilka meddelandeversioner du har stängt. Valet sparas bara på den här enheten och skickas inte till administratören. Aktiva meddelanden kan öppnas igen från aviseringar."]

];
if(typeof module!=="undefined"&&module.exports)module.exports=PAINI_TRANSLATIONS;
else window.PAINI_TRANSLATIONS=PAINI_TRANSLATIONS;
