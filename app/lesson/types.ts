// ============================================================================
// Typer för läsförståelseflödet
// ============================================================================

export type QuestionCategory =
  | "texttyp"
  | "pa_raderna"
  | "mellan_raderna"
  | "sammanfatta"
  | "resonera";

/** Elevens valda intresse – styr vilka texter som används i del 1–4. */
export type Interest = "sport" | "gaming" | "natur" | "musik";

/**
 * Textnivå. Nivå 1 = kort grundtext med ordförklaringar.
 * Nivå 2 och 3 lägger till fler stycken (mer information att sålla i)
 * med svårare ord. Frågorna går alltid att besvara utifrån grundtexten.
 */
export type Level = 1 | 2 | 3 | 4;

/** Progressionen inom varje del: modellering → träna själv → återkalla utan stöd. */
export type Phase =
  | "intro"
  | "repetition"
  | "modellering"
  | "traning"
  | "aterkallning"
  | "karta"
  | "diagnos"
  | "resultat";

export type ReadingText = {
  title: string;
  /** Texttyp/källa som visas ovanför rubriken, t.ex. "Insändare". */
  source?: string;
  /** Grundtexten – visas alltid. */
  paragraphs: string[];
  /** Extra stycken som läggs till på nivå 2 och uppåt. */
  level2?: string[];
  /** Extra stycken som läggs till på nivå 3 och uppåt. */
  level3?: string[];
  /** Extra stycken som läggs till på nivå 4: steget mot provtextens längd. */
  level4?: string[];
  /** Undertecknare e.d. som alltid ska stå sist. */
  signature?: string;
  /** Ordförklaringar – visas bara på nivå 1 när stöd är tillåtet. */
  glossary?: { term: string; meaning: string }[];
  /**
   * Textens layout: vilka stycken som är ingress eller underrubrik. Numren
   * räknas i den text eleven ser, så stycken efter grundtexten hör till nivå 2 och uppåt.
   */
  layout?: Record<number, "ingress" | "underrubrik">;
  /**
   * Förutspå: innan eleven läser gissar hen utifrån rubriken vad texten
   * handlar om. `right` är det alternativ som stämmer.
   */
  predict?: { options: string[]; right: number };
  /** Uttryck och bildspråk i grundtexten som Edda går igenom före läsningen. */
  expressions?: { phrase: string; meaning: string }[];
  /** Bild som hör till texten, med bildtext. */
  image?: { src: string; alt: string; caption?: string };
  /**
   * Eddas förberedelse på temat: vad texten handlar om och varför den angår
   * eleven. Sägs före läsningen när texten inte handlar om elevens eget intresse.
   */
  theme?: string;
  /**
   * Aktivera förkunskaper: innan eleven läser klickar hen på det hen redan
   * känner igen om ämnet. Inget är fel, så det bedöms inte.
   */
  know?: { about: string; options: string[] };
  /**
   * Egna frågor: innan eleven läser väljer hen en fråga att läsa efter. `answer`
   * är en fras ur meningen i grundtexten där svaret står.
   */
  questions?: { text: string; answer: string }[];
};

/** En liten AI-stöttning: tips på tavlan + markering i texten. */
export type Hint = {
  text: string;
  highlight?: string;
};

export type OptionId = "A" | "B" | "C";

export type ChoiceTask = {
  kind: "choice";
  category: QuestionCategory;
  /** Den korta frågan som står på tavlan. */
  prompt: string;
  /** Det Edda säger innan frågan visas, om uppgiften behöver förklaras. */
  say?: string;
  options: {
    id: OptionId;
    text: string;
    isCorrect: boolean;
    /**
     * Elevexempel: vilken nivå svaret ligger på och vad som gör det till den nivån.
     * Visas bredvid svaret när eleven har valt, så att kraven blir synliga.
     */
    level?: { step: 1 | 2 | 3; name: string; why: string };
  }[];
  correctFeedback: string;
  incorrectFeedback: string;
  hint?: Hint;
  /**
   * Eleven svarar genom att klicka på meningen i texten där svaret står, i
   * stället för att välja ett alternativ. Meningen är den som innehåller
   * `hint.highlight`.
   */
  click?: boolean;
};

/**
 * Para ihop rubrik med stycke: Edda markerar ett stycke i taget i grundtexten
 * och eleven väljer rubriken som säger styckets huvudtanke.
 */
export type MatchTask = {
  kind: "match";
  category: QuestionCategory;
  prompt: string;
  /** Det Edda säger innan uppgiften. */
  say?: string;
  /** En rubrik per stycke i grundtexten, i styckenas ordning. */
  headings: string[];
  /** Det Edda säger när alla rubriker sitter. */
  done: string;
};

/**
 * Eleven svarar genom att klicka i texten i stället för att skriva. Tre
 * varianter delar samma mekanik:
 * - visa dragen (`kinds` finns): klicka på en mening och välj vilket drag den visar
 * - ledtrådspussel (inga `kinds`): klicka på ledtrådarna som leder till Eddas slutsats
 * - hitta kärnan (`mode: "core"`): klicka på det viktigaste i varje stycke
 * Meningar som inte står i `items` är fel. Utan `kinds` räknas varje `kind`
 * bara en gång, så att eleven måste hitta olika sorters ledtrådar.
 */
export type PickSpec = {
  /** Frågan som står i rutan. */
  prompt: string;
  /** Så många meningar eleven ska hitta. */
  need: number;
  /** Namnen eleven väljer mellan. Saknas de räcker klicket. */
  kinds?: string[];
  /** Meningarna i grundtexten: en fras ur meningen och vad den visar. */
  items: { phrase: string; kind: string }[];
  /** Det Edda säger när eleven klickar på en mening som inte räknas. */
  miss: string;
  /** Kärnan: det eleven hittar blir gult, och resten tonas ned när allt är hittat. */
  mode?: "core";
  /** Det som står i rutan och det Edda säger när allt är hittat. */
  done?: { board: string; say: string };
  /**
   * Eleven drar slutsatsen själv: när ledtrådarna är hittade väljer hen vilken
   * slutsats de leder till. Exakt en stämmer.
   */
  conclude?: { text: string; right: boolean }[];
  /** Frågan som står ovanför slutsatserna. Annars "Vilken slutsats kan du dra?". */
  concludeAsk?: string;
};

/**
 * En klickuppgift som står för sig själv, till exempel "Edda har fel": Edda säger
 * något som inte stämmer och eleven klickar på meningen som visar det.
 */
export type ClickTask = PickSpec & {
  kind: "click";
  category: QuestionCategory;
  /**
   * Stopp mitt i texten: bara så här många stycken av grundtexten syns, och
   * eleven läser resten när hen har klickat.
   */
  show?: number;
  /** Det Edda säger innan uppgiften. */
  say?: string;
  done: { board: string; say: string };
};

/**
 * Sortera: Edda markerar en mening i taget och eleven lägger den i en av två
 * högar, till exempel fakta eller åsikt.
 */
export type SortTask = {
  kind: "sort";
  category: QuestionCategory;
  prompt: string;
  say?: string;
  piles: [string, string];
  /** Meningarna i grundtexten, i den ordning Edda markerar dem. */
  items: { phrase: string; pile: 0 | 1 }[];
  /** Det som står i rutan när eleven väljer fel hög. */
  wrong: string;
  /** Det som står och sägs när allt är sorterat. */
  done: { board: string; say: string };
};

/**
 * Dra till rätt hög: eleven drar ett kort i taget till en av två högar, till
 * exempel textens uppbyggnad eller språk. På pekskärm går det också att
 * trycka på kortet och sedan på högen.
 */
export type DragTask = {
  kind: "drag";
  category: QuestionCategory;
  prompt: string;
  /** Det Edda säger innan uppgiften. */
  say: string;
  piles: [string, string];
  /** Korten. `phrase` är stället i grundtexten som kortet handlar om, om det finns ett. */
  cards: { label: string; phrase?: string; pile: 0 | 1 }[];
  /** Det som står i rutan när kortet hamnar i fel hög. */
  wrong: string;
  /** Det som står och sägs när alla kort ligger rätt. */
  done: { board: string; say: string };
};

/**
 * Stycke för stycke (GIST): eleven tar ett stycke i taget och klickar på
 * nyckelorden i det. Ingenting skrivs. Uppgiften bedöms inte: eleven jämför
 * sina nyckelord med Eddas, och hittar sedan kärnan i nästa uppgift.
 */
export type GistTask = {
  kind: "gist";
  category: QuestionCategory;
  prompt: string;
  /** Det Edda säger innan uppgiften. */
  say: string;
  /** Eddas nyckelord för varje stycke i grundtexten, i styckenas ordning. */
  keywords: string[][];
  /** Det som står och sägs när alla stycken är klara. */
  done: { board: string; say: string };
};

/**
 * Stopp mitt i texten: eleven har bara läst början, gissar vad som kommer
 * sedan och klickar på meningen som fick hen att tro det. En gissning kan
 * inte vara fel, så den bedöms inte.
 */
export type PredictTask = {
  kind: "predict";
  category: QuestionCategory;
  prompt: string;
  /** Så många stycken av grundtexten som visas innan texten stannar. */
  show: number;
  /** Det Edda säger när texten stannar. */
  say: string;
  options: string[];
  /** Det alternativ som stämmer med fortsättningen. */
  right: number;
  /** Raden som står när eleven har läst hela texten: gissningen stämde, eller inte. */
  hit: string;
  miss: string;
};

/** Läsfigurerna, se `figures.ts`. */
export type ReaderId = "detektiven" | "pusslaren" | "analytikern" | "journalisten";

/**
 * Vilken läsare behövs? Eleven får en fråga om texten och väljer vilken
 * figur som ska svara på den. Frågan besvaras inte: det är valet av
 * lässätt som tränas, eftersom provet aldrig säger vilken sorts fråga det är.
 */
export type WhichTask = {
  kind: "which";
  prompt: string;
  say: string;
  /** Figurerna eleven väljer mellan: de som har tränats hittills. */
  readers: ReaderId[];
  questions: { text: string; reader: ReaderId }[];
  done: { board: string; say: string };
};

/**
 * Ordna stegen: stegen i en strategi står i fel ordning, och eleven klickar
 * dem i rätt ordning. En snabb vinst som ändå plockar fram strategin ur minnet.
 */
export type OrderTask = {
  kind: "order";
  prompt: string;
  say: string;
  /** Stegen i rätt ordning. */
  steps: string[];
  done: { board: string; say: string };
};

export type FreeTask = {
  kind: "free";
  category: QuestionCategory;
  prompt: string;
  /** Meningsstartare – visas bara när stöd är tillåtet. */
  placeholder?: string;
  /** Bedömningsmål som skickas till AI:n. */
  rubric: string;
  /**
   * Omvisning: hur Edda själv tänker fram svaret. Används bara i träningen,
   * när eleven har försökt två gånger utan att komma fram.
   */
  remodel?: {
    /** Det Edda säger. */
    say: string;
    /** Stödorden som står kvar på tavlan, med stället i texten hon pekar på. */
    points: { label: string; highlight?: string }[];
  };
  /** Eleven svarar genom att klicka i texten i stället för att skriva. Se `PickSpec`. */
  pick?: PickSpec;
  /**
   * Bygg resonemanget: innan eleven skriver väljer hen sida, klickar på ett
   * belägg i texten och väljer förklaringen som binder ihop dem. Bara i träningen.
   */
  build?: {
    /** Det Edda säger innan första biten. */
    say: string;
    sides: {
      /** Påståendet, som står på knappen. */
      claim: string;
      /** Fraser ur meningarna i grundtexten som stöder påståendet. */
      evidence: string[];
      /** Förklaringar att välja mellan. Exakt en binder ihop påstående och belägg. */
      explain: { text: string; right: boolean }[];
    }[];
    /** Det Edda säger när eleven klickar på en mening som inte stöder påståendet. */
    miss: string;
  };
  /** Poäng på frågan, som på nationella provet. Visar hur utförligt svaret ska vara. */
  points?: number;
  /** Egen bocklista för frågan. Annars gäller standardkraven för förmågan. */
  criteria?: string[];
  hint?: Hint;
  /** Används om AI-bedömningen inte svarar. */
  fallbackFeedback: string;
};

export type ThinkAloudTask = {
  kind: "think_aloud";
  category: QuestionCategory;
  /** Egen rubrik i Eddas ruta, t.ex. "Innan jag läser". */
  heading?: string;
  intro: string;
  /**
   * En tanke i taget. `label` är stödordet som står på tavlan medan Edda
   * säger `text` – eleven ska inte behöva läsa och lyssna på samma mening.
   */
  thoughts: {
    label: string;
    text: string;
    highlight?: string;
    /** Det Edda tittar på som inte är löptext: källan, titeln eller bilden. */
    look?: "source" | "title" | "image";
  }[];
  summary: string;
};

/**
 * Läsloggen: korta frågor om hur eleven själv läser. Ett klick per fråga,
 * inget svar är fel, och Edda svarar med ett råd.
 */
export type ReflectTask = {
  kind: "reflect";
  prompt: string;
  /** Det Edda säger innan första frågan. */
  say: string;
  questions: { id: string; ask: string; options: { text: string; reply: string }[] }[];
  /** Det som står och sägs när alla frågor är besvarade. */
  done: { board: string; say: string };
};

/**
 * Elevens val: Edda visar de valbara uppgifterna på texten, och eleven väljer
 * vilka hen vill göra. De andra hoppas över.
 */
export type MenuTask = {
  kind: "menu";
  prompt: string;
  /** Det Edda säger innan valet. */
  say: string;
  /** Så många uppgifter eleven väljer. */
  pick: number;
  /** Uppgifterna att välja mellan. `id` är stegets id. */
  options: { id: string; name: string; about: string }[];
};

export type InterestTask = { kind: "interest"; prompt: string };
export type ResultTask = { kind: "result" };
/** Läskartan som visas när en del är klar. */
export type MapTask = { kind: "map" };

export type Task =
  | ChoiceTask
  | MatchTask
  | ClickTask
  | SortTask
  | DragTask
  | GistTask
  | PredictTask
  | WhichTask
  | OrderTask
  | FreeTask
  | ThinkAloudTask
  | InterestTask
  | MenuTask
  | ReflectTask
  | MapTask
  | ResultTask;

/** Uppgifterna i träningen: samma förmåga, prövad på flera sätt. */
export type PracticeTask = ChoiceTask | FreeTask | MatchTask | ClickTask | SortTask;

/** Innehåll som är specifikt för ett intresse inom en del. */
export type ThemeContent = {
  /**
   * Den röda tråden i kapitlet: en mening som knyter träningstexten till Eddas
   * modelltext, och en som knyter återkallningstexten till träningstexten.
   * Eleven ska inte behöva bygga en helt ny förförståelse för varje text.
   */
  thread: { practice: string; recall: string };
  /**
   * Eddas modelltext om elevens eget intresse. Finns den ersätter den delens
   * gemensamma modelltext, så att eleven möter sitt ämne redan i genomgången.
   */
  model?: PartDefinition["model"];
  practiceText: ReadingText;
  /**
   * Stopp mitt i texten: eleven läser början och tänker till innan hen läser
   * resten. Antingen gissar hen fortsättningen, eller så svarar hen med ett klick i texten.
   */
  pause?: PredictTask | ClickTask;
  practice: PracticeTask[];
  /**
   * Ur minnet: en fråga av en sort från en tidigare del, som kommer utan
   * förvarning mitt i träningen och besvaras utan stöd på träningstexten.
   */
  flashback?: ChoiceTask;
  /**
   * En text till, i elevens eget intresse. Används när återkallningen inte höll:
   * då tar Edda ett kliv fram och eleven tränar en gång till med stöd innan nästa kapitel.
   */
  bonus?: { text: ReadingText; tasks: (ClickTask | FreeTask)[] };
  /**
   * Återkallning av en av de nya texttyperna: en kort krönika eller recension
   * som eleven inte har läst, och ett val utan stöd.
   */
  recallMore?: { text: ReadingText; task: ChoiceTask };
  /** En andra fråga ur minnet, från en ännu äldre del. Kommer sist i träningen. */
  flashback2?: ChoiceTask;
  /**
   * Fler sorters texter: några få rader av en ny texttyp, med en klickuppgift
   * till varje. `id` blir slutet på stegets id.
   */
  more?: { id: string; text: ReadingText; task: ClickTask }[];
  /** Stycke för stycke: eleven klickar på nyckelorden i ett stycke i taget, innan hen hittar kärnan. */
  gist?: GistTask;
  /** Dra till rätt hög: textens drag sorteras i uppbyggnad och språk. */
  drag?: DragTask;
  /** Försvara: eleven klickar på en mening som stöder ett påstående om texten. */
  defend?: ClickTask;
  /** Motivera: eleven visar ett val skribenten har gjort och väljer varför det är skrivet så. */
  motivate?: ClickTask;
  /** Bedöm: eleven visar vad ett för säkert påstående bygger på och varför man ska vara försiktig. */
  review?: ClickTask;
  /** Inre bilder: eleven väljer bilden som stämmer med texten och visar var den står. */
  picture?: ChoiceTask;
  /** Reda ut ett svårt ord: eleven klickar på ledtråden i texten och väljer vad ordet betyder. */
  clarify?: ClickTask;
  /** Kombinera strategier: först hitta på raderna, sedan tolka mellan raderna. */
  combo?: ClickTask;
  /** Vilken läsare behövs? Eleven avgör själv vilken sorts fråga det är. */
  which?: WhichTask;
  recallText: ReadingText;
  recall: (ChoiceTask | FreeTask)[];
  /**
   * Analys med koppling till andra texter: eleven jämför delens text med
   * återkallningstexten från en tidigare del. Bedöms utan stöd.
   */
  compare?: { withPart: 1 | 2 | 3 | 4; task: FreeTask };
};

export type PartDefinition = {
  part: 1 | 2 | 3 | 4;
  title: string;
  /** Kursmålet för delen – visas för eleven. */
  goal: string;
  /** Edda säger syftet med delen och knyter an till det eleven redan kan. */
  bridge: string;
  /**
   * Varför delen tränas: vad eleven ska klara på nationella provet. `say` säger
   * Edda när delen börjar, och `short` står som en kort rad under målet.
   */
  exam: { say: string; short: string };
  model: {
    text: ReadingText;
    /** Det Edda gör innan hon läser. Kommer före `thinkAloud` när det finns. */
    before?: ThinkAloudTask;
    thinkAloud: ThinkAloudTask;
    /** Provteknik: så gör Edda på nationella provet. Kommer efter `thinkAloud`. */
    exam?: ThinkAloudTask;
    example: ChoiceTask;
  };
  themes: Record<Interest, ThemeContent>;
  /** Återkalla strategin helt ur minnet, utan text. */
  strategyRecall: FreeTask;
};

export type LessonStep = {
  id: string;
  part: 0 | 1 | 2 | 3 | 4 | 5;
  partTitle: string;
  phase: Phase;
  text: ReadingText | null;
  /** Steg med samma textKey delar text – texten läses bara upp en gång. */
  textKey: string | null;
  /** true om texten finns i flera nivåer och ska anpassas. */
  leveled: boolean;
  /** Edda knyter texten till den förra i kapitlet. Sägs och visas innan eleven läser. */
  bridge?: string;
  /** En tidigare läst text som eleven jämför med. Visas som en egen flik. */
  compareWith?: ReadingText;
  /** Extra träning som eleven själv har valt från läskartan. */
  extra?: boolean;
  /**
   * Valbar uppgift: id:t på steget där eleven väljer. Uppgiften hoppas över om
   * eleven inte valde den.
   */
  optional?: string;
  /** En text på några få rader: den visas direkt, utan förberedelse och lässpärr. Ingen figur visas. */
  short?: boolean;
  /** Kroken: lektionens allra första uppgift, före all förklaring. Ingen figur visas. */
  hook?: boolean;
  /** Eleven får välja om hen tar den här uppgiften eller nästa först. Båda görs. */
  offer?: boolean;
  /** Eddas genomgång en gång till, på elevens begäran. Texterna läses inte om. */
  replay?: boolean;
  task: Task;
};
