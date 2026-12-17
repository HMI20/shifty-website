// Dutch landing pages per sector (/nl/roostersoftware-…/), for people searching for roster
// software for their own kind of business. Dutch only, written here directly (formal "u").
// Only features the app really has; nothing about clocking in, payroll links or leave.
import { SIGNUP_URL, DEMO_URL } from "./config.mjs";
import { money, PRICE, SMALL_PRICE, SMALL_MAX, SMALL_LOCATIONS } from "./plans.mjs";

const m = (n) => money("nl", n);

export const SECTORS = [
  {
    slug: "roostersoftware-uitzendbureau", icon: "👥", short: "Uitzendbureaus",
    title: "Roostersoftware voor uitzendbureaus",
    description: "Roostersoftware voor uitzendbureaus en detacheerders: elke klant geeft via een eigen link door hoeveel mensen nodig zijn, u plant met slepen en Rosterzo waarschuwt voor en blokkeert dubbele boekingen. 7 dagen gratis.",
    lead: "Plaatst u medewerkers bij meerdere klanten? Met Rosterzo geeft elke klant zelf door hoeveel mensen er per dienst nodig zijn, en u vult de week in enkele minuten in.",
    pains: [
      ["📞", "Aanvragen via telefoon, mail en WhatsApp", "Elke klant stuurt zijn behoefte op een andere manier. U typt alles over in een spreadsheet."],
      ["🔁", "Wijzigingen op het laatste moment", "Een klant past de aanvraag aan nadat u al hebt gepland, en niemand weet nog welke versie geldt."],
      ["⚠️", "Eén medewerker op twee plekken", "Met een bestand per klant ziet u een dubbele boeking pas als het te laat is."],
      ["🧮", "Uren uitzoeken aan het einde van de maand", "Per klant en per medewerker de uren optellen kost elke maand een dag."],
    ],
    fixes: [
      ["Een privélink per klant", "Uw klant opent de link op een telefoon, zonder account, en vult per dienst het aantal mensen in. Binnen enkele seconden staat het op uw bord. De klant ziet nooit de namen van uw medewerkers."],
      ["Wijzigingen wachten op uw akkoord", "Past een klant de aanvraag aan nadat die is verstuurd? Dan ziet u precies wat er verandert en keurt u het goed of af. Dagen die voorbij zijn, kunnen niet meer worden gewijzigd."],
      ["Waarschuwing en blokkade bij dubbele boekingen, over al uw klanten heen", "Rosterzo controleert bij het opslaan op tijd over al uw klanten heen. Wie al ergens werkt, wordt niet op hetzelfde moment elders ingepland: u krijgt een melding en de planning wordt geweigerd."],
      ["Maanduren per klant en per medewerker", "De uren staan klaar zodra de maand om is, met een Excel-download. Het overzicht per klant bevat geen namen van medewerkers, zodat u het kunt doorsturen."],
      ["Medewerkers zien hun eigen rooster", "Elke medewerker krijgt een eigen account op de telefoon: rooster, uren en beschikbaarheid."],
    ],
    faq: [
      ["Moeten mijn klanten een account aanmaken?", "Nee. Elke klant krijgt een privélink die op elke telefoon opent. Daar vult de klant per dienst het aantal mensen in."],
      ["Kan een medewerker bij meerdere klanten werken?", "Ja. U bepaalt per medewerker bij welke klanten hij mag werken, en Rosterzo voorkomt dat hij op hetzelfde moment op twee plekken staat."],
      ["Ziet de klant wie er komt werken?", "Nee. De klant ziet alleen zijn eigen aanvraag en of die is goedgekeurd, geen namen van uw medewerkers."],
    ],
  },
  {
    slug: "roostersoftware-zorg", icon: "🏥", short: "Zorg en klinieken",
    title: "Roostersoftware voor de zorg en klinieken",
    description: "Roostersoftware voor zorg, klinieken en zorgbemiddeling: tot 4 diensten per dag per locatie, beschikbaarheid per medewerker en geen overlappende diensten. Online dienstrooster maken, 7 dagen gratis.",
    lead: "Diensten de klok rond en geen ruimte voor een gat in de bezetting. Met Rosterzo ziet u per locatie en per dienst wie er staat en waar nog iemand ontbreekt.",
    pains: [
      ["🕒", "Diensten de klok rond", "Ochtend, middag, avond en nacht, op meerdere locaties tegelijk. Een spreadsheet houdt dat niet bij."],
      ["🚫", "Beschikbaarheid die steeds verandert", "Wie kan wanneer niet? Dat staat in berichten en in iemands hoofd, niet in het rooster."],
      ["⚠️", "Overlappende diensten", "Iemand die uit de nachtdienst komt, staat per ongeluk ook op de ochtend ergens anders."],
      ["❓", "Open diensten die u te laat ziet", "Dat er vrijdagavond nog iemand ontbreekt, ontdekt u pas op vrijdag."],
    ],
    fixes: [
      ["Tot 4 diensten per dag, met eigen tijden per locatie", "Elke locatie heeft eigen diensten en tijden, ook over middernacht heen. Aansluitende diensten van dezelfde medewerker worden één lange balk."],
      ["Beschikbaarheid per medewerker", "Medewerkers geven op hun telefoon door wanneer zij niet kunnen. Een wijziging op korte termijn wacht op uw goedkeuring. Wie niet beschikbaar is, kan niet worden ingepland."],
      ["Overlappingen worden tegengehouden", "Rosterzo controleert op tijd over alle locaties. Twee diensten die elkaar overlappen bij dezelfde persoon worden geweigerd."],
      ["Direct zien waar nog iemand ontbreekt", "Elke dienst toont ingevuld tegenover gevraagd, en het bord telt hoeveel plekken nog open staan in de week."],
      ["Gegevens in Europa", "Uw gegevens staan op servers in Europa, en elk bedrijf ziet alleen zijn eigen gegevens."],
    ],
    faq: [
      ["Kan ik nachtdiensten plannen die over middernacht lopen?", "Ja. Een dienst kan bijvoorbeeld van 23:00 tot 07:00 lopen. De uren tellen mee op de dag waarop de dienst begint."],
      ["Kunnen medewerkers hun eigen rooster bekijken?", "Ja. Elke medewerker krijgt een eigen account en ziet op de telefoon zijn rooster, zijn uren en zijn beschikbaarheid."],
      ["Werkt het voor meerdere locaties of praktijken?", "Ja. Alle locaties staan op één bord, elk met eigen diensten en tijden, en Rosterzo weigert een medewerker die op twee plekken tegelijk zou staan."],
    ],
  },
  {
    slug: "roostersoftware-schoonmaak", icon: "🧹", short: "Schoonmaak en facilitair",
    title: "Roostersoftware voor schoonmaakbedrijven",
    description: "Roostersoftware voor schoonmaak en facilitaire diensten: vaste weekroosters per locatie, uren per klant klaar voor de factuur en het rooster als afbeelding via WhatsApp. 7 dagen gratis proberen.",
    lead: "Veel locaties, een paar uur per locatie, en elke maand een factuur per klant. Met Rosterzo stelt u het vaste rooster één keer in en staan de uren per locatie vanzelf klaar.",
    pains: [
      ["📍", "Veel kleine locaties", "Twintig objecten met elk een eigen tijd en een eigen vaste ploeg. Dat past niet in één overzichtelijk bestand."],
      ["🔁", "Elke week hetzelfde overtypen", "Het rooster is bijna altijd gelijk, maar u bouwt het toch elke week opnieuw op."],
      ["🧾", "Uren per klant voor de factuur", "Aan het einde van de maand zoekt u per object uit hoeveel uur er is gewerkt."],
      ["📲", "Het rooster bij de ploeg krijgen", "Schermafbeeldingen maken, bijsnijden en in de groepsapp zetten."],
    ],
    fixes: [
      ["Een vast weekrooster per locatie", "U stelt per locatie één keer in welke diensten er elke week zijn. Wijkt een week af, dan past u alleen die week aan."],
      ["Vorige week kopiëren met één klik", "Dezelfde mensen op dezelfde plekken? Kopieer de week en pas alleen aan wat anders is."],
      ["Uren per locatie, zonder namen", "Per locatie een maandoverzicht met elke dienst, de gevraagde en gewerkte bezetting en de uren. Zonder namen van medewerkers, dus direct door te sturen naar uw klant."],
      ["Correcties per halfuur", "Was iemand eerder klaar of bleef iemand langer? Tel halve uren erbij of eraf, en de maanduren kloppen."],
      ["Het rooster als afbeelding naar WhatsApp", "Eén tik maakt van de week een nette afbeelding die u deelt met de ploeg of de klant."],
    ],
    faq: [
      ["Onze diensten duren maar een paar uur. Kan dat?", "Ja. U stelt per locatie zelf de begin- en eindtijd van elke dienst in, en de uren worden daarop berekend."],
      ["Kan ik de uren per klant exporteren?", "Ja. Per locatie downloadt u een Excel-bestand van de maand, zonder namen van medewerkers."],
      ["Werkt het op de telefoon?", "Ja. Rosterzo heeft een eigen telefoonweergave, en er hoeft niets te worden geïnstalleerd."],
    ],
  },
  {
    slug: "roostersoftware-horeca", icon: "🏨", short: "Horeca en hotels",
    title: "Roostersoftware voor horeca en hotels",
    description: "Roostersoftware voor horeca, restaurants en hotels: bezetting per dienst die elke week verandert, plannen met slepen en het rooster als afbeelding naar WhatsApp. Online personeelsplanning, 7 dagen gratis.",
    lead: "Drukke weekenden, rustige doordeweekse dagen en een bezetting die elke week anders is. Met Rosterzo plant u de week met slepen en deelt u het rooster in één tik met het team.",
    pains: [
      ["📈", "Elke week een andere bezetting", "Vrijdagavond vier mensen, dinsdagmiddag één. Het vaste rooster klopt nooit helemaal."],
      ["🏨", "Meerdere vestigingen of afdelingen", "Dezelfde mensen werken op verschillende plekken, en dat houdt u bij in losse bestanden."],
      ["💬", "“Is het rooster er al?”", "Het team vraagt ernaar in de groepsapp, en u stuurt schermafbeeldingen rond."],
      ["🧮", "Uren narekenen", "Wie werkte hoeveel? Aan het einde van de maand telt u het met de hand na."],
    ],
    fixes: [
      ["Een aantal mensen per dienst, per week", "Per dienst geeft u aan hoeveel mensen nodig zijn. Dat aantal kan elke week anders zijn, en het bord laat zien wat al is ingevuld."],
      ["Plannen met slepen, of met één tik op de telefoon", "Sleep een naam naar een dienst. Op de telefoon tikt u op de dienst en kiest u de medewerker."],
      ["Eigen diensten en tijden per vestiging", "Lunch en diner in het restaurant, ochtend, avond en nacht in het hotel: elke vestiging heeft eigen diensten, tot 4 per dag."],
      ["Het rooster als afbeelding naar WhatsApp", "Eén tik maakt van de week een duidelijke afbeelding in kleur, klaar voor de groepsapp."],
      ["Maanduren staan klaar", "Uren per medewerker en per vestiging, met een Excel-download voor de administratie."],
    ],
    faq: [
      ["Kan een medewerker in meerdere vestigingen werken?", "Ja, en Rosterzo voorkomt dat iemand op hetzelfde moment in twee vestigingen wordt ingepland."],
      ["Kunnen medewerkers hun beschikbaarheid doorgeven?", "Ja. Medewerkers met een account geven op hun telefoon door wanneer zij niet kunnen werken."],
      ["Wat kost het voor een klein team?", `Tot ${SMALL_MAX} medewerkers betaalt u ${m(SMALL_PRICE)} per maand voor maximaal ${SMALL_LOCATIONS} locaties, met alle functies. De eerste 7 dagen zijn gratis.`],
    ],
  },
];

export const sectorPath = (s) => `/${s.slug}/`;

/** schema.org FAQ for a sector page. */
export const sectorFaqLd = (s) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export function sectorPage(s) {
  const others = SECTORS.filter((x) => x !== s);
  return `
<section class="page-head">
  <div class="wrap">
    <span class="pill">${s.icon} ${s.short}</span>
    <h1>${s.title}</h1>
    <p class="lead">${s.lead}</p>
    <div class="hero-ctas center">
      <a class="btn btn-primary btn-lg" href="${SIGNUP_URL}">Start uw gratis proefperiode</a>
      <a class="btn btn-glass btn-lg" href="${DEMO_URL}" target="_blank" rel="noopener">▶ Open de live demo</a>
    </div>
  </div>
</section>

<section class="pain">
  <div class="wrap">
    <h2 class="sec-title">Waar het werk vastloopt</h2>
    <div class="pain-grid four">
      ${s.pains.map(([i, h, p]) => `<div class="pain-card"><span>${i}</span><h3>${h}</h3><p>${p}</p></div>`).join("")}
    </div>
  </div>
</section>

<section class="sector-fixes">
  <div class="wrap narrow">
    <h2 class="sec-title">Zo lost Rosterzo het op</h2>
    <ol class="fix-list">
      ${s.fixes.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}
    </ol>
  </div>
</section>

<section class="sector-price">
  <div class="wrap narrow">
    <div class="pay-box">
      <div>
        <h3>💶 Wat kost het?</h3>
        <p>Tot ${SMALL_MAX} medewerkers: ${m(SMALL_PRICE)} per maand, voor maximaal ${SMALL_LOCATIONS} locaties. Vanaf ${SMALL_MAX + 1} medewerkers: ${m(PRICE)} per medewerker per maand, ongeacht het aantal locaties. Alle functies inbegrepen, maandelijks opzegbaar, exclusief btw. 30% korting op het eerste jaar bij jaarlijkse betaling, en niet tevreden? Binnen 30 dagen krijgt u uw geld volledig terug.</p>
      </div>
      <a class="btn btn-ghost" href="/nl/pricing/">Bekijk de prijzen</a>
    </div>
  </div>
</section>

<section class="faq-sec">
  <div class="wrap narrow">
    <h2 class="sec-title">Veelgestelde vragen</h2>
    <div class="faq">${s.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  </div>
</section>

<section class="sector-more">
  <div class="wrap">
    <h2 class="sec-title small">Roostersoftware voor andere sectoren</h2>
    <div class="sector-links">
      ${others.map((o) => `<a href="/nl${sectorPath(o)}"><span>${o.icon}</span>${o.title}</a>`).join("")}
    </div>
  </div>
</section>

<section class="final-cta">
  <div class="wrap final-in">
    <h2>Het rooster van volgende week kan in 10 minuten klaar zijn.</h2>
    <p>Probeer Rosterzo 7 dagen gratis, zonder creditcard. Of plan eerst een gratis gesprek van 15 minuten.</p>
    <div class="hero-ctas center">
      <a class="btn btn-primary btn-lg" href="${SIGNUP_URL}">Start uw gratis proefperiode</a>
      <a class="btn btn-glass btn-lg" href="/nl/call/">Plan een gesprek van 15 minuten</a>
    </div>
  </div>
</section>`;
}
