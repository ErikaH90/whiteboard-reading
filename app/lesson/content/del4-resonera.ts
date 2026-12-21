import { clarify, defend, motivate, review, stop } from "./strategier";
import type { FreeTask, PartDefinition } from "../types";

function reasoningTask(
  question: string,
  rubricEvidence: string,
  withSupport: boolean,
  hint?: FreeTask["hint"],
  remodel?: FreeTask["remodel"],
  build?: FreeTask["build"],
): FreeTask {
  return {
    kind: "free",
    category: "resonera",
    // När eleven bygger resonemanget bit för bit räcker frågan: bitarna visar vad som ska med
    prompt: build
      ? question
      : withSupport
      ? `${question} Ta ställning och stöd dig på texten. Resonera i minst två led (t.ex. 'eftersom' och 'vilket leder till'). Ta gärna upp andra sidan och sätt in det i ett större sammanhang.`
      : `${question} För ett utvecklat resonemang med stöd i texten. Koppla gärna till egna erfarenheter eller till samhället.`,
    placeholder: withSupport
      ? "Jag anser att ... I texten står det att ... Det betyder att ... eftersom ... vilket leder till ... Samtidigt ... I ett större sammanhang ..."
      : undefined,
    rubric: `Eleven tar ställning; använder belägg från texten (${rubricEvidence}); förklarar orsak och följd i minst två led med bindeord; väger gärna in motargument/andra sidan och sätter gärna in frågan i ett större sammanhang utanför texten.`,
    hint: withSupport ? hint : undefined,
    remodel: withSupport ? remodel : undefined,
    build: withSupport ? build : undefined,
    fallbackFeedback:
      "Kontrollera att du har: påstående → belägg ur texten → vad det betyder → orsak och följd (eftersom, vilket leder till) → andra sidan (samtidigt) → ett större sammanhang.",
  };
}

/** Eleven jämför delens återkallningstext med återkallningstexten i del 3. */
function compareTask(rubric: string): FreeTask {
  return {
    kind: "free",
    category: "resonera",
    prompt:
      "Jämför den här texten med texten du läste i förra delen (den finns under fliken Text 2). Vad har texterna gemensamt, och hur skiljer de sig åt? Använd något ur båda texterna.",
    criteria: ["En likhet", "En skillnad", "Stöd ur båda texterna"],
    rubric,
    fallbackFeedback: "Kontrollera att du har med en likhet, en skillnad och något ur båda texterna.",
  };
}

export const DEL4: PartDefinition = {
  part: 4,
  title: "Resonera med stöd i texten",
  goal: "Föra utvecklade och välutvecklade resonemang om en text: hitta, tolka, analysera och sätta in i ett sammanhang.",
  bridge:
    "Du kan redan hitta det viktigaste i en text. Nu använder du det som stöd när du resonerar, för det är så du visar att du har förstått.",
  exam: {
    say: "På nationella provet ger de längsta svaren flest poäng. Där ska du resonera och stödja dig på texten, och det är det du tränar nu.",
    short: "På provet: resonemangen ger flest poäng.",
  },

  // --------------------------------------------------------------------------
  // MODELLERING
  // --------------------------------------------------------------------------
  model: {
    text: {
      title: "Fyradagarsvecka i skolan?",
      theme: "Min text handlar om ett förslag som låter lockande: skola bara fyra dagar i veckan. Fundera på om du själv skulle vilja ha det så.",
      source: "Informerande artikel",
      paragraphs: [
        "I några länder har skolor testat att bara ha undervisning fyra dagar i veckan. Den femte dagen kan eleverna vila, träna eller göra läxor.",
        "Lärare på en av skolorna berättar att eleverna var piggare och att färre var sjuka. Men föräldrar som arbetar heltid fick svårt att ordna tillsyn för de yngsta barnen under den lediga dagen.",
        "Dessutom blir de fyra skoldagarna längre, eftersom eleverna ska hinna lika mycket. Vissa elever säger att de är helt slut när de kommer hem.",
      ],
    },
    // Edda resonerar i de fem stegen: hitta, förstå direkt och indirekt, tolka,
    // analysera och placera i kontext. Sist tar hon ställning.
    before: {
      kind: "think_aloud",
      category: "resonera",
      heading: "Innan jag läser",
      intro:
        "Innan jag läser förbereder jag mig, som jag alltid gör. Den här gången har jag en fråga att svara på, och den bestämmer hur jag läser.",
      thoughts: [
        {
          label: "Förutspå av titeln",
          text: "Jag läser titeln: Fyradagarsvecka i skolan? Titeln slutar med ett frågetecken. Då tror jag att texten visar både det som talar för och det som talar emot.",
          look: "title",
        },
        {
          label: "Vad vet jag redan?",
          text: "Vad vet jag redan? Jag vet hur trött man kan vara på fredagen, och att en ledig dag låter skönt. Men jag vet också att det man ska lära sig inte blir mindre. Det jag redan vet hjälper mig att förstå båda sidor.",
        },
        {
          label: "Läs frågan först",
          text: "Sedan läser jag frågan innan jag läser texten: Är fyradagarsvecka en bra idé för elever? Nu har jag ett mål. Jag läser noga där det står hur eleverna påverkas, och snabbare förbi resten.",
        },
      ],
      summary: "Innan jag läser: förutspå av titeln → tänk efter vad du redan vet → läs frågan och sätt ett mål.",
    },
    thinkAloud: {
      kind: "think_aloud",
      category: "resonera",
      intro:
        "Frågan är: 'Är fyradagarsvecka en bra idé för elever?' Nu visar jag hur jag bygger ett resonemang om texten, ett steg i taget.",
      thoughts: [
        {
          label: "Hitta stödet i texten",
          text: "Först hittar jag det i texten som har med frågan att göra. Lärarna berättar att eleverna var piggare och att färre var sjuka. Det är mitt belägg.",
          highlight: "eleverna var piggare och att färre var sjuka",
        },
        {
          label: "Rakt ut eller mellan raderna?",
          text: "Sedan frågar jag mig: står det rakt ut, eller mellan raderna? Att eleverna var piggare står rakt ut. Men att det beror på den lediga dagen står inte. Det får jag förstå själv.",
        },
        {
          label: "Tolka: vad betyder det?",
          text: "Nu tolkar jag belägget. Piggare elever och färre sjuka betyder att eleverna mår bättre när de får en extra dag att vila.",
        },
        {
          label: "Analysera: orsak och följd",
          text: "Nu analyserar jag. Varför är det så, och vad leder det till? Eftersom eleverna får vila orkar de mer på lektionerna, vilket kan leda till att de lär sig mer. Nu har jag en kedja i flera led.",
        },
        {
          label: "Analysera: andra sidan",
          text: "I analysen väger jag också in andra sidan. Samtidigt blir dagarna längre, och vissa elever är helt slut när de kommer hem.",
          highlight: "Vissa elever säger att de är helt slut när de kommer hem.",
        },
        {
          label: "Placera i ett sammanhang",
          text: "Sedan lyfter jag blicken från texten. Det här handlar inte bara om en skola. Det handlar om hur mycket vila unga behöver för att orka lära sig, och det gäller alla skolor.",
        },
        {
          label: "Granska belägget",
          text: "Innan jag bestämmer mig granskar jag belägget. Det är lärare på en av skolorna som berättar. Det är en enda skola, och det är vad lärarna har sett, inte en mätning. Då kan jag inte vara säker på att det gäller överallt. Därför skriver jag 'kan vara' och inte 'är'.",
          highlight: "Lärare på en av skolorna berättar",
        },
        {
          label: "Ta ställning",
          text: "Nu kan jag ta ställning: fyradagarsvecka kan vara bra för en del elever, men inte för alla. När jag skriver svaret börjar jag med det påståendet, och sedan visar jag hur jag kom fram till det.",
        },
      ],
      summary:
        "Hitta stödet → rakt ut eller mellan raderna → tolka → analysera (eftersom, vilket leder till, samtidigt) → placera i ett sammanhang → granska belägget → ta ställning.",
    },
    // Provteknik: poängen visar hur utförligt svaret ska vara
    exam: {
      kind: "think_aloud",
      category: "resonera",
      heading: "På provet: svara utförligt",
      intro:
        "På nationella provet står det hur många poäng en fråga ger. Poängen visar hur utförligt du ska svara.",
      thoughts: [
        {
          label: "Poängen styr längden",
          text: "En fråga som ger en eller två poäng vill oftast ha en sak ur texten. En fråga som ger fyra poäng vill ha ett resonemang i flera led.",
        },
        {
          label: "Ungefär en sak per poäng",
          text: "Jag tänker ungefär en sak per poäng: ett påstående, ett belägg, en förklaring och en följd. Då vet jag när svaret räcker.",
        },
        {
          label: "Läs om frågan sist",
          text: "När jag har skrivit läser jag frågan en gång till. Har jag svarat på det den frågar om, och på allt den frågar om?",
        },
      ],
      summary: "Svara utförligt: poängen styr längden → ungefär en sak per poäng → läs om frågan sist.",
    },
    // Tre elevexempel, ett på varje nivå på läskartan: bra start, på god väg
    // och du är där! Bakom dem ligger kunskapskravens enkelt, utvecklat och
    // välutvecklat resonemang. Eleven ser vad som skiljer nivåerna åt.
    example: {
      kind: "choice",
      category: "resonera",
      prompt: "Alla tre svaren är bra. Vilket har kommit ända fram?",
      // Edda säger uppgiften. På tavlan står bara frågan och svaren.
      say:
        "Frågan var: vilka nackdelar kan fyradagarsvecka ha? Tre elever har svarat, och alla tre svaren är bra. Ett är en bra start, ett är på god väg och ett har kommit ända fram. Läs dem. Vilket har kommit ända fram?",
      options: [
        {
          id: "A",
          text: "En nackdel är att skoldagarna blir längre. I texten står det att vissa elever är helt slut när de kommer hem.",
          isCorrect: false,
          level: { step: 1, name: "Bra start", why: "Hittar ett belägg i texten och säger vad det visar." },
        },
        {
          id: "B",
          text: "En nackdel är att skoldagarna blir längre, eftersom eleverna ska hinna lika mycket på fyra dagar. Det leder till att vissa elever är helt slut när de kommer hem, vilket kan göra det svårare att orka med läxor.",
          isCorrect: false,
          level: {
            step: 2,
            name: "På god väg",
            why: "Tolkar belägget och analyserar orsak och följd i flera led.",
          },
        },
        {
          id: "C",
          text: "En nackdel är att skoldagarna blir längre, eftersom eleverna ska hinna lika mycket på fyra dagar. Det leder till att vissa är helt slut när de kommer hem. Samtidigt var eleverna piggare och färre var sjuka. Frågan handlar alltså om mer än schemat: unga behöver både vila och ork, och det måste varje skola väga mot varandra.",
          isCorrect: true,
          level: {
            step: 3,
            name: "Du är där!",
            why: "Analyserar också andra sidan och sätter in frågan i ett större sammanhang.",
          },
        },
      ],
      correctFeedback:
        "Rätt! Svar A hittar ett belägg, och det är en bra start. Svar B förklarar också varför och vad det leder till. Då är det på god väg. Svar C väger dessutom in andra sidan och lyfter blicken från texten. Då är det där.",
      incorrectFeedback:
        "Svar C har kommit ända fram. Svar A hittar ett belägg, och det är en bra start. Svar B förklarar också varför och vad det leder till, och då är det på god väg. Svar C väger dessutom in andra sidan och lyfter blicken från texten.",
    },
  },

  // --------------------------------------------------------------------------
  // TRÄNA SJÄLV + ÅTERKALLA – per intresse
  // --------------------------------------------------------------------------
  themes: {
    sport: {
      thread: {
        practice: "Min text handlade om hur skolveckan ska se ut. Din handlar också om hur unga ska använda sin tid: satsa på en idrott eller prova flera.",
        recall: "Du läste nyss om hur tidigt barn ska satsa på en idrott. Nästa text handlar också om unga och rörelse: idrotten i skolan.",
      },
      clarify: clarify(
        "resonera",
        "belastas",
        ["belastas om och om igen"],
        [
          "får arbeta hårt och ta emot tryck",
          "får vila",
          "växer och blir större",
        ],
      ),
      pause: stop(
        "resonera",
        3,
        "Stanna och tänk: vilket skäl mot att satsa tidigt har texten gett hittills? Klicka på ett.",
        ["öka risken för förslitningsskador", "slutar dessutom innan de har fyllt femton"],
        "Det är inget skäl. Leta efter en mening som säger varför.",
        "Det är ett skäl för den ena sidan. Tänk efter innan du läser vidare: vad kan tala emot?",
      ),
      review: review(
        "resonera",
        "Edda säger: Den som vill bli elitidrottare måste hålla på med många idrotter. Det visar texten. Klicka på meningen hon bygger det på.",
        ["Studier av elitidrottare visar"],
        "Varför ska man vara försiktig med den slutsatsen?",
        [
          "”Många” är inte alla, och texten säger själv att man i vissa idrotter når toppen tidigt.",
          "Elitidrottare vet inte hur de själva tränade.",
          "Studier om idrott går inte att lita på.",
        ],
      ),
      defend: defend("resonera", "Det kan vara klokt att vänta med att välja idrott.", [
        "öka risken för förslitningsskador",
        "slutar dessutom innan de har fyllt femton",
        "höll på med flera olika idrotter som barn",
        "kunde välja sin huvudidrott senare",
      ]),
      motivate: motivate(
        "resonera",
        "Texten slutar med något som talar emot resten. Klicka på den meningen.",
        ["Samtidigt finns idrotter"],
        "Varför har skribenten tagit med det?",
        [
          "För att visa att frågan har flera sidor, så att läsaren kan tänka själv.",
          "För att skribenten ångrade det hen skrev först.",
          "För att gymnastik är den viktigaste idrotten.",
        ],
      ),
      practiceText: {
        title: "En idrott – eller många?",
        theme: "Texten handlar om ifall man ska satsa allt på en sak tidigt eller prova flera. Det gäller också annat än idrott, till exempel ett instrument eller ett skolämne.",
        know: {
          about: "att träna mycket",
          options: [
            "Den som tränar väldigt mycket kan bli skadad.",
            "En del barn håller på med flera idrotter.",
            "Vissa börjar med sin idrott när de är mycket små.",
          ],
        },
        questions: [
          { text: "Vad kan hända om man satsar på en enda idrott tidigt?", answer: "öka risken för förslitningsskador" },
          { text: "Hur gjorde de som blev elitidrottare?", answer: "höll på med flera olika idrotter som barn" },
          { text: "Finns det idrotter där man måste börja tidigt?", answer: "där man ofta når toppen tidigt" },
        ],
        source: "Populärvetenskaplig artikel",
        expressions: [
          { phrase: "når toppen", meaning: "blir en av de allra bästa" },
          { phrase: "satsar", meaning: "lägger mycket tid och kraft på något" },
        ],
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Ska barn satsa på en idrott eller prova flera? Forskare och tränare ger olika svar.",
          "Allt fler barn satsar tidigt på en enda idrott. Redan i tioårsåldern tränar en del fem dagar i veckan i samma sport, i hopp om att bli proffs.",
          "Men forskare varnar för att tidig specialisering kan öka risken för förslitningsskador, eftersom samma muskler och leder belastas om och om igen. Många som satsar hårt tidigt slutar dessutom innan de har fyllt femton, för att det har slutat vara roligt.",
          "Vad elitidrottarna gjorde",
          "Studier av elitidrottare visar att många av dem höll på med flera olika idrotter som barn. De fick en bred rörelseförmåga och kunde välja sin huvudidrott senare.",
          "Samtidigt finns idrotter, som gymnastik och konståkning, där man ofta når toppen tidigt. Där kan det vara svårt att vänta med att satsa.",
        ],
        level2: [
          "Trycket från föräldrarna",
          "Tränare berättar att trycket ofta kommer från föräldrar som är rädda att barnet ska halka efter.",
        ],
        level3: [
          "Förbundens råd",
          "Flera idrottsförbund rekommenderar nu att barn under tolv ska prova olika idrotter och att träningen ska utgå från lek snarare än resultat. Kritiker menar dock att rekommendationerna är svåra att följa när konkurrensen om platserna i de bästa lagen blir allt hårdare.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Vad är tidigt?",
          "Vad som räknas som tidigt är inte heller självklart. Forskare brukar skilja mellan att träna mycket och att bara träna en sak. Ett barn kan hålla på med sin favoritidrott flera gånger i veckan och ändå spela något annat på fritiden, och då är riskerna mindre än för den som har valt bort allt annat.",
          "Det finns också en ekonomisk sida. Den som satsar tidigt behöver ofta resa till läger och tävlingar och betala för extra träning, vilket alla familjer inte har råd med. Då kan tidig satsning göra att talanger sorteras efter föräldrarnas plånbok i stället för efter vad barnen själva vill och klarar.",
        ],
        glossary: [
          { term: "specialisering", meaning: "att satsa på bara en sak" },
          { term: "förslitningsskada", meaning: "skada som kommer av att samma rörelse görs väldigt många gånger" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "resonera",
          prompt:
            "Frågan är: 'Varför kan det vara riskabelt att satsa på en enda idrott för tidigt?' Vilket belägg ur texten stöder ett svar bäst?",
          options: [
            {
              id: "A",
              text: "I gymnastik och konståkning når man ofta toppen tidigt.",
              isCorrect: false,
            },
            {
              id: "B",
              text: "Samma muskler och leder belastas om och om igen, vilket kan ge förslitningsskador.",
              isCorrect: true,
            },
            { id: "C", text: "Vissa tioåringar tränar fem dagar i veckan.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Ett bra belägg svarar direkt på frågan. B förklarar varför det är riskabelt.",
          incorrectFeedback:
            "Rätt svar är B. A talar snarare FÖR att satsa tidigt, och C är ett faktum som inte förklarar någon risk.",
          hint: {
            text: "Ett belägg ska svara på 'varför riskabelt?'. Vilket alternativ handlar om en risk?",
            highlight: "förslitningsskador",
          },
        },
        // Edda har fel: hon missar att texten har en andra sida
        {
          kind: "click",
          category: "resonera",
          prompt: "Edda säger: Enligt texten är det alltid fel att satsa tidigt. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: enligt texten är det alltid fel att satsa tidigt. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "når toppen tidigt", kind: "Beviset" },
            { phrase: "svårt att vänta med att satsa", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter den andra sidan.",
          done: {
            board: "Du hittade andra sidan.",
            say: "Där fick du mig. Texten har en andra sida. Den som tar med andra sidan resonerar på en högre nivå.",
          },
        },
        reasoningTask(
          "Borde barn prova många idrotter i stället för att satsa på en?",
          "förslitningsskador, många slutar för att det inte är roligt, elitidrottare provade flera idrotter, undantag som gymnastik/konståkning",
          true,
          {
            text: "Börja med ditt påstående. Hämta sedan ett belägg, till exempel vad studier av elitidrottare visar, och förklara vad det leder till.",
            highlight: "många av dem höll på med flera olika idrotter som barn",
          },
          {
            say: "Jag väljer en sida, du får välja din egen. Påstående: barn bör prova flera idrotter. Belägg: många elitidrottare höll på med flera idrotter som barn. Förklaring: eftersom de fick en bred rörelseförmåga kunde de välja senare, vilket leder till att färre tröttnar. Andra sidan: i gymnastik når man toppen tidigt.",
            points: [
              { label: "Påstående: prova flera idrotter" },
              { label: "Belägg", highlight: "många av dem höll på med flera olika idrotter som barn" },
              { label: "Förklaring", highlight: "en bred rörelseförmåga" },
              { label: "Andra sidan", highlight: "där man ofta når toppen tidigt" },
            ],
          },
          {
            say: "Vi bygger svaret bit för bit. Först: vad tycker du?",
            miss: "Den meningen stöder inte ditt påstående. Leta efter något som talar för din sida.",
            sides: [
              {
                claim: "Barn bör prova många idrotter",
                evidence: ["förslitningsskador", "slutar dessutom innan de har fyllt femton", "flera olika idrotter som barn", "bred rörelseförmåga"],
                explain: [
                  { text: "Eftersom den som provar flera idrotter belastar kroppen på olika sätt och har roligt, fortsätter fler att idrotta.", right: true },
                  { text: "I texten står det att forskare varnar.", right: false },
                  { text: "Det är helt enkelt bäst så.", right: false },
                ],
              },
              {
                claim: "Barn bör få satsa på en idrott",
                evidence: ["når toppen tidigt", "svårt att vänta med att satsa"],
                explain: [
                  { text: "Eftersom man i vissa idrotter når toppen tidigt hinner den som väntar inte ikapp, vilket leder till att chansen går förlorad.", right: true },
                  { text: "I texten står det om gymnastik och konståkning.", right: false },
                  { text: "Alla barn vill ju bli proffs.", right: false },
                ],
              },
            ],
          },
        ),
      ],
      // Ur minnet: sammanfatta från del 3, utan stöd
      flashback: {
        kind: "choice",
        category: "sammanfatta",
        prompt: "Vilken mening sammanfattar texten bäst?",
        options: [
          { id: "A", text: "Barn som tränar fem dagar i veckan blir proffs.", isCorrect: false },
          { id: "B", text: "Tidig satsning på en idrott kan ge skador och göra att barn slutar, men i vissa idrotter är det svårt att vänta.", isCorrect: true },
          { id: "C", text: "Gymnastik och konståkning är idrotter där man når toppen tidigt.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Den har med ämnet och båda sidorna, utan detaljer. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Den bästa har med ämnet och båda sidorna. De andra fastnar i en detalj eller säger något texten inte säger. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: på raderna från del 2, utan stöd
      flashback2: {
        kind: "choice",
        category: "pa_raderna",
        prompt: "Vad kan tidig specialisering öka risken för, enligt forskarna?",
        options: [
          { id: "A", text: "Sömnproblem", isCorrect: false },
          { id: "B", text: "Sämre betyg", isCorrect: false },
          { id: "C", text: "Förslitningsskador", isCorrect: true },
        ],
        correctFeedback: "Rätt. Det står rakt ut i texten. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Det står rakt ut i texten: risken för förslitningsskador. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står vad elitidrottarna fick av att prova flera idrotter.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står vad elitidrottarna fick av att prova flera idrotter.",
        need: 1,
        items: [{ phrase: "bred rörelseförmåga", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Att prova många idrotter hindrar inte att man blir bäst.", right: true },
          { text: "Elitidrottare tränar mindre än andra.", right: false },
          { text: "Man måste välja idrott före tio års ålder.", right: false },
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
          { text: "Borde barn vänta med att välja idrott? Motivera.", reader: "analytikern" },
          { text: "Vilka idrotter nämns där man når toppen tidigt?", reader: "detektiven" },
          { text: "Är texten skriven för att informera eller påverka?", reader: "journalisten" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Betyg i idrott – rättvist?",
          source: "Informerande artikel",
          paragraphs: [
            "I ämnet idrott och hälsa får eleverna betyg, precis som i matematik och svenska. Betyget ska visa kunskaper, inte hur vältränad man är.",
            "De som försvarar betyget menar att ämnet tas på allvar och att eleverna lär sig om hälsa, säkerhet och rörelse.",
            "Kritiker menar att elever som idrottar på fritiden får ett försprång, och att betyget kan göra att ovana elever tycker ännu sämre om ämnet.",
            "Några lärare löser det genom att bedöma hur eleven utvecklas och förklarar sina val, inte vem som springer fortast.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "resonera",
            prompt: "Edda säger: Alla i texten vill ha kvar betyget som det är. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: alla i texten vill ha kvar betyget som det är. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "får ett försprång", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Kritikerna menar att betyget kan slå fel." },
          },
          reasoningTask(
            "Borde idrott och hälsa ha betyg?",
            "ämnet tas på allvar, eleverna lär sig om hälsa och säkerhet, elever som idrottar på fritiden får försprång, ovana elever kan tycka sämre om ämnet, lärare som bedömer utveckling",
            true,
            { text: "Börja med ditt påstående. Hämta sedan ett belägg, till exempel vad kritikerna säger, och förklara vad det leder till.", highlight: "får ett försprång" },
          ),
        ],
      },
      recallText: {
        title: "Mer idrott i skolan?",
        source: "Informerande artikel",
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Två idrottslektioner i veckan är för lite, menar forskare. Men mer idrott har ett pris.",
          "Högstadieelever har i dag ungefär två lektioner idrott och hälsa i veckan. Många forskare och läkare menar att det är för lite.",
          "Fysisk aktivitet stärker inte bara kroppen. Studier visar att elever som rör sig regelbundet ofta kan koncentrera sig bättre och lättare minns det de har lärt sig. Rörelse kan också minska stress och oro.",
          "Kritikernas invändningar",
          "Kritiker påpekar att fler idrottslektioner betyder att andra ämnen får mindre tid, om inte skoldagen blir längre. Dessutom är idrott det ämne som en del elever tycker minst om, särskilt de som inte är vana att röra sig.",
          "Några skolor har valt en annan väg: korta rörelsepauser under vanliga lektioner i stället för fler idrottslektioner.",
        ],
        level2: [
          "Lugnare efter lunch",
          "På en skola som har infört daglig rörelse berättar lärarna att det har blivit lugnare i klassrummen efter lunch.",
        ],
        level3: [
          "En fråga om jämlikhet",
          "Frågan handlar också om jämlikhet. För elever vars familjer inte har råd med föreningsidrott är skolan ibland det enda stället där de rör sig regelbundet. Om skolan drar ner på rörelsen är det därför de som redan rör sig minst som förlorar mest.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Tiden och lokalerna",
          "Vad eleverna gör på lektionerna spelar också roll. En del av lektionstiden går åt till ombyte, genomgångar och väntan, så den tid då alla faktiskt rör sig är kortare än schemat visar. Fler lektioner ger alltså inte automatiskt lika mycket mer rörelse.",
          "Dessutom är lokalerna en praktisk gräns. Många skolor delar idrottshall med andra skolor eller föreningar, och hallen är ofta fullbokad. Att bygga nytt tar flera år och kostar mycket. Det är en förklaring till att rörelsepauser i klassrummet och raster med aktiviteter har blivit vanligare än fler idrottslektioner.",
        ],
      },
      compare: { withPart: 3, task: compareTask("TEXT 1 handlar om mer idrott i skolan, TEXT 2 om energidryck och unga idrottare. Likhet (en räcker): båda handlar om ungas hälsa och idrott, båda visar två sidor av en fråga, i båda bestämmer vuxna (skolan, butikerna) över något som gäller unga. Skillnad (en räcker): text 1 handlar om att lägga till något som är bra (rörelse) medan text 2 handlar om att begränsa något som kan skada (energidryck); text 1 gäller skolans tid och ämnen, text 2 gäller försäljning och åldersgräns. Eleven hänvisar till något konkret ur båda texterna. Godta andra rimliga jämförelser som har stöd i texterna.") },
      recall: [
        reasoningTask(
          "Borde skolan ha mer idrott och hälsa?",
          "bättre koncentration och minne, minskad stress, andra ämnen får mindre tid, alla gillar inte idrott, rörelsepauser som alternativ",
          false,
        ),
      ],
    },

    gaming: {
      thread: {
        practice: "Min text handlade om hur skolveckan ska se ut. Din handlar också om ungas tid: hur mycket man ska få spela.",
        recall: "Du läste nyss om gränser för spelande. Nästa text handlar också om spel, men i klassrummet.",
      },
      clarify: clarify(
        "resonera",
        "blir lidande",
        ["blir lidande"],
        [
          "får det sämre",
          "blir roligare",
          "blir viktigare än spelandet",
        ],
      ),
      pause: stop(
        "resonera",
        3,
        "Stanna och tänk: vilket skäl för en gräns har texten gett hittills? Klicka på ett.",
        ["sömn, skola och träning blir lidande", "En gräns skulle enligt dem skydda unga"],
        "Det är inget skäl. Leta efter en mening som säger varför.",
        "Det är ett skäl för den ena sidan. Tänk efter innan du läser vidare: vad kan tala emot?",
      ),
      review: review(
        "resonera",
        "Edda säger: En gräns skyddar unga. Det står i texten, så det är sant. Klicka på meningen hon bygger det på.",
        ["En gräns skulle enligt dem skydda unga"],
        "Varför ska man vara försiktig med det påståendet?",
        [
          "Det är vad den ena sidan tycker. Texten säger inte att det är bevisat.",
          "Texten handlar egentligen om Kina.",
          "Unga behöver inget skydd.",
        ],
      ),
      defend: defend("resonera", "Det är inte säkert att en gräns skulle fungera.", [
        "tekniska spärrar är lätta att ta sig runt",
        "Forskare är oeniga",
        "det viktiga inte är antalet timmar",
      ]),
      motivate: motivate(
        "resonera",
        "Texten låter två sidor tala. Klicka på meningen där de som är emot börjar.",
        ["De som är emot menar"],
        "Varför låter skribenten båda sidor tala?",
        [
          "För att informera om debatten utan att själv ta ställning.",
          "För att skribenten inte kan bestämma sig.",
          "För att texten ska bli svårare att läsa.",
        ],
      ),
      practiceText: {
        title: "Ska staten begränsa spelandet?",
        theme: "Texten handlar om vem som ska bestämma över ungas fritid: de själva, föräldrarna eller staten. Tänk på en regel hemma som du tycker är rimlig, och en som du inte tycker är det.",
        know: {
          about: "regler för spelande",
          options: [
            "Många föräldrar har regler för hur länge man får spela.",
            "Det kan vara svårt att sluta mitt i ett spel.",
            "Man kan lära sig saker av att spela.",
          ],
        },
        questions: [
          { text: "Finns det något land som har sådana regler?", answer: "I Kina finns regler" },
          { text: "Varför vill en del ha en gräns?", answer: "En gräns skulle enligt dem skydda unga" },
          { text: "Vad säger forskarna?", answer: "Forskare är oeniga" },
        ],
        source: "Informerande artikel",
        expressions: [
          { phrase: "tränger undan", meaning: "tar plats från" },
          { phrase: "ta sig runt", meaning: "komma förbi" },
        ],
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Ska en lag bestämma hur länge unga får spela? Frågan delar både politiker och forskare.",
          "I Kina finns regler som begränsar hur många timmar i veckan unga får spela onlinespel. I Sverige har några debattörer föreslagit liknande gränser.",
          "De som är för menar att många unga spelar så mycket att sömn, skola och träning blir lidande. En gräns skulle enligt dem skydda unga, eftersom det är svårt att sluta själv när spelen är byggda för att man ska vilja fortsätta.",
          "Kritikernas invändningar",
          "De som är emot menar att det är föräldrarnas ansvar och inte statens. De påpekar också att spelande kan vara socialt och lärorikt, och att tekniska spärrar är lätta att ta sig runt.",
          "Forskare är oeniga om hur mycket spelande som är för mycket. Många menar att det viktiga inte är antalet timmar, utan om spelandet tränger undan annat.",
        ],
        level2: [
          "Spelföretagens egna pauser",
          "Spelföretagen har själva börjat införa funktioner som påminner spelare om att ta paus, men det är frivilligt att använda dem.",
        ],
        level3: [
          "Svårt att kontrollera",
          "En svårighet är att det är svårt att kontrollera vem som faktiskt sitter vid skärmen. I länder med strikta regler har det rapporterats att unga loggar in med vuxnas konton, vilket gör att regeln främst drabbar dem som följer den.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Gränser eller krav på spelen?",
          "Det finns också en fråga om vad en gräns säger till unga. De som är för menar att samhället redan sätter åldersgränser för sådant som anses riskabelt, till exempel alkohol och spel om pengar. De som är emot svarar att datorspel inte går att jämföra med det, och att en lag riskerar att peka ut ett vanligt fritidsintresse som något farligt.",
          "Några forskare föreslår en tredje väg: att ställa krav på spelen i stället för på spelarna. Det kan handla om att förbjuda funktioner som belönar den som loggar in varje dag eller som gör att man förlorar något om man slutar för kvällen. Då skulle ansvaret hamna hos företagen som bygger spelen.",
        ],
        glossary: [
          { term: "debattör", meaning: "person som deltar i en debatt och säger vad hen tycker" },
          { term: "spärr", meaning: "något som stoppar, t.ex. en tidsgräns i ett spel" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "resonera",
          prompt:
            "Frågan är: 'Varför kan det vara svårt för unga att begränsa spelandet själva?' Vilket belägg stöder ett svar bäst?",
          options: [
            {
              id: "A",
              text: "Spelen är byggda för att man ska vilja fortsätta spela.",
              isCorrect: true,
            },
            { id: "B", text: "Spelande kan vara socialt och lärorikt.", isCorrect: false },
            { id: "C", text: "I Kina finns regler för spelande.", isCorrect: false },
          ],
          correctFeedback: "Rätt! A förklarar direkt varför det är svårt att sluta.",
          incorrectFeedback:
            "Rätt svar är A. B är ett argument mot en gräns, och C är ett faktum som inte förklarar varför det är svårt.",
          hint: {
            text: "Vilket alternativ förklarar VARFÖR det är svårt att sluta?",
            highlight: "spelen är byggda för att man ska vilja fortsätta",
          },
        },
        // Edda har fel: hon missar att texten har en andra sida
        {
          kind: "click",
          category: "resonera",
          prompt: "Edda säger: Alla i texten vill ha en gräns för spelandet. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: alla i texten vill ha en gräns för spelandet. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "föräldrarnas ansvar", kind: "Beviset" },
            { phrase: "socialt och lärorikt", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter den andra sidan.",
          done: {
            board: "Du hittade andra sidan.",
            say: "Där fick du mig. Texten har en andra sida. Den som tar med andra sidan resonerar på en högre nivå.",
          },
        },
        reasoningTask(
          "Borde det finnas en lag som begränsar hur mycket unga får spela?",
          "sömn/skola/träning blir lidande, svårt att sluta, föräldrarnas ansvar, socialt och lärorikt, spärrar kringgås, forskare: det viktiga är om spelandet tränger undan annat",
          true,
          {
            text: "Forskarnas syn i sista stycket kan bli ett starkt belägg, oavsett vad du tycker. Förklara vad det leder till.",
            highlight: "det viktiga inte är antalet timmar",
          },
          {
            say: "Jag väljer en sida, du får välja din egen. Påstående: en lag behövs inte. Belägg: forskarna menar att det viktiga inte är antalet timmar. Förklaring: eftersom det avgörande är om spelandet tränger undan annat, träffar en timgräns fel, vilket leder till att den inte hjälper dem som behöver det. Andra sidan: det är svårt att sluta själv.",
            points: [
              { label: "Påstående: en lag behövs inte" },
              { label: "Belägg", highlight: "det viktiga inte är antalet timmar" },
              { label: "Förklaring", highlight: "om spelandet tränger undan annat" },
              { label: "Andra sidan", highlight: "det är svårt att sluta själv" },
            ],
          },
          {
            say: "Vi bygger svaret bit för bit. Först: vad tycker du?",
            miss: "Den meningen stöder inte ditt påstående. Leta efter något som talar för din sida.",
            sides: [
              {
                claim: "Det behövs en gräns",
                evidence: ["sömn, skola och träning blir lidande", "svårt att sluta själv"],
                explain: [
                  { text: "Eftersom spelen är byggda för att man ska fortsätta klarar många inte att sluta själva, vilket leder till att sömn och skola blir lidande.", right: true },
                  { text: "I texten står det att Kina har regler.", right: false },
                  { text: "Spel är dåligt, det vet alla.", right: false },
                ],
              },
              {
                claim: "Det behövs ingen gräns",
                evidence: ["föräldrarnas ansvar", "socialt och lärorikt", "det viktiga inte är antalet timmar"],
                explain: [
                  { text: "Eftersom det viktiga är om spelandet tränger undan annat träffar en timgräns fel, vilket leder till att den inte hjälper dem som behöver det.", right: true },
                  { text: "I texten står det att forskare är oeniga.", right: false },
                  { text: "Unga ska få bestämma själva, så är det bara.", right: false },
                ],
              },
            ],
          },
        ),
      ],
      // Ur minnet: sammanfatta från del 3, utan stöd
      flashback: {
        kind: "choice",
        category: "sammanfatta",
        prompt: "Vilken mening sammanfattar texten bäst?",
        options: [
          { id: "A", text: "Kina har regler för hur länge unga får spela.", isCorrect: false },
          { id: "B", text: "Unga spelar för mycket, och staten måste stoppa det.", isCorrect: false },
          { id: "C", text: "Det diskuteras om ungas spelande ska begränsas: vissa vill skydda unga, andra ser det som föräldrarnas ansvar.", isCorrect: true },
        ],
        correctFeedback: "Rätt. Den har med ämnet och båda sidorna, utan detaljer och utan egen åsikt. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Den bästa har med ämnet och båda sidorna. De andra fastnar i en detalj eller lägger till en egen åsikt. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: på raderna från del 2, utan stöd
      flashback2: {
        kind: "choice",
        category: "pa_raderna",
        prompt: "Vilket land har regler för hur länge unga får spela?",
        options: [
          { id: "A", text: "Kina", isCorrect: true },
          { id: "B", text: "Japan", isCorrect: false },
          { id: "C", text: "Tyskland", isCorrect: false },
        ],
        correctFeedback: "Rätt. Det står rakt ut i texten. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Det står rakt ut i texten: Kina. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står något om tekniska spärrar.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står något om tekniska spärrar.",
        need: 1,
        items: [{ phrase: "tekniska spärrar", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "En gräns kan bli svår att få att fungera.", right: true },
          { text: "Spärrar gör spelen roligare.", right: false },
          { text: "Alla unga följer reglerna.", right: false },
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
          { text: "Är texten skriven för att informera eller påverka?", reader: "journalisten" },
          { text: "Borde staten bestämma hur länge unga spelar? Motivera.", reader: "analytikern" },
          { text: "Vilket land har redan regler?", reader: "detektiven" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Ska åldersgränserna på spel bli lag?",
          source: "Informerande artikel",
          paragraphs: [
            "Datorspel har åldersmärkning, till exempel 12, 16 eller 18 år. Märkningen är en rekommendation och ingen lag.",
            "De som vill ha hårdare regler menar att vissa spel innehåller våld som yngre barn inte är redo för, och att föräldrar har svårt att hålla koll.",
            "De som är emot menar att barn mognar olika och att föräldrar känner sina barn bäst. De påpekar också att en regel är svår att kontrollera när spel köps på nätet.",
            "Många är i stället överens om att vuxna behöver veta mer om vad spelen innehåller.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "resonera",
            prompt: "Edda säger: Åldersmärkningen på spel är en lag. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: åldersmärkningen på spel är en lag. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "ingen lag", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Märkningen är en rekommendation och ingen lag." },
          },
          reasoningTask(
            "Borde åldersgränserna på spel bli lag?",
            "våld som yngre barn inte är redo för, föräldrar har svårt att hålla koll, barn mognar olika, föräldrar känner sina barn bäst, svårt att kontrollera köp på nätet",
            true,
            { text: "Börja med ditt påstående. Hämta sedan ett belägg från den sida du håller med, och förklara vad det leder till.", highlight: "barn mognar olika" },
          ),
        ],
      },
      recallText: {
        title: "Datorspel på lektionerna",
        source: "Informerande artikel",
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Spel har flyttat in i klassrummet. Lärare och forskare är inte överens om vad eleverna lär sig.",
          "Allt fler lärare använder datorspel i undervisningen. I historia kan eleverna bygga upp en medeltida stad, och i matematik kan de lösa problem för att klara nya nivåer.",
          "De som är för menar att spel ökar motivationen, eftersom eleverna får direkt återkoppling och vill klara nästa utmaning. Elever som annars har svårt att komma igång kan plötsligt arbeta en hel lektion.",
          "Kritiken mot spelen",
          "Kritikerna invänder att spelen kan ta fokus från själva kunskapen. Eleverna kan bli duktiga på att vinna spelet utan att förstå det de ska lära sig. Dessutom tar spelen tid som kunde ha använts till läsning och skrivande.",
          "Lärare som använder spel säger att det fungerar bäst när man pratar om spelet efteråt och kopplar det till ämnet.",
        ],
        level2: [
          "Kostnaden",
          "Spelen kostar också pengar, och alla skolor har inte råd med licenser och datorer som klarar dem.",
        ],
        level3: [
          "Vad säger forskningen?",
          "Forskningen pekar åt olika håll. Vissa studier visar bättre resultat, men många är små och gjorda under kort tid. Det är därför svårt att veta om effekten håller i sig när det nya har lagt sig.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Olika spel, olika elever",
          "Vilken sorts spel det gäller har också betydelse. Spel som är gjorda för undervisning följer läroplanen men upplevs ibland som tråkiga av eleverna. Vanliga underhållningsspel engagerar mer, men då måste läraren själv hitta kopplingen till ämnet, vilket tar tid att förbereda.",
          "Det finns också en fråga om rättvisa i klassrummet. Elever som spelar mycket hemma kommer snabbt in i spelet, medan ovana elever först måste lära sig kontrollerna. Risken är då att lektionen mäter spelvana i stället för kunskap. Lärare som har prövat säger att arbete i par, där en van och en ovan elev spelar tillsammans, kan jämna ut skillnaden.",
        ],
      },
      compare: { withPart: 3, task: compareTask("TEXT 1 handlar om datorspel i undervisningen, TEXT 2 om att lära sig engelska av att spela. Likhet (en räcker): båda handlar om vad man kan lära sig av datorspel, båda tar upp både fördelar och invändningar, i båda uttalar sig lärare. Skillnad (en räcker): text 1 handlar om spel som läraren använder i skolan medan text 2 handlar om spelande på fritiden; text 1 säger att forskningen pekar åt olika håll medan text 2 beskriver en tydlig effekt på ordförrådet. Eleven hänvisar till något konkret ur båda texterna. Godta andra rimliga jämförelser som har stöd i texterna.") },
      recall: [
        reasoningTask(
          "Borde lärare använda mer datorspel i undervisningen?",
          "ökad motivation och direkt återkoppling, elever som har svårt att komma igång arbetar mer, fokus kan hamna på spelet i stället för kunskapen, tar tid från läsning och skrivande, fungerar bäst med efterföljande samtal",
          false,
        ),
      ],
    },

    natur: {
      thread: {
        practice: "Min text handlade om ett förslag med för- och nackdelar. Din handlar om ett annat sådant: att äta mindre kött för klimatets skull.",
        recall: "Du läste nyss om mat och klimat. Nästa text handlar också om klimatet: vindkraft i skogen.",
      },
      clarify: clarify(
        "resonera",
        "betande",
        ["betande djur", "Utan kor och får som betar"],
        [
          "som äter gräs ute på marken",
          "som sover utomhus",
          "som dricker mycket vatten",
        ],
      ),
      pause: stop(
        "resonera",
        3,
        "Stanna och tänk: vilket skäl för att äta mindre kött har texten gett hittills? Klicka på ett.",
        ["nötkött ger stora utsläpp", "Det skulle minska utsläppen"],
        "Det är inget skäl. Leta efter en mening som säger varför.",
        "Det är ett skäl för den ena sidan. Tänk efter innan du läser vidare: vad kan tala emot?",
      ),
      review: review(
        "resonera",
        "Edda säger: Att äta mindre kött är bra för hälsan. Det är säkert, för det står i texten. Klicka på meningen hon bygger det på.",
        ["samtidigt kunna vara bra för hälsan"],
        "Varför ska man vara försiktig med det påståendet?",
        [
          "Det står ”kunna vara”. Texten säger att det är möjligt, inte att det är säkert.",
          "Forskare vet ingenting om mat.",
          "Texten handlar bara om kor.",
        ],
      ),
      defend: defend("resonera", "Det går att äta kött och ändå tänka på klimatet.", [
        "mindre men bättre kött",
      ]),
      motivate: motivate(
        "resonera",
        "Texten vänder med ordet ”Men”. Klicka på den meningen.",
        ["Men i Sverige bidrar betande djur"],
        "Varför har skribenten lagt en vändning där?",
        [
          "För att visa att det enkla svaret inte räcker: något talar för köttet också.",
          "För att börja på en helt ny text.",
          "För att säga att forskarna har fel.",
        ],
      ),
      practiceText: {
        title: "Mindre kött för klimatets skull?",
        theme: "Texten handlar om hur maten vi äter påverkar klimatet. Du behöver inte kunna något om jordbruk. Fundera på vad som avgör vad du själv äter.",
        know: {
          about: "mat och klimat",
          options: [
            "Det vi äter påverkar klimatet.",
            "Kor äter gräs.",
            "Bönor och linser kan ersätta kött.",
          ],
        },
        questions: [
          { text: "Varför är kött dåligt för klimatet?", answer: "nötkött ger stora utsläpp av växthusgaser" },
          { text: "Vad kan man äta i stället?", answer: "mer baljväxter" },
          { text: "Finns det något som talar för köttet?", answer: "de håller landskapet öppet" },
        ],
        source: "Informerande artikel",
        expressions: [
          { phrase: "het fråga", meaning: "något som många diskuterar just nu" },
          { phrase: "mellanväg", meaning: "en lösning mitt emellan två sidor" },
          { phrase: "håller landskapet öppet", meaning: "hindrar att ängarna växer igen" },
        ],
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Köttet vi äter påverkar klimatet. Men frågan om vad vi ska äta har fler sidor.",
          "Matens klimatpåverkan har blivit en het fråga. Särskilt nötkött ger stora utsläpp av växthusgaser, bland annat eftersom kor bildar metan när de idisslar.",
          "Därför föreslår många forskare att vi i rika länder ska äta mindre kött och mer baljväxter, som bönor och linser. Det skulle minska utsläppen och samtidigt kunna vara bra för hälsan.",
          "Betande djur gör nytta",
          "Men i Sverige bidrar betande djur också med något viktigt: de håller landskapet öppet. Utan kor och får som betar växer många ängar igen, och växter och insekter som lever där försvinner.",
          "Många experter landar därför i en mellanväg: mindre men bättre kött, gärna från djur som betar på naturbetesmarker.",
        ],
        level2: [
          "Vegetariska dagar i skolan",
          "I skolmatsalarna har flera kommuner infört en eller flera vegetariska dagar i veckan.",
        ],
        level3: [
          "Rättvisa och tradition",
          "Frågan handlar också om rättvisa och tradition. Lantbrukare som har levt på djurhållning i generationer känner sig ibland utpekade i debatten, medan unga klimataktivister menar att förändringen går alldeles för långsamt.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Vad ersätter köttet?",
          "Hur stor skillnaden blir beror också på vad köttet ersätts med. Bönor, ärtor och linser som odlas i Sverige ger små utsläpp. Om köttet i stället byts mot mat som har fraktats långt med flyg eller odlats i uppvärmda växthus blir vinsten mindre. Forskare brukar därför säga att man måste se till hela måltiden.",
          "Det handlar också om hur mycket som slängs. En stor del av den mat som produceras äts aldrig upp, och då har utsläppen skett helt i onödan. Flera forskare menar att mindre matsvinn och mindre kött tillsammans ger större effekt än var och en av åtgärderna för sig.",
        ],
        glossary: [
          { term: "idissla", meaning: "när kor tuggar maten en gång till" },
          { term: "baljväxter", meaning: "bönor, ärter och linser" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "resonera",
          prompt:
            "Frågan är: 'Varför kan det vara bra för naturen att det finns kor i Sverige?' Vilket belägg stöder ett svar bäst?",
          options: [
            { id: "A", text: "Kor bildar metan när de idisslar.", isCorrect: false },
            {
              id: "B",
              text: "Betande djur håller landskapet öppet, så att ängarnas växter och insekter finns kvar.",
              isCorrect: true,
            },
            { id: "C", text: "Bönor och linser kan vara bra för hälsan.", isCorrect: false },
          ],
          correctFeedback: "Rätt! B svarar direkt på frågan om varför kor kan vara bra för naturen.",
          incorrectFeedback:
            "Rätt svar är B. A är en nackdel med kor, och C handlar inte om kor alls.",
          hint: {
            text: "Vilket alternativ handlar om något POSITIVT som korna gör för naturen?",
            highlight: "de håller landskapet öppet",
          },
        },
        // Edda har fel: hon missar att texten har en andra sida
        {
          kind: "click",
          category: "resonera",
          prompt: "Edda säger: Enligt texten gör betande djur bara skada. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: enligt texten gör betande djur bara skada. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "de håller landskapet öppet", kind: "Beviset" },
            { phrase: "växer många ängar igen", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter den andra sidan.",
          done: {
            board: "Du hittade andra sidan.",
            say: "Där fick du mig. Texten har en andra sida. Den som tar med andra sidan resonerar på en högre nivå.",
          },
        },
        reasoningTask(
          "Borde vi äta mindre kött?",
          "nötkött ger stora utsläpp/metan, baljväxter minskar utsläppen och är bra för hälsan, betande djur håller landskapet öppet och skyddar ängarnas arter, mellanvägen mindre men bättre kött",
          true,
          {
            text: "Texten ger argument åt båda hållen: utsläpp och hälsa, men också öppna landskap. Välj sida, hämta ett belägg och förklara vad det leder till.",
            highlight: "mindre men bättre kött",
          },
          {
            say: "Jag väljer en sida, du får välja din egen. Påstående: vi bör äta mindre kött, men inte sluta helt. Belägg: nötkött ger stora utsläpp. Förklaring: eftersom kor bildar metan leder mindre kött till lägre utsläpp. Andra sidan: betande djur håller landskapet öppet, så mellanvägen är mindre men bättre kött.",
            points: [
              { label: "Påstående: mindre kött, inte inget" },
              { label: "Belägg", highlight: "nötkött ger stora utsläpp av växthusgaser" },
              { label: "Förklaring", highlight: "kor bildar metan" },
              { label: "Andra sidan", highlight: "de håller landskapet öppet" },
            ],
          },
          {
            say: "Vi bygger svaret bit för bit. Först: vad tycker du?",
            miss: "Den meningen stöder inte ditt påstående. Leta efter något som talar för din sida.",
            sides: [
              {
                claim: "Vi bör äta mindre kött",
                evidence: ["stora utsläpp av växthusgaser", "minska utsläppen", "mindre men bättre kött"],
                explain: [
                  { text: "Eftersom kor bildar metan ger mindre nötkött lägre utsläpp, vilket leder till att klimatet påverkas mindre.", right: true },
                  { text: "I texten står det att maten är en het fråga.", right: false },
                  { text: "Kött är dåligt, så är det bara.", right: false },
                ],
              },
              {
                claim: "Betande djur behövs",
                evidence: ["de håller landskapet öppet", "växer många ängar igen", "mindre men bättre kött"],
                explain: [
                  { text: "Eftersom ängarna växer igen utan djur som betar försvinner växter och insekter, vilket leder till en fattigare natur.", right: true },
                  { text: "I texten står det att kor och får betar.", right: false },
                  { text: "Kött är gott, och det räcker som skäl.", right: false },
                ],
              },
            ],
          },
        ),
      ],
      // Ur minnet: sammanfatta från del 3, utan stöd
      flashback: {
        kind: "choice",
        category: "sammanfatta",
        prompt: "Vilken mening sammanfattar texten bäst?",
        options: [
          { id: "A", text: "Mindre kött minskar utsläppen, men betande djur håller landskapet öppet, så många föreslår mindre men bättre kött.", isCorrect: true },
          { id: "B", text: "Kor bildar metan när de idisslar.", isCorrect: false },
          { id: "C", text: "Alla borde sluta äta kött för klimatets skull.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Den har med ämnet, båda sidorna och mellanvägen, utan detaljer. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Den bästa har med ämnet, båda sidorna och mellanvägen. De andra fastnar i en detalj eller lägger till en egen åsikt. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: på raderna från del 2, utan stöd
      flashback2: {
        kind: "choice",
        category: "pa_raderna",
        prompt: "Vad föreslår många forskare att vi ska äta mer av?",
        options: [
          { id: "A", text: "Fisk", isCorrect: false },
          { id: "B", text: "Baljväxter", isCorrect: true },
          { id: "C", text: "Kyckling", isCorrect: false },
        ],
        correctFeedback: "Rätt. Det står rakt ut i texten. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Det står rakt ut i texten: baljväxter, som bönor och linser. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står vad som händer utan betande djur.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står vad som händer utan betande djur.",
        need: 1,
        items: [{ phrase: "växer många ängar igen", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Betande djur är viktiga för växter och insekter.", right: true },
          { text: "Ängarna mår bäst utan djur.", right: false },
          { text: "Kor och får äter upp insekterna.", right: false },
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
          { text: "Vad bildar kor när de idisslar?", reader: "detektiven" },
          { text: "Är texten skriven för att informera eller påverka?", reader: "journalisten" },
          { text: "Borde skolan ha köttfria dagar? Motivera.", reader: "analytikern" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Ska allemansrätten begränsas?",
          source: "Informerande artikel",
          paragraphs: [
            "I Sverige får alla vistas i naturen, även på mark som någon annan äger. Det kallas allemansrätten.",
            "Den gör att alla kan plocka bär, tälta en natt och vandra fritt, oavsett om man äger mark eller inte.",
            "Men på populära platser sliter många besökare på naturen. Markägare berättar om skräp, eldar på fel ställen och störda djur.",
            "Vissa vill därför begränsa rätten på de mest besökta platserna, medan andra tycker att bättre information räcker.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "resonera",
            prompt: "Edda säger: I Sverige får man bara vara på sin egen mark. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: i Sverige får man bara vara på sin egen mark. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "mark som någon annan äger", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Alla får vistas i naturen, också på andras mark." },
          },
          reasoningTask(
            "Borde allemansrätten begränsas på de mest besökta platserna?",
            "alla kan plocka bär och tälta oavsett om man äger mark, besökare sliter på naturen, skräp och eldar på fel ställen, störda djur, bättre information som alternativ",
            true,
            { text: "Börja med ditt påstående. Hämta sedan ett belägg, till exempel vad markägarna berättar, och förklara vad det leder till.", highlight: "sliter många besökare på naturen" },
          ),
        ],
      },
      recallText: {
        title: "Vindkraft i skogen – för eller emot?",
        source: "Informerande artikel",
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Sverige behöver mer el, och vindkraften byggs ut. I skogen möter den både hopp och motstånd.",
          "För att klara klimatmålen behöver Sverige mer el från förnybara källor. Vindkraft är ett av de snabbaste sätten att få det, och många nya vindkraftverk planeras i skogsområden.",
          "De som är för menar att vindkraften behövs för att kunna ersätta fossila bränslen i till exempel transporter och industri. De påpekar också att verken ger jobb och intäkter till landsbygden.",
          "Oron för naturen",
          "Motståndarna oroar sig för naturen. Vägar och fundament splittrar skogen, och stora fåglar som örnar kan krocka med rotorbladen. Många som bor nära tycker också att ljudet och det blinkande ljuset stör.",
          "I flera kommuner har invånarna fått säga sitt, och svaren går isär.",
        ],
        level2: [
          "Kommunens veto",
          "Kommunerna har rätt att säga nej till vindkraft inom sitt område, något som kallas det kommunala vetot.",
        ],
        level3: [
          "Försök att minska konflikten",
          "Forskare försöker hitta lösningar som minskar konflikten, till exempel att stänga av verken när känsliga fåglar flyttar förbi eller att bygga där naturen redan är påverkad. Men varje kompromiss har ett pris, och frågan om vems intressen som väger tyngst kommer sannolikt att följa med länge.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Vinsten och väntan",
          "En annan fråga är vem som tjänar på verken. Elen används ofta långt bort, medan de som bor nära får leva med förändringen. Därför föreslås olika former av ersättning, till exempel att bygden får en del av intäkterna eller att boende kan bli delägare. Där sådana lösningar har prövats har motståndet ibland minskat.",
          "Tiden spelar också roll. Det kan ta många år från ansökan till färdigt vindkraftverk, eftersom tillstånd ska prövas och beslut kan överklagas. De som vill bygga tycker att processen är för långsam för klimatmålen. De som är emot menar att en noggrann prövning är det enda som skyddar naturen och de boende.",
        ],
      },
      compare: { withPart: 3, task: compareTask("TEXT 1 handlar om vindkraft i skogen, TEXT 2 om plast i havet. Likhet (en räcker): båda handlar om miljön, båda visar att lösningar är svåra och att människor tycker olika, båda tar upp vad samhället kan göra. Skillnad (en räcker): i text 2 är alla överens om att plasten är ett problem medan vindkraften i text 1 är en lösning som själv skapar konflikt; plasten är ett globalt problem medan vindkraften avgörs lokalt i kommunerna. Eleven hänvisar till något konkret ur båda texterna. Godta andra rimliga jämförelser som har stöd i texterna.") },
      recall: [
        reasoningTask(
          "Borde det byggas mer vindkraft i skogen?",
          "behövs för att ersätta fossila bränslen, jobb och intäkter till landsbygden, splittrad skog, fåglar krockar, ljud och blinkande ljus stör de som bor nära",
          false,
        ),
      ],
    },
    musik: {
      thread: {
        practice: "Min text handlade om ett förslag med för- och nackdelar. Din handlar om en annan fråga med skäl åt båda håll: musik i lurarna när man pluggar.",
        recall: "Du läste nyss om musik i lurarna. Nästa text handlar också om vem som får lyssna: priset på konsertbiljetter.",
      },
      clarify: clarify(
        "resonera",
        "fastnar",
        ["fastnar sämre i minnet"],
        [
          "stannar kvar",
          "försvinner direkt",
          "blir roligare",
        ],
      ),
      pause: stop(
        "resonera",
        3,
        "Stanna och tänk: vilket skäl för att få ha musik i lurarna har texten gett hittills? Klicka på ett.",
        ["musiken stänger ute prat", "blir lugnare och orkar arbeta längre"],
        "Det är inget skäl. Leta efter en mening som säger varför.",
        "Det är ett skäl för den ena sidan. Tänk efter innan du läser vidare: vad kan tala emot?",
      ),
      review: review(
        "resonera",
        "Edda säger: Musik gör att man orkar arbeta längre. Det är bevisat, för det står i texten. Klicka på meningen hon bygger det på.",
        ["Många elever berättar"],
        "Varför ska man vara försiktig med det påståendet?",
        [
          "Det är vad eleverna själva upplever. Texten säger inte att någon har mätt det.",
          "Elever ljuger alltid om hur de arbetar.",
          "Texten handlar inte om skolan.",
        ],
      ),
      defend: defend("resonera", "Det beror på vilken musik man lyssnar på.", [
        "Lugn musik utan sång stör mindre",
        "spela roll vilken musik det är",
      ]),
      motivate: motivate(
        "resonera",
        "Texten vänder med ordet ”Men”. Klicka på den meningen.",
        ["Men forskare har sett"],
        "Varför har skribenten lagt en vändning där?",
        [
          "För att visa att det eleverna upplever inte är hela bilden: forskningen pekar åt ett annat håll.",
          "För att börja på en helt ny text.",
          "För att säga att eleverna har fel om allt.",
        ],
      ),
      practiceText: {
        title: "Plugga med musik i lurarna?",
        theme: "Texten handlar om att ha musik i lurarna när man pluggar. Fundera på hur du själv gör när du ska koncentrera dig.",
        know: {
          about: "att plugga med musik",
          options: [
            "Många lyssnar på musik när de gör läxor.",
            "Det kan vara svårt att koncentrera sig när andra pratar.",
            "Vissa låtar har sång och andra har det inte.",
          ],
        },
        questions: [
          { text: "Varför vill elever ha musik i lurarna?", answer: "musiken stänger ute prat och andra ljud" },
          { text: "Vad säger forskarna?", answer: "musik med sång kan störa" },
          { text: "Spelar det någon roll vilken musik det är?", answer: "Lugn musik utan sång stör mindre" },
        ],
        source: "Informerande artikel",
        expressions: [
          { phrase: "stänger ute", meaning: "gör att man inte hör" },
          { phrase: "stå ut med", meaning: "orka med" },
        ],
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Många elever vill ha musik i lurarna när de arbetar. Forskare och lärare är inte överens om det är en bra idé.",
          "På många skolor får eleverna lyssna på musik i hörlurar när de arbetar själva. Andra skolor har förbjudit det helt.",
          "De som är för menar att musiken stänger ute prat och andra ljud i klassrummet. Många elever berättar att de blir lugnare och orkar arbeta längre, eftersom musiken gör tråkiga uppgifter lättare att stå ut med.",
          "Sången tar plats i huvudet",
          "Men forskare har sett att musik med sång kan störa när man läser eller skriver. Hjärnan försöker då följa två texter samtidigt, och det man läser fastnar sämre i minnet.",
          "Samtidigt verkar det spela roll vilken musik det är och vad man gör. Lugn musik utan sång stör mindre, särskilt när uppgiften är något man redan kan.",
        ],
        level2: [
          "Svårt för läraren att veta",
          "Lärare påpekar dessutom att det är svårt att veta om eleverna lyssnar på musik eller gör något annat i mobilen.",
        ],
        level3: [
          "Olika elever, olika behov",
          "Frågan handlar också om att elever är olika. För den som har svårt att koncentrera sig i ett stökigt klassrum kan lurarna vara det som gör att arbetet blir gjort, medan en annan elev mest blir distraherad. Några skolor låter därför läraren avgöra från fall till fall.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Vanan och tystnaden",
          "En del forskare menar att vanan spelar in. Den som alltid har musik på när hen arbetar kan till slut få svårt att arbeta utan. Det blir ett problem på prov, där lurar inte är tillåtna. De föreslår därför att elever också övar på att arbeta i tystnad, även om det känns ovant i början.",
          "Andra vänder på saken och frågar varför det är så stökigt att eleverna behöver stänga ute ljudet. Om klassrummet vore lugnare skulle färre behöva lurar, menar de. Musiken blir då en lösning på ett problem som egentligen handlar om arbetsmiljön i skolan, och den frågan går inte att lösa med hörlurar.",
        ],
        glossary: [
          { term: "förbjudit", meaning: "bestämt att man inte får" },
          { term: "störa", meaning: "göra det svårare att tänka eller arbeta" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "resonera",
          prompt:
            "Frågan är: 'Varför kan musik med sång göra det svårare att läsa?' Vilket belägg stöder ett svar bäst?",
          options: [
            { id: "A", text: "Musiken stänger ute prat i klassrummet.", isCorrect: false },
            { id: "B", text: "Andra skolor har förbjudit musik helt.", isCorrect: false },
            {
              id: "C",
              text: "Hjärnan försöker följa två texter samtidigt, så det man läser fastnar sämre i minnet.",
              isCorrect: true,
            },
          ],
          correctFeedback: "Rätt! C svarar direkt på frågan om varför sången stör.",
          incorrectFeedback:
            "Rätt svar är C. A är ett skäl för musiken, och B säger inget om varför den stör.",
          hint: {
            text: "Vilket alternativ förklarar vad som händer i huvudet när låten har text?",
            highlight: "Hjärnan försöker då följa två texter samtidigt",
          },
        },
        // Edda har fel: hon missar att texten har en andra sida
        {
          kind: "click",
          category: "resonera",
          prompt: "Edda säger: Enligt texten stör all musik lika mycket. Klicka på en mening som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: enligt texten stör all musik lika mycket. Hitta en mening som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "Lugn musik utan sång stör mindre", kind: "Beviset" },
            { phrase: "spela roll vilken musik det är", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter något om olika sorters musik.",
          done: {
            board: "Du hittade nyansen.",
            say: "Där fick du mig. Texten skiljer på olika sorters musik. Den som ser sådana nyanser resonerar på en högre nivå.",
          },
        },
        reasoningTask(
          "Borde elever få lyssna på musik i lurarna när de arbetar?",
          "musiken stänger ute prat och andra ljud, elever blir lugnare och orkar arbeta längre, musik med sång stör läsning och skrivande eftersom hjärnan följer två texter, lugn musik utan sång stör mindre",
          true,
          {
            text: "Texten ger skäl åt båda hållen: arbetsro, men också sämre minne. Välj sida, hämta ett belägg och förklara vad det leder till.",
            highlight: "Lugn musik utan sång stör mindre",
          },
          {
            say: "Jag väljer en sida, du får välja din egen. Påstående: elever bör få ha musik, men inte vilken musik som helst. Belägg: musiken stänger ute prat i klassrummet. Förklaring: eftersom det blir lugnare orkar man arbeta längre, vilket leder till att mer blir gjort. Andra sidan: musik med sång stör läsningen, så det bör vara lugn musik utan sång.",
            points: [
              { label: "Påstående: ja, men rätt musik" },
              { label: "Belägg", highlight: "musiken stänger ute prat och andra ljud" },
              { label: "Förklaring", highlight: "orkar arbeta längre" },
              { label: "Andra sidan", highlight: "musik med sång kan störa" },
            ],
          },
          {
            say: "Vi bygger svaret bit för bit. Först: vad tycker du?",
            miss: "Den meningen stöder inte ditt påstående. Leta efter något som talar för din sida.",
            sides: [
              {
                claim: "Elever bör få ha musik i lurarna",
                evidence: ["musiken stänger ute prat", "blir lugnare och orkar arbeta längre", "Lugn musik utan sång stör mindre"],
                explain: [
                  { text: "Eftersom musiken stänger ute ljudet i klassrummet blir eleven lugnare, vilket leder till att hen orkar arbeta längre.", right: true },
                  { text: "I texten står det att många skolor tillåter hörlurar.", right: false },
                  { text: "Musik är roligt, och det räcker som skäl.", right: false },
                ],
              },
              {
                claim: "Musiken stör mer än den hjälper",
                evidence: ["musik med sång kan störa", "följa två texter samtidigt"],
                explain: [
                  { text: "Eftersom hjärnan försöker följa både låttexten och det man läser fastnar mindre i minnet, vilket leder till att man lär sig sämre.", right: true },
                  { text: "I texten står det att forskare har undersökt saken.", right: false },
                  { text: "Musik hör inte hemma i skolan, så är det bara.", right: false },
                ],
              },
            ],
          },
        ),
      ],
      // Ur minnet: sammanfatta från del 3, utan stöd
      flashback: {
        kind: "choice",
        category: "sammanfatta",
        prompt: "Vilken mening sammanfattar texten bäst?",
        options: [
          { id: "A", text: "Hjärnan försöker följa två texter samtidigt.", isCorrect: false },
          { id: "B", text: "Musik i lurarna kan ge arbetsro, men musik med sång kan störa läsningen, så det beror på musiken och uppgiften.", isCorrect: true },
          { id: "C", text: "Alla skolor borde förbjuda hörlurar på lektionerna.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Den har med ämnet, båda sidorna och vad det beror på, utan detaljer. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Den bästa har med ämnet, båda sidorna och vad det beror på. De andra fastnar i en detalj eller lägger till en egen åsikt. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Ur minnet igen: på raderna från del 2, utan stöd
      flashback2: {
        kind: "choice",
        category: "pa_raderna",
        prompt: "Vilken musik stör mindre enligt texten?",
        options: [
          { id: "A", text: "Musik med svensk text", isCorrect: false },
          { id: "B", text: "Hög musik med snabbt tempo", isCorrect: false },
          { id: "C", text: "Lugn musik utan sång", isCorrect: true },
        ],
        correctFeedback: "Rätt. Det står rakt ut i texten. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Det står rakt ut i texten: lugn musik utan sång stör mindre. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Kombinera: först hitta på raderna, sedan tolka mellan raderna
      combo: {
        kind: "click",
        category: "mellan_raderna",
        prompt: "Klicka på meningen där det står vad hjärnan gör när man läser till musik med sång.",
        say: "Nu behöver du två strategier i samma uppgift. Först hittar du, sedan tolkar du. Klicka på meningen där det står vad hjärnan gör när man läser till musik med sång.",
        need: 1,
        items: [{ phrase: "följa två texter samtidigt", kind: "Hittat" }],
        miss: "Inte den meningen. Sökläs efter orden i frågan.",
        conclude: [
          { text: "Man läser bättre ju högre musiken är.", right: false },
          { text: "Det är låtens ord som stör, inte musiken i sig.", right: true },
          { text: "Hjärnan blir snabbare av musik.", right: false },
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
          { text: "Är texten skriven för att informera eller påverka?", reader: "journalisten" },
          { text: "Borde din skola tillåta lurar på lektionerna? Motivera.", reader: "analytikern" },
          { text: "Vilken musik stör mindre?", reader: "detektiven" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Ska barn tävla i sång på tv?",
          source: "Informerande artikel",
          paragraphs: [
            "I flera tv-program tävlar barn i sång inför en jury och en stor publik.",
            "De som är för menar att barnen får en chans att visa vad de kan, och att många växer av att stå på en scen.",
            "Men kritiker varnar för att det kan vara tungt för ett barn att bli bedömt inför hela landet. Den som åker ut kan få elaka kommentarer på nätet.",
            "Vissa vill därför ha en åldersgräns, medan andra tycker att det räcker att föräldrarna är med och bestämmer.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "resonera",
            prompt: "Edda säger: Barnen sjunger utan att någon tittar på. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: barnen sjunger utan att någon tittar på. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "en stor publik", kind: "Beviset" }],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Barnen sjunger inför en jury och en stor publik." },
          },
          reasoningTask(
            "Borde det finnas en åldersgräns för att tävla i sång på tv?",
            "barnen får en chans att visa vad de kan, många växer av att stå på scen, det kan vara tungt att bli bedömd inför hela landet, elaka kommentarer på nätet, föräldrarna kan vara med och bestämma",
            true,
            { text: "Börja med ditt påstående. Hämta sedan ett belägg, till exempel vad kritikerna varnar för, och förklara vad det leder till.", highlight: "bli bedömt inför hela landet" },
          ),
        ],
      },
      recallText: {
        title: "Dyra biljetter – vem får gå på konsert?",
        source: "Informerande artikel",
        layout: { 0: "ingress", 3: "underrubrik", 6: "underrubrik", 8: "underrubrik", 10: "underrubrik" },
        paragraphs: [
          "Biljetterna till de stora konserterna blir allt dyrare. Frågan är vem som ska få plats i publiken.",
          "Priset på konsertbiljetter har stigit kraftigt de senaste åren. Till de största artisterna kan en biljett kosta flera tusen kronor, och de bästa platserna går ofta till den som betalar mest.",
          "Arrangörerna försvarar priserna med att turnéerna har blivit dyrare. Scener, ljus och personal kostar mer än förr, och eftersom artisterna tjänar mindre på inspelad musik behöver de inkomsterna från konserterna.",
          "Unga fans blir utan",
          "Kritikerna menar att musiken håller på att bli något för dem som har råd. Unga fans, som ofta är de mest hängivna, har sällan pengarna. Dessutom köper en del upp biljetter bara för att sälja dem vidare till ett högre pris.",
          "Några artister har börjat sätta ett tak för priset eller spara en del av biljetterna till unga.",
        ],
        level2: [
          "Små scener kämpar",
          "Samtidigt har många mindre konsertlokaler svårt att få ekonomin att gå ihop, trots att biljetterna där är billiga.",
        ],
        level3: [
          "Regler mot att sälja vidare",
          "I flera länder diskuteras regler mot att biljetter säljs vidare med vinst. De som är för menar att det skulle hålla priserna nere, medan andra tror att handeln bara flyttar till platser som är svårare att kontrollera. Hittills har ingen lösning stoppat problemet helt.",
        ],
        // Nivå 4: steget mot provtextens längd
        level4: [
          "Priser som ändras och fans som väljer",
          "En nyare metod är att låta priset ändras efter hur många som vill köpa, ungefär som för flygresor. Arrangörerna menar att pengarna då hamnar hos artisten i stället för hos dem som säljer vidare. Många fans upplever det som orättvist, eftersom ingen vet vad biljetten kommer att kosta förrän man står i den digitala kön.",
          "Det finns också de som menar att publiken själv har makt. Så länge biljetterna säljer slut på några minuter finns det ingen anledning för arrangörerna att sänka priset. Om fler valde mindre konserter med mindre kända artister skulle både priserna och musiklivet se annorlunda ut. Men för den som har väntat i åratal på sin favorit är det ett svårt val.",
        ],
      },
      compare: { withPart: 3, task: compareTask("TEXT 1 handlar om dyra konsertbiljetter, TEXT 2 om låtar som görs med AI. Likhet (en räcker): båda handlar om hur musiken förändras i dag, båda visar att människor tycker olika, båda tar upp vem som tjänar eller förlorar pengar. Skillnad (en räcker): text 1 handlar om publiken och vad det kostar att lyssna medan text 2 handlar om hur musiken skapas; i text 1 har några artister redan gjort något åt saken medan lagarna i text 2 inte har hunnit med. Eleven hänvisar till något konkret ur båda texterna. Godta andra rimliga jämförelser som har stöd i texterna.") },
      recall: [
        reasoningTask(
          "Borde det finnas en gräns för vad en konsertbiljett får kosta?",
          "turnéerna har blivit dyrare, artisterna tjänar mindre på inspelad musik, unga fans har sällan råd, biljetter köps upp och säljs vidare dyrare, några artister sätter ett tak för priset eller sparar biljetter till unga",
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
    category: "resonera",
    prompt:
      "Svara ur minnet, utan text: Vilka steg tar du för att bygga ett utvecklat resonemang om en text? Ge också exempel på bindeord du kan använda.",
    criteria: ["Delarna i ett resonemang", "Bindeord"],
    rubric:
      "Eleven nämner de viktigaste stegen, med egna ord eller med lektionens: hitta stöd/belägg i texten, tolka eller förklara vad det betyder, analysera orsak och följd, och ta ställning (påstående). Gärna också andra sidan/motargument och att sätta in frågan i ett större sammanhang. Minst tre av stegen ska finnas med. Eleven ger också exempel på bindeord (eftersom, därför, vilket leder till, det innebär att, samtidigt, å andra sidan).",
    fallbackFeedback:
      "Hitta stödet → tolka → analysera (eftersom, vilket leder till, samtidigt) → sätt in i ett sammanhang → ta ställning.",
  },
};
