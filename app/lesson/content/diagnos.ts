import type { FreeTask, ReadingText } from "../types";

// ============================================================================
// SLUTDIAGNOS – lång sakprosatext i stil med nationella provets läsdel, helt
// utan stöd, med poäng på frågorna och en tidsram som på provet. Texten är ett reportage på ungefär provlängd, med ingress,
// underrubriker och två forskare som ser olika på saken. Samma text för alla
// elever (inte intresseanpassad): detta är målet som de stegvis längre
// texterna leder fram till.
//
// Personerna i texten är påhittade. Experimentet med bilfilmerna är verkligt
// (Loftus och Palmer, 1974), liksom studien av minnen av en stor olycka
// (Neisser och Harsch, 1992).
// ============================================================================

export const DIAGNOS_TEXT: ReadingText = {
  title: "Kan du lita på ditt minne?",
  source: "Reportage i en dagstidning",
  layout: { 0: "ingress", 3: "underrubrik", 7: "underrubrik", 11: "underrubrik" },
  paragraphs: [
    "Du minns säkert var du var när något stort hände. Men forskning visar att även våra tydligaste minnen ändras med tiden, utan att vi märker det. Är det ett fel i hjärnan – eller precis så som minnet ska fungera?",
    "Syskonen Maja och Elias Lindgren är överens om en sak: familjens båt gick på grund utanför Öregrund en sommar när de var barn. Men där slutar enigheten. Maja minns att det regnade och att pappa skrek. Elias minns solsken och att alla skrattade efteråt. – Vi har bråkat om det i tjugo år, säger Maja. Båda två är helt säkra, och någon av oss måste ha fel. Eller båda. Varje jul kommer historien upp igen, och varje jul låter de två versionerna lite mer olika. Ingen av dem har någonsin tvivlat på sin egen.",
    "Att två personer minns samma händelse olika är inget ovanligt. Tvärtom, säger minnesforskaren Karin Holm. Hon har i många år undersökt hur vittnen berättar om det de har sett. – De flesta tror att minnet fungerar som en film som spelas upp. Men varje gång vi minns något bygger hjärnan ihop det på nytt, av bitar som den har sparat. Och ibland smyger det sig in bitar som inte hör dit.",
    "Ett enda ord räckte",
    "Hur lätt det går visade ett experiment redan på 1970-talet. Deltagarna fick se filmer av bilar som krockade. Efteråt fick de frågan hur fort bilarna körde. Men frågan ställdes på olika sätt. En grupp fick höra att bilarna hade ”kraschat” in i varandra, en annan att de hade ”stött ihop”. De som hörde ordet ”kraschat” gissade på en klart högre fart. En vecka senare fick alla en ny fråga: såg du något krossat glas? Det fanns inget glas i filmen. Ändå svarade ungefär dubbelt så många ja i gruppen som hade hört ordet ”kraschat”. – Ett enda ord i en fråga räckte för att ändra det de mindes, säger Karin Holm.",
    "Inte ens minnen av stora händelser är skyddade. I en annan studie fick studenter skriva ner var de befann sig när de fick höra om en stor olycka som hela landet talade om. Två och ett halvt år senare fick de samma fråga igen. Många berättade då en helt annan historia, med en annan plats och andra människor omkring sig. Det märkliga var att de var lika säkra som första gången. När de fick se sina egna anteckningar hade flera svårt att tro på det de själva hade skrivit.",
    "För henne är det ett allvarligt problem. I en rättegång kan ett vittnes berättelse avgöra om en människa döms. Samtidigt kan vittnet ha pratat med andra, läst om händelsen i tidningen och fått frågor som leder åt ett visst håll. – Ett vittne som är säkert på sin sak låter trovärdigt. Men hur säker någon är säger mindre än man tror om ifall minnet stämmer. Det är den sak jag helst vill att alla ska förstå.",
    "Ett verktyg för framtiden",
    "Alla forskare ser inte lika mörkt på saken. Psykologen Daniel Öberg menar att vi ställer fel krav på minnet. – Vi blir besvikna för att minnet inte fungerar som ett arkiv. Men det har aldrig varit dess uppgift, säger han. Minnet finns till för att vi ska klara oss framåt. Enligt honom använder hjärnan samma förmåga när vi minns som när vi föreställer oss något som ännu inte har hänt. Den som ska planera en resa eller förbereda sig för ett svårt samtal plockar bitar ur gamla upplevelser och sätter ihop dem till något nytt. Ett minne som inte gick att bygga om skulle inte gå att använda på det sättet.",
    "Även glömskan har en uppgift, menar han. Den som mindes varje frukost och varje bussresa i detalj skulle få svårt att hitta det som är viktigt. – Hjärnan sparar det som betyder något och släpper resten. Det gör oss sämre som vittnen men bättre på att leva. Jag skulle inte vilja byta.",
    "Karin Holm håller med om att minnet är användbart. Men hon tycker att resonemanget missar något. – Det hjälper inte den som har blivit oskyldigt utpekad. Vi kan inte ändra hur minnet fungerar, men vi kan ändra hur vi använder det. Poliser kan till exempel ställa öppna frågor i stället för ledande, och förhör kan hållas så snart som möjligt efter händelsen.",
    "Skriv ner det samma dag",
    "Vad kan man då göra själv? Forskarna är ense om några enkla råd. Skriv ner det som är viktigt samma dag, innan du har hunnit berätta det många gånger. Var försiktig med att fylla i luckor åt andra. Tänk också på att foton och filmer kan ta över: den som har sett samma semesterbild många gånger minns till slut bilden bättre än själva dagen. Och bli inte arg när någon minns annorlunda än du. Det betyder inte att den personen ljuger.",
    "Hemma hos syskonen Lindgren har grälet om båten till slut fått ett slags lösning. Deras mamma hittade ett gammalt fotoalbum på vinden. På bilden från den dagen är himlen grå, men alla i båten ler mot kameran. – Vi hade fel båda två, säger Elias. Eller rätt, beroende på hur man ser det.",
  ],
  signature: "Text: Sara Engström",
};

const DIAG_FALLBACK = "Svaret är sparat.";

export const DIAGNOS_TASKS: FreeTask[] = [
  {
    kind: "free",
    category: "texttyp",
    points: 2,
    prompt:
      "Fråga 1 av 5: Vilken typ av sakprosatext är det här, och vad är syftet med den? Motivera med minst två drag ur texten.",
    criteria: ["Rätt texttyp", "Syftet", "Två drag ur texten"],
    rubric:
      "Reportage/tidningsartikel/populärvetenskaplig artikel (inte debattartikel: skribenten tar inte själv ställning) med syftet att informera och förklara hur minnet fungerar och låta läsaren möta olika synsätt. Drag: ingress, underrubriker, intervjuade personer med citat/pratminus, forskning och experiment som belägg, två forskare med olika syn, berättelsen om syskonen som ramar in texten i början och slutet, skribentens namn sist, neutral ton.",
    fallbackFeedback: DIAG_FALLBACK,
  },
  {
    kind: "free",
    category: "pa_raderna",
    points: 2,
    prompt:
      "Fråga 2 av 5: Vad fick deltagarna i experimentet med bilfilmerna göra, och vad blev resultatet?",
    criteria: ["Vad deltagarna gjorde", "Resultatet"],
    rubric:
      "Deltagarna såg filmer av bilar som krockade och fick sedan frågan hur fort bilarna körde, med olika ord i frågan (”kraschat” eller ”stött ihop”). De som hörde ”kraschat” gissade på högre fart, och en vecka senare svarade ungefär dubbelt så många av dem att de hade sett krossat glas, trots att det inte fanns något glas i filmen. Det räcker att eleven har med ordvalet i frågan och minst ett av resultaten.",
    fallbackFeedback: DIAG_FALLBACK,
  },
  {
    kind: "free",
    category: "mellan_raderna",
    points: 2,
    prompt:
      "Fråga 3 av 5: Elias säger på slutet: ”Vi hade fel båda två. Eller rätt, beroende på hur man ser det.” Vad menar han?",
    criteria: ["Vad Elias menar", "Stöd i texten"],
    rubric:
      "Eleven drar slutsatsen att båda syskonens minnen innehöll något som stämde och något som inte stämde: fotot visar grå himmel (inte Elias solsken, men närmare Majas dåliga väder) och att alla ler (inte Majas skrik, men närmare Elias skratt). Eleven kopplar till textens poäng att minnet byggs ihop på nytt varje gång och inte är en film, eller till att den som minns annorlunda inte ljuger. Stöd: fotot, syskonens olika minnen eller forskarnas förklaring.",
    fallbackFeedback: DIAG_FALLBACK,
  },
  {
    kind: "free",
    category: "sammanfatta",
    points: 3,
    prompt: "Fråga 4 av 5: Sammanfatta textens innehåll i 3–5 meningar.",
    rubric:
      "Ämne: minnen byggs om varje gång vi minns, så även säkra minnen kan vara fel. Belägg: ett experiment visar att ett enda ord i en fråga kan ändra vad människor minns. Två synsätt: det är ett problem, särskilt när vittnen ska berätta i rättegångar (Holm), och det är samtidigt så minnet ska fungera, eftersom vi använder det för att föreställa oss framtiden och glömskan sorterar bort det oviktiga (Öberg). Slutsats/råd: vi kan inte ändra minnet men hur vi använder det, till exempel öppna frågor och att skriva ner snabbt. Minst ämnet och båda synsätten ska finnas med. Utan detaljer som båten, Öregrund, fotoalbumet eller de exakta orden i experimentet, med egna ord och utan egna åsikter.",
    fallbackFeedback: DIAG_FALLBACK,
  },
  {
    kind: "free",
    category: "resonera",
    points: 4,
    prompt:
      "Fråga 5 av 5: Daniel Öberg menar att det är bra att minnet går att bygga om. Håller du med? Ta ställning och för ett utvecklat resonemang med stöd i texten. Koppla också till något utanför texten: en egen erfarenhet eller något i samhället.",
    criteria: ["Påstående", "Belägg ur texten", "Orsak och följd"],
    rubric:
      "Eleven tar ställning; använder belägg från texten (minnet används för att föreställa sig framtiden, glömskan sorterar bort det oviktiga, experimentet med bilfilmerna, vittnen i rättegångar och oskyldigt utpekade, att säkerhet inte visar att minnet stämmer); förklarar orsak och följd i minst två led; väger gärna in andra sidan och sätter gärna in frågan i ett större sammanhang.",
    fallbackFeedback: DIAG_FALLBACK,
  },
];
