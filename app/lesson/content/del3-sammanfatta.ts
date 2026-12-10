import { clarify, defend, gist, picture, review, stop } from "./strategier";
import type { FreeTask, Hint, PartDefinition } from "../types";

const summaryTemplateHint: Hint = {
  text: "Använd mallen: 'Texten handlar om ... Vissa menar att ... medan andra ... Just nu ...' Stryk exempel och detaljer.",
};

/**
 * Hitta kärnan: i träningen klickar eleven på det viktigaste i varje stycke i
 * stället för att skriva. Det gula som står kvar är stommen i en sammanfattning.
 */
function corePick(items: { phrase: string; kind: string }[]): FreeTask["pick"] {
  return {
    prompt: "Klicka på det viktigaste i varje stycke.",
    need: 4,
    mode: "core",
    items,
    miss: "Den meningen är inte styckets huvudtanke. Vad vill stycket säga?",
    done: {
      board: "Det gula är textens kärna.",
      say: "Nu är kärnan gul, en sak ur varje stycke. Resten är exempel och detaljer. Av det gula bygger du en sammanfattning.",
    },
  };
}

function summaryTask(
  rubric: string,
  withSupport: boolean,
  remodel?: FreeTask["remodel"],
  pick?: FreeTask["pick"],
): FreeTask {
  return {
    kind: "free",
    category: "sammanfatta",
    prompt: withSupport
      ? "Sammanfatta texten i 2–3 meningar. Ta med ämnet, de viktigaste poängerna och hur det ser ut nu. Hoppa över detaljer och egna åsikter."
      : "Sammanfatta texten i 2–3 meningar.",
    placeholder: withSupport ? "Texten handlar om ... Vissa menar att ... medan ..." : undefined,
    rubric,
    hint: withSupport ? summaryTemplateHint : undefined,
    remodel: withSupport ? remodel : undefined,
    pick: withSupport ? pick : undefined,
    fallbackFeedback:
      "Kontrollera att du har med ämnet och huvudpoängerna, och att du har strukit detaljer och egna åsikter.",
  };
}

export const DEL3: PartDefinition = {
  part: 3,
  title: "Sammanfatta det viktigaste",
  goal: "Skilja viktig information från detaljer och sammanfatta textens kärna med egna ord.",
  bridge:
    "Nu kan du hitta både det som står på raderna och det som står mellan dem. Det använder du här, när du väljer ut det viktigaste och sammanfattar.",
  exam: {
    say: "På nationella provet är texterna långa. Då måste du kunna säga det viktigaste med egna ord. Det tränar vi nu.",
    short: "På provet: säga det viktigaste i en lång text.",
  },

  // --------------------------------------------------------------------------
  // MODELLERING
  // --------------------------------------------------------------------------
  model: {
    text: {
      title: "Mobilen i skolan",
      theme: "Min text handlar om mobilförbud i skolan. Det är en fråga där du säkert redan har en åsikt.",
      source: "Informerande artikel",
      paragraphs: [
        "Allt fler skolor har infört mobilförbud under skoldagen. Mobilerna samlas in på morgonen och lämnas tillbaka när sista lektionen är slut.",
        "De som är för förbudet menar att eleverna blir mer koncentrerade och att det blir mer rörelse och samtal på rasterna. På en skola i Göteborg började eleverna spela pingis igen, fast bordet hade stått oanvänt i flera år.",
        "Kritikerna är oroliga för att skolan tar bort ett viktigt verktyg. Mobilen kan användas för att söka information, och vissa elever använder appar som stöd i skolarbetet.",
        "Forskningen om mobilförbud ger ännu inget entydigt svar. Vissa studier visar bättre resultat, andra visar ingen tydlig skillnad.",
      ],
    },
    // Innan Edda läser: samma förberedelse som i del 2, kortare och med ett mål
    before: {
      kind: "think_aloud",
      category: "sammanfatta",
      heading: "Innan jag läser",
      intro:
        "Jag förbereder mig innan jag läser, precis som i förra delen. Det gör jag med alla texter, för då vet jag vad jag letar efter.",
      thoughts: [
        {
          label: "Förutspå av titeln",
          text: "Jag läser titeln: Mobilen i skolan. Det står 'Informerande artikel'. Då tror jag att texten berättar hur skolor gör med mobilerna, och vad folk tycker om det.",
          look: "title",
        },
        {
          label: "Vad vet jag redan?",
          text: "Vad vet jag redan? Jag vet att många skolor samlar in mobilerna, och att elever och lärare tycker olika om det. Då har jag något att haka fast det nya i.",
        },
        {
          label: "Sätt ett mål",
          text: "Sedan sätter jag ett mål för läsningen. Jag ska sammanfatta texten. Då behöver jag inte minnas varje detalj. Jag letar efter det viktigaste i varje stycke, och det styr hur jag läser.",
        },
      ],
      summary: "Innan jag läser: förutspå av titeln → tänk efter vad du redan vet → sätt ett mål för läsningen.",
    },
    thinkAloud: {
      kind: "think_aloud",
      category: "sammanfatta",
      intro:
        "Nu visar jag hur jag sållar fram det viktigaste. En sammanfattning är inte en kortare kopia. Den är textens kärna, skriven med mina egna ord.",
      thoughts: [
        {
          label: "Hitta ämnet",
          text: "Steg 1: Vad handlar texten om i stort? Jag tittar på första stycket: mobilförbud i skolan. Det är ämnet.",
          highlight: "Allt fler skolor har infört mobilförbud under skoldagen.",
        },
        {
          label: "Huvudpoängen i stycket",
          text: "Steg 2: Jag letar efter huvudpoängen i varje stycke. I stycke 2 är det att eleverna blir mer koncentrerade. Det är viktigt.",
          highlight: "eleverna blir mer koncentrerade",
        },
        {
          label: "Nyckelord i stycket",
          text: "Så här gör jag med varje stycke. Jag plockar ut nyckelorden: förbudet, koncentrerade, rasterna. Med dem kan jag säga stycket i en enda kort mening: De som är för menar att eleverna blir mer koncentrerade. Nyckelorden tvingar mig att välja det viktigaste.",
        },
        {
          label: "Stryk exempel",
          text: "Men pingisbordet? Det är en rolig detalj, ett exempel. Det stryker jag, för det behövs inte för att förstå kärnan.",
          highlight: "På en skola i Göteborg började eleverna spela pingis igen",
        },
        {
          label: "Ta med andra sidan",
          text: "I stycke 3 tycker kritikerna att skolan tar bort ett viktigt verktyg. Det är andra sidan, och den MÅSTE vara med. Annars blir sammanfattningen skev.",
          highlight: "skolan tar bort ett viktigt verktyg",
        },
        {
          label: "Textens slutsats",
          text: "I stycke 4 står det att forskningen inte ger något säkert svar. Det är textens slutsats.",
          highlight: "Forskningen om mobilförbud ger ännu inget entydigt svar.",
        },
      ],
      summary:
        "Min sammanfattning: 'Allt fler skolor förbjuder mobiler. De som är för menar att eleverna blir mer koncentrerade, medan kritiker anser att ett viktigt verktyg försvinner. Forskningen ger ännu inget tydligt svar.' Ämne + huvudpoänger + slutsats. Inga detaljer, inga egna åsikter.",
    },
    // Provteknik: tiden på provet är begränsad
    exam: {
      kind: "think_aloud",
      category: "sammanfatta",
      heading: "På provet: förvalta tiden",
      intro:
        "På nationella provet har du begränsad tid. Den som fastnar på en fråga hinner inte visa vad hen kan på de andra. Så här gör jag.",
      thoughts: [
        {
          label: "Titta igenom frågorna först",
          text: "Först ser jag hur många frågor det är och hur många poäng de ger. Då vet jag ungefär hur lång tid varje fråga får ta.",
        },
        {
          label: "Fastna inte",
          text: "Om jag kör fast skriver jag det jag kan och går vidare. Ett halvt svar ger ofta poäng, men en tom rad ger ingenting.",
        },
        {
          label: "Spara tid till slutet",
          text: "De sista minuterna läser jag igenom mina svar. Då hittar jag ofta något jag glömde.",
        },
      ],
      summary: "Förvalta tiden: titta igenom frågorna → fastna inte → spara tid till slutet.",
    },
    example: {
      kind: "choice",
      category: "sammanfatta",
      prompt: "Vilken sammanfattning fångar textens kärna bäst?",
      // Edda säger uppgiften. På tavlan står bara frågan och svaren.
      say:
        "Här är tre sammanfattningar av texten. Läs dem. Vilken fångar textens kärna bäst?",
      options: [
        {
          id: "A",
          text: "Texten handlar om en skola i Göteborg där eleverna började spela pingis när mobilerna samlades in.",
          isCorrect: false,
        },
        {
          id: "B",
          text: "Skolor förbjuder mobiler, och det är bra eftersom unga använder mobilen alldeles för mycket.",
          isCorrect: false,
        },
        {
          id: "C",
          text: "Mobilförbud i skolan väcker debatt. Vissa menar att koncentrationen ökar, andra att ett viktigt verktyg försvinner, och forskningen ger inget entydigt svar.",
          isCorrect: true,
        },
      ],
      correctFeedback:
        "Rätt! C har med ämnet, båda sidorna och slutsatsen, utan detaljer och utan egna åsikter.",
      incorrectFeedback:
        "C är bäst. A fastnar i en detalj (pingisbordet). B lägger till en egen åsikt och missar kritikerna.",
    },
  },

  // --------------------------------------------------------------------------
  // TRÄNA SJÄLV + ÅTERKALLA – per intresse
  // --------------------------------------------------------------------------
  themes: {
    sport: {
      thread: {
        practice: "Min text handlade om en regel som folk tycker olika om, mobilförbudet. Din handlar om en annan sådan regel: att barn inte får tävla.",
        recall: "Du läste nyss om barn och tävling. Nästa text handlar också om unga idrottare och en regel: energidryck.",
      },
      picture: picture(
        "sammanfatta",
        "Hur ser det ut efter en tävling för barn under tolv år? Vilken bild stämmer med texten?",
        [
          "En vinnare står högst upp på en prispall med guldmedalj.",
          "Alla barn står i en rad med likadana medaljer runt halsen.",
          "Barnen går hem utan medaljer.",
        ],
        1,
        "alla som deltar i en tävling får samma medalj",
      ),
      clarify: clarify(
        "sammanfatta",
        "kraven",
        ["ofta för att kraven känns för höga"],
        [
          "det som andra väntar sig att man ska klara",
          "priserna man kan vinna",
          "avgiften man betalar för att vara med",
        ],
      ),
      pause: stop(
        "sammanfatta",
        3,
        "Du ska sammanfatta texten sedan. Klicka på en mening hittills som du kan läsa fort förbi.",
        ["I en simklubb i Västerås", "Ingen räknar mål i matcherna"],
        "Den behöver du till sammanfattningen. Leta efter ett exempel eller en detalj.",
        "Ja. Det är ett exempel, och det behövs inte i en sammanfattning. Så läser man selektivt: noga där det viktiga står, och fort förbi resten.",
      ),
      review: review(
        "sammanfatta",
        "Edda säger: Barn vill själva tävla. Det bevisar texten. Klicka på meningen hon bygger det på.",
        ["I en simklubb i Västerås"],
        "Varför ska man vara försiktig med den slutsatsen?",
        [
          "Det är bara en klubb. Det säger inget om alla barn.",
          "Simning räknas inte som en riktig idrott.",
          "Texten är för kort för att vara sann.",
        ],
      ),
      defend: defend("sammanfatta", "Regeln finns för barnens skull.", [
        "Tanken är att barn ska ha roligt",
        "Många barn slutar idrotta",
      ]),
      gist: gist([["tolv", "tävla", "placeringar"], ["roligt", "utvecklas", "slutar"], ["tränare", "vinna", "förlora"], ["tävlandet", "diskuteras"]]),
      practiceText: {
        title: "Ska barn få tävla?",
        theme: "Texten handlar om ifall barn ska tävla om vem som är bäst. Det gäller inte bara idrott. Tänk på något du gör där man jämför sig med andra.",
        know: {
          about: "barn och tävlingar",
          options: [
            "I barnidrott får ofta alla medalj.",
            "En del barn tycker att det är roligt att tävla.",
            "Många slutar idrotta när de blir tonåringar.",
          ],
        },
        source: "Informerande artikel",
        predict: {
          options: [
            "Olika åsikter om barn och tävlingar",
            "Reglerna i en viss tävling",
            "Hur man vinner en tävling",
          ],
          right: 0,
        },
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "I många idrotter får barn under tolv år inte tävla om placeringar. Ingen räknar mål i matcherna, och alla som deltar i en tävling får samma medalj.",
          "Tanken är att barn ska ha roligt och utvecklas i sin egen takt. Många barn slutar idrotta i tidiga tonåren, ofta för att kraven känns för höga.",
          "Men alla håller inte med. En del tränare och föräldrar menar att barn behöver lära sig att vinna och förlora. I en simklubb i Västerås har man ändå börjat skriva upp tiderna, på barnens egen begäran.",
          "Frågan om när tävlandet ska börja diskuteras fortfarande inom idrottsrörelsen.",
        ],
        level2: [
          "Riktlinjer som tolkas olika",
          "Idrottsrörelsens riktlinjer säger att barnidrott ska utgå från barnens perspektiv, men hur det ska tolkas skiljer sig mellan olika förbund.",
        ],
        level3: [
          "En mellanväg",
          "Några förbund har valt en mellanväg: resultat noteras, men inga tabeller eller rankningar publiceras förrän barnen är tretton år. Det ska ge barnen möjlighet att mäta sin egen utveckling utan att ständigt jämföras med andra.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Varför man tränar",
          "Forskning om motivation tyder på att det spelar roll varför man tränar. Den som tränar för att bli bättre än sig själv fortsätter oftare länge. Den som mest tränar för att slå andra tappar lättare lusten när resultaten uteblir. Det brukar användas som ett skäl att vänta med tabeller och rankningar.",
          "Samtidigt berättar många barn att de räknar målen ändå, även när de vuxna inte gör det. En tränare i ett flicklag i handboll säger att spelarna alltid vet hur matchen slutade. Enligt henne är det inte resultatet i sig som skadar, utan hur de vuxna runt planen reagerar på det. Därför handlar diskussionen allt oftare om ledarnas och föräldrarnas beteende, och inte bara om reglerna.",
        ],
        glossary: [
          { term: "placering", meaning: "vilken plats man kommer på, t.ex. etta eller tvåa" },
          { term: "begäran", meaning: "när man ber om något" },
        ],
      },
      practice: [
        // Rubrikerna är styckenas huvudtankar: stommen i en sammanfattning
        {
          kind: "match",
          category: "sammanfatta",
          prompt: "Vilken rubrik passar det gula stycket?",
          say: "Varje stycke har en huvudtanke. Jag markerar ett stycke i taget. Välj rubriken som passar.",
          headings: ["Regler utan vinnare", "Skälen bakom reglerna", "De som tycker annorlunda", "En fråga utan svar"],
          done: "Nu har varje stycke en rubrik. Rubrikerna är textens huvudtankar, och det är dem du bygger en sammanfattning av.",
        },
        // Edda har fel: hennes sammanfattning stämmer inte med texten
        {
          kind: "click",
          category: "sammanfatta",
          prompt: "Edda sammanfattar: Alla är överens om att barn inte ska tävla. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Min sammanfattning är: alla är överens om att barn inte ska tävla. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "Men alla håller inte med", kind: "Beviset" },
            { phrase: "barn behöver lära sig att vinna och förlora", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Tycker verkligen alla likadant?",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Jag glömde ena sidan. En sammanfattning måste ha med båda.",
          },
        },
        {
          kind: "choice",
          category: "sammanfatta",
          prompt: "Vilken information är en DETALJ som inte behövs i en sammanfattning?",
          options: [
            { id: "A", text: "Att barn under tolv ofta inte får tävla om placeringar.", isCorrect: false },
            {
              id: "B",
              text: "Att en simklubb i Västerås skriver upp tiderna på barnens begäran.",
              isCorrect: true,
            },
            {
              id: "C",
              text: "Att vissa tycker att barn behöver lära sig att vinna och förlora.",
              isCorrect: false,
            },
          ],
          correctFeedback:
            "Rätt! Simklubben är ett exempel. Kärnan är att det finns argument både för och emot.",
          incorrectFeedback:
            "Rätt svar är B. Simklubben i Västerås är ett enskilt exempel. A och C är huvudpoänger som måste vara med.",
          hint: {
            text: "Fråga dig: skulle läsaren missförstå texten om informationen saknades? Exempel om en enskild klubb brukar vara detaljer.",
            highlight: "I en simklubb i Västerås",
          },
        },
        summaryTask(
          "Sammanfattningen tar med: ämnet (barn under tolv får ofta inte tävla om placeringar), skälet för (glädje/utveckling, många slutar annars), skälet emot (barn behöver lära sig vinna och förlora) och att frågan fortfarande diskuteras. Detaljer som simklubben i Västerås ska inte vara med. Inga egna åsikter, egna ord.",
          true,
          {
            say: "Jag tar en sak ur varje stycke. Ämnet: barn under tolv får ofta inte tävla om placeringar. Skälet för: de ska ha roligt och inte sluta. Skälet emot: de behöver lära sig vinna och förlora. Läget nu: frågan diskuteras fortfarande. Simklubben är ett exempel, så den stryker jag.",
            points: [
              { label: "Ämnet", highlight: "får barn under tolv år inte tävla om placeringar" },
              { label: "Skälet för", highlight: "barn ska ha roligt och utvecklas i sin egen takt" },
              { label: "Skälet emot", highlight: "barn behöver lära sig att vinna och förlora" },
              { label: "Läget nu", highlight: "diskuteras fortfarande" },
            ],
          },
          corePick([
            { phrase: "får barn under tolv år inte tävla om placeringar", kind: "Ämnet" },
            { phrase: "barn ska ha roligt", kind: "Skälet för" },
            { phrase: "Många barn slutar idrotta", kind: "Skälet för" },
            { phrase: "barn behöver lära sig att vinna och förlora", kind: "Skälet emot" },
            { phrase: "diskuteras fortfarande", kind: "Läget nu" },
          ]),
        ),
      ],
      // Ur minnet: mellan raderna från del 2, utan stöd
      flashback: {
        kind: "choice",
        category: "mellan_raderna",
        prompt: "Vad kan man förstå om barnen i simklubben i Västerås?",
        options: [
          { id: "A", text: "De vill sluta tävla.", isCorrect: false },
          { id: "B", text: "De vill veta hur det går för dem.", isCorrect: true },
          { id: "C", text: "De tycker att simning är tråkigt.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Det står inte rakt ut, men tiderna skrivs upp på barnens egen begäran. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Tiderna skrivs upp på barnens egen begäran. Då förstår man att de vill veta hur det går. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: texttyp från del 1, utan stöd
      flashback2: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten?",
        options: [
          { id: "A", text: "Övertyga läsaren om att barn ska tävla.", isCorrect: false },
          { id: "B", text: "Informera om en fråga och visa vad olika sidor tycker.", isCorrect: true },
          { id: "C", text: "Berätta om ett barns första tävling.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Texten tar inte ställning. Den visar båda sidor. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten tar inte ställning. Den informerar och visar båda sidor. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står varför många barn slutar idrotta.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står varför många barn slutar idrotta.",
        need: 1,
        items: [{ phrase: "Många barn slutar idrotta", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Reglerna utan vinnare finns för att färre ska sluta.", right: true },
          { text: "Reglerna gör att fler barn slutar.", right: false },
          { text: "Reglerna har inget med saken att göra.", right: false },
        ],
        done: {
          board: "Två strategier i en uppgift.",
          say: "Du gjorde två saker. Först letade du på raderna, sedan tolkade du mellan raderna. Ofta behövs båda i samma fråga.",
        },
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren", "analytikern"],
        questions: [
          { text: "Vad är det viktigaste i texten, sagt med två meningar?", reader: "analytikern" },
          { text: "Från vilken ålder får barn tävla om placeringar?", reader: "detektiven" },
          { text: "Varför tror du att många slutar när kraven blir höga?", reader: "pusslaren" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Konstgräs eller naturgräs?",
          source: "Informerande artikel",
          paragraphs: [
            "Allt fler fotbollsplaner i Sverige har konstgräs i stället för naturgräs. Konstgräset tål att användas nästan hela året.",
            "Föreningarna får fler träningstider, och matcher behöver sällan ställas in på grund av regn. En plan i Norrland kunde användas redan i mars förra året.",
            "Men många planer fylls med små gummikorn som kan spridas till naturen som mikroplast. Kritiker påpekar också att konstgräs blir mycket varmt på sommaren.",
            "Flera kommuner prövar nu andra fyllnadsmaterial, till exempel kork.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "sammanfatta",
            prompt: "Edda säger: Konstgräs går bara att använda på sommaren. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: konstgräs går bara att använda på sommaren. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "nästan hela året", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Konstgräset tål att användas nästan hela året." },
          },
          summaryTask(
            "Sammanfattningen tar med: ämnet (konstgräs ersätter naturgräs på många planer), fördelen (fler träningstider, tål väder), nackdelen (gummikorn sprids som mikroplast, blir varmt) och läget nu (kommuner prövar andra material). Detaljen om planen i Norrland ska inte vara med. Egna ord, inga egna åsikter.",
            true,
          ),
        ],
      },
      recallText: {
        title: "Energidryck och unga idrottare",
        source: "Informerande artikel",
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "Energidrycker har blivit populära bland unga som idrottar. Burkarna marknadsförs ofta med kända idrottsstjärnor och lovar mer energi och bättre prestationer.",
          "Men dryckerna innehåller ofta mycket koffein och socker. Läkare varnar för att stora mängder kan ge hjärtklappning, sömnproblem och oro, särskilt hos barn och unga.",
          "Flera butikskedjor har därför slutat sälja energidryck till personer under 15 år. Vissa tycker att det borde bli en lag, medan andra menar att det är föräldrarnas ansvar.",
          "En spelare i ett juniorlag i fotboll berättar att hela laget brukade dricka energidryck före matcherna, tills tränaren förbjöd det.",
        ],
        level2: [
          "Hjälper drycken?",
          "Det finns inget som tyder på att energidryck gör unga till bättre idrottare. Vatten och vanlig mat räcker för de allra flesta.",
        ],
        level3: [
          "Regler i andra länder",
          "I några andra länder finns redan regler som begränsar försäljningen till unga. De som vill ha en svensk lag menar att butikernas frivilliga åtaganden inte räcker, eftersom drycken fortfarande går att köpa på nätet och på bensinstationer.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Koffein och varningstext",
          "Koffein finns också i kaffe, te och läsk, men i en energidryck kommer det ofta i stor mängd på kort tid. En burk på en halv liter kan innehålla ungefär lika mycket koffein som två koppar kaffe. För en vuxen är det sällan ett problem, men ett barn väger mindre och blir därför känsligare för samma mängd.",
          "Tillverkarna påpekar att burkarna är märkta med en varning om att drycken inte rekommenderas för barn. Kritiker svarar att en liten text på burken inte väger upp reklam som riktar sig till unga. Än så länge bygger åldersgränsen i butikerna på frivillighet, och frågan om en lag återkommer regelbundet i debatten.",
        ],
      },
      recall: [
        summaryTask(
          "Sammanfattningen tar med: ämnet (energidryck är populärt bland unga idrottare), riskerna (mycket koffein och socker, kan ge hjärtklappning, sömnproblem och oro) och debatten/åtgärderna (butiker har slutat sälja till under 15 år; lag eller föräldrarnas ansvar). Detaljen om juniorlaget ska inte vara med. Egna ord, inga egna åsikter.",
          false,
        ),
      ],
    },

    gaming: {
      thread: {
        practice: "Min text handlade om en regel som folk tycker olika om, mobilförbudet. Din handlar om en annan sådan fråga: loot boxes i spel.",
        recall: "Du läste nyss om loot boxes. Nästa text handlar också om spel, men om något man kan lära sig av dem: engelska.",
      },
      picture: picture(
        "sammanfatta",
        "Hur fungerar en loot box? Vilken bild stämmer med texten?",
        [
          "En butikshylla där du ser varan och priset innan du köper.",
          "En present som du får gratis varje gång du loggar in.",
          "En stängd låda som du betalar för utan att veta vad som ligger i.",
        ],
        2,
        "Man vet inte vad man får förrän man har betalat",
      ),
      clarify: clarify(
        "sammanfatta",
        "virtuella",
        ["virtuella lådor"],
        [
          "som bara finns i spelet, inte på riktigt",
          "som kostar väldigt mycket",
          "som är gjorda av kartong",
        ],
      ),
      pause: stop(
        "sammanfatta",
        3,
        "Du ska sammanfatta texten sedan. Klicka på en mening hittills som du kan läsa fort förbi.",
        ["Den mest populära lådan"],
        "Den behöver du till sammanfattningen. Leta efter ett exempel eller en detalj.",
        "Ja. Det är ett exempel, och det behövs inte i en sammanfattning. Så läser man selektivt: noga där det viktiga står, och fort förbi resten.",
      ),
      review: review(
        "sammanfatta",
        "Edda säger: Loot boxes är bra, för de ger pengar till bättre spel. Klicka på meningen hon bygger det på.",
        ["Spelföretagen svarar att lådorna"],
        "Varför ska man vara försiktig med det påståendet?",
        [
          "Det är spelföretagen som säger det, och de tjänar pengar på lådorna.",
          "Spel behöver inte utvecklas mer.",
          "Det står för långt ner i texten.",
        ],
      ),
      defend: defend("sammanfatta", "Loot boxes kan vara riskabla för unga.", [
        "fungerar som hasardspel",
        "Man vet inte vad man får förrän man har betalat",
        "Några länder har därför förbjudit",
      ]),
      gist: gist([["lådor", "slumpmässigt", "betalat"], ["Kritiker", "hasardspel", "förbjudit"], ["Spelföretagen", "frivillig", "utveckling"], ["regler", "åldersgräns"]]),
      practiceText: {
        title: "Loot boxes – spel eller hasard?",
        theme: "Texten handlar om lådor i datorspel som man betalar för utan att veta vad man får. Det liknar att köpa något på chans, till exempel en lott eller ett paket samlarkort.",
        know: {
          about: "att köpa saker i spel",
          options: [
            "I många spel kan man köpa saker för riktiga pengar.",
            "Ibland vet man inte vad man får när man köper.",
            "Det finns åldersgränser på spel.",
          ],
        },
        source: "Informerande artikel",
        predict: {
          options: [
            "Hur man öppnar loot boxes snabbast",
            "En fråga där folk tycker olika om loot boxes",
            "Vilket spel som har de bästa lådorna",
          ],
          right: 1,
        },
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "I många datorspel kan man köpa så kallade loot boxes, virtuella lådor med slumpmässigt innehåll. Man vet inte vad man får förrän man har betalat.",
          "Kritiker menar att loot boxes fungerar som hasardspel och att de kan lära unga att spela om pengar. Några länder har därför förbjudit eller begränsat dem.",
          "Spelföretagen svarar att lådorna är en frivillig del av spelet och att de ger pengar till fortsatt utveckling. Den mest populära lådan i ett fotbollsspel kan innehålla en sällsynt spelare med guldkant.",
          "I Sverige diskuteras det om det behövs nya regler, till exempel en åldersgräns.",
        ],
        level2: [
          "Samband med spelproblem",
          "Forskare har sett ett samband mellan att köpa många loot boxes och att ha problem med spel om pengar, men det är oklart vad som är orsak och vad som är verkan.",
        ],
        level3: [
          "Olika lådor i olika spel",
          "Frågan kompliceras av att lådorna ser olika ut i olika spel. I vissa kan innehållet säljas vidare för riktiga pengar, i andra stannar det inne i spelet. Därför är det svårt att dra en gemensam gräns för vad som ska räknas som hasard.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Små chanser och svåra köp",
          "En del spelföretag har börjat redovisa hur stor chansen är att få de mest eftertraktade föremålen. Ofta handlar det om någon enstaka procent eller mindre. Tanken är att spelaren ska kunna fatta ett välgrundat beslut, men kritiker menar att siffrorna sällan hindrar den som redan har bestämt sig för att försöka en gång till.",
          "Föräldrar berättar att köpen är svåra att överblicka, eftersom de ofta görs med spelets egen valuta och inte i kronor. Ett barn kan därför spendera flera hundra kronor utan att riktigt märka det. Flera konsumentorganisationer i Europa kräver därför tydligare prisinformation och spärrar som är påslagna från början.",
        ],
        glossary: [
          { term: "hasardspel", meaning: "spel om pengar där slumpen avgör, t.ex. på kasino" },
          { term: "slumpmässig", meaning: "det bestäms av slumpen" },
        ],
      },
      practice: [
        // Rubrikerna är styckenas huvudtankar: stommen i en sammanfattning
        {
          kind: "match",
          category: "sammanfatta",
          prompt: "Vilken rubrik passar det gula stycket?",
          say: "Varje stycke har en huvudtanke. Jag markerar ett stycke i taget. Välj rubriken som passar.",
          headings: ["Vad en loot box är", "Kritiken mot lådorna", "Spelföretagens svar", "Nya regler i Sverige?"],
          done: "Nu har varje stycke en rubrik. Rubrikerna är textens huvudtankar, och det är dem du bygger en sammanfattning av.",
        },
        // Edda har fel: hennes sammanfattning stämmer inte med texten
        {
          kind: "click",
          category: "sammanfatta",
          prompt: "Edda sammanfattar: Loot boxes är förbjudna i Sverige. Klicka på meningen som visar att hon har fel.",
          say: "Nu testar du mig. Min sammanfattning är: loot boxes är förbjudna i Sverige. Hitta meningen som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "I Sverige diskuteras det", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter vad som gäller i Sverige.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Sverige diskuterar fortfarande. En sammanfattning får inte säga mer än texten.",
          },
        },
        {
          kind: "choice",
          category: "sammanfatta",
          prompt: "Vilken information är en DETALJ som inte behövs i en sammanfattning?",
          options: [
            { id: "A", text: "Kritiker menar att loot boxes liknar hasardspel.", isCorrect: false },
            { id: "B", text: "Spelföretagen säger att lådorna är frivilliga.", isCorrect: false },
            {
              id: "C",
              text: "Den mest populära lådan kan innehålla en sällsynt spelare med guldkant.",
              isCorrect: true,
            },
          ],
          correctFeedback:
            "Rätt! Guldspelaren är en detalj. Kritikernas och spelföretagens syn är kärnan.",
          incorrectFeedback:
            "Rätt svar är C. A och B är de två sidorna i debatten och måste vara med. Guldspelaren är bara ett exempel.",
          hint: {
            text: "Vilket alternativ är ett exempel och inte en åsikt eller ett huvudargument?",
            highlight: "en sällsynt spelare med guldkant",
          },
        },
        summaryTask(
          "Sammanfattningen tar med: ämnet (loot boxes = köpta lådor med slumpmässigt innehåll), kritiken (liknar hasardspel, risk för unga, vissa länder har förbjudit/begränsat dem), spelföretagens svar (frivilligt, finansierar utveckling) och läget i Sverige (diskussion om regler/åldersgräns). Guldspelaren ska inte vara med. Egna ord, inga egna åsikter.",
          true,
          {
            say: "Jag tar en sak ur varje stycke. Ämnet: loot boxes, lådor man köper utan att veta vad man får. Kritikerna: de liknar hasardspel. Spelföretagen: de är frivilliga och betalar för utvecklingen. Läget nu: Sverige diskuterar nya regler. Guldspelaren är ett exempel, så den stryker jag.",
            points: [
              { label: "Ämnet", highlight: "virtuella lådor med slumpmässigt innehåll" },
              { label: "Kritiken", highlight: "fungerar som hasardspel" },
              { label: "Företagens svar", highlight: "en frivillig del av spelet" },
              { label: "Läget nu", highlight: "om det behövs nya regler" },
            ],
          },
          corePick([
            { phrase: "virtuella lådor med slumpmässigt innehåll", kind: "Ämnet" },
            { phrase: "Man vet inte vad man får", kind: "Ämnet" },
            { phrase: "fungerar som hasardspel", kind: "Kritiken" },
            { phrase: "en frivillig del av spelet", kind: "Företagens svar" },
            { phrase: "om det behövs nya regler", kind: "Läget nu" },
          ]),
        ),
      ],
      // Ur minnet: mellan raderna från del 2, utan stöd
      flashback: {
        kind: "choice",
        category: "mellan_raderna",
        prompt: "Varför jämför kritikerna loot boxes med hasardspel?",
        options: [
          { id: "A", text: "Man betalar utan att veta vad man får.", isCorrect: true },
          { id: "B", text: "Lådorna kostar mer än hela spelet.", isCorrect: false },
          { id: "C", text: "Lådorna är förbjudna för barn.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Det står inte rakt ut, men man betalar utan att veta vad man får, som i ett lotteri. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Man betalar utan att veta vad man får, som i ett lotteri. Det är ledtråden. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: texttyp från del 1, utan stöd
      flashback2: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten?",
        options: [
          { id: "A", text: "Informera om loot boxes och visa vad olika sidor tycker.", isCorrect: true },
          { id: "B", text: "Få läsaren att sluta köpa loot boxes.", isCorrect: false },
          { id: "C", text: "Göra reklam för ett spel.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Texten tar inte ställning. Den visar båda sidor. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten tar inte ställning. Den informerar och visar båda sidor. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står vad några länder har gjort.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står vad några länder har gjort.",
        need: 1,
        items: [{ phrase: "Några länder har därför", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "De länderna tar kritiken på allvar.", right: true },
          { text: "De länderna tjänar pengar på loot boxes.", right: false },
          { text: "I de länderna spelar ingen datorspel.", right: false },
        ],
        done: {
          board: "Två strategier i en uppgift.",
          say: "Du gjorde två saker. Först letade du på raderna, sedan tolkade du mellan raderna. Ofta behövs båda i samma fråga.",
        },
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren", "analytikern"],
        questions: [
          { text: "Vad är en loot box?", reader: "detektiven" },
          { text: "Varför kan lådorna vara svåra att motstå?", reader: "pusslaren" },
          { text: "Vad är det viktigaste i texten, sagt med två meningar?", reader: "analytikern" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Skärmtid – ett mått som räcker?",
          source: "Informerande artikel",
          paragraphs: [
            "Många föräldrar sätter gränser för hur många timmar barnen får sitta vid skärmen. Skärmtid har blivit ett vanligt mått på om användningen är sund.",
            "De som försvarar måttet menar att det är enkelt att förstå och att det skyddar sömn och rörelse. En familj i Umeå har en äggklocka som ringer efter en timme.",
            "Kritiker menar att timmarna säger för lite. Att spela med vänner, titta på film och göra läxor är olika saker, även om allt sker vid en skärm.",
            "Forskare föreslår därför att man också frågar vad barnet gör och vad som väljs bort.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "sammanfatta",
            prompt: "Edda säger: Alla tycker att skärmtid är ett bra mått. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: alla tycker att skärmtid är ett bra mått. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "timmarna säger för lite", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Kritikerna menar att timmarna säger för lite." },
          },
          summaryTask(
            "Sammanfattningen tar med: ämnet (skärmtid som mått på sund användning), skälet för (enkelt, skyddar sömn och rörelse), kritiken (timmarna säger för lite, olika aktiviteter är olika saker) och förslaget (fråga också vad barnet gör och vad som väljs bort). Detaljen om familjen i Umeå ska inte vara med. Egna ord, inga egna åsikter.",
            true,
          ),
        ],
      },
      recallText: {
        title: "Lär man sig engelska av att spela?",
        source: "Informerande artikel",
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "Många svenska ungdomar säger att de har lärt sig mycket engelska genom att spela datorspel. I spelen läser man instruktioner, lyssnar på dialog och pratar med spelare från andra länder.",
          "Forskare har sett att unga som spelar mycket på engelska ofta har ett större ordförråd än andra. Särskilt spel där man måste samarbeta och prata med varandra verkar ge effekt.",
          "Samtidigt varnar lärare för att spelengelskan kan bli ensidig. Man lär sig ord som 'respawn' och 'loot', men inte alltid det språk som behövs för att skriva en uppsats.",
          "En niondeklassare berättar att hon lärde sig ordet 'ambush' innan hon visste vad det hette på svenska.",
        ],
        level2: [
          "Störst effekt i samspel",
          "Effekten verkar vara störst för elever som spelar tillsammans med andra och måste uttrycka sig, inte för dem som bara klickar sig igenom menyer.",
        ],
        level3: [
          "Skolan och spelengelskan",
          "Vissa forskare menar att skolan borde ta tillvara elevernas fritidsengelska, till exempel genom att låta dem jämföra spelspråk med formellt språk. Andra påpekar att alla elever inte spelar och att undervisningen då riskerar att gynna dem som redan har ett försprång.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Förstå eller använda språket",
          "Forskarna skiljer mellan att förstå ett språk och att själv använda det. Den som mest lyssnar och läser i spelen blir bra på att förstå, medan den som pratar och skriver med andra också övar på att uttrycka sig. Skillnaden syns i skolan, där vissa elever förstår nästan allt men har svårt att formulera sig i skrift.",
          "Det finns också en skillnad mellan olika sorters spel. Spel med mycket berättelse och dialog ger fler och mer varierade ord än spel där samma korta kommandon upprepas. Lärare berättar att de ofta märker vilka elever som spelar, men att spelandet sällan räcker hela vägen utan att eleverna också läser längre texter.",
        ],
      },
      recall: [
        summaryTask(
          "Sammanfattningen tar med: ämnet (unga lär sig engelska genom datorspel), det positiva (man läser, lyssnar och pratar; större ordförråd, särskilt i samarbetsspel) och begränsningen (spelengelskan kan bli ensidig och räcker inte för t.ex. uppsatser). Detaljen om 'ambush' ska inte vara med. Egna ord, inga egna åsikter.",
          false,
        ),
      ],
    },

    natur: {
      thread: {
        practice: "Min text handlade om en fråga med flera sidor. Din har också flera sidor, men handlar om naturen i staden: träden.",
        recall: "Du läste nyss om träd i staden. Nästa text handlar också om miljön: plasten i havet.",
      },
      picture: picture(
        "sammanfatta",
        "Vad gör träden en varm sommardag? Vilken bild stämmer med texten?",
        [
          "Människor går i skuggan under trädens kronor på en varm gata.",
          "Träden står utan löv längs en snöig gata.",
          "Träden tar så mycket plats att ingen kan gå på gatan.",
        ],
        0,
        "De ger skugga",
      ),
      clarify: clarify(
        "sammanfatta",
        "lind",
        ["står en lind", "Men stadsträd har det tufft"],
        [
          "ett slags träd",
          "en staty",
          "en gammal bänk",
        ],
      ),
      pause: stop(
        "sammanfatta",
        3,
        "Du ska sammanfatta texten sedan. Klicka på en mening hittills som du kan läsa fort förbi.",
        ["Utanför stadshuset"],
        "Den behöver du till sammanfattningen. Leta efter ett exempel eller en detalj.",
        "Ja. Det är ett exempel, och det behövs inte i en sammanfattning. Så läser man selektivt: noga där det viktiga står, och fort förbi resten.",
      ),
      review: review(
        "sammanfatta",
        "Edda säger: Den som bor nära träd mår bättre. Det är bevisat. Klicka på meningen hon bygger det på.",
        ["Dessutom visar studier"],
        "Varför ska man vara försiktig med det påståendet?",
        [
          "Texten säger inte vilka studier det är, och ”ofta” betyder inte alltid.",
          "Det finns inga träd i städer.",
          "Studier har alltid fel.",
        ],
      ),
      defend: defend("sammanfatta", "Träd gör nytta i en stad.", [
        "Träd i städer gör mer än att se fina ut",
        "De ger skugga",
        "tar också upp regnvatten",
        "människor som har grönska nära hemmet",
      ]),
      gist: gist([["Träd", "skugga", "temperaturen"], ["regnvatten", "översvämningar", "grönska"], ["tufft", "Rötterna", "avgaser"], ["kommuner", "plantera"]]),
      practiceText: {
        title: "Stadsträdens hemliga jobb",
        theme: "Texten handlar om träden som står längs gatorna i en stad. Tänk på ett träd du ofta går förbi. Vad skulle vara annorlunda om det försvann?",
        know: {
          about: "träd i staden",
          options: [
            "Det är svalare i skuggan under ett träd.",
            "Träd behöver vatten och plats för rötterna.",
            "På vintern saltas vägarna.",
          ],
        },
        source: "Informerande artikel",
        expressions: [
          { phrase: "hemliga jobb", meaning: "nytta som man inte tänker på" },
          { phrase: "har det tufft", meaning: "har det svårt" },
        ],
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "Träd i städer gör mer än att se fina ut. De ger skugga och kan sänka temperaturen på en gata med flera grader en varm sommardag.",
          "Träden tar också upp regnvatten, vilket minskar risken för översvämningar när det regnar kraftigt. Dessutom visar studier att människor som har grönska nära hemmet ofta mår bättre.",
          "Men stadsträd har det tufft. Rötterna får lite plats, och vägsalt och avgaser skadar dem. Utanför stadshuset i en mellansvensk stad står en lind som är över 200 år gammal.",
          "Därför planerar många kommuner att plantera fler träd och ge dem bättre växtplatser.",
        ],
        level2: [
          "Hundratals liter vatten",
          "Ett stort träd kan ta hand om hundratals liter vatten under ett enda kraftigt regn.",
        ],
        level3: [
          "Gamla träd gör mest nytta",
          "Det räcker dock inte att plantera nytt. Ett ungt träd ger bara en bråkdel av den nytta som ett gammalt träd med stor krona ger, och det tar årtionden innan det har vuxit ikapp. Att bevara de träd som redan finns är därför minst lika viktigt.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Arter och kostnader",
          "Vilka träd som planteras spelar också roll. Förr planterades ofta samma art längs en hel gata, vilket ser enhetligt ut men gör träden sårbara. När almsjukan spreds i Sverige dog almar i stora mängder, och gator som bara hade almar stod plötsligt tomma. I dag blandar många kommuner därför flera arter.",
          "Träd kostar också pengar. Ett nyplanterat gatuträd behöver vattnas och ses efter i flera år, och löv och grenar ska tas om hand. En del fastighetsägare vill hellre ha parkeringsplatser än träd utanför huset. Kommunerna måste därför väga nyttan på lång sikt mot kostnaden och utrymmet i dag.",
        ],
        glossary: [
          { term: "översvämning", meaning: "när vatten svämmar över och täcker marken" },
          { term: "grönska", meaning: "träd, gräs och växter" },
        ],
      },
      practice: [
        // Rubrikerna är styckenas huvudtankar: stommen i en sammanfattning
        {
          kind: "match",
          category: "sammanfatta",
          prompt: "Vilken rubrik passar det gula stycket?",
          say: "Varje stycke har en huvudtanke. Jag markerar ett stycke i taget. Välj rubriken som passar.",
          headings: ["Träden svalkar staden", "Vatten och välmående", "Ett tufft liv för träden", "Kommunernas plan"],
          done: "Nu har varje stycke en rubrik. Rubrikerna är textens huvudtankar, och det är dem du bygger en sammanfattning av.",
        },
        // Edda har fel: hennes sammanfattning stämmer inte med texten
        {
          kind: "click",
          category: "sammanfatta",
          prompt: "Edda sammanfattar: Träd i städer klarar sig bra av sig själva. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Min sammanfattning är: träd i städer klarar sig bra av sig själva. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "stadsträd har det tufft", kind: "Beviset" },
            { phrase: "Rötterna får lite plats", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter hur träden har det.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Träden har det tufft. En sammanfattning måste ha med problemet också.",
          },
        },
        {
          kind: "choice",
          category: "sammanfatta",
          prompt: "Vilken information är en DETALJ som inte behövs i en sammanfattning?",
          options: [
            {
              id: "A",
              text: "Träd sänker temperaturen och minskar risken för översvämningar.",
              isCorrect: false,
            },
            {
              id: "B",
              text: "Utanför ett stadshus står en lind som är över 200 år gammal.",
              isCorrect: true,
            },
            {
              id: "C",
              text: "Stadsträd skadas av vägsalt, avgaser och brist på plats.",
              isCorrect: false,
            },
          ],
          correctFeedback:
            "Rätt! Linden är en intressant detalj, men kärnan är trädens nytta och problem.",
          incorrectFeedback:
            "Rätt svar är B. A och C är huvudpoänger (nytta och problem). Linden är ett enskilt exempel.",
          hint: {
            text: "Vilket alternativ handlar om ett enda träd i stället för stadsträd i allmänhet?",
            highlight: "Utanför stadshuset i en mellansvensk stad står en lind",
          },
        },
        summaryTask(
          "Sammanfattningen tar med: ämnet (stadsträdens nytta), nyttorna (skugga/svalka, tar upp regnvatten, människor mår bättre), problemen (lite plats, vägsalt, avgaser) och åtgärden (kommuner planerar fler träd och bättre växtplatser). Linden ska inte vara med. Egna ord, inga egna åsikter.",
          true,
          {
            say: "Jag tar en sak ur varje stycke. Ämnet: träd gör nytta i städer. Nyttan: skugga, de tar upp regnvatten och människor mår bättre. Problemet: träden har det tufft. Läget nu: kommuner planerar fler träd. Linden är ett exempel, så den stryker jag.",
            points: [
              { label: "Ämnet", highlight: "Träd i städer gör mer än att se fina ut." },
              { label: "Nyttan", highlight: "ger skugga" },
              { label: "Problemet", highlight: "stadsträd har det tufft" },
              { label: "Läget nu", highlight: "plantera fler träd" },
            ],
          },
          corePick([
            { phrase: "Träd i städer gör mer än att se fina ut", kind: "Ämnet" },
            { phrase: "De ger skugga", kind: "Nyttan" },
            { phrase: "tar också upp regnvatten", kind: "Nyttan" },
            { phrase: "grönska nära hemmet", kind: "Nyttan" },
            { phrase: "stadsträd har det tufft", kind: "Problemet" },
            { phrase: "Rötterna får lite plats", kind: "Problemet" },
            { phrase: "plantera fler träd", kind: "Läget nu" },
          ]),
        ),
      ],
      // Ur minnet: mellan raderna från del 2, utan stöd
      flashback: {
        kind: "choice",
        category: "mellan_raderna",
        prompt: "Vad kan man förstå av att kommunerna vill ge träden bättre växtplatser?",
        options: [
          { id: "A", text: "Att det finns för många träd i städerna.", isCorrect: false },
          { id: "B", text: "Att träden växer för fort.", isCorrect: false },
          { id: "C", text: "Att träden i dag har för lite plats för att må bra.", isCorrect: true },
        ],
        correctFeedback: "Rätt. Det står inte rakt ut, men rötterna får lite plats och träden har det tufft. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Rötterna får lite plats och träden har det tufft. Då förstår man varför de behöver bättre växtplatser. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: texttyp från del 1, utan stöd
      flashback2: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten?",
        options: [
          { id: "A", text: "Få läsaren att plantera ett träd.", isCorrect: false },
          { id: "B", text: "Berätta om en gammal lind.", isCorrect: false },
          { id: "C", text: "Informera om vilken nytta stadsträd gör och vilka problem de har.", isCorrect: true },
        ],
        correctFeedback: "Rätt. Texten informerar. Den kräver ingenting av läsaren. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten informerar om nyttan och problemen. Den kräver ingenting av läsaren. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står vad som skadar stadsträden.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står vad som skadar stadsträden.",
        need: 1,
        items: [{ phrase: "Rötterna får lite plats", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Staden är en svår miljö för träd.", right: true },
          { text: "Träd trivs bäst i städer.", right: false },
          { text: "Träden skadar vägarna.", right: false },
        ],
        done: {
          board: "Två strategier i en uppgift.",
          say: "Du gjorde två saker. Först letade du på raderna, sedan tolkade du mellan raderna. Ofta behövs båda i samma fråga.",
        },
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren", "analytikern"],
        questions: [
          { text: "Varför nämner texten en lind som är över 200 år?", reader: "pusslaren" },
          { text: "Vad är det viktigaste i texten, sagt med två meningar?", reader: "analytikern" },
          { text: "Vad kan träd sänka på en varm sommardag?", reader: "detektiven" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Ska vi mata fåglarna?",
          source: "Informerande artikel",
          paragraphs: [
            "På vintern hänger många upp talgbollar och frön åt småfåglarna. Fågelmatning är vanligt i hela landet.",
            "De som matar menar att fler fåglar överlever kalla vintrar och att människor lär sig känna igen arterna. I en trädgård i Dalarna räknade en familj till fjorton arter på en dag.",
            "Men vid smutsiga fågelbord kan sjukdomar spridas mellan fåglarna. Spilld mat kan också locka råttor.",
            "Experter råder därför den som matar att hålla rent och att fortsätta hela vintern.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "sammanfatta",
            prompt: "Edda säger: Fågelmatning har bara fördelar. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: fågelmatning har bara fördelar. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "sjukdomar spridas", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Vid smutsiga fågelbord kan sjukdomar spridas." },
          },
          summaryTask(
            "Sammanfattningen tar med: ämnet (fågelmatning på vintern är vanligt), fördelarna (fler fåglar överlever, människor lär sig arterna), riskerna (sjukdomar sprids vid smutsiga bord, spilld mat lockar råttor) och rådet (håll rent och fortsätt hela vintern). Detaljen om familjen i Dalarna ska inte vara med. Egna ord, inga egna åsikter.",
            true,
          ),
        ],
      },
      recallText: {
        title: "Plasten i havet",
        source: "Informerande artikel",
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "Varje år hamnar miljontals ton plast i världshaven. En stor del kommer från land, till exempel skräp som blåser iväg eller spolas ut via floder.",
          "Plasten bryts sakta ner till mikroplast, små bitar som fiskar och fåglar äter. Forskare undersöker nu hur mikroplasten påverkar djuren och oss människor som äter fisk.",
          "För att minska problemet har EU förbjudit vissa engångsartiklar i plast, som sugrör och bestick. Många menar ändå att det behövs mer, till exempel bättre återvinning i hela världen.",
          "På en strand på västkusten hittade en skolklass över 3 000 plastbitar på en enda förmiddag.",
        ],
        level2: [
          "Plasten reser långt",
          "Plast som flyter i havet kan färdas tusentals kilometer med havsströmmarna innan den sjunker eller spolas upp på en strand.",
        ],
        level3: [
          "Ett globalt problem",
          "Problemet är svårt att lösa eftersom det är globalt: plasten följer inga landsgränser, och länder med bristfällig avfallshantering saknar ofta resurser att bygga upp fungerande system. Därför efterlyser många forskare ett bindande internationellt avtal.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Osynlig plast och städning",
          "En del av plasten syns inte alls. När vi tvättar kläder av syntetmaterial lossnar små fibrer som följer med vattnet ut, och när bilar kör slits däcken och lämnar partiklar på vägen som regnet sköljer bort. Reningsverken fångar mycket, men inte allt.",
          "Det finns försök att städa haven med stora flytande uppsamlare, men forskare är oeniga om hur mycket de hjälper. Många menar att det är viktigare att stoppa plasten innan den når vattnet, eftersom det som redan har sjunkit eller brutits ner i små bitar är nästan omöjligt att få upp igen.",
        ],
      },
      recall: [
        summaryTask(
          "Sammanfattningen tar med: ämnet (mycket plast hamnar i haven, mest från land), problemet (bryts ner till mikroplast som djur äter; påverkan undersöks) och åtgärderna (EU har förbjudit vissa engångsartiklar, men mer behövs, t.ex. bättre återvinning). Detaljen om skolklassen ska inte vara med. Egna ord, inga egna åsikter.",
          false,
        ),
      ],
    },
    musik: {
      thread: {
        practice: "Min text handlade om en regel som folk tycker olika om, mobilförbudet. Din handlar om en annan fråga med flera sidor: vem som får betalt när du lyssnar på musik.",
        recall: "Du läste nyss om strömmad musik. Nästa text handlar också om hur musik blir till i dag: låtar som en dator har gjort.",
      },
      picture: picture(
        "sammanfatta",
        "Hur lyssnar de flesta på musik i dag? Vilken bild stämmer med texten?",
        [
          "En hylla full av skivor som man har köpt en och en.",
          "En mobil med miljontals låtar, som man betalar för en gång i månaden.",
          "En radio där man får vänta på att rätt låt ska spelas.",
        ],
        1,
        "För en fast månadsavgift",
      ),
      clarify: clarify(
        "sammanfatta",
        "tillgänglig",
        ["musiken har blivit tillgänglig för alla", "får man tillgång till miljontals låtar"],
        [
          "lätt att få tag på",
          "gratis",
          "omodern",
        ],
      ),
      pause: stop(
        "sammanfatta",
        3,
        "Du ska sammanfatta texten sedan. Klicka på en mening hittills som du kan läsa fort förbi.",
        ["En svensk sångerska berättade"],
        "Den behöver du till sammanfattningen. Leta efter ett exempel eller en detalj.",
        "Ja. Det är ett exempel, och det behövs inte i en sammanfattning. Så läser man selektivt: noga där det viktiga står, och fort förbi resten.",
      ),
      review: review(
        "sammanfatta",
        "Edda säger: Artister tjänar mer på tröjor än på sin musik. Det bevisar texten. Klicka på meningen hon bygger det på.",
        ["En svensk sångerska berättade"],
        "Varför ska man vara försiktig med den slutsatsen?",
        [
          "Det är en enda artist som berättar. Det säger inget om alla artister.",
          "Tröjor har ingenting med musik att göra.",
          "Sångerskor vet inte vad de själva tjänar.",
        ],
      ),
      defend: defend("sammanfatta", "Strömningen har gjort det lättare att nå ut med sin musik.", [
        "okända artister kan nå lyssnare",
        "kan nu lägga ut sin musik själv",
      ]),
      gist: gist([["musik", "strömningstjänster", "månadsavgift"], ["tillgänglig", "okända", "lyssnare"], ["artister", "missnöjda", "betalningen"], ["fördela", "pengarna"]]),
      practiceText: {
        title: "Vem får betalt när du lyssnar?",
        theme: "Texten handlar om vem som får pengarna när du lyssnar på en låt i mobilen. Tänk på en artist du gillar. Hur tror du att hen tjänar sina pengar?",
        know: {
          about: "att lyssna på musik i mobilen",
          options: [
            "Många betalar varje månad för en musiktjänst.",
            "Man kan lyssna på nästan vilken låt som helst i mobilen.",
            "Artister tjänar också pengar på konserter.",
          ],
        },
        source: "Informerande artikel",
        expressions: [
          { phrase: "leva på musiken", meaning: "tjäna så mycket på musik att man klarar sig" },
          { phrase: "nå lyssnare", meaning: "bli hörd av människor" },
        ],
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "I dag lyssnar de flesta på musik genom strömningstjänster. För en fast månadsavgift får man tillgång till miljontals låtar i mobilen.",
          "De som gillar tjänsterna menar att musiken har blivit tillgänglig för alla och att okända artister kan nå lyssnare i hela världen. Den som förr behövde ett skivbolag kan nu lägga ut sin musik själv.",
          "Men många artister är missnöjda med betalningen. Varje lyssning ger bara en mycket liten summa, och det krävs enorma mängder lyssningar för att kunna leva på musiken. En svensk sångerska berättade att hon tjänade mer på att sälja tröjor under en enda konsert än på ett helt års strömning.",
          "Därför diskuteras nu nya sätt att fördela pengarna, så att mer går till de artister som lyssnarna själva väljer.",
        ],
        level2: [
          "Några få får det mesta",
          "En liten grupp av de största artisterna står för en mycket stor del av alla lyssningar.",
        ],
        level3: [
          "Spellistorna styr",
          "Vad vi lyssnar på styrs dessutom alltmer av spellistor och automatiska förslag. En låt som hamnar på en populär lista kan få miljontals lyssningar på några dagar, medan en låt som inte gör det riskerar att aldrig bli hörd. Det ger tjänsterna stor makt över vilka artister som slår igenom.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Kortare låtar och dyrare konserter",
          "Betalningen påverkar också hur musiken låter. En lyssning räknas först när låten har spelats i ungefär en halv minut. Därför har många låtar fått kortare inledning, och refrängen kommer tidigare än förr. En del låtskrivare berättar att de redan när de börjar skriva tänker på hur de ska få lyssnaren att stanna kvar.",
          "Samtidigt har konserterna blivit viktigare. För många artister är det på scenen som pengarna finns, och biljettpriserna har stigit kraftigt. Det gynnar dem som redan har en stor publik, medan nya band ofta får betala själva för att få spela. Frågan om hur musiker ska kunna leva på sitt arbete är därför större än strömningen.",
        ],
        glossary: [
          { term: "strömningstjänst", meaning: "en tjänst där man lyssnar på musik över nätet utan att ladda ner den" },
          { term: "månadsavgift", meaning: "pengar man betalar varje månad" },
        ],
      },
      practice: [
        // Rubrikerna är styckenas huvudtankar: stommen i en sammanfattning
        {
          kind: "match",
          category: "sammanfatta",
          prompt: "Vilken rubrik passar det gula stycket?",
          say: "Varje stycke har en huvudtanke. Jag markerar ett stycke i taget. Välj rubriken som passar.",
          headings: ["Musik för en månadsavgift", "Det som är bra med tjänsterna", "Artisternas kritik", "Nya sätt att dela pengarna"],
          done: "Nu har varje stycke en rubrik. Rubrikerna är textens huvudtankar, och det är dem du bygger en sammanfattning av.",
        },
        // Edda har fel: hennes sammanfattning stämmer inte med texten
        {
          kind: "click",
          category: "sammanfatta",
          prompt: "Edda sammanfattar: Alla är nöjda med strömningstjänsterna. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Min sammanfattning är: alla är nöjda med strömningstjänsterna. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "många artister är missnöjda", kind: "Beviset" },
            { phrase: "Varje lyssning ger bara en mycket liten summa", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter vad artisterna tycker.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Många artister är missnöjda. En sammanfattning måste ha med kritiken också.",
          },
        },
        {
          kind: "choice",
          category: "sammanfatta",
          prompt: "Vilken information är en DETALJ som inte behövs i en sammanfattning?",
          options: [
            {
              id: "A",
              text: "En sångerska tjänade mer på tröjor under en konsert än på ett års strömning.",
              isCorrect: true,
            },
            {
              id: "B",
              text: "Strömning har gjort musiken tillgänglig för alla.",
              isCorrect: false,
            },
            {
              id: "C",
              text: "Artister får mycket lite betalt för varje lyssning.",
              isCorrect: false,
            },
          ],
          correctFeedback:
            "Rätt! Sångerskan är ett exempel som gör texten levande, men kärnan är fördelarna och kritiken.",
          incorrectFeedback:
            "Rätt svar är A. B och C är huvudpoänger (fördelen och kritiken). Sångerskan är ett enskilt exempel.",
          hint: {
            text: "Vilket alternativ handlar om en enda person i stället för artister i allmänhet?",
            highlight: "En svensk sångerska berättade",
          },
        },
        summaryTask(
          "Sammanfattningen tar med: ämnet (de flesta lyssnar på musik genom strömningstjänster för en månadsavgift), fördelarna (musiken är tillgänglig för alla, okända artister kan nå ut), kritiken (artisterna får mycket lite betalt per lyssning) och läget nu (nya sätt att fördela pengarna diskuteras). Sångerskan och tröjorna ska inte vara med. Egna ord, inga egna åsikter.",
          true,
          {
            say: "Jag tar en sak ur varje stycke. Ämnet: de flesta lyssnar genom strömningstjänster. Fördelen: musiken är tillgänglig för alla, och okända artister kan nå ut. Kritiken: artisterna får väldigt lite betalt. Läget nu: man diskuterar nya sätt att fördela pengarna. Sångerskan är ett exempel, så henne stryker jag.",
            points: [
              { label: "Ämnet", highlight: "lyssnar de flesta på musik genom strömningstjänster" },
              { label: "Fördelen", highlight: "tillgänglig för alla" },
              { label: "Kritiken", highlight: "många artister är missnöjda" },
              { label: "Läget nu", highlight: "nya sätt att fördela pengarna" },
            ],
          },
          corePick([
            { phrase: "lyssnar de flesta på musik genom strömningstjänster", kind: "Ämnet" },
            { phrase: "För en fast månadsavgift", kind: "Ämnet" },
            { phrase: "musiken har blivit tillgänglig för alla", kind: "Fördelen" },
            { phrase: "många artister är missnöjda", kind: "Kritiken" },
            { phrase: "Varje lyssning ger bara en mycket liten summa", kind: "Kritiken" },
            { phrase: "nya sätt att fördela pengarna", kind: "Läget nu" },
          ]),
        ),
      ],
      // Ur minnet: mellan raderna från del 2, utan stöd
      flashback: {
        kind: "choice",
        category: "mellan_raderna",
        prompt: "Vad kan man förstå av att sångerskan tjänade mer på tröjor än på ett års strömning?",
        options: [
          { id: "A", text: "Att hon säljer väldigt dyra tröjor.", isCorrect: false },
          { id: "B", text: "Att betalningen från strömningen är mycket låg.", isCorrect: true },
          { id: "C", text: "Att ingen lyssnar på hennes musik.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Exemplet finns där för att visa hur lite strömningen ger. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Exemplet kommer direkt efter att texten säger att varje lyssning ger en mycket liten summa. Det visar hur lite strömningen ger. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: texttyp från del 1, utan stöd
      flashback2: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten?",
        options: [
          { id: "A", text: "Informera om hur strömning fungerar och vad olika sidor tycker.", isCorrect: true },
          { id: "B", text: "Få läsaren att sluta strömma musik.", isCorrect: false },
          { id: "C", text: "Berätta om en sångerskas liv.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Texten informerar. Den kräver ingenting av läsaren. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten informerar om fördelarna och kritiken. Den kräver ingenting av läsaren. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står hur mycket en lyssning ger.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står hur mycket en lyssning ger.",
        need: 1,
        items: [{ phrase: "Varje lyssning ger bara en mycket liten summa", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Lyssnarna betalar för mycket för musiken.", right: false },
          { text: "En artist med få lyssnare får nästan ingenting.", right: true },
          { text: "Alla artister tjänar lika mycket.", right: false },
        ],
        done: {
          board: "Två strategier i en uppgift.",
          say: "Du gjorde två saker. Först letade du på raderna, sedan tolkade du mellan raderna. Ofta behövs båda i samma fråga.",
        },
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren", "analytikern"],
        questions: [
          { text: "Vad får man för sin månadsavgift?", reader: "detektiven" },
          { text: "Varför berättar texten om sångerskan och tröjorna?", reader: "pusslaren" },
          { text: "Vad är det viktigaste i texten, sagt med två meningar?", reader: "analytikern" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Hög volym i hörlurarna",
          source: "Informerande artikel",
          paragraphs: [
            "Många unga lyssnar på musik i hörlurar flera timmar om dagen. Ofta är volymen högre än de själva tror.",
            "Läkare varnar för att starkt ljud under lång tid kan skada hörseln för alltid. Skadan kommer smygande och märks ofta först efter flera år.",
            "Andra menar att riskerna överdrivs, eftersom de flesta mobiler varnar när volymen blir för hög. På en skola i Skåne mätte en klass ljudet i sina lurar och blev förvånade över resultatet.",
            "Experter råder därför unga att sänka volymen och ta pauser i lyssnandet.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "sammanfatta",
            prompt: "Edda säger: En hörselskada går alltid över. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: en hörselskada går alltid över. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "skada hörseln för alltid", kind: "Beviset" }],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Starkt ljud kan skada hörseln för alltid." },
          },
          summaryTask(
            "Sammanfattningen tar med: ämnet (många unga lyssnar länge i hörlurar, ofta på hög volym), varningen (starkt ljud under lång tid kan skada hörseln för alltid), invändningen (andra menar att riskerna överdrivs, mobilerna varnar) och rådet (sänk volymen och ta pauser). Detaljen om klassen i Skåne ska inte vara med. Egna ord, inga egna åsikter.",
            true,
          ),
        ],
      },
      recallText: {
        title: "När datorn gör låten",
        source: "Informerande artikel",
        layout: { 4: "underrubrik", 6: "underrubrik", 8: "underrubrik" },
        paragraphs: [
          "Med hjälp av AI kan vem som helst göra en färdig låt på några minuter. Man skriver in vad låten ska handla om, och programmet skapar både melodi, text och sång.",
          "De som är positiva menar att tekniken låter fler människor skapa musik, även de som inte kan spela något instrument. Musiker kan också använda den för att pröva idéer snabbt.",
          "Kritikerna är oroliga för att programmen har tränats på andra artisters musik utan att artisterna har fått betalt. De befarar också att musiker får färre uppdrag när företag kan beställa musik av en dator.",
          "En tonåring i Umeå gjorde en låt med AI som fick tusentals lyssningar innan någon förstod hur den hade kommit till.",
        ],
        level2: [
          "Svårt att höra skillnad",
          "När lyssnare har fått gissa har många haft svårt att avgöra om en låt är gjord av en människa eller av ett program.",
        ],
        level3: [
          "Vem äger låten?",
          "Lagarna har inte hunnit med. Det är oklart vem som äger en låt som ett program har gjort, och om artister kan säga nej till att deras musik används för att träna programmen. I flera länder pågår rättsprocesser som kan komma att avgöra frågan.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Märkning och gammal oro",
          "Några strömningstjänster har börjat märka musik som är gjord med AI, så att lyssnaren själv kan välja. Men gränsen är svår att dra. Nästan all musik görs i dag med hjälp av datorer, och många artister använder program som rättar till sången eller föreslår ackord. Frågan är hur mycket hjälp som ska räknas.",
          "Liknande oro har funnits förr. När trummaskinen kom trodde många att trummisarna skulle bli utan arbete, och när musiken började spelas in var man rädd att ingen längre skulle gå på konsert. Så blev det inte. Men den här gången kan förändringen gå fortare, eftersom programmen kan göra en hel låt på egen hand.",
        ],
      },
      recall: [
        summaryTask(
          "Sammanfattningen tar med: ämnet (med AI kan vem som helst göra en färdig låt på några minuter), det positiva (fler kan skapa musik, musiker kan pröva idéer snabbt) och kritiken (programmen har tränats på andras musik utan betalning, musiker kan få färre uppdrag). Detaljen om tonåringen i Umeå ska inte vara med. Egna ord, inga egna åsikter.",
          false,
        ),
      ],
    },
  },

  // --------------------------------------------------------------------------
  // BEFÄSTA – strategin ur minnet
  // --------------------------------------------------------------------------
  strategyRecall: {
    kind: "free",
    category: "sammanfatta",
    prompt:
      "Svara ur minnet, utan text: Beskriv steg för steg hur du gör när du sammanfattar en text. Vad tar du med, och vad tar du bort?",
    criteria: ["Ämnet först", "Huvudpoängen i varje stycke", "Stryka detaljer"],
    rubric:
      "Eleven beskriver: ta reda på ämnet/huvudtanken, hitta huvudpoängen i varje stycke, stryka detaljer/exempel/citat, ta med båda sidor om det finns flera, skriva kort med egna ord och utan egna åsikter.",
    fallbackFeedback:
      "Ämne → huvudpoäng per stycke → stryk detaljer och exempel → båda sidor → egna ord, inga åsikter.",
  },
};
