import type { PartDefinition } from "../types";

export const DEL2: PartDefinition = {
  part: 2,
  title: "Lästeknik – läsa på och mellan raderna",
  goal: "Välja lästeknik (skumläsa, sökläsa, närläsa), hitta det som står i texten och dra slutsatser om det som inte står rakt ut.",
  bridge:
    "I del 1 såg du vad en text vill. Nu tränar du på hur du hittar svaren: det som står rakt ut och det som står mellan raderna.",
  exam: {
    say: "På nationella provet finns både frågor där svaret står rakt ut och frågor där du måste dra en slutsats själv. Du behöver klara båda.",
    short: "På provet: svar som står rakt ut, och svar du räknar ut.",
  },

  // --------------------------------------------------------------------------
  // MODELLERING
  // --------------------------------------------------------------------------
  model: {
    text: {
      title: "Varför sover tonåringar för lite?",
      source: "Artikel i en webbtidning",
      image: {
        src: "/texter/mobil-i-morkret.jpg",
        alt: "Tre personer ligger på rygg i ett mörkt rum och håller var sin mobil ovanför ansiktet.",
        caption: "Mobilen följer ofta med i sängen.",
      },
      layout: { 0: "ingress", 2: "underrubrik", 4: "underrubrik" },
      paragraphs: [
        "Många tonåringar sover för lite. Forskare pekar på två förklaringar, och en skola har provat en lösning.",
        "Tonåringar behöver mellan åtta och tio timmars sömn per natt. Ändå sover många högstadieelever betydligt mindre än så under skolveckorna.",
        "Kroppen och mobilen",
        "En förklaring är att kroppens inre klocka förskjuts i tonåren: man blir trött senare på kvällen. En annan är mobilen. Många ligger kvar med skärmen i sängen långt efter att lampan har släckts.",
        "Ett försök med senare start",
        "På en skola i Norrland testade man att börja skoldagen en timme senare. Efter en termin hade frånvaron från första lektionen nästan halverats, och lärarna berättade att eleverna var piggare och mer delaktiga.",
      ],
    },
    // Innan Edda läser: hon tittar på texten och bestämmer vad hon letar efter
    before: {
      kind: "think_aloud",
      category: "pa_raderna",
      heading: "Innan jag läser",
      intro:
        "En van läsare börjar inte läsa direkt. Först tittar jag på texten. Det går fort, och sedan är resten lättare.",
      thoughts: [
        {
          label: "Granska texten",
          text: "Först granskar jag texten. Var kommer den ifrån? Det står 'Artikel i en webbtidning'. Då väntar jag mig fakta och förklaringar, inte en berättelse.",
          look: "source",
        },
        {
          label: "Granska titeln",
          text: "Sedan läser jag titeln: Varför sover tonåringar för lite? Titeln är en fråga. Då vet jag vad texten ska svara på.",
          look: "title",
        },
        {
          label: "Titta på bilden",
          text: "Jag tittar på bilden. Tre personer ligger i mörkret med var sin mobil. Bilden säger mig att mobilen har med saken att göra.",
          look: "image",
        },
        {
          label: "Spana in layouten",
          text: "Nu spanar jag in hur texten ser ut. Överst står en ingress i fet stil, som säger det viktigaste. Sedan kommer två underrubriker. De visar vilka delar texten har.",
          highlight: "Kroppen och mobilen",
        },
        {
          label: "Förutspå",
          text: "Nu förutspår jag. Jag tror att texten förklarar varför unga sover för lite, att mobilen är en orsak och att en skola har provat något. När jag läser ser jag om jag hade rätt.",
        },
        {
          label: "Ställ frågor till texten",
          text: "Till sist ställer jag egna frågor till texten. Hur mycket sömn behöver man? Vad gjorde skolan, och hjälpte det? Nu har jag något att leta efter när jag läser.",
        },
      ],
      summary:
        "Innan jag läser: granska texten och titeln → titta på bilden och layouten → förutspå → ställ frågor till texten.",
    },
    thinkAloud: {
      kind: "think_aloud",
      category: "mellan_raderna",
      heading: "Medan jag läser",
      intro:
        "Nu läser jag. Jag läser inte allt på samma sätt. Jag väljer lästeknik efter vad jag letar efter.",
      thoughts: [
        {
          label: "Skumläsa för överblick",
          text: "Först skumläser jag ingressen, underrubrikerna och första meningen i varje stycke. Texten handlar om sömn, om kroppen och mobilen, och om ett försök på en skola. Jag gissade rätt.",
          highlight:
            "Tonåringar behöver mellan åtta och tio timmars sömn per natt.",
        },
        {
          label: "Sökläsa: på raderna",
          text: "Min första fråga var: hur mycket sömn behöver man? Jag sökläser efter siffror. Svaret står ordagrant: åtta till tio timmar. Det kallas att läsa PÅ raderna.",
          highlight: "mellan åtta och tio timmars sömn",
        },
        {
          label: "Red ut svåra ord",
          text: "Här står ett svårt ord: förskjuts. Jag stannar och läser resten av meningen: man blir trött senare på kvällen. Då förstår jag att klockan flyttas fram. Texten runt ordet hjälper mig.",
          highlight: "förskjuts",
        },
        {
          label: "Skapa inre bilder",
          text: "Jag gör en bild i huvudet av det jag läser. Ett mörkt rum där lampan är släckt, och bara mobilen lyser upp ett ansikte. Med bilden minns jag det bättre.",
          highlight: "Många ligger kvar med skärmen i sängen långt efter att lampan har släckts.",
        },
        {
          label: "Leta ledtrådar",
          text: "Nu kommer en svårare fråga: Vad tycker skribenten om mobilen? Det står inte 'mobilen är dålig'. Men mobilen nämns som en förklaring till att unga sover för lite. Det är en ledtråd.",
          highlight: "En annan är mobilen.",
        },
        {
          label: "Närläsa exemplet",
          text: "Jag närläser försöket. Frånvaron halverades och eleverna blev piggare. Skribenten skriver inte rakt ut att skolan borde börja senare. Men varför skulle exemplet annars vara med?",
          highlight: "frånvaron från första lektionen nästan halverats",
        },
        {
          label: "Slutsats mellan raderna",
          text: "Min slutsats MELLAN raderna: skribenten antyder att en senare skolstart kan vara bra för unga. Jag kombinerar ledtrådarna i texten med min egen logik, för det står inte ordagrant.",
        },
      ],
      summary:
        "Medan jag läser: skumläs för överblick → sökläs efter fakta (PÅ raderna) → red ut svåra ord och skapa inre bilder → närläs och kombinera ledtrådar (MELLAN raderna).",
    },
    // Provteknik: på nationella provet måste man också förstå vad frågan vill ha
    exam: {
      kind: "think_aloud",
      category: "pa_raderna",
      heading: "På provet: tolka frågan rätt",
      intro:
        "På nationella provet räcker det inte att förstå texten. Du måste också förstå frågan. Så här läser jag en fråga.",
      thoughts: [
        {
          label: "Hitta frågeordet",
          text: "Frågan är: Förklara varför tonåringar sover för lite. Jag letar upp frågeordet: förklara. Då räcker det inte att räkna upp saker. Jag måste säga varför.",
        },
        {
          label: "Hur många saker?",
          text: "Sedan ser jag hur mycket frågan vill ha. Ge två förklaringar, står det. Då letar jag efter två i texten. Inte en, och inte fem.",
          highlight: "En förklaring är att kroppens inre klocka förskjuts i tonåren",
        },
        {
          label: "Ur texten eller eget?",
          text: "Till sist: var ska svaret komma ifrån? Står det enligt texten håller jag mig till texten. Står det vad tycker du tar jag ställning själv, men jag stöder mig ändå på texten.",
        },
      ],
      summary: "Tolka frågan: frågeordet → hur många saker → ur texten eller eget.",
    },
    example: {
      kind: "choice",
      category: "mellan_raderna",
      prompt: "Vilket svar läser mellan raderna?",
      // Edda säger uppgiften. På tavlan står bara frågan och svaren.
      say:
        "Frågan var: vad vill skribenten antyda med exemplet från skolan? Läs båda svaren. Vilket läser mellan raderna?",
      options: [
        {
          id: "A",
          text: "Att frånvaron nästan halverades.",
          isCorrect: false,
        },
        {
          id: "B",
          text: "Att en senare skolstart verkar vara bra för elever, eftersom de blev piggare och var borta mindre, fast skribenten inte säger det rakt ut.",
          isCorrect: true,
        },
      ],
      correctFeedback:
        "Rätt! Svar A återger bara fakta som står i texten (på raderna). Svar B drar en slutsats och stöder den med textens ledtrådar (mellan raderna).",
      incorrectFeedback:
        "Svar B läser mellan raderna. Svar A upprepar bara det som står. Svar B drar en slutsats som inte står ordagrant och stöder den med ledtrådar.",
    },
  },

  // --------------------------------------------------------------------------
  // TRÄNA SJÄLV + ÅTERKALLA – per intresse
  // --------------------------------------------------------------------------
  themes: {
    sport: {
      thread: {
        practice: "Min text handlade om tonåringar och sömn. Din handlar också om en tonåring: Elin, som stod i hockeymålet.",
        recall: "Du läste nyss om Elin och hockeyn. Nästa text handlar också om en ung idrottare: Amina, som ska springa ett lopp.",
      },
      practiceText: {
        title: "Målvakten som nästan slutade",
        source: "Reportage",
        expressions: [
          { phrase: "lägga av", meaning: "sluta" },
        ],
        paragraphs: [
          "Elin var tretton år när hon bestämde sig för att lägga av med hockeyn. Hon var den enda tjejen i laget, och i omklädningsrummet pratade ingen med henne.",
          "– Jag älskade att stå i mål, men jag gick hem och grät efter nästan varje träning, berättar hon.",
          "Det var tränaren Johan som märkte att något var fel. Han flyttade samlingen före träningarna ut på isen, där alla var med, och lät spelarna byta omklädningsrum i par. Ett halvår senare var Elin lagkapten.",
        ],
        level2: ["I dag är hon sjutton och tränar själv ett ungdomslag två kvällar i veckan."],
        level3: [
          "– Jag vet hur lätt det är att försvinna ur en lagidrott utan att någon märker det. Därför frågar jag alltid alla i laget hur de har det, inte bara dem som syns mest, säger hon.",
        ],
        glossary: [{ term: "samling", meaning: "när laget träffas och pratar innan träningen" }],
      },
      // Stopp mitt i texten: eleven gissar vad som kommer och visar vad gissningen bygger på
      pause: {
        show: 2,
        kind: "predict",
        category: "mellan_raderna",
        prompt: "Vad tror du händer sedan?",
        say: "Stopp! Här pausar vi mitt i texten. Vad tror du händer sedan?",
        options: [
          "Elin slutar med hockeyn för gott.",
          "Någon märker hur Elin har det och gör något åt det.",
          "Elin byter till ett lag i en annan stad.",
        ],
        right: 1,
        hit: "Din gissning stämde. Du läste ledtrådarna rätt.",
        miss: "Texten tog en annan väg än du trodde. Det händer vana läsare också.",
      },
      practice: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Klicka på meningen i texten där det står hur gammal Elin var när hon ville sluta.",
          click: true,
          options: [
            { id: "A", text: "Sjutton år", isCorrect: false },
            { id: "B", text: "Tretton år", isCorrect: true },
            { id: "C", text: "Femton år", isCorrect: false },
          ],
          correctFeedback: "Rätt! Där står det ordagrant. Du sökläste på raderna.",
          incorrectFeedback:
            "Svaret står i första meningen: 'Elin var tretton år när...'. Sökläs efter siffror och åldrar.",
          hint: {
            text: "Sökläs efter en ålder i början av texten.",
            highlight: "Elin var tretton år",
          },
        },
        // Edda har fel: eleven kontrollerar hennes svar mot texten
        {
          kind: "click",
          category: "pa_raderna",
          prompt: "Edda säger: Elin gillade inte att stå i mål. Klicka på meningen som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: Elin ville sluta för att hon inte gillade att stå i mål. Hitta meningen som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "Jag älskade att stå i mål", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter vad Elin själv säger.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Elin älskade att stå i mål. Så kontrollerar man ett svar mot texten.",
          },
        },
        {
          kind: "choice",
          category: "mellan_raderna",
          prompt: "Läs MELLAN raderna: Varför ville Elin sluta?",
          options: [
            { id: "A", text: "Hon var inte tillräckligt bra som målvakt.", isCorrect: false },
            { id: "B", text: "Hon kände sig utanför och ensam i laget.", isCorrect: true },
            { id: "C", text: "Hon hade för lite tid för skolan.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Det står inte 'ensam', men ledtrådarna (ingen pratade med henne, hon grät) visar det. Du läste mellan raderna.",
          incorrectFeedback:
            "Rätt svar är B. Ledtrådarna är att ingen pratade med henne och att hon grät efter träningarna. Hon älskade ju att stå i mål.",
          hint: {
            text: "Ordet 'ensam' står inte i texten. Men vad betyder det att ingen pratade med henne i omklädningsrummet?",
            highlight: "i omklädningsrummet pratade ingen med henne",
          },
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vilken slutsats kan man dra om tränaren Johans betydelse för Elin? Stöd ditt svar med något ur texten.",
          placeholder: "Jag drar slutsatsen att ... eftersom det står att ...",
          rubric:
            "Eleven drar slutsatsen att tränaren förändrade gemenskapen i laget och att det fick Elin att stanna/trivas, och stöder det med ledtrådar (samlingen på isen, byta omklädningsrum i par, lagkapten ett halvår senare).",
          remodel:
            {
              say: "Jag jämför före och efter. Först pratade ingen med Elin, och hon ville sluta. Sedan ändrade Johan samlingen och omklädningsrummen, och ett halvår senare var hon lagkapten. Min slutsats är att Johan fick henne att bli en del av laget, fast det inte står rakt ut.",
              points: [
                { label: "Före", highlight: "i omklädningsrummet pratade ingen med henne" },
                { label: "Johan ändrar", highlight: "lät spelarna byta omklädningsrum i par" },
                { label: "Efter", highlight: "Ett halvår senare var Elin lagkapten." },
              ],
            },
          // Ledtrådspussel: eleven hittar ledtrådarna och drar sedan slutsatsen själv
          pick: {
            prompt: "Vad betydde Johan för Elin? Klicka på tre ledtrådar.",
            need: 3,
            conclude: [
              { text: "Johan gjorde Elin till en bättre målvakt.", right: false },
              { text: "Johan fick Elin att bli en del av laget.", right: true },
              { text: "Johan fick Elin att sluta med hockeyn.", right: false },
            ],
            items: [
              { phrase: "pratade ingen med henne", kind: "Före" },
              { phrase: "märkte att något var fel", kind: "Johan märker" },
              { phrase: "byta omklädningsrum i par", kind: "Johan ändrar" },
              { phrase: "Ett halvår senare var Elin lagkapten", kind: "Efter" },
            ],
            miss: "Den meningen säger inget om det. Leta efter hur det var före, vad Johan gjorde och hur det gick.",
            done: {
              board: "Tre ledtrådar blev en slutsats.",
              say: "Ingen av meningarna säger slutsatsen rakt ut. Men tillsammans visar de den. Så läser man mellan raderna.",
            },
          },
          hint: {
            text: "Jämför hur det var före och efter att Johan ändrade något. Vad hände med Elin?",
            highlight: "Ett halvår senare var Elin lagkapten.",
          },
          fallbackFeedback:
            "Bra försök! Koppla ihop det Johan ändrade med att Elin blev lagkapten.",
        },
      ],
      // Ur minnet: texttyp från del 1, utan stöd
      flashback: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten mest?",
        options: [
          { id: "A", text: "Påverka läsaren att börja spela hockey.", isCorrect: false },
          { id: "B", text: "Berätta om en människa så att läsaren förstår hur hon hade det.", isCorrect: true },
          { id: "C", text: "Ge instruktioner om hur man tränar ett lag.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Texten kräver ingenting och har inga argument. Den berättar om Elin. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten berättar om Elin. Den har varken krav, argument eller instruktioner. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren"],
        questions: [
          { text: "Varför blev Elin lagkapten till slut?", reader: "pusslaren" },
          { text: "Hur gammal var Elin när hon ville sluta?", reader: "detektiven" },
          { text: "Vill texten berätta eller övertyga?", reader: "journalisten" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Sista simmaren",
          source: "Reportage",
          paragraphs: [
            "Klockan visar redan fyra minuter när Leo, 14, vänder vid kanten för sista gången. De andra simmarna har klättrat upp ur bassängen.",
            "Ingen går hem. Lagkamraterna ställer sig längs kanten och börjar klappa i takt.",
            "När Leo slår handen i kaklet tittar han inte på tavlan. Han tittar upp mot läktaren, där hans pappa står med båda armarna i luften.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "pa_raderna",
            prompt: "Edda säger: De andra gick och bytte om medan Leo simmade klart. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: de andra gick och bytte om medan Leo simmade klart. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "Ingen går hem", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Ingen gick hem. De stannade och klappade." },
          },
          {
            kind: "free",
            category: "mellan_raderna",
            prompt: "Vad kan man förstå om vad loppet betydde för Leo och för laget? Stöd din slutsats med ledtrådar ur texten.",
            placeholder: "Jag drar slutsatsen att ... eftersom det står att ...",
            rubric: "Eleven drar slutsatsen att det viktiga var att fullfölja, inte tiden, och att laget och pappan stöttade honom. Ledtrådar: ingen går hem, lagkamraterna klappar i takt, Leo tittar inte på tavlan utan på pappan, pappan har armarna i luften.",
            hint: { text: "Vad tittar Leo på när han är i mål, och vad tittar han inte på?", highlight: "tittar han inte på tavlan" },
            fallbackFeedback: "Leta efter vad Leo och de andra GÖR. Vad säger det om vad som var viktigt?",
          },
        ],
      },
      recallText: {
        title: "Loppet i regnet",
        source: "Reportage",
        paragraphs: [
          "Klockan är halv sju på morgonen och regnet öser ner över startområdet. Amina, 16 år, drar upp huvan och stampar med fötterna för att hålla värmen.",
          "Det här är hennes första halvmaraton. För ett år sedan orkade hon knappt springa till busshållplatsen. Alla träningsdagböcker har hon sparat i en låda under sängen.",
          "När startskottet går ler hon för första gången den morgonen.",
        ],
        level2: [
          "Hennes mamma står vid sidan av banan med en skylt där det står: 'Ett år sedan – nu!'",
        ],
        level3: [
          "Efter två timmar och fjorton minuter korsar Amina mållinjen. Hon är långt ifrån snabbast, men när hon får sin medalj håller hon den länge i handen innan hon hänger den runt halsen.",
        ],
      },
      recall: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Vilken sorts lopp springer Amina?",
          options: [
            { id: "A", text: "Ett maraton", isCorrect: false },
            { id: "B", text: "Ett halvmaraton", isCorrect: true },
            { id: "C", text: "Ett terränglopp", isCorrect: false },
          ],
          correctFeedback: "Rätt! Du hittade det på raderna utan stöd.",
          incorrectFeedback: "Rätt svar är B: 'Det här är hennes första halvmaraton.' Läs noga, varje ord räknas.",
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vad kan man förstå om Aminas känslor inför loppet, och hur förändras de? Stöd din slutsats med ledtrådar ur texten.",
          rubric:
            "Eleven drar slutsatsen att Amina är nervös/spänd/frusen i början men glad/stolt/redo när loppet startar, och stöder med ledtrådar (stampar med fötterna, ler för första gången vid startskottet, har sparat träningsdagböckerna, för ett år sedan orkade hon knappt springa).",
          fallbackFeedback:
            "Leta efter vad Amina GÖR i texten: stampar, ler. Vad säger det om hur hon känner sig?",
        },
      ],
    },

    gaming: {
      thread: {
        practice: "Min text handlade om tonåringar och mobilen. Din handlar också om unga framför skärmen: ett lag som spelar ihop på nätet.",
        recall: "Du läste nyss om ett lag som spelar tillsammans. Nästa text handlar också om spelare: en natt i kö utanför en spelbutik.",
      },
      practiceText: {
        title: "Laget som aldrig har träffats",
        source: "Reportage",
        expressions: [
          { phrase: "gick ner", meaning: "slutade fungera" },
          { phrase: "på riktigt", meaning: "i verkligheten, inte bara på nätet" },
        ],
        paragraphs: [
          "Varje torsdag klockan 19 loggar fem tonåringar in på samma server. De bor i fyra olika länder och har aldrig träffats på riktigt.",
          "– Vi pratar engelska med varandra, men Lukas från Tyskland har lärt oss några tyska svordomar, skrattar Noah, 15, från Malmö.",
          "I våras kvalade laget till en europeisk turnering. När Noahs internet gick ner mitt i finalen spelade de andra fyra vidare utan att klaga, och efteråt skickade de honom en video från segern.",
        ],
        level2: [
          "Noahs föräldrar var först tveksamma till hur mycket tid han lade på spelet, men ändrade sig när de hörde honom planera taktik på flytande engelska.",
        ],
        level3: [
          "– Folk tror att man blir ensam av att spela. För mig är det tvärtom. Det här är mina bästa vänner, även om jag aldrig har kramat någon av dem, säger Noah.",
        ],
        glossary: [{ term: "kvala", meaning: "ta sig vidare till en större tävling" }],
      },
      // Stopp mitt i texten: eleven gissar vad som kommer och visar vad gissningen bygger på
      pause: {
        show: 2,
        kind: "predict",
        category: "mellan_raderna",
        prompt: "Vad tror du att texten berättar sedan?",
        say: "Stopp! Här pausar vi mitt i texten. Vad tror du att texten berättar sedan?",
        options: [
          "Något som visar att vänskapen är på riktigt.",
          "Att laget börjar bråka och delas upp.",
          "Att spelarna tröttnar och slutar spela.",
        ],
        right: 0,
        hit: "Din gissning stämde. Du läste ledtrådarna rätt.",
        miss: "Texten tog en annan väg än du trodde. Det händer vana läsare också.",
      },
      practice: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Klicka på meningen i texten där det står i hur många länder spelarna bor.",
          click: true,
          options: [
            { id: "A", text: "Fem", isCorrect: false },
            { id: "B", text: "Fyra", isCorrect: true },
            { id: "C", text: "Två", isCorrect: false },
          ],
          correctFeedback: "Rätt! Där står det ordagrant. Du sökläste på raderna.",
          incorrectFeedback:
            "Svaret står i andra meningen. Fem är antalet spelare, men de bor i fyra olika länder. Läs noga vad siffran gäller!",
          hint: {
            text: "Det finns två siffror i första stycket. Vilken handlar om länder?",
            highlight: "De bor i fyra olika länder",
          },
        },
        // Edda har fel: eleven kontrollerar hennes svar mot texten
        {
          kind: "click",
          category: "pa_raderna",
          prompt: "Edda säger: Laget pratar svenska med varandra. Klicka på meningen som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: laget pratar svenska med varandra. Hitta meningen som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "Vi pratar engelska med varandra", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter vad Noah säger om språket.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. De pratar engelska. Så kontrollerar man ett svar mot texten.",
          },
        },
        {
          kind: "choice",
          category: "mellan_raderna",
          prompt: "Läs MELLAN raderna: Vad visar det att laget skickade en video till Noah efter segern?",
          options: [
            { id: "A", text: "Att de ville skryta inför honom.", isCorrect: false },
            {
              id: "B",
              text: "Att de brydde sig om honom och ville att han skulle känna sig delaktig.",
              isCorrect: true,
            },
            { id: "C", text: "Att de var arga för att han försvann.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! De klagade inte och delade segern med honom. Det visar omtanke, fast det inte står rakt ut.",
          incorrectFeedback:
            "Rätt svar är B. Ledtråden är 'utan att klaga'. De var inte arga, de ville dela segern med honom.",
          hint: {
            text: "Hur reagerade de när hans internet gick ner? Vad säger det om relationen?",
            highlight: "spelade de andra fyra vidare utan att klaga",
          },
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vilken slutsats kan man dra om vänskapen i laget, trots att de aldrig har träffats? Stöd ditt svar med texten.",
          placeholder: "Jag drar slutsatsen att ... eftersom det står att ...",
          rubric:
            "Eleven drar slutsatsen att vänskapen är äkta/stark/omtänksam trots avståndet och stöder det med ledtrådar (ses varje torsdag, skämtar med varandra, klagar inte, skickar video efter segern).",
          remodel:
            {
              say: "Jag letar efter vad de gör för varandra. De spelade vidare utan att klaga när Noahs internet gick ner, och efteråt skickade de en video från segern. Min slutsats är att vänskapen är på riktigt, fast de aldrig har träffats.",
              points: [
                { label: "De klagar inte", highlight: "spelade de andra fyra vidare utan att klaga" },
                { label: "De delar segern", highlight: "skickade de honom en video från segern" },
              ],
            },
          // Ledtrådspussel: eleven hittar ledtrådarna och drar sedan slutsatsen själv
          pick: {
            prompt: "Hur är spelarna mot varandra? Klicka på två ledtrådar.",
            need: 2,
            conclude: [
              { text: "De bryr sig om varandra på riktigt.", right: true },
              { text: "De tävlar mest mot varandra.", right: false },
              { text: "De känner knappt varandra.", right: false },
            ],
            items: [
              { phrase: "loggar fem tonåringar in på samma server", kind: "De ses varje vecka" },
              { phrase: "skrattar Noah", kind: "De skämtar ihop" },
              { phrase: "utan att klaga", kind: "De delar segern" },
            ],
            miss: "Den meningen visar inte hur de är mot varandra. Leta efter något de gör ihop eller för varandra.",
            done: {
              board: "Två ledtrådar blev en slutsats.",
              say: "Det står aldrig att de är goda vänner. Men det de gör för varandra visar det. Så läser man mellan raderna.",
            },
          },
          hint: {
            text: "Leta efter saker de GÖR för varandra. Vad säger de om vänskapen?",
            highlight: "skickade de honom en video från segern",
          },
          fallbackFeedback: "Bra försök! Koppla din slutsats till vad laget gör för varandra.",
        },
      ],
      // Ur minnet: texttyp från del 1, utan stöd
      flashback: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten mest?",
        options: [
          { id: "A", text: "Varna för att unga spelar för mycket.", isCorrect: false },
          { id: "B", text: "Förklara hur man kvalar till en turnering.", isCorrect: false },
          { id: "C", text: "Berätta om ett lag och deras vänskap.", isCorrect: true },
        ],
        correctFeedback: "Rätt. Texten kräver ingenting och har inga argument. Den berättar om laget. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten berättar om laget. Den har varken krav, argument eller instruktioner. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren"],
        questions: [
          { text: "Vilken dag spelar laget?", reader: "detektiven" },
          { text: "Vill texten berätta eller övertyga?", reader: "journalisten" },
          { text: "Vad säger videon om hur vännerna är?", reader: "pusslaren" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Försök nummer 313",
          source: "Reportage",
          paragraphs: [
            "Rummet är mörkt, förutom skärmen. Tindra, 15, har spelat samma bana 312 gånger den här månaden. Hon har räknat.",
            "I kväll sänder hon försöket direkt. Fyrtio personer tittar, och i chatten skriver hennes lillebror hejarop med stora bokstäver.",
            "När tiden stannar på ett nytt personbästa sitter hon alldeles stilla. Sedan lägger hon ifrån sig kontrollen och torkar händerna på byxorna.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "pa_raderna",
            prompt: "Edda säger: Ingen tittade när Tindra spelade. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: ingen tittade när Tindra spelade. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "Fyrtio personer tittar", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Fyrtio personer tittade, och hennes lillebror hejade." },
          },
          {
            kind: "free",
            category: "mellan_raderna",
            prompt: "Vad kan man förstå om hur Tindra kände sig under försöket? Stöd din slutsats med ledtrådar ur texten.",
            placeholder: "Jag drar slutsatsen att ... eftersom det står att ...",
            rubric: "Eleven drar slutsatsen att Tindra var nervös/spänd och att det betydde mycket för henne efter lång kamp. Ledtrådar: 312 försök som hon har räknat, hon sitter alldeles stilla, hon torkar händerna på byxorna (svettiga händer), hon sänder direkt inför publik.",
            hint: { text: "Varför torkar man händerna på byxorna?", highlight: "torkar händerna på byxorna" },
            fallbackFeedback: "Leta efter vad Tindra GÖR efteråt. Vad säger det om hur det kändes?",
          },
        ],
      },
      recallText: {
        title: "Natten före releasen",
        source: "Reportage",
        paragraphs: [
          "Kön utanför spelbutiken ringlar sig runt hörnet. Det är minus fem grader, men ingen verkar bry sig. Någon har tagit med en termos varm choklad som går runt i kön.",
          "Ella, 14, har stått här sedan klockan åtta på kvällen. I fickan har hon pengarna hon har tjänat på att rasta grannens hund i tre månader.",
          "När dörrarna öppnas vid midnatt är det hon som får den första kartongen.",
        ],
        level2: ["Expediten räcker över spelet och säger att hon har stått i kö längst av alla."],
        level3: [
          "Hade hon inte kunnat ladda ner spelet hemma i stället? Jo. Men då hade det inte varit samma sak, förklarar hon och kramar kartongen hårt mot jackan.",
        ],
      },
      recall: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Hur har Ella fått ihop pengarna till spelet?",
          options: [
            { id: "A", text: "Hon har fått dem i present.", isCorrect: false },
            { id: "B", text: "Hon har rastat grannens hund.", isCorrect: true },
            { id: "C", text: "Hon har sålt gamla spel.", isCorrect: false },
          ],
          correctFeedback: "Rätt! Du hittade det på raderna utan stöd.",
          incorrectFeedback: "Rätt svar är B: 'pengarna hon har tjänat på att rasta grannens hund'.",
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vad betyder spelet för Ella? Dra en slutsats och stöd den med ledtrådar ur texten.",
          rubric:
            "Eleven drar slutsatsen att spelet/ögonblicket är mycket viktigt för Ella, att hon har längtat och kämpat för det, och stöder det med ledtrådar (köat sedan kl. 20 i kylan, tjänat pengarna själv i tre månader, först i kön).",
          fallbackFeedback:
            "Leta efter vad Ella har gjort för att få spelet. Vad säger det om hur viktigt det är?",
        },
      ],
    },

    natur: {
      thread: {
        practice: "Min text handlade om sömn. Din handlar om något annat, men du läser den på samma sätt: vargen, som har kommit tillbaka till Sverige.",
        recall: "Du läste nyss om vargen. Nästa text handlar också om ett vilt djur nära människor: en igelkott i en trädgård.",
      },
      practiceText: {
        title: "Vargen som kom tillbaka",
        source: "Reportage",
        paragraphs: [
          "Under stora delar av 1900-talet var vargen nästan utrotad i Sverige. Men i början av 1980-talet vandrade några vargar in från Finland och Ryssland, och i dag finns det några hundra i landet.",
          "Fårbonden Karin har satt upp ett nytt elstängsel runt hagen. – Förra sommaren hittade jag tre döda lamm. Sedan dess sover jag dåligt, säger hon.",
          "Samtidigt åker turister långt för att få höra vargarna yla i skymningen.",
        ],
        level2: [
          "För Karin är vargen ett hot mot det hon lever av. För turisterna är den en symbol för vild natur.",
        ],
        level3: [
          "Politikerna står mitt emellan. Hur många vargar ska Sverige ha, och vem ska bära kostnaden när vargen tar tamdjur? Frågan har delat landsbygd och stad i flera decennier.",
        ],
        glossary: [
          { term: "utrotad", meaning: "helt försvunnen" },
          { term: "skymning", meaning: "när det håller på att bli mörkt" },
        ],
      },
      // Stopp mitt i texten: eleven gissar vad som kommer och visar vad gissningen bygger på
      pause: {
        show: 1,
        kind: "predict",
        category: "mellan_raderna",
        prompt: "Vad tror du att texten berättar sedan?",
        say: "Stopp! Här pausar vi mitt i texten. Vad tror du att texten berättar sedan?",
        options: [
          "Hur man jagar varg.",
          "Vilka andra djur som har försvunnit.",
          "Hur människor reagerar på att vargen är tillbaka.",
        ],
        right: 2,
        hit: "Din gissning stämde. Du läste ledtrådarna rätt.",
        miss: "Texten tog en annan väg än du trodde. Det händer vana läsare också.",
      },
      practice: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Klicka på meningen i texten där det står varifrån vargarna kom.",
          click: true,
          options: [
            { id: "A", text: "Från Norge och Danmark", isCorrect: false },
            { id: "B", text: "Från Finland och Ryssland", isCorrect: true },
            { id: "C", text: "Från Tyskland", isCorrect: false },
          ],
          correctFeedback: "Rätt! Där står det ordagrant. Du sökläste på raderna.",
          incorrectFeedback: "Svaret står i andra meningen i första stycket. Sökläs efter landsnamn.",
          hint: {
            text: "Sökläs efter landsnamn i första stycket.",
            highlight: "vandrade några vargar in från Finland och Ryssland",
          },
        },
        // Edda har fel: eleven kontrollerar hennes svar mot texten
        {
          kind: "click",
          category: "pa_raderna",
          prompt: "Edda säger: Det har alltid funnits gott om varg i Sverige. Klicka på meningen som visar att hon har fel.",
          say: "Nu testar du mig. Jag säger: det har alltid funnits gott om varg i Sverige. Hitta meningen som visar att jag har fel.",
          need: 1,
          items: [
            { phrase: "nästan utrotad", kind: "Beviset" },
          ],
          miss: "Den meningen säger inte emot mig. Leta efter hur det var förr.",
          done: {
            board: "Du hittade beviset.",
            say: "Där fick du mig. Vargen var nästan utrotad. Så kontrollerar man ett svar mot texten.",
          },
        },
        {
          kind: "choice",
          category: "mellan_raderna",
          prompt: "Läs MELLAN raderna: Varför har Karin satt upp ett nytt elstängsel?",
          options: [
            { id: "A", text: "För att hålla turisterna borta.", isCorrect: false },
            {
              id: "B",
              text: "För att hon är rädd att vargar ska döda fler av hennes djur.",
              isCorrect: true,
            },
            { id: "C", text: "För att fåren brukar rymma.", isCorrect: false },
          ],
          correctFeedback:
            "Rätt! Texten säger inte varför, men du kopplade ihop stängslet med de döda lammen.",
          incorrectFeedback:
            "Rätt svar är B. Koppla ihop stängslet med att hon hittade tre döda lamm och sover dåligt.",
          hint: {
            text: "Texten säger inte rakt ut varför. Koppla ihop stängslet med vad hon hittade förra sommaren.",
            highlight: "hittade jag tre döda lamm",
          },
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vad vill skribenten visa genom att berätta både om Karin och om turisterna? Dra en slutsats med stöd i texten.",
          placeholder: "Skribenten vill visa att ... eftersom ...",
          rubric:
            "Eleven drar slutsatsen att vargen väcker helt olika känslor hos olika grupper (hot mot försörjning vs. upplevelse av vild natur) och stöder med texten (döda lamm/sover dåligt vs. turister åker långt; ordet 'Samtidigt' markerar kontrast).",
          remodel:
            {
              say: "Ordet 'Samtidigt' visar att två saker ställs mot varandra. Karin hittade döda lamm och sover dåligt, men turister åker långt för att höra vargarna. Min slutsats är att skribenten vill visa att vargen väcker helt olika känslor hos olika människor.",
              points: [
                { label: "Karin: ett hot", highlight: "hittade jag tre döda lamm" },
                { label: "Kontrast", highlight: "Samtidigt" },
                { label: "Turisterna: en upplevelse", highlight: "åker turister långt" },
              ],
            },
          // Ledtrådspussel: eleven hittar en ledtråd från varje sida och drar sedan slutsatsen själv
          pick: {
            prompt: "Hur ser människor på vargen? Klicka på en ledtråd från två olika håll.",
            need: 2,
            conclude: [
              { text: "Alla är rädda för vargen.", right: false },
              { text: "Alla tycker att vargen är spännande.", right: false },
              { text: "Vargen väcker helt olika känslor hos olika människor.", right: true },
            ],
            items: [
              { phrase: "nytt elstängsel", kind: "Karin: ett hot" },
              { phrase: "tre döda lamm", kind: "Karin: ett hot" },
              { phrase: "sover jag dåligt", kind: "Karin: ett hot" },
              { phrase: "åker turister långt", kind: "Turisterna: en upplevelse" },
            ],
            miss: "Den meningen handlar om vargens historia. Leta efter vad människor känner inför vargen.",
            done: {
              board: "Två sidor blev en slutsats.",
              say: "Karin är rädd om sina lamm, och turisterna reser långt för att höra vargen. Det står aldrig att människor tycker olika. Det syns när de två står bredvid varandra.",
            },
          },
          hint: {
            text: "Ordet 'Samtidigt' visar en kontrast. Vad tycker Karin om vargen, och vad tycker turisterna?",
            highlight: "Samtidigt",
          },
          fallbackFeedback: "Bra försök! Jämför Karins och turisternas syn på vargen.",
        },
      ],
      // Ur minnet: texttyp från del 1, utan stöd
      flashback: {
        kind: "choice",
        category: "texttyp",
        prompt: "Vad vill den här texten mest?",
        options: [
          { id: "A", text: "Visa hur olika människor ser på vargen, utan att ta ställning.", isCorrect: true },
          { id: "B", text: "Få läsaren att tycka att vargen ska bort.", isCorrect: false },
          { id: "C", text: "Lära läsaren hur man bygger ett elstängsel.", isCorrect: false },
        ],
        correctFeedback: "Rätt. Texten låter båda sidor höras och kräver ingenting själv. Den frågan kom utan förvarning, och du plockade fram det själv.",
        incorrectFeedback: "Texten låter båda sidor höras och kräver ingenting själv. Den vill visa, inte påverka. Den frågan kom utan förvarning, och du plockade fram det själv.",
      },
      // Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är
      which: {
        kind: "which",
        prompt: "Vilken läsare behövs?",
        say: "Nu svarar du inte på frågorna. Du säger bara vilken läsare som behövs för att svara.",
        readers: ["journalisten", "detektiven", "pusslaren"],
        questions: [
          { text: "Vill texten berätta eller övertyga?", reader: "journalisten" },
          { text: "Vad känner Karin inför vargen?", reader: "pusslaren" },
          { text: "När kom vargarna tillbaka?", reader: "detektiven" },
        ],
        done: {
          board: "Rätt läsare till varje fråga.",
          say: "Du avgjorde själv vilken sorts fråga det var. Det är du som väljer hur du läser.",
        },
      },
      // En text till, om återkallningen inte höll: då tränar eleven en gång till med stöd
      bonus: {
        text: {
          title: "Morgonen vid fågeltornet",
          source: "Reportage",
          paragraphs: [
            "Det är fortfarande mörkt när Sam, 13, cyklar ut till sjön. I ryggsäcken ligger en kikare som han har fått låna av sin morfar.",
            "I tornet står redan fem vuxna. Ingen säger något, men en kvinna flyttar sig så att Sam får plats vid räcket.",
            "När tranorna lyfter glömmer Sam bort kikaren. Han står bara med öppen mun tills den sista fågeln har försvunnit bakom skogen.",
          ],
        },
        tasks: [
          {
            kind: "click",
            category: "pa_raderna",
            prompt: "Edda säger: Sam var ensam i tornet. Klicka på meningen som visar att hon har fel.",
            say: "Jag säger: sam var ensam i tornet. Hitta meningen som visar att jag har fel.",
            need: 1,
            items: [{ phrase: "fem vuxna", kind: "Beviset" }, ],
            miss: "Den meningen säger inte emot mig. Läs en gång till och leta efter det som inte stämmer med det jag sa.",
            done: { board: "Du hittade beviset.", say: "Där fick du mig. Det stod redan fem vuxna i tornet." },
          },
          {
            kind: "free",
            category: "mellan_raderna",
            prompt: "Vad kan man förstå om vad Sam kände när tranorna lyfte? Stöd din slutsats med ledtrådar ur texten.",
            placeholder: "Jag drar slutsatsen att ... eftersom det står att ...",
            rubric: "Eleven drar slutsatsen att Sam blev förundrad/överväldigad och att det var viktigt för honom. Ledtrådar: han glömmer kikaren, står med öppen mun, står kvar tills sista fågeln försvunnit, cyklade ut i mörkret.",
            hint: { text: "Sam hade med sig en kikare. Vad händer med den när tranorna lyfter?", highlight: "glömmer Sam bort kikaren" },
            fallbackFeedback: "Leta efter vad Sam GÖR när tranorna lyfter. Vad säger det om vad han känner?",
          },
        ],
      },
      recallText: {
        title: "Igelkotten i trädgården",
        source: "Reportage",
        paragraphs: [
          "Varje kväll vid niotiden prasslar det i rabatten hos familjen Berg. Tolvårige Ali ligger på magen i gräset med en ficklampa som har rött filter.",
          "– Om man lyser med vanligt ljus springer den, viskar han.",
          "Igelkotten har han döpt till Sixten. Ali har ställt ut ett fat med kattmat och grävt ett litet hål under staketet, så att Sixten kan ta sig mellan trädgårdarna.",
        ],
        level2: [
          "Igelkottarna har blivit färre i Sverige, bland annat för att trädgårdar har blivit mer inhägnade och städade.",
        ],
        level3: [
          "I skolan har Ali hållit en redovisning om igelkottar. Efteråt grävde tre klasskamrater egna hål under sina staket. – Det känns som att Sixten har fått fler vägar att gå, säger Ali.",
        ],
      },
      recall: [
        {
          kind: "choice",
          category: "pa_raderna",
          prompt: "Vad har Ali ställt ut åt igelkotten?",
          options: [
            { id: "A", text: "Ett fat med kattmat", isCorrect: true },
            { id: "B", text: "Ett fat med mjölk", isCorrect: false },
            { id: "C", text: "En skål med frukt", isCorrect: false },
          ],
          correctFeedback: "Rätt! Du hittade det på raderna utan stöd.",
          incorrectFeedback: "Rätt svar är A: 'ett fat med kattmat'. Läs noga vad som faktiskt står.",
        },
        {
          kind: "free",
          category: "mellan_raderna",
          prompt:
            "Vad kan man förstå om vad Ali känner för igelkotten? Stöd din slutsats med ledtrådar ur texten.",
          rubric:
            "Eleven drar slutsatsen att Ali bryr sig mycket om/är omtänksam mot/fascinerad av igelkotten och stöder det med ledtrådar (varje kväll, rött ljus för att inte skrämma, viskar, har döpt den, ställer ut mat, gräver hål under staketet).",
          fallbackFeedback:
            "Leta efter vad Ali GÖR för igelkotten. Vad säger det om hans känslor?",
        },
      ],
    },
  },

  // --------------------------------------------------------------------------
  // BEFÄSTA – strategin ur minnet
  // --------------------------------------------------------------------------
  strategyRecall: {
    kind: "free",
    category: "mellan_raderna",
    prompt:
      "Svara ur minnet, utan text: Vad är skillnaden mellan att läsa PÅ raderna och MELLAN raderna? Berätta också när du skumläser, sökläser och närläser.",
    criteria: ["På raderna", "Mellan raderna", "Lästeknikerna"],
    rubric:
      "Eleven förklarar att på raderna = information som står uttryckligen i texten, och mellan raderna = slutsatser som man drar genom att kombinera ledtrådar med egen logik. Eleven beskriver lästeknikerna: skumläsa för överblick, sökläsa efter specifik information, närläsa för djupare förståelse.",
    fallbackFeedback:
      "På raderna = det står i texten. Mellan raderna = du drar en slutsats av ledtrådar. Skumläs → sökläs → närläs.",
  },
};
