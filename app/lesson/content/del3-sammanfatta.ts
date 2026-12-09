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
      source: "Informerande artikel",
      paragraphs: [
        "Allt fler skolor har infört mobilförbud under skoldagen. Mobilerna samlas in på morgonen och lämnas tillbaka när sista lektionen är slut.",
        "De som är för förbudet menar att eleverna blir mer koncentrerade och att det blir mer rörelse och samtal på rasterna. På en skola i Göteborg började eleverna spela pingis igen, fast bordet hade stått oanvänt i flera år.",
        "Kritikerna är oroliga för att skolan tar bort ett viktigt verktyg. Mobilen kan användas för att söka information, och vissa elever använder appar som stöd i skolarbetet.",
        "Forskningen om mobilförbud ger ännu inget entydigt svar. Vissa studier visar bättre resultat, andra visar ingen tydlig skillnad.",
      ],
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
      practiceText: {
        title: "Ska barn få tävla?",
        source: "Informerande artikel",
        predict: {
          options: [
            "Olika åsikter om barn och tävlingar",
            "Reglerna i en viss tävling",
            "Hur man vinner en tävling",
          ],
          right: 0,
        },
        paragraphs: [
          "I många idrotter får barn under tolv år inte tävla om placeringar. Ingen räknar mål i matcherna, och alla som deltar i en tävling får samma medalj.",
          "Tanken är att barn ska ha roligt och utvecklas i sin egen takt. Många barn slutar idrotta i tidiga tonåren, ofta för att kraven känns för höga.",
          "Men alla håller inte med. En del tränare och föräldrar menar att barn behöver lära sig att vinna och förlora. I en simklubb i Västerås har man ändå börjat skriva upp tiderna, på barnens egen begäran.",
          "Frågan om när tävlandet ska börja diskuteras fortfarande inom idrottsrörelsen.",
        ],
        level2: [
          "Idrottsrörelsens riktlinjer säger att barnidrott ska utgå från barnens perspektiv, men hur det ska tolkas skiljer sig mellan olika förbund.",
        ],
        level3: [
          "Några förbund har valt en mellanväg: resultat noteras, men inga tabeller eller rankningar publiceras förrän barnen är tretton år. Det ska ge barnen möjlighet att mäta sin egen utveckling utan att ständigt jämföras med andra.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
        paragraphs: [
          "Energidrycker har blivit populära bland unga som idrottar. Burkarna marknadsförs ofta med kända idrottsstjärnor och lovar mer energi och bättre prestationer.",
          "Men dryckerna innehåller ofta mycket koffein och socker. Läkare varnar för att stora mängder kan ge hjärtklappning, sömnproblem och oro, särskilt hos barn och unga.",
          "Flera butikskedjor har därför slutat sälja energidryck till personer under 15 år. Vissa tycker att det borde bli en lag, medan andra menar att det är föräldrarnas ansvar.",
          "En spelare i ett juniorlag i fotboll berättar att hela laget brukade dricka energidryck före matcherna, tills tränaren förbjöd det.",
        ],
        level2: [
          "Det finns inget som tyder på att energidryck gör unga till bättre idrottare. Vatten och vanlig mat räcker för de allra flesta.",
        ],
        level3: [
          "I några andra länder finns redan regler som begränsar försäljningen till unga. De som vill ha en svensk lag menar att butikernas frivilliga åtaganden inte räcker, eftersom drycken fortfarande går att köpa på nätet och på bensinstationer.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
      practiceText: {
        title: "Loot boxes – spel eller hasard?",
        source: "Informerande artikel",
        predict: {
          options: [
            "Hur man öppnar loot boxes snabbast",
            "En fråga där folk tycker olika om loot boxes",
            "Vilket spel som har de bästa lådorna",
          ],
          right: 1,
        },
        paragraphs: [
          "I många datorspel kan man köpa så kallade loot boxes, virtuella lådor med slumpmässigt innehåll. Man vet inte vad man får förrän man har betalat.",
          "Kritiker menar att loot boxes fungerar som hasardspel och att de kan lära unga att spela om pengar. Några länder har därför förbjudit eller begränsat dem.",
          "Spelföretagen svarar att lådorna är en frivillig del av spelet och att de ger pengar till fortsatt utveckling. Den mest populära lådan i ett fotbollsspel kan innehålla en sällsynt spelare med guldkant.",
          "I Sverige diskuteras det om det behövs nya regler, till exempel en åldersgräns.",
        ],
        level2: [
          "Forskare har sett ett samband mellan att köpa många loot boxes och att ha problem med spel om pengar, men det är oklart vad som är orsak och vad som är verkan.",
        ],
        level3: [
          "Frågan kompliceras av att lådorna ser olika ut i olika spel. I vissa kan innehållet säljas vidare för riktiga pengar, i andra stannar det inne i spelet. Därför är det svårt att dra en gemensam gräns för vad som ska räknas som hasard.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
        paragraphs: [
          "Många svenska ungdomar säger att de har lärt sig mycket engelska genom att spela datorspel. I spelen läser man instruktioner, lyssnar på dialog och pratar med spelare från andra länder.",
          "Forskare har sett att unga som spelar mycket på engelska ofta har ett större ordförråd än andra. Särskilt spel där man måste samarbeta och prata med varandra verkar ge effekt.",
          "Samtidigt varnar lärare för att spelengelskan kan bli ensidig. Man lär sig ord som 'respawn' och 'loot', men inte alltid det språk som behövs för att skriva en uppsats.",
          "En niondeklassare berättar att hon lärde sig ordet 'ambush' innan hon visste vad det hette på svenska.",
        ],
        level2: [
          "Effekten verkar vara störst för elever som spelar tillsammans med andra och måste uttrycka sig, inte för dem som bara klickar sig igenom menyer.",
        ],
        level3: [
          "Vissa forskare menar att skolan borde ta tillvara elevernas fritidsengelska, till exempel genom att låta dem jämföra spelspråk med formellt språk. Andra påpekar att alla elever inte spelar och att undervisningen då riskerar att gynna dem som redan har ett försprång.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
      practiceText: {
        title: "Stadsträdens hemliga jobb",
        source: "Informerande artikel",
        expressions: [
          { phrase: "hemliga jobb", meaning: "nytta som man inte tänker på" },
          { phrase: "har det tufft", meaning: "har det svårt" },
        ],
        paragraphs: [
          "Träd i städer gör mer än att se fina ut. De ger skugga och kan sänka temperaturen på en gata med flera grader en varm sommardag.",
          "Träden tar också upp regnvatten, vilket minskar risken för översvämningar när det regnar kraftigt. Dessutom visar studier att människor som har grönska nära hemmet ofta mår bättre.",
          "Men stadsträd har det tufft. Rötterna får lite plats, och vägsalt och avgaser skadar dem. Utanför stadshuset i en mellansvensk stad står en lind som är över 200 år gammal.",
          "Därför planerar många kommuner att plantera fler träd och ge dem bättre växtplatser.",
        ],
        level2: [
          "Ett stort träd kan ta hand om hundratals liter vatten under ett enda kraftigt regn.",
        ],
        level3: [
          "Det räcker dock inte att plantera nytt. Ett ungt träd ger bara en bråkdel av den nytta som ett gammalt träd med stor krona ger, och det tar årtionden innan det har vuxit ikapp. Att bevara de träd som redan finns är därför minst lika viktigt.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
        paragraphs: [
          "Varje år hamnar miljontals ton plast i världshaven. En stor del kommer från land, till exempel skräp som blåser iväg eller spolas ut via floder.",
          "Plasten bryts sakta ner till mikroplast, små bitar som fiskar och fåglar äter. Forskare undersöker nu hur mikroplasten påverkar djuren och oss människor som äter fisk.",
          "För att minska problemet har EU förbjudit vissa engångsartiklar i plast, som sugrör och bestick. Många menar ändå att det behövs mer, till exempel bättre återvinning i hela världen.",
          "På en strand på västkusten hittade en skolklass över 3 000 plastbitar på en enda förmiddag.",
        ],
        level2: [
          "Plast som flyter i havet kan färdas tusentals kilometer med havsströmmarna innan den sjunker eller spolas upp på en strand.",
        ],
        level3: [
          "Problemet är svårt att lösa eftersom det är globalt: plasten följer inga landsgränser, och länder med bristfällig avfallshantering saknar ofta resurser att bygga upp fungerande system. Därför efterlyser många forskare ett bindande internationellt avtal.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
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
