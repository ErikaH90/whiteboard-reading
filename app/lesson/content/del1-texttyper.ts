import { genre, motivate, review, stop } from "./strategier";
import type { FreeTask, PartDefinition } from "../types";

// Återkallning av texttyp – samma fråga oavsett intresse
const recallTexttyp: FreeTask = {
  kind: "free",
  category: "texttyp",
  prompt:
    "Vilken typ av sakprosatext är det här, och vad är syftet med den? Motivera med två drag från texten.",
  criteria: ["Rätt texttyp", "Syftet", "Två drag ur texten"],
  rubric:
    "Eleven identifierar rätt texttyp (nyhetsartikel = informera; debattartikel/insändare = påverka) och motiverar med två konkreta drag kopplade till texten. Drag i uppbyggnaden räknas lika mycket som drag i språket, till exempel rubrik, ingress som sammanfattar och underrubriker. Nyhetsartikel: neutral ton, fakta/siffror, det viktigaste först, citat från källa. Debattartikel/insändare: tes/krav, argument, värdeladdade ord, retoriska frågor, uppmaning, avsändare.",
  fallbackFeedback:
    "Tänk på: Vill texten informera neutralt eller påverka? Peka sedan på två konkreta drag i texten.",
};

/** Texttypsfrågan med stöd, för en text till när återkallningen inte höll. */
function bonusTexttyp(rubric: string): FreeTask {
  return {
    kind: "free",
    category: "texttyp",
    prompt: "Vilken typ av text är det här, och vad vill den? Visa det med två drag ur texten.",
    placeholder: "Det är en ... som vill ... Ett drag är ... Ett annat drag är ...",
    criteria: ["Rätt texttyp", "Syftet", "Två drag ur texten"],
    rubric,
    hint: { text: "Tar skribenten ställning, eller berättar texten bara vad som har hänt?" },
    fallbackFeedback: "Säg om texten vill informera eller påverka, och peka på två ställen som visar det.",
  };
}

export const DEL1: PartDefinition = {
  part: 1,
  title: "Texttypers särdrag",
  goal: "Känna igen vad en sakprosatext vill (informera eller påverka) och visa det med drag ur texten.",
  bridge:
    "I den här delen lär du dig se vad en text vill: informera eller påverka. Då vet du hur du ska läsa den.",
  exam: {
    say: "På nationella provet får du frågor om vad en text vill och hur du ser det. Därför börjar vi här.",
    short: "På provet: frågor om vad texten vill och hur det syns.",
  },

  // --------------------------------------------------------------------------
  // MODELLERING
  // --------------------------------------------------------------------------
  model: {
    text: {
      title: "Rädda fritidsgården!",
      source: "Insändare i lokaltidningen",
      paragraphs: [
        "Hur länge ska kommunen ignorera ungdomars behov av mötesplatser? Att stänga fritidsgården i centrum är ett svek mot ungas trygghet och hälsa.",
        "Fritidsgården är den enda platsen i stan där vi kan träffas utan att det kostar pengar. Utan den hamnar många av oss ensamma hemma eller ute på gatan.",
        "Vi kräver att beslutet rivs upp omgående så att alla har en meningsfull fritid!",
      ],
      signature: "/ Elevrådet på Centrumskolan",
    },
    thinkAloud: {
      kind: "think_aloud",
      category: "texttyp",
      intro:
        "Nu tänker jag högt och visar hur jag tar reda på vilken sorts text det här är. Följ med i texten till höger – jag markerar det jag lägger märke till.",
      thoughts: [
        {
          label: "Kolla avsändaren",
          text: "Först kollar jag var texten kommer ifrån. Det står 'Insändare', och elevrådet har skrivit under. Då vet jag redan att någon säger vad de tycker. Det är ingen neutral nyhet.",
          highlight: "/ Elevrådet på Centrumskolan",
        },
        {
          label: "Retorisk fråga",
          text: "Texten börjar med en fråga som inte väntar på något svar, en retorisk fråga. Den finns där för att väcka känslor hos mig som läser.",
          highlight: "Hur länge ska kommunen ignorera ungdomars behov av mötesplatser?",
        },
        {
          label: "Värdeladdat ord",
          text: "Ordet 'svek' är värdeladdat. En nyhetstext hade skrivit 'kommunen har beslutat att stänga', inte kallat det ett svek.",
          highlight: "svek",
        },
        {
          label: "Argument",
          text: "Här kommer ett argument: gården är gratis, och utan den blir unga ensamma. Ett argument är ett skäl som ska stödja åsikten.",
          highlight: "den enda platsen i stan där vi kan träffas utan att det kostar pengar",
        },
        {
          label: "Tesen och uppmaningen",
          text: "Till sist kommer 'Vi kräver...'. Det är tesen, alltså huvudåsikten, och den slutar med en uppmaning.",
          highlight: "Vi kräver att beslutet rivs upp omgående",
        },
        {
          label: "Granska: vem skriver?",
          text: "Innan jag är klar granskar jag texten. Det är elevrådet som skriver, och de vill ha kvar gården. Därför får jag bara höra deras sida. Varför vill kommunen stänga den? Det står inte. Så tänker jag varje gång en text vill påverka mig: vem skriver, och vad får jag inte veta?",
          look: "source",
        },
      ],
      summary:
        "Slutsats: Tes + argument + värdeladdade ord + uppmaning = en argumenterande text, här en insändare. Syftet är att påverka. En nyhetsartikel vill i stället informera och är neutral. Och en text som vill påverka visar bara sin egen sida.",
    },
    example: {
      kind: "choice",
      category: "texttyp",
      prompt: "Vilket svar visar bäst vilken texttyp det är?",
      // Edda säger uppgiften. På tavlan står bara frågan och svaren.
      say:
        "Två elever svarade på frågan: vilken texttyp är det, och hur vet du det? Läs båda svaren. Vilket visar bäst att eleven kan texttypens särdrag?",
      options: [
        {
          id: "A",
          text: "Det är en insändare för att skribenten verkar arg.",
          isCorrect: false,
        },
        {
          id: "B",
          text: "Det är en insändare. Skribenten driver en tes (\"Vi kräver att beslutet rivs upp\"), ger argument och använder värdeladdade ord som \"svek\".",
          isCorrect: true,
        },
      ],
      correctFeedback:
        "Rätt! Svar B säger vilken texttyp det är OCH bevisar det med konkreta drag ur texten: tes, argument och värdeladdade ord. Så ser ett starkt svar ut.",
      incorrectFeedback:
        "Svar B är starkare. Svar A gissar utifrån en känsla, medan svar B pekar på konkreta drag i texten: tes, argument och värdeladdade ord.",
    },
  },

  // --------------------------------------------------------------------------
  // TRÄNA SJÄLV + ÅTERKALLA – per intresse
  // --------------------------------------------------------------------------
  themes: {
    sport: {
      thread: {
        practice: "Min text handlade om vilka som får spela. Din handlar också om vem som får vara med: vad det kostar att idrotta.",
        recall: "Du läste nyss om vad idrott kostar. Nästa text handlar också om unga och idrott: om tjejer som spelar fotboll.",
      },
      // Eddas modelltext handlar om elevens eget intresse, så att ämnet fångar från första raden
      model: {
        text: {
          title: "Varför får bara de bästa spela?",
          source: "Insändare i lokaltidningen",
          image: { src: "/intressen/sport.jpg", alt: "En fotboll på en gräsplan.", caption: "Vem får spela, och vem får sitta på bänken?" },
          paragraphs: [
            "Hur kan en tioåring redan vara för dålig för sitt eget lag? I vår klubb sitter samma barn på bänken match efter match, medan de bästa spelar hela tiden. Det är orättvist.",
            "Den som aldrig får spela blir inte bättre. Till slut slutar hen, och då har laget en spelare mindre.",
            "Vi kräver att alla under tretton år får lika mycket speltid!",
          ],
          signature: "/ Tre spelare i F12-laget",
        },
        thinkAloud: {
          kind: "think_aloud",
          category: "texttyp",
          intro:
            "Nu tänker jag högt och visar hur jag tar reda på vilken sorts text det här är. Följ med i texten. Jag markerar det jag lägger märke till.",
          thoughts: [
            {
              label: "Kolla avsändaren",
              text: "Först kollar jag var texten kommer ifrån. Det står 'Insändare', och tre spelare i laget har skrivit under. Då vet jag redan att någon säger vad de tycker. Det är ingen neutral nyhet.",
              highlight: "/ Tre spelare i F12-laget",
            },
            {
              label: "Retorisk fråga",
              text: "Texten börjar med en fråga som inte väntar på något svar, en retorisk fråga. Den finns där för att väcka känslor hos mig som läser.",
              highlight: "Hur kan en tioåring redan vara för dålig för sitt eget lag?",
            },
            {
              label: "Värdeladdat ord",
              text: "Ordet 'orättvist' är värdeladdat. En nyhetstext hade skrivit 'speltiden är ojämnt fördelad' och låtit läsaren tycka själv.",
              highlight: "orättvist",
            },
            {
              label: "Argument",
              text: "Här kommer ett argument: den som aldrig får spela blir inte bättre. Ett argument är ett skäl som stöder åsikten.",
              highlight: "Den som aldrig får spela blir inte bättre.",
            },
            {
              label: "Tesen och uppmaningen",
              text: "Till sist kommer 'Vi kräver...'. Det är tesen, alltså huvudåsikten, och den slutar med en uppmaning.",
              highlight: "Vi kräver att alla under tretton år får lika mycket speltid",
            },
            {
              label: "Granska: vem skriver?",
              text: "Innan jag är klar granskar jag texten. Det är tre spelare som skriver, och de vill ha mer speltid. Därför får jag bara höra deras sida. Hur tänker tränaren? Det står inte. Så tänker jag varje gång en text vill påverka mig: vem skriver, och vad får jag inte veta?",
              look: "source",
            },
          ],
          summary:
            "Slutsats: Tes + argument + värdeladdade ord + uppmaning = en argumenterande text, här en insändare. Syftet är att påverka. En nyhetsartikel vill i stället informera och är neutral. Och en text som vill påverka visar bara sin egen sida.",
        },
        example: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilket svar visar bäst vilken texttyp det är?",
          say: "Två elever svarade på frågan: vilken texttyp är det, och hur vet du det? Läs båda svaren. Vilket visar bäst att eleven kan texttypens särdrag?",
          options: [
            { id: "A", text: "Det är en insändare för att skribenten verkar arg.", isCorrect: false },
            {
              id: "B",
              text: "Det är en insändare. Skribenten driver en tes (\"Vi kräver att alla under tretton år får lika mycket speltid\"), ger argument och använder värdeladdade ord som \"orättvist\".",
              isCorrect: true,
            },
          ],
          correctFeedback:
            "Rätt! Svar B säger vilken texttyp det är OCH bevisar det med konkreta drag ur texten: tes, argument och värdeladdade ord. Så ser ett starkt svar ut.",
          incorrectFeedback:
            "Svar B är starkare. Svar A gissar utifrån en känsla, medan svar B pekar på konkreta drag i texten: tes, argument och värdeladdade ord.",
        },
      },
      pause: stop(
        "texttyp",
        2,
        "Stanna och tänk: informerar texten, eller vill den påverka dig? Klicka på en mening som avslöjar det.",
        ["Alla barn borde få chansen att idrotta", "Det är orimligt.", "Idrott ska inte vara en fråga om pengar", "Kommunen måste ta kostnaden"],
        "Den meningen avslöjar det inte. Leta efter en mening som visar om skribenten tycker något.",
        "Där tycker skribenten något. Då vet du redan nu att texten vill påverka. Fundera på vad skribenten vill att du ska tycka.",
      ),
      review: review(
        "texttyp",
        "Edda säger: Det måste vara sant att priset är orimligt, för skribenten är så säker. Klicka på meningen där skribenten vill väcka en känsla hos dig.",
        ["Det är orimligt."],
        "Vad ska du tänka på när en text gör så?",
        [
          "En känsla är inget bevis. Jag behöver titta på skälen också.",
          "Texten har rätt, eftersom skribenten är säker på sin sak.",
          "Texten är en nyhetsartikel, så den är neutral.",
        ],
      ),
      drag: {
        kind: "drag",
        category: "texttyp",
        prompt: "Vilka drag handlar om hur texten är uppbyggd, och vilka om språket? Dra korten till rätt hög.",
        say: "En texttyp känns igen på två sätt. Uppbyggnaden är hur texten är ordnad: rubrik, ingress och i vilken ordning sakerna kommer. Språket är vilka ord skribenten väljer. Dra varje kort till rätt hög.",
        piles: ["Uppbyggnad", "Språk"],
        cards: [
          { label: "Ingressen säger direkt vad skribenten vill", phrase: "Idrott ska inte vara en fråga om pengar", pile: 0 },
          { label: "Värdeladdat ord: ”orimligt”", phrase: "Det är orimligt.", pile: 1 },
          { label: "Först problemet, sedan kravet", phrase: "Därför kräver vi", pile: 0 },
          { label: "Starka ord som ”borde” och ”måste”", phrase: "Alla barn borde få chansen", pile: 1 },
        ],
        wrong: "Inte den högen. Handlar kortet om hur texten är ordnad, eller om vilka ord som används?",
        done: {
          board: "Uppbyggnad och språk: två sätt att känna igen en texttyp.",
          say: "Nu har du sorterat dragen. En debattartikel är uppbyggd kring ett krav och har ett språk som vill väcka känslor. Titta på båda när du ska avgöra vilken sorts text du har framför dig.",
        },
      },
      motivate: motivate(
        "texttyp",
        "Skribenten ger ett skäl för sitt krav. Klicka på den meningen.",
        ["Rörelse gör att unga mår bättre"],
        "Varför har skribenten tagit med den meningen?",
        [
          "För att ge ett skäl som får läsaren att hålla med om kravet.",
          "För att berätta en nyhet om ungas hälsa.",
          "För att texten ska bli längre.",
        ],
      ),
      more: [
        {
          id: "kronika",
          text: {
            title: "Jag, världens sämsta målvakt",
            source: "Krönika",
            paragraphs: [
              "Jag har stått i mål i sex år och släppt in fler bollar än jag kan räkna. I lördags blev det elva.",
              "Ändå går jag dit varje vecka. Jag tycker att vi pratar för mycket om att vinna och för lite om hur roligt det är att få vara med.",
            ],
            signature: "/ Nora Lind, 15",
          },
          task: genre("kronika", ["Jag har stått i mål i sex år", "Ändå går jag dit varje vecka", "Jag tycker att vi pratar för mycket"]),
        },
        {
          id: "recension",
          text: {
            title: "Fotbollsfilm som träffar ribban",
            source: "Recension",
            paragraphs: [
              "Filmen Sista minuten handlar om ett flicklag som ska spela sin första final. Matcherna är filmade så att man nästan känner gräset.",
              "Tyvärr är slutet lätt att gissa redan efter en kvart. Betyg: tre av fem.",
            ],
          },
          task: genre("recension", ["Matcherna är filmade så att man nästan känner gräset", "Tyvärr är slutet lätt att gissa", "Betyg: tre av fem"]),
        },
        {
          id: "berattelse",
          text: {
            title: "Straffen",
            source: "Novell",
            paragraphs: [
              "Bollen låg på den vita pricken, och hela planen hade tystnat. Milo kände hur hjärtat slog ända upp i halsen.",
              "Om jag missar nu, tänkte han, kommer jag aldrig att våga titta på dem igen.",
            ],
          },
          task: genre("berattelse", ["Milo kände hur hjärtat slog", "Om jag missar nu, tänkte han"]),
        },
      ],
      practiceText: {
        title: "Gör idrotten gratis för alla unga",
        theme: "Texten handlar om vad det kostar att vara med i en idrottsklubb. Tänk på något du själv gör på fritiden. Vad kostar det, och vem betalar?",
        source: "Debattartikel",
        predict: {
          options: [
            "Någon tycker att unga ska slippa betala för att idrotta",
            "Hur man startar en idrottsförening",
            "Vilka idrotter som är dyrast",
          ],
          right: 0,
        },
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Idrott ska inte vara en fråga om pengar. Kommunen måste ta kostnaden.",
          "Alla barn borde få chansen att idrotta, oavsett hur mycket pengar familjen har. Ändå kostar en säsong i en fotbollsklubb ofta flera tusen kronor. Det är orimligt.",
          "Därför kräver vi att kommunen betalar medlemsavgiften för alla under 16 år. Rörelse gör att unga mår bättre, sover bättre och klarar skolan bättre.",
        ],
        level2: [
          "Dyrare att låta bli",
          "Den som tycker att det blir för dyrt glömmer en sak: det kostar betydligt mer för samhället när unga mår dåligt och blir stillasittande.",
        ],
        level3: [
          "Andra kommuner har lyckats",
          "Kommuner som redan har infört avgiftsfri idrott för unga berättar om fler aktiva barn och färre avhopp. Det är dags att följa deras exempel, innan ännu fler barn lämnar idrotten för gott.",
        ],
        glossary: [
          { term: "orimligt", meaning: "inte rimligt, inte rättvist" },
          { term: "medlemsavgift", meaning: "pengar man betalar för att vara med i en klubb" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "texttyp",
          prompt: "Din tur! Vilken typ av sakprosatext är det här?",
          options: [
            { id: "A", text: "En nyhetsartikel som informerar neutralt.", isCorrect: false },
            { id: "B", text: "En debattartikel som vill påverka.", isCorrect: true },
            { id: "C", text: "En instruktion som förklarar hur man gör.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Skribenten kräver en förändring och ger argument för den. Det är typiskt för en debattartikel.",
          incorrectFeedback:
            "Rätt svar är B. Texten tar ställning ('Det är orimligt', 'vi kräver'). En nyhetsartikel skulle vara neutral.",
          hint: {
            text: "Leta efter ett ord som visar att skribenten vill att något ska förändras.",
            highlight: "Därför kräver vi",
          },
        },
        // Sortera: Edda markerar en mening i taget
        {
          kind: "sort",
          category: "texttyp",
          prompt: "Fakta eller åsikt?",
          say: "Nu sorterar du. Jag markerar en mening i taget. Är den fakta eller åsikt?",
          piles: ["Fakta", "Åsikt"],
          items: [
            { phrase: "Alla barn borde få chansen att idrotta", pile: 1 },
            { phrase: "Ändå kostar en säsong", pile: 0 },
            { phrase: "Det är orimligt.", pile: 1 },
          ],
          wrong: "Fakta går att kontrollera. En åsikt är något någon tycker.",
          done: {
            board: "Mest åsikter. Så ser en debattartikel ut.",
            say: "Två åsikter och ett faktum. I en debattartikel är åsikterna många, och fakta används som stöd.",
          },
        },
        {
          kind: "free",
          category: "texttyp",
          // Eleven visar dragen genom att klicka i texten och säga vilket drag det är.
          // Frågan och bedömningsmålet nedan finns kvar för den skrivna varianten.
          pick: {
            prompt: "Klicka på två meningar som visar att det är en debattartikel.",
            need: 2,
            kinds: ["Åsikt", "Värdeladdat ord", "Krav", "Argument", "Citat från en källa"],
            items: [
              { phrase: "Alla barn borde få chansen att idrotta", kind: "Åsikt" },
              { phrase: "Det är orimligt.", kind: "Värdeladdat ord" },
              { phrase: "Därför kräver vi", kind: "Krav" },
              { phrase: "Rörelse gör att unga mår bättre", kind: "Argument" },
            ],
            miss: "Den meningen är fakta, och fakta finns i alla sorters texter. Leta efter något som visar vad skribenten tycker eller vill.",
          },
          prompt:
            "Ge två drag i texten som visar att det är en debattartikel. Citera eller hänvisa till texten, precis som i det bra exemplet.",
          placeholder: "Ett drag är ... till exempel när det står '...'. Ett annat drag är ...",
          rubric:
            "Eleven namnger två relevanta särdrag för debattartikel (tes/krav, argument, värdeladdade ord som 'orimligt', uppmaning) och kopplar dem till konkreta ställen i texten.",
          remodel:
            {
              say: "Jag letar efter drag som visar att någon tycker något. 'Det är orimligt' är ett värdeladdat ord, och 'vi kräver' är ett krav. Det är två drag, och båda hör till en debattartikel.",
              points: [
                { label: "Värdeladdat ord", highlight: "Det är orimligt." },
                { label: "Krav", highlight: "kräver vi" },
              ],
            },
          hint: {
            text: "Tänk på modellen: tes, argument och värdeladdade ord. Vilket ord visar vad skribenten tycker om priset?",
            highlight: "Det är orimligt.",
          },
          fallbackFeedback:
            "Bra försök! Peka ut tesen ('vi kräver...') och ett värdeladdat ord som 'orimligt'.",
        },
      ],
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Domare slutar efter hot från föräldrar",
          source: "Nyhetsartikel",
          paragraphs: [
            "Tre unga domare i Västby fotbollsförening har slutat under hösten. Alla tre uppger att de har blivit utskällda av föräldrar vid sidlinjen.",
            "– Jag är sexton år och fick höra att jag förstörde matchen för tioåringar, säger en av dem.",
            "Föreningen inför nu en regel om att föräldrar ska stå minst fem meter från planen.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "texttyp",
            prompt: "Edda säger: Domarna slutade för att de fick för lite betalt. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: domarna slutade för att de fick för lite betalt. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "utskällda av föräldrar", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. De slutade för att föräldrar skällde på dem." },
          },
          bonusTexttyp(
            "Nyhetsartikel som vill informera. Drag: neutral ton utan åsikt från skribenten, fakta och siffror (tre domare, fem meter), citat från en källa, det viktigaste först.",
          ),
        ],
      },
      recallMore: {
        text: {
          title: "Bänken är min bästa plats",
          source: "Kort text",
          paragraphs: [
            "Jag sitter på bänken nästan varje match, och jag har slutat skämmas för det. Därifrån ser jag hela planen.",
            "Jag tycker att ett lag behöver dem som hejar lika mycket som dem som gör mål.",
          ],
          signature: "/ Hugo Ek, 14",
        },
        task: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilken sorts text är det här?",
          options: [
            { id: "A", text: "En recension: skribenten bedömer något och sätter betyg.", isCorrect: false },
            { id: "B", text: "En krönika: skribenten utgår från sig själv och tycker till.", isCorrect: true },
            { id: "C", text: "En nyhetsartikel: reportern berättar neutralt vad som har hänt.", isCorrect: false },
          ],
          correctFeedback: "Rätt! Skribenten skriver jag och säger vad han tycker. Det är en krönika, och du kände igen den utan stöd.",
          incorrectFeedback: "Det är en krönika. Skribenten skriver jag, berättar om sig själv och säger vad han tycker.",
        },
      },
      recallText: {
        title: "Rekordmånga tjejer spelar fotboll",
        source: "Nyhetsartikel",
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Allt fler tjejer börjar spela fotboll. Ökningen är störst bland de yngsta.",
          "Antalet tjejer som spelar fotboll i föreningar har ökat med 15 procent på två år, enligt en ny undersökning. Störst är ökningen bland flickor mellan 10 och 13 år.",
          "– Vi ser en tydlig effekt efter damlandslagets framgångar, säger Sara Lind, som arbetar med ungdomsfotboll.",
        ],
        level2: [
          "Klubbarna startar nya lag",
          "Flera klubbar uppger att de har fått starta nya lag under hösten för att alla ska få plats.",
        ],
        level3: [
          "Brist på planer och ledare",
          "Samtidigt rapporterar en del föreningar brist på planer och ledare, vilket kan bli ett problem om ökningen fortsätter i samma takt.",
        ],
      },
      recall: [recallTexttyp],
    },

    gaming: {
      thread: {
        practice: "Min text handlade om hur vuxna ser på spelande. Din handlar också om det: e-sport, som nu kommer in i skolan.",
        recall: "Du läste nyss om en skola som satsar på e-sport. Nästa text handlar också om e-sport: om den ska räknas som idrott.",
      },
      // Eddas modelltext handlar om elevens eget intresse, så att ämnet fångar från första raden
      model: {
        text: {
          title: "Sluta kalla oss lata!",
          source: "Insändare i lokaltidningen",
          image: { src: "/texter/tangentbord.jpg", alt: "Närbild på tangenterna på ett tangentbord.", caption: "Träning eller slöseri med tid?" },
          paragraphs: [
            "Varför räknas det som fritid att spela fotboll, men som slöseri att spela datorspel? Vuxna som kallar oss lata har aldrig sett hur mycket vi tränar. Det är fördomar.",
            "I ett lag måste vi planera, samarbeta och prata engelska med spelare från andra länder. Det är sådant som skolan vill att vi lär oss.",
            "Vi kräver att fritidsgården får ett spelrum!",
          ],
          signature: "/ E-sportgruppen på Östra skolan",
        },
        thinkAloud: {
          kind: "think_aloud",
          category: "texttyp",
          intro:
            "Nu tänker jag högt och visar hur jag tar reda på vilken sorts text det här är. Följ med i texten. Jag markerar det jag lägger märke till.",
          thoughts: [
            {
              label: "Kolla avsändaren",
              text: "Först kollar jag var texten kommer ifrån. Det står 'Insändare', och en e-sportgrupp har skrivit under. Då vet jag redan att någon säger vad de tycker. Det är ingen neutral nyhet.",
              highlight: "/ E-sportgruppen på Östra skolan",
            },
            {
              label: "Retorisk fråga",
              text: "Texten börjar med en fråga som inte väntar på något svar, en retorisk fråga. Den finns där för att väcka känslor hos mig som läser.",
              highlight: "Varför räknas det som fritid att spela fotboll, men som slöseri att spela datorspel?",
            },
            {
              label: "Värdeladdat ord",
              text: "Ordet 'fördomar' är värdeladdat. En nyhetstext hade skrivit 'vuxna har en annan uppfattning' och låtit läsaren tycka själv.",
              highlight: "fördomar",
            },
            {
              label: "Argument",
              text: "Här kommer ett argument: i ett lag tränar man på att planera, samarbeta och prata engelska. Ett argument är ett skäl som stöder åsikten.",
              highlight: "planera, samarbeta och prata engelska",
            },
            {
              label: "Tesen och uppmaningen",
              text: "Till sist kommer 'Vi kräver...'. Det är tesen, alltså huvudåsikten, och den slutar med en uppmaning.",
              highlight: "Vi kräver att fritidsgården får ett spelrum",
            },
            {
              label: "Granska: vem skriver?",
              text: "Innan jag är klar granskar jag texten. Det är e-sportgruppen som skriver, och de vill ha ett spelrum. Därför får jag bara höra deras sida. Vad säger de vuxna som är oroliga? Det står inte. Så tänker jag varje gång en text vill påverka mig: vem skriver, och vad får jag inte veta?",
              look: "source",
            },
          ],
          summary:
            "Slutsats: Tes + argument + värdeladdade ord + uppmaning = en argumenterande text, här en insändare. Syftet är att påverka. En nyhetsartikel vill i stället informera och är neutral. Och en text som vill påverka visar bara sin egen sida.",
        },
        example: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilket svar visar bäst vilken texttyp det är?",
          say: "Två elever svarade på frågan: vilken texttyp är det, och hur vet du det? Läs båda svaren. Vilket visar bäst att eleven kan texttypens särdrag?",
          options: [
            { id: "A", text: "Det är en insändare för att skribenten verkar arg.", isCorrect: false },
            {
              id: "B",
              text: "Det är en insändare. Skribenten driver en tes (\"Vi kräver att fritidsgården får ett spelrum\"), ger argument och använder värdeladdade ord som \"fördomar\".",
              isCorrect: true,
            },
          ],
          correctFeedback:
            "Rätt! Svar B säger vilken texttyp det är OCH bevisar det med konkreta drag ur texten: tes, argument och värdeladdade ord. Så ser ett starkt svar ut.",
          incorrectFeedback:
            "Svar B är starkare. Svar A gissar utifrån en känsla, medan svar B pekar på konkreta drag i texten: tes, argument och värdeladdade ord.",
        },
      },
      pause: stop(
        "texttyp",
        2,
        "Stanna och tänk: informerar texten, eller vill den påverka dig? Klicka på en mening som avslöjar det.",
        ["Från och med hösten", "Utbildningen omfattar fem timmar", "Till hösten kommer e-sport", "Skolan är först i länet"],
        "Den meningen avslöjar det inte. Leta efter en mening som visar om skribenten tycker något.",
        "Där står bara vad som händer, utan att någon tycker något. Då informerar texten. Se om det håller i sig i resten.",
      ),
      review: review(
        "texttyp",
        "Edda säger: Utbildningen är bra för hälsan, det står ju i texten. Klicka på meningen hon bygger det på.",
        ["säger rektor Amir Haddad"],
        "Varför ska man tänka på vem som säger det?",
        [
          "Det är rektorn som säger det, och han vill att elever ska välja hans skola.",
          "Rektorer har alltid fel om sina skolor.",
          "Det som står inom citat är aldrig sant.",
        ],
      ),
      drag: {
        kind: "drag",
        category: "texttyp",
        prompt: "Vilka drag handlar om hur texten är uppbyggd, och vilka om språket? Dra korten till rätt hög.",
        say: "En texttyp känns igen på två sätt. Uppbyggnaden är hur texten är ordnad: rubrik, ingress och i vilken ordning sakerna kommer. Språket är vilka ord skribenten väljer. Dra varje kort till rätt hög.",
        piles: ["Uppbyggnad", "Språk"],
        cards: [
          { label: "Neutrala ord, skribenten tycker ingenting", phrase: "Utbildningen omfattar fem timmar", pile: 1 },
          { label: "Ingressen säger det viktigaste först", phrase: "Till hösten kommer e-sport in på schemat", pile: 0 },
          { label: "Exakta uppgifter som ”fem timmar i veckan”", pile: 1 },
          { label: "Först fakta, sedan en röst i ett citat", phrase: "säger rektor Amir Haddad", pile: 0 },
        ],
        wrong: "Inte den högen. Handlar kortet om hur texten är ordnad, eller om vilka ord som används?",
        done: {
          board: "Uppbyggnad och språk: två sätt att känna igen en texttyp.",
          say: "Nu har du sorterat dragen. En nyhetsartikel har det viktigaste först och ett neutralt språk. Titta på båda när du ska avgöra vilken sorts text du har framför dig.",
        },
      },
      motivate: motivate(
        "texttyp",
        "Texten berättar först vad som händer, var och när. Klicka på en mening som gör det.",
        ["Från och med hösten", "Till hösten kommer e-sport"],
        "Varför börjar en nyhetsartikel så?",
        [
          "För att läsaren ska få det viktigaste direkt, även om hen slutar läsa efter några rader.",
          "För att väcka starka känslor hos läsaren.",
          "För att skribenten ska kunna säga vad hen tycker.",
        ],
      ),
      more: [
        {
          id: "kronika",
          text: {
            title: "Mormor slog mig i mitt eget spel",
            source: "Krönika",
            paragraphs: [
              "I julas lärde jag min mormor att spela mitt favoritspel. Tre dagar senare hade hon högre poäng än jag.",
              "Jag tycker att vi ska sluta säga att spel bara är för unga. Mormor håller med, men hon vägrar lämna tillbaka handkontrollen.",
            ],
            signature: "/ Adam Berg, 14",
          },
          task: genre("kronika", ["I julas lärde jag min mormor", "hade hon högre poäng än jag", "Jag tycker att vi ska sluta säga"]),
        },
        {
          id: "recension",
          text: {
            title: "Vackert rymdspel som tar slut för fort",
            source: "Recension",
            paragraphs: [
              "I spelet Stjärnfall bygger man en rymdstation medan en komet närmar sig. Grafiken är bland det snyggaste jag har sett i år.",
              "Men efter fem timmar är spelet slut, och det är för lite för priset. Betyg: tre av fem.",
            ],
          },
          task: genre("recension", ["Grafiken är bland det snyggaste", "det är för lite för priset", "Betyg: tre av fem"]),
        },
        {
          id: "berattelse",
          text: {
            title: "Nivå 40",
            source: "Novell",
            paragraphs: [
              "Skärmen blinkade till, och rummet omkring Sami blev alldeles mörkt. Hon förstod direkt att det här inte var en vanlig bugg.",
              "Någon inne i spelet hade just sagt hennes riktiga namn.",
            ],
          },
          task: genre("berattelse", ["Hon förstod direkt", "Någon inne i spelet hade just sagt hennes riktiga namn"]),
        },
      ],
      practiceText: {
        title: "Skola startar e-sportprofil",
        theme: "Texten handlar om en skola som gör datorspel till ett skolämne. Fundera på vad du själv skulle vilja ha på schemat om du fick välja.",
        source: "Nyhetsartikel",
        predict: {
          options: [
            "Ett spel som har blivit populärt på rasterna",
            "En skola som låter elever välja e-sport",
            "Varför e-sport är dåligt för unga",
          ],
          right: 1,
        },
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Till hösten kommer e-sport in på schemat på ett gymnasium. Skolan är först i länet.",
          "Från och med hösten kan elever på Norrby gymnasium välja e-sport som profil. Utbildningen omfattar fem timmar i veckan med spelträning, taktik och fysisk träning.",
          "– Många tror att e-sport bara handlar om att sitta still, men våra elever kommer också att träna kondition och lära sig om sömn, säger rektor Amir Haddad.",
        ],
        level2: [
          "Många vill gå utbildningen",
          "Intresset är stort: över 200 elever har redan sökt till de 30 platserna."],
        level3: [
          "Skolorna bestämmer själva",
          "Det finns inga nationella regler för hur en e-sportprofil ska se ut, utan varje skola utformar innehållet själv. Kritiker menar att det kan leda till stora skillnader i kvalitet mellan skolorna.",
        ],
        glossary: [
          { term: "profil", meaning: "en inriktning man kan välja i skolan" },
          { term: "omfattar", meaning: "innehåller" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "texttyp",
          prompt: "Din tur! Vilken typ av sakprosatext är det här?",
          options: [
            { id: "A", text: "En nyhetsartikel som informerar.", isCorrect: true },
            { id: "B", text: "En debattartikel som vill påverka.", isCorrect: false },
            { id: "C", text: "En berättelse med påhittade personer.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Texten berättar neutralt vad som händer, var och när. Den som tycker något är rektorn, och han citeras. Skribenten tar inte själv ställning.",
          incorrectFeedback:
            "Rätt svar är A. Skribenten tar inte ställning. Texten berättar vad, var och när och låter en källa (rektorn) komma till tals.",
          hint: {
            text: "Tar skribenten själv ställning? Titta på vem som uttrycker en åsikt: är det skribenten eller någon som citeras?",
            highlight: "säger rektor Amir Haddad",
          },
        },
        // Sortera: Edda markerar en mening i taget
        {
          kind: "sort",
          category: "texttyp",
          prompt: "Vem är det som talar?",
          say: "Nu sorterar du. Jag markerar en mening i taget. Är det reportern som berättar, eller någon som uttalar sig?",
          piles: ["Reportern berättar", "Någon uttalar sig"],
          items: [
            { phrase: "Från och med hösten", pile: 0 },
            { phrase: "Många tror att e-sport", pile: 1 },
            { phrase: "Utbildningen omfattar fem timmar", pile: 0 },
          ],
          wrong: "Titta efter ett pratminus och ordet säger.",
          done: {
            board: "Fakta från reportern, åsikter i citat.",
            say: "Reportern håller sig till fakta. Det någon tycker står i ett citat med namn. Så ser en nyhetsartikel ut.",
          },
        },
        {
          kind: "free",
          category: "texttyp",
          // Eleven visar dragen genom att klicka i texten och säga vilket drag det är.
          // Frågan och bedömningsmålet nedan finns kvar för den skrivna varianten.
          pick: {
            prompt: "Klicka på två meningar som visar att det är en nyhetsartikel.",
            need: 2,
            kinds: ["Vad, var och när", "Fakta utan åsikt", "Citat från en källa", "Krav", "Värdeladdat ord"],
            items: [
              { phrase: "Från och med hösten kan elever på Norrby gymnasium", kind: "Vad, var och när" },
              { phrase: "Utbildningen omfattar fem timmar i veckan", kind: "Fakta utan åsikt" },
              { phrase: "säger rektor Amir Haddad", kind: "Citat från en källa" },
            ],
            miss: "Leta efter något som visar att texten berättar vad som har hänt, utan att tycka något.",
          },
          prompt:
            "Ge två drag i texten som visar att det är en nyhetsartikel. Hänvisa till texten, precis som i det bra exemplet.",
          placeholder: "Ett drag är ... till exempel ... Ett annat drag är ...",
          rubric:
            "Eleven namnger två relevanta särdrag för nyhetsartikel (neutral ton, fakta om vad/var/när direkt i början, citat från källa, skribenten tar inte ställning) och kopplar dem till texten.",
          remodel:
            {
              say: "Jag tittar på första meningen. Där får jag veta vad, var och när direkt, utan att skribenten tycker något. Sedan citeras rektorn, som är en källa. Neutral ton och citat från en källa är två drag i en nyhetsartikel.",
              points: [
                { label: "Vad, var och när direkt", highlight: "Från och med hösten kan elever på Norrby gymnasium välja e-sport som profil." },
                { label: "Citat från en källa", highlight: "säger rektor Amir Haddad" },
              ],
            },
          hint: {
            text: "Titta på första meningen: vad, var och när får du veta direkt? Och vem är det som citeras?",
            highlight:
              "Från och med hösten kan elever på Norrby gymnasium välja e-sport som profil.",
          },
          fallbackFeedback:
            "Bra försök! Lyft fram att det viktigaste (vad, var, när) kommer först och att en källa citeras.",
        },
      ],
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Biblioteket lånar ut tv-spel",
          source: "Nyhetsartikel",
          paragraphs: [
            "Från och med i höst kan låntagare på stadsbiblioteket i Lindhamn låna hem tv-spel, precis som böcker. Hyllan har ett hundratal titlar.",
            "– Spel berättar historier, och det gör böcker också, säger bibliotekarien Maja Holm.",
            "Lånetiden är två veckor, och spelen har samma åldersgränser som i butik.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "texttyp",
            prompt: "Edda säger: Spelen får bara användas på biblioteket. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: spelen får bara användas på biblioteket. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "låna hem tv-spel", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Spelen går att låna hem, precis som böcker." },
          },
          bonusTexttyp(
            "Nyhetsartikel som vill informera. Drag: neutral ton utan åsikt från skribenten, fakta och siffror (ett hundratal titlar, två veckor), citat från en källa (bibliotekarien), det viktigaste först.",
          ),
        ],
      },
      recallMore: {
        text: {
          title: "Bilspel med fart men utan själ",
          source: "Kort text",
          paragraphs: [
            "I Nattrally kör man genom en stad som aldrig sover. Bilarna känns tunga och snabba på precis rätt sätt.",
            "Banorna liknar tyvärr varandra, och efter några kvällar har man sett allt. Betyg: tre av fem.",
          ],
        },
        task: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilken sorts text är det här?",
          options: [
            { id: "A", text: "En recension: skribenten bedömer något och sätter betyg.", isCorrect: true },
            { id: "B", text: "En nyhetsartikel: reportern berättar neutralt vad som har hänt.", isCorrect: false },
            { id: "C", text: "En krönika: skribenten utgår från sig själv och tycker till.", isCorrect: false },
          ],
          correctFeedback: "Rätt! Skribenten säger vad som är bra och dåligt och sätter ett betyg. Det är en recension, och du kände igen den utan stöd.",
          incorrectFeedback: "Det är en recension. Skribenten säger vad som är bra och dåligt med spelet och sätter ett betyg.",
        },
      },
      recallText: {
        title: "Låt e-sport bli en riktig idrott",
        source: "Debattartikel",
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "E-sport kräver lika mycket som annan idrott. Nu måste reglerna ändras.",
          "Det är hög tid att e-sport räknas som idrott. Den som tävlar på hög nivå tränar flera timmar om dagen, behöver snabba reflexer och måste samarbeta i laget, precis som i fotboll.",
          "Ändå får e-sportföreningar sällan del av kommunernas idrottsbidrag. Det är ett hån mot tusentals unga som brinner för sin sport. Ge e-sporten samma villkor nu!",
        ],
        level2: [
          "Mer än tidsfördriv",
          "Många föräldrar ser fortfarande spelande som slöseri med tid, men e-sport lär unga strategi, kommunikation och att hantera press.",
        ],
        level3: [
          "Inte en fråga om svett",
          "Den som invänder att e-sport saknar fysisk ansträngning bör minnas att även skytte och schack i olika sammanhang har räknats som idrott. Frågan handlar alltså inte om svett, utan om tävling, träning och gemenskap.",
        ],
      },
      recall: [recallTexttyp],
    },

    natur: {
      thread: {
        practice: "Min text handlade om vilda djur nära oss. Din handlar om andra djur som vi behöver: bin.",
        recall: "Du läste nyss om bin. Nästa text handlar också om naturen nära oss: skogen bakom en skola.",
      },
      // Eddas modelltext handlar om elevens eget intresse, så att ämnet fångar från första raden
      model: {
        text: {
          title: "Låt rävarna vara!",
          source: "Insändare i lokaltidningen",
          image: { src: "/intressen/natur.jpg", alt: "En rävunge i skogen.", caption: "En rävunge. Ska den få bo kvar?" },
          paragraphs: [
            "Sedan när är en räv farligare än en bil? Kommunen vill skjuta rävarna som har flyttat in bakom vår skola. Det är hjärtlöst.",
            "Rävarna äter möss och sorkar och har aldrig skadat någon. Vi har sett ungarna leka i gräset varje morgon sedan i våras.",
            "Vi kräver att kommunen stoppar jakten och låter rävarna bo kvar!",
          ],
          signature: "/ Klass 8B på Björkskolan",
        },
        thinkAloud: {
          kind: "think_aloud",
          category: "texttyp",
          intro:
            "Nu tänker jag högt och visar hur jag tar reda på vilken sorts text det här är. Följ med i texten. Jag markerar det jag lägger märke till.",
          thoughts: [
            {
              label: "Kolla avsändaren",
              text: "Först kollar jag var texten kommer ifrån. Det står 'Insändare', och en skolklass har skrivit under. Då vet jag redan att någon säger vad de tycker. Det är ingen neutral nyhet.",
              highlight: "/ Klass 8B på Björkskolan",
            },
            {
              label: "Retorisk fråga",
              text: "Texten börjar med en fråga som inte väntar på något svar, en retorisk fråga. Den finns där för att väcka känslor hos mig som läser.",
              highlight: "Sedan när är en räv farligare än en bil?",
            },
            {
              label: "Värdeladdat ord",
              text: "Ordet 'hjärtlöst' är värdeladdat. En nyhetstext hade skrivit 'kommunen har beslutat om jakt' och låtit läsaren tycka själv.",
              highlight: "hjärtlöst",
            },
            {
              label: "Argument",
              text: "Här kommer ett argument: rävarna äter möss och sorkar och har aldrig skadat någon. Ett argument är ett skäl som stöder åsikten.",
              highlight: "Rävarna äter möss och sorkar och har aldrig skadat någon.",
            },
            {
              label: "Tesen och uppmaningen",
              text: "Till sist kommer 'Vi kräver...'. Det är tesen, alltså huvudåsikten, och den slutar med en uppmaning.",
              highlight: "Vi kräver att kommunen stoppar jakten",
            },
            {
              label: "Granska: vem skriver?",
              text: "Innan jag är klar granskar jag texten. Det är en skolklass som skriver, och de vill ha kvar rävarna. Därför får jag bara höra deras sida. Varför vill kommunen skjuta dem? Det står inte. Så tänker jag varje gång en text vill påverka mig: vem skriver, och vad får jag inte veta?",
              look: "source",
            },
          ],
          summary:
            "Slutsats: Tes + argument + värdeladdade ord + uppmaning = en argumenterande text, här en insändare. Syftet är att påverka. En nyhetsartikel vill i stället informera och är neutral. Och en text som vill påverka visar bara sin egen sida.",
        },
        example: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilket svar visar bäst vilken texttyp det är?",
          say: "Två elever svarade på frågan: vilken texttyp är det, och hur vet du det? Läs båda svaren. Vilket visar bäst att eleven kan texttypens särdrag?",
          options: [
            { id: "A", text: "Det är en insändare för att skribenten verkar arg.", isCorrect: false },
            {
              id: "B",
              text: "Det är en insändare. Skribenten driver en tes (\"Vi kräver att kommunen stoppar jakten\"), ger argument och använder värdeladdade ord som \"hjärtlöst\".",
              isCorrect: true,
            },
          ],
          correctFeedback:
            "Rätt! Svar B säger vilken texttyp det är OCH bevisar det med konkreta drag ur texten: tes, argument och värdeladdade ord. Så ser ett starkt svar ut.",
          incorrectFeedback:
            "Svar B är starkare. Svar A gissar utifrån en känsla, medan svar B pekar på konkreta drag i texten: tes, argument och värdeladdade ord.",
        },
      },
      pause: stop(
        "texttyp",
        2,
        "Stanna och tänk: informerar texten, eller vill den påverka dig? Klicka på en mening som avslöjar det.",
        ["Ungefär en tredjedel", "Bin flyger från blomma till blomma", "Utan bin blir det mindre mat", "Här får du veta"],
        "Den meningen avslöjar det inte. Leta efter en mening som visar om skribenten tycker något.",
        "Där står fakta och en förklaring, utan att någon tycker något. Då informerar texten. Se om det håller i sig i resten.",
      ),
      review: review(
        "texttyp",
        "Edda säger: Allt i en faktatext stämmer, så siffrorna behöver jag inte fundera över. Klicka på en uppgift som du skulle vilja kontrollera.",
        ["Ungefär en tredjedel", "nästan 300 olika arter"],
        "Hur kan du kontrollera en sådan uppgift?",
        [
          "Texten säger inte var siffran kommer ifrån, så jag ser om den finns hos en källa jag litar på.",
          "Jag frågar en kompis vad hen tror.",
          "Siffror i texter går inte att kontrollera.",
        ],
      ),
      drag: {
        kind: "drag",
        category: "texttyp",
        prompt: "Vilka drag handlar om hur texten är uppbyggd, och vilka om språket? Dra korten till rätt hög.",
        say: "En texttyp känns igen på två sätt. Uppbyggnaden är hur texten är ordnad: rubrik, ingress och i vilken ordning sakerna kommer. Språket är vilka ord skribenten väljer. Dra varje kort till rätt hög.",
        piles: ["Uppbyggnad", "Språk"],
        cards: [
          { label: "Ingressen berättar vad texten ska handla om", phrase: "Här får du veta", pile: 0 },
          { label: "Förklarande ord: ”vilket gör att”", phrase: "vilket gör att växterna kan bilda frukt och frön", pile: 1 },
          { label: "Varje stycke har sitt eget ämne", pile: 0 },
          { label: "Ämnesord som ”pollinerar” och ”arter”", phrase: "insekter pollinerar växterna", pile: 1 },
        ],
        wrong: "Inte den högen. Handlar kortet om hur texten är ordnad, eller om vilka ord som används?",
        done: {
          board: "Uppbyggnad och språk: två sätt att känna igen en texttyp.",
          say: "Nu har du sorterat dragen. En faktatext är ordnad ämne för ämne och har ett språk som förklarar. Titta på båda när du ska avgöra vilken sorts text du har framför dig.",
        },
      },
      motivate: motivate(
        "texttyp",
        "Texten förklarar hur något hänger ihop. Klicka på en mening som gör det.",
        ["vilket gör att växterna kan bilda frukt och frön"],
        "Varför har skribenten skrivit så?",
        [
          "För att läsaren ska förstå varför bina behövs, inte bara att de finns.",
          "För att övertyga läsaren om att skaffa bin.",
          "För att texten ska låta spännande.",
        ],
      ),
      more: [
        {
          id: "kronika",
          text: {
            title: "Jag bråkar med en mås",
            source: "Krönika",
            paragraphs: [
              "Varje morgon klockan fem sitter samma mås på vår balkong och skriker. Jag har försökt allt, till och med att skrika tillbaka.",
              "Men jag tycker ändå att vi som bor i stan ska vara glada åt de djur som orkar bo här med oss.",
            ],
            signature: "/ Elsa Holm, 15",
          },
          task: genre("kronika", ["Jag har försökt allt", "Men jag tycker ändå"]),
        },
        {
          id: "recension",
          text: {
            title: "Vacker naturfilm med för mycket prat",
            source: "Recension",
            paragraphs: [
              "Dokumentären Under ytan följer en sälkoloni under ett helt år. Undervattensbilderna är så vackra att jag glömde bort tiden.",
              "Däremot pratar berättarrösten nästan hela tiden, och det stör. Betyg: fyra av fem.",
            ],
          },
          task: genre("recension", ["Undervattensbilderna är så vackra", "Däremot pratar berättarrösten", "Betyg: fyra av fem"]),
        },
        {
          id: "berattelse",
          text: {
            title: "Räven vid stenmuren",
            source: "Novell",
            paragraphs: [
              "Räven stannade vid stenmuren och lyssnade. Det luktade människa, och hon visste att hon borde vända.",
              "Men hungern var starkare än rädslan den här natten.",
            ],
          },
          task: genre("berattelse", ["hon visste att hon borde vända", "hungern var starkare än rädslan"]),
        },
      ],
      practiceText: {
        title: "Därför är bina viktiga",
        theme: "Texten handlar om bin, och om hur maten vi äter hänger ihop med dem. Tänk på vad du åt till frukost. Var kommer det ifrån?",
        source: "Faktatext",
        predict: {
          options: [
            "Hur man blir biodlare",
            "Varför bin sticks",
            "Vilken nytta bin gör",
          ],
          right: 2,
        },
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Utan bin blir det mindre mat. Här får du veta vad bina gör och hur de lever.",
          "Ungefär en tredjedel av den mat vi äter är beroende av att insekter pollinerar växterna. Bin flyger från blomma till blomma och för med sig pollen, vilket gör att växterna kan bilda frukt och frön.",
          "I Sverige finns nästan 300 olika arter av bin. De flesta lever ensamma och bygger bon i marken eller i gamla trästammar.",
        ],
        level2: [
          "Vilda och tama bin",
          "Det tama honungsbiet är bara en av arterna. Vilda bin är minst lika viktiga för pollineringen, särskilt för vilda växter.",
        ],
        level3: [
          "Bina blir färre",
          "Under de senaste decennierna har många vilda biarter minskat. Forskare pekar på flera samverkande orsaker, bland annat att blomrika ängar har försvunnit och att bekämpningsmedel används i jordbruket.",
        ],
        glossary: [
          { term: "pollinera", meaning: "föra pollen mellan blommor så att de kan bilda frön" },
          { term: "art", meaning: "en sorts djur eller växt" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "texttyp",
          prompt: "Din tur! Vilken typ av sakprosatext är det här?",
          options: [
            { id: "A", text: "En debattartikel som vill påverka.", isCorrect: false },
            { id: "B", text: "En nyhetsartikel om något som just har hänt.", isCorrect: false },
            { id: "C", text: "En faktatext som informerar och förklarar.", isCorrect: true },
          ],
          correctFeedback:
            "Rätt! Texten förklarar hur något fungerar, med fakta och siffror och utan åsikter. Det är en informerande faktatext.",
          incorrectFeedback:
            "Rätt svar är C. Texten tar inte ställning och handlar inte om en ny händelse. Den förklarar hur pollinering fungerar.",
          hint: {
            text: "Handlar texten om något som just har hänt, om en åsikt eller om hur något fungerar?",
            highlight: "vilket gör att växterna kan bilda frukt och frön",
          },
        },
        // Sortera: Edda markerar en mening i taget
        {
          kind: "sort",
          category: "texttyp",
          prompt: "Fakta eller åsikt?",
          say: "Nu sorterar du. Jag markerar en mening i taget. Är den fakta eller åsikt?",
          piles: ["Fakta", "Åsikt"],
          items: [
            { phrase: "Ungefär en tredjedel", pile: 0 },
            { phrase: "nästan 300 olika arter", pile: 0 },
            { phrase: "De flesta lever ensamma", pile: 0 },
          ],
          wrong: "Fakta går att kontrollera. En åsikt är något någon tycker.",
          done: {
            board: "Bara fakta, inga åsikter.",
            say: "Tre fakta och ingen åsikt. Skribenten tycker ingenting. Så ser en faktatext ut.",
          },
        },
        {
          kind: "free",
          category: "texttyp",
          // Eleven visar dragen genom att klicka i texten och säga vilket drag det är.
          // Frågan och bedömningsmålet nedan finns kvar för den skrivna varianten.
          pick: {
            prompt: "Klicka på två meningar som visar att det är en faktatext.",
            need: 2,
            kinds: ["Fakta med siffra", "Förklaring", "Fakta utan åsikt", "Krav", "Värdeladdat ord"],
            items: [
              { phrase: "Ungefär en tredjedel av den mat vi äter", kind: "Fakta med siffra" },
              { phrase: "vilket gör att växterna kan bilda frukt och frön", kind: "Förklaring" },
              { phrase: "I Sverige finns nästan 300 olika arter av bin", kind: "Fakta med siffra" },
              { phrase: "De flesta lever ensamma", kind: "Fakta utan åsikt" },
            ],
            miss: "Leta efter fakta, siffror eller en förklaring av hur något hänger ihop.",
          },
          prompt:
            "Ge två drag i texten som visar att det är en informerande faktatext. Hänvisa till texten.",
          placeholder: "Ett drag är ... till exempel ... Ett annat drag är ...",
          rubric:
            "Eleven namnger två särdrag för informerande/förklarande text (neutral ton, fakta och siffror, förklarar samband med t.ex. 'vilket gör att', fackord, inga åsikter) och kopplar dem till texten.",
          remodel:
            {
              say: "Jag letar efter fakta och förklaringar. 'Ungefär en tredjedel' är en siffra, och 'vilket gör att' förklarar hur något hänger ihop. Jag hittar ingen åsikt. Det är två drag i en faktatext.",
              points: [
                { label: "Fakta med siffror", highlight: "Ungefär en tredjedel" },
                { label: "Förklarar samband", highlight: "vilket gör att" },
              ],
            },
          hint: {
            text: "Leta efter siffror och ord som förklarar hur något hänger ihop, till exempel 'vilket gör att'.",
            highlight: "Ungefär en tredjedel",
          },
          fallbackFeedback:
            "Bra försök! Peka på siffrorna (en tredjedel, 300 arter) och på hur texten förklarar samband.",
        },
      ],
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Släck lamporna om natten!",
          source: "Insändare i lokaltidningen",
          paragraphs: [
            "Varför ska gatlyktorna lysa hela natten när ingen är ute? Ljuset stör djur som behöver mörker, och det är ett slöseri med el.",
            "Fladdermöss och nattfjärilar undviker upplysta platser, och flyttfåglar kan tappa riktningen av starkt ljus.",
            "Vi kräver att kommunen släcker varannan lykta mellan midnatt och fem!",
          ],
          signature: "/ Naturklubben på Åsskolan",
        },
        tasks: [
          {
            kind: "click",
            category: "texttyp",
            prompt: "Edda säger: Skribenterna vill att alla lyktor släcks hela natten. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: skribenterna vill att alla lyktor släcks hela natten. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "varannan lykta", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. De vill släcka varannan lykta, och bara mellan midnatt och fem." },
          },
          bonusTexttyp(
            "Insändare/debattartikel som vill påverka. Drag: retorisk fråga i början, värdeladdat ord (slöseri), argument (djuren störs), tes och krav (Vi kräver), avsändare som skriver under.",
          ),
        ],
      },
      recallMore: {
        text: {
          title: "Jag är rädd för grodor",
          source: "Kort text",
          paragraphs: [
            "Jag älskar djur, men jag är livrädd för grodor. I somras hoppade en upp på min fot, och jag skrek så att grannen kom ut.",
            "Jag tycker att man får vara rädd för ett djur och ändå vilja skydda det.",
          ],
          signature: "/ Tove Nilsson, 14",
        },
        task: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilken sorts text är det här?",
          options: [
            { id: "A", text: "En nyhetsartikel: reportern berättar neutralt vad som har hänt.", isCorrect: false },
            { id: "B", text: "En recension: skribenten bedömer något och sätter betyg.", isCorrect: false },
            { id: "C", text: "En krönika: skribenten utgår från sig själv och tycker till.", isCorrect: true },
          ],
          correctFeedback: "Rätt! Skribenten skriver jag och säger vad hon tycker. Det är en krönika, och du kände igen den utan stöd.",
          incorrectFeedback: "Det är en krönika. Skribenten skriver jag, berättar om sig själv och säger vad hon tycker.",
        },
      },
      recallText: {
        title: "Sluta såga ner vår skog!",
        source: "Insändare",
        paragraphs: [
          "Varje vecka försvinner mer av skogen bakom vår skola. Där har vi sett rådjur, ugglor och hackspettar. Nu blir det kalhyggen i stället.",
          "Är det verkligen värt att förstöra djurens hem för några kronor till? Vi uppmanar markägaren och kommunen att stoppa avverkningen innan det är för sent.",
        ],
        level2: [
          "Skogen är också vår plats för friluftsdagar och idrottslektioner. Utan den förlorar hela skolan något värdefullt.",
        ],
        level3: [
          "Den som påstår att skogen ändå växer upp igen glömmer att det tar flera generationer innan en gammal skog med alla sina arter är tillbaka. Ett kalhygge går att göra på en dag, men det går inte att ångra.",
        ],
        signature: "/ Klass 8B, Björkskolan",
      },
      recall: [recallTexttyp],
    },
    musik: {
      thread: {
        practice: "Min text handlade om var unga ska få spela. Din handlar också om det: kön till kulturskolan.",
        recall: "Du läste nyss om kön till kulturskolan. Nästa text handlar också om vilka som får spela: vad det kostar.",
      },
      // Eddas modelltext handlar om elevens eget intresse, så att ämnet fångar från första raden
      model: {
        text: {
          title: "Ta inte vår replokal!",
          source: "Insändare i lokaltidningen",
          image: { src: "/intressen/musik.jpg", alt: "Händer som spelar på en akustisk gitarr.", caption: "Var ska man spela när replokalen stänger?" },
          paragraphs: [
            "Var ska vi spela när stans enda replokal försvinner? Kommunen tänker göra om den till ett förråd. Det är respektlöst.",
            "I replokalen lär vi oss att lyssna på varandra och att inte ge upp. Ett trumset går inte att ha hemma i en lägenhet.",
            "Vi kräver att kommunen låter replokalen vara kvar!",
          ],
          signature: "/ Fyra band på Åsskolan",
        },
        thinkAloud: {
          kind: "think_aloud",
          category: "texttyp",
          intro:
            "Nu tänker jag högt och visar hur jag tar reda på vilken sorts text det här är. Följ med i texten. Jag markerar det jag lägger märke till.",
          thoughts: [
            {
              label: "Kolla avsändaren",
              text: "Först kollar jag var texten kommer ifrån. Det står 'Insändare', och fyra band har skrivit under. Då vet jag redan att någon säger vad de tycker. Det är ingen neutral nyhet.",
              highlight: "/ Fyra band på Åsskolan",
            },
            {
              label: "Retorisk fråga",
              text: "Texten börjar med en fråga som inte väntar på något svar, en retorisk fråga. Den finns där för att väcka känslor hos mig som läser.",
              highlight: "Var ska vi spela när stans enda replokal försvinner?",
            },
            {
              label: "Värdeladdat ord",
              text: "Ordet 'respektlöst' är värdeladdat. En nyhetstext hade skrivit 'kommunen planerar att använda lokalen som förråd' och låtit läsaren tycka själv.",
              highlight: "respektlöst",
            },
            {
              label: "Argument",
              text: "Här kommer ett argument: i replokalen lär de sig att lyssna på varandra och att inte ge upp. Ett argument är ett skäl som stöder åsikten.",
              highlight: "I replokalen lär vi oss att lyssna på varandra och att inte ge upp.",
            },
            {
              label: "Tesen och uppmaningen",
              text: "Till sist kommer 'Vi kräver...'. Det är tesen, alltså huvudåsikten, och den slutar med en uppmaning.",
              highlight: "Vi kräver att kommunen låter replokalen vara kvar",
            },
            {
              label: "Granska: vem skriver?",
              text: "Innan jag är klar granskar jag texten. Det är fyra band som skriver, och de vill ha kvar lokalen. Därför får jag bara höra deras sida. Varför behöver kommunen ett förråd? Det står inte. Så tänker jag varje gång en text vill påverka mig: vem skriver, och vad får jag inte veta?",
              look: "source",
            },
          ],
          summary:
            "Slutsats: Tes + argument + värdeladdade ord + uppmaning = en argumenterande text, här en insändare. Syftet är att påverka. En nyhetsartikel vill i stället informera och är neutral. Och en text som vill påverka visar bara sin egen sida.",
        },
        example: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilket svar visar bäst vilken texttyp det är?",
          say: "Två elever svarade på frågan: vilken texttyp är det, och hur vet du det? Läs båda svaren. Vilket visar bäst att eleven kan texttypens särdrag?",
          options: [
            { id: "A", text: "Det är en insändare för att skribenten verkar arg.", isCorrect: false },
            {
              id: "B",
              text: "Det är en insändare. Skribenten driver en tes (\"Vi kräver att kommunen låter replokalen vara kvar\"), ger argument och använder värdeladdade ord som \"respektlöst\".",
              isCorrect: true,
            },
          ],
          correctFeedback:
            "Rätt! Svar B säger vilken texttyp det är OCH bevisar det med konkreta drag ur texten: tes, argument och värdeladdade ord. Så ser ett starkt svar ut.",
          incorrectFeedback:
            "Svar B är starkare. Svar A gissar utifrån en känsla, medan svar B pekar på konkreta drag i texten: tes, argument och värdeladdade ord.",
        },
      },
      pause: stop(
        "texttyp",
        2,
        "Stanna och tänk: informerar texten, eller vill den påverka dig? Klicka på en mening som avslöjar det.",
        ["Kön till kulturskolan är längre", "Flest vill spela gitarr", "I höst står 240 barn", "Det är dubbelt så många"],
        "Den meningen avslöjar det inte. Leta efter en mening som visar om skribenten tycker något.",
        "Där står bara vad som händer, utan att någon tycker något. Då informerar texten. Se om det håller i sig i resten.",
      ),
      review: review(
        "texttyp",
        "Edda säger: Kön beror på att det finns för få lärare. Det står ju i texten. Klicka på meningen hon bygger det på.",
        ["säger kulturskolans chef Maria Öberg"],
        "Varför ska man tänka på vem som säger det?",
        [
          "Det är chefens förklaring. Texten låter ingen annan säga varför kön har vuxit.",
          "Chefer har alltid fel om sin egen skola.",
          "Det som står inom citat är aldrig sant.",
        ],
      ),
      drag: {
        kind: "drag",
        category: "texttyp",
        prompt: "Vilka drag handlar om hur texten är uppbyggd, och vilka om språket? Dra korten till rätt hög.",
        say: "En texttyp känns igen på två sätt. Uppbyggnaden är hur texten är ordnad: rubrik, ingress och i vilken ordning sakerna kommer. Språket är vilka ord skribenten väljer. Dra varje kort till rätt hög.",
        piles: ["Uppbyggnad", "Språk"],
        cards: [
          { label: "Neutrala ord, skribenten tycker ingenting", phrase: "Det är dubbelt så många", pile: 1 },
          { label: "Ingressen säger det viktigaste först", phrase: "Kön till kulturskolan är längre än någonsin", pile: 0 },
          { label: "Exakta uppgifter som ”240 barn och unga”", pile: 1 },
          { label: "Först fakta, sedan en röst i ett citat", phrase: "säger kulturskolans chef Maria Öberg", pile: 0 },
        ],
        wrong: "Inte den högen. Handlar kortet om hur texten är ordnad, eller om vilka ord som används?",
        done: {
          board: "Uppbyggnad och språk: två sätt att känna igen en texttyp.",
          say: "Nu har du sorterat dragen. En nyhetsartikel har det viktigaste först och ett neutralt språk. Titta på båda när du ska avgöra vilken sorts text du har framför dig.",
        },
      },
      motivate: motivate(
        "texttyp",
        "Texten berättar först vad som händer, var och när. Klicka på en mening som gör det.",
        ["I höst står 240 barn", "Kön till kulturskolan är längre"],
        "Varför börjar en nyhetsartikel så?",
        [
          "För att läsaren ska få det viktigaste direkt, även om hen slutar läsa efter några rader.",
          "För att väcka starka känslor hos läsaren.",
          "För att skribenten ska kunna säga vad hen tycker.",
        ],
      ),
      more: [
        {
          id: "kronika",
          text: {
            title: "Jag kan fortfarande bara tre ackord",
            source: "Krönika",
            paragraphs: [
              "Jag har spelat gitarr i två år och kan fortfarande bara tre ackord. Min lillebror lärde sig fler på en vecka.",
              "Jag tycker ändå att man ska få spela dåligt. Musik är ingen tävling, och det blev roligare när jag slutade jämföra mig.",
            ],
            signature: "/ Leo Sand, 15",
          },
          task: genre("kronika", ["Jag har spelat gitarr i två år", "Jag tycker ändå att man ska få spela dåligt", "det blev roligare när jag slutade jämföra mig"]),
        },
        {
          id: "recension",
          text: {
            title: "Första skivan med starka refränger",
            source: "Recension",
            paragraphs: [
              "Bandet Nattbuss släpper sitt första album, Sista hållplatsen. Refrängerna sätter sig direkt, och sångerskan har en röst som man minns.",
              "Texterna är däremot ganska tunna. Betyg: fyra av fem.",
            ],
          },
          task: genre("recension", ["Refrängerna sätter sig direkt", "Texterna är däremot ganska tunna", "Betyg: fyra av fem"]),
        },
        {
          id: "berattelse",
          text: {
            title: "Första tonen",
            source: "Novell",
            paragraphs: [
              "Ridån gick upp, och strålkastaren var varmare än Ines hade trott. Hon letade efter mamma i mörkret men såg bara svarta huvuden.",
              "Spela nu, tänkte hon, innan händerna hinner förstå hur rädda de är.",
            ],
          },
          task: genre("berattelse", ["Hon letade efter mamma i mörkret", "Spela nu, tänkte hon"]),
        },
      ],
      practiceText: {
        title: "Rekordlång kö till kulturskolan",
        theme: "Texten handlar om barn och unga som vill lära sig spela ett instrument. Tänk på något du själv har fått vänta länge på.",
        source: "Nyhetsartikel",
        predict: {
          options: [
            "Hur man stämmer en gitarr",
            "Många vill börja spela, och alla får inte plats",
            "En känd artist kommer till stan",
          ],
          right: 1,
        },
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Kön till kulturskolan är längre än någonsin. Flest vill spela gitarr och trummor.",
          "I höst står 240 barn och unga i kö till kulturskolan i Lindby. Det är dubbelt så många som för två år sedan.",
          "– Vi har inte lärare så att det räcker, och det är tråkigt att behöva säga nej, säger kulturskolans chef Maria Öberg.",
        ],
        level2: [
          "Två nya lärare till våren",
          "Kommunen har lovat pengar till två nya lärare, som börjar efter jul.",
        ],
        level3: [
          "Olika länge att vänta",
          "Väntetiden skiljer sig mycket mellan instrumenten. Den som vill spela fiol får plats direkt, medan den som vill spela trummor kan få vänta i över ett år.",
        ],
        glossary: [
          { term: "kulturskola", meaning: "en skola där barn och unga lär sig spela, sjunga eller dansa på fritiden" },
          { term: "dubbelt", meaning: "två gånger så mycket" },
        ],
      },
      practice: [
        {
          kind: "choice",
          category: "texttyp",
          prompt: "Din tur! Vilken typ av sakprosatext är det här?",
          options: [
            { id: "A", text: "En debattartikel som vill påverka.", isCorrect: false },
            { id: "B", text: "En nyhetsartikel som informerar.", isCorrect: true },
            { id: "C", text: "En instruktion som förklarar hur man gör.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Texten berättar neutralt vad som händer, var och när. Den som tycker något är chefen, och hon citeras. Skribenten tar inte själv ställning.",
          incorrectFeedback:
            "Rätt svar är B. Skribenten tar inte ställning. Texten berättar vad, var och när och låter en källa (chefen) komma till tals.",
          hint: {
            text: "Tar skribenten själv ställning? Titta på vem som uttrycker en åsikt: är det skribenten eller någon som citeras?",
            highlight: "säger kulturskolans chef Maria Öberg",
          },
        },
        // Sortera: Edda markerar en mening i taget
        {
          kind: "sort",
          category: "texttyp",
          prompt: "Vem är det som talar?",
          say: "Nu sorterar du. Jag markerar en mening i taget. Är det reportern som berättar, eller någon som uttalar sig?",
          piles: ["Reportern berättar", "Någon uttalar sig"],
          items: [
            { phrase: "I höst står 240 barn", pile: 0 },
            { phrase: "Vi har inte lärare", pile: 1 },
            { phrase: "Det är dubbelt så många", pile: 0 },
          ],
          wrong: "Titta efter ett pratminus och ordet säger.",
          done: {
            board: "Fakta från reportern, åsikter i citat.",
            say: "Reportern håller sig till fakta. Det någon tycker står i ett citat med namn. Så ser en nyhetsartikel ut.",
          },
        },
        {
          kind: "free",
          category: "texttyp",
          // Eleven visar dragen genom att klicka i texten och säga vilket drag det är.
          // Frågan och bedömningsmålet nedan finns kvar för den skrivna varianten.
          pick: {
            prompt: "Klicka på två meningar som visar att det är en nyhetsartikel.",
            need: 2,
            kinds: ["Vad, var och när", "Fakta utan åsikt", "Citat från en källa", "Krav", "Värdeladdat ord"],
            items: [
              { phrase: "I höst står 240 barn och unga i kö till kulturskolan i Lindby", kind: "Vad, var och när" },
              { phrase: "Det är dubbelt så många", kind: "Fakta utan åsikt" },
              { phrase: "säger kulturskolans chef Maria Öberg", kind: "Citat från en källa" },
            ],
            miss: "Leta efter något som visar att texten berättar vad som har hänt, utan att tycka något.",
          },
          prompt:
            "Ge två drag i texten som visar att det är en nyhetsartikel. Hänvisa till texten, precis som i det bra exemplet.",
          placeholder: "Ett drag är ... till exempel ... Ett annat drag är ...",
          rubric:
            "Eleven namnger två relevanta särdrag för nyhetsartikel (neutral ton, fakta om vad/var/när direkt i början, siffror, citat från källa, skribenten tar inte ställning, ingress som sammanfattar) och kopplar dem till texten.",
          remodel:
            {
              say: "Jag tittar på första stycket. Där får jag veta vad, var och när direkt, utan att skribenten tycker något. Sedan citeras chefen, som är en källa. Neutral ton och citat från en källa är två drag i en nyhetsartikel.",
              points: [
                { label: "Vad, var och när direkt", highlight: "I höst står 240 barn och unga i kö till kulturskolan i Lindby." },
                { label: "Citat från en källa", highlight: "säger kulturskolans chef Maria Öberg" },
              ],
            },
          hint: {
            text: "Titta på första stycket: vad, var och när får du veta direkt? Och vem är det som citeras?",
            highlight: "I höst står 240 barn och unga i kö till kulturskolan i Lindby.",
          },
          fallbackFeedback:
            "Bra försök! Lyft fram att det viktigaste (vad, var, när) kommer först och att en källa citeras.",
        },
      ],
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Skolan får en egen musikstudio",
          source: "Nyhetsartikel",
          paragraphs: [
            "Från januari har Västerskolan en egen musikstudio i källaren. Där kan eleverna spela in låtar efter skoltid, tre dagar i veckan.",
            "– Vi vill att fler ska våga prova, även de som aldrig har spelat förut, säger musikläraren Jonas Ek.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "texttyp",
            prompt: "Edda säger: Studion är öppen varje dag. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: studion är öppen varje dag. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "tre dagar i veckan", kind: "Beviset" }],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Studion är öppen tre dagar i veckan, efter skoltid." },
          },
          bonusTexttyp(
            "Nyhetsartikel som vill informera. Drag: neutral ton utan åsikt från skribenten, fakta om vad, var och när direkt i början (januari, Västerskolan, tre dagar i veckan), citat från en källa (musikläraren).",
          ),
        ],
      },
      recallMore: {
        text: {
          title: "Konsert som tog en halvtimme att vakna",
          source: "Kort text",
          paragraphs: [
            "Artisten Vera Lo spelade på Stora scenen i fredags. De första låtarna lät trötta, och publiken stod mest stilla.",
            "Men när hon satte sig ensam vid pianot blev det alldeles tyst. Betyg: fyra av fem.",
          ],
        },
        task: {
          kind: "choice",
          category: "texttyp",
          prompt: "Vilken sorts text är det här?",
          options: [
            { id: "A", text: "En krönika: skribenten utgår från sig själv och tycker till.", isCorrect: false },
            { id: "B", text: "En recension: skribenten bedömer något och sätter betyg.", isCorrect: true },
            { id: "C", text: "En nyhetsartikel: reportern berättar neutralt vad som har hänt.", isCorrect: false },
          ],
          correctFeedback: "Rätt! Skribenten säger vad som var bra och dåligt och sätter ett betyg. Det är en recension, och du kände igen den utan stöd.",
          incorrectFeedback: "Det är en recension. Skribenten säger vad som var bra och dåligt med konserten och sätter ett betyg.",
        },
      },
      recallText: {
        title: "Låt alla barn få spela ett instrument",
        source: "Debattartikel",
        layout: { 0: "ingress", 3: "underrubrik", 5: "underrubrik" },
        paragraphs: [
          "Musik ska inte bara vara för dem som har råd. Avgiften till kulturskolan måste bort.",
          "Att spela ett instrument borde vara en rättighet för alla barn. Ändå kostar en termin på kulturskolan över tusen kronor i många kommuner. Det är skamligt.",
          "Barn som spelar tränar tålamod och koncentration, och de får vänner för livet. Ta bort avgiften nu!",
        ],
        level2: [
          "Instrumentet kostar också",
          "Till avgiften kommer hyran för instrumentet. För en familj med flera barn blir summan snabbt omöjlig.",
        ],
        level3: [
          "En investering, ingen utgift",
          "Den som säger att kommunen inte har råd bör tänka på vad det kostar när unga saknar något meningsfullt att göra på fritiden. Kulturskolan är en investering, inte en utgift.",
        ],
      },
      recall: [recallTexttyp],
    },
  },

  // --------------------------------------------------------------------------
  // BEFÄSTA – strategin ur minnet
  // --------------------------------------------------------------------------
  strategyRecall: {
    kind: "free",
    category: "texttyp",
    prompt:
      "Svara ur minnet, utan text: Hur tar du reda på om en sakprosatext vill påverka eller informera? Nämn minst tre saker du letar efter.",
    criteria: ["Tre saker att leta efter"],
    rubric:
      "Eleven nämner minst tre relevanta kännetecken. Påverkande text: tes/åsikt, argument, värdeladdade ord, retoriska frågor, uppmaning, avsändare som tar ställning. Informerande text: neutral ton, fakta/siffror, citat från källor, svarar på vad/var/när, förklarar samband.",
    fallbackFeedback:
      "Tänk på tes, argument och värdeladdade ord (påverka) och på neutral ton, fakta och källor (informera).",
  },
};
