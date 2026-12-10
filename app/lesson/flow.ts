import { DEL1 } from "./content/del1-texttyper";
import { DEL2 } from "./content/del2-lasteknik";
import { DEL3 } from "./content/del3-sammanfatta";
import { DEL4 } from "./content/del4-resonera";
import { DIAGNOS_TASKS, DIAGNOS_TEXT } from "./content/diagnos";
import { READING_LOG } from "./content/logg";
import { HOOKS } from "./content/start";
import type {
  ClickTask,
  Interest,
  LessonStep,
  Level,
  PartDefinition,
  Phase,
  QuestionCategory,
  ReadingText,
  Task,
  ThinkAloudTask,
} from "./types";

export const PARTS: PartDefinition[] = [DEL1, DEL2, DEL3, DEL4];

/** Fotona är fria (CC0/public domain) från Wikimedia Commons, se public/intressen/KALLOR.md. */
export const INTERESTS: { id: Interest; label: string; image: string }[] = [
  { id: "sport", label: "Sport & träning", image: "/intressen/sport.jpg" },
  { id: "gaming", label: "Gaming & teknik", image: "/intressen/gaming.jpg" },
  { id: "natur", label: "Djur & natur", image: "/intressen/natur.jpg" },
  { id: "musik", label: "Musik", image: "/intressen/musik.jpg" },
];

/**
 * Intressen som ännu saknar egna texter. Eleven som väljer ett av dem läser
 * texterna för det närmaste av de tre ovan, och Edda förbereder hen på temat
 * före varje text.
 */
export const MORE_TOPICS: string[] = [
  "Film och serier",
  "Rymden och vetenskap",
  "Historia",
  "Samhälle och rättvisa",
  "Mat och hälsa",
];

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  texttyp: "Texttypers särdrag",
  pa_raderna: "Läsa på raderna",
  mellan_raderna: "Läsa mellan raderna",
  sammanfatta: "Sammanfatta",
  resonera: "Resonera med textstöd",
};

export const PHASE_LABELS: Record<Phase, string> = {
  intro: "Start",
  repetition: "Repetition",
  modellering: "Modellering",
  traning: "Träna själv",
  aterkallning: "Återkalla utan stöd",
  karta: "Min läskarta",
  diagnos: "Slutdiagnos",
  resultat: "Resultat",
};

/** Faser där eleven arbetar helt utan stöd: ingen ledtråd, markering, ordlista, uppläsning eller meningsstartare. */
export function isSupportFree(phase: Phase): boolean {
  return phase === "aterkallning" || phase === "repetition" || phase === "diagnos";
}

/** Faser vars resultat påverkar textnivån. */
export function affectsLevel(phase: Phase): boolean {
  return phase === "traning" || phase === "aterkallning";
}

/** Grundtext + de extra stycken som hör till nivån. */
export function paragraphsFor(text: ReadingText, level: Level): string[] {
  const paragraphs = [...text.paragraphs];
  if (level >= 2 && text.level2) paragraphs.push(...text.level2);
  if (level >= 3 && text.level3) paragraphs.push(...text.level3);
  if (level >= 4 && text.level4) paragraphs.push(...text.level4);
  if (text.signature) paragraphs.push(text.signature);
  return paragraphs;
}

export function plainText(text: ReadingText, level: Level): string {
  return [text.title, ...paragraphsFor(text, level)].join("\n\n");
}

/**
 * Det som läses upp i ett steg. Vid ett stopp mitt i texten läses bara början,
 * och i steget efter stoppet läses resten.
 */
/** Så många stycken som syns vid ett stopp mitt i texten. Annars syns hela texten. */
export function shownAt(task: Task): number | undefined {
  return task.kind === "predict" || task.kind === "click" ? task.show : undefined;
}

export function readPart(step: LessonStep, level: Level, previous?: LessonStep): string {
  if (!step.text) return "";
  const all = paragraphsFor(step.text, level);
  const shown = shownAt(step.task);
  if (shown !== undefined) return [step.text.title, ...all.slice(0, shown)].join("\n\n");
  const before = previous?.textKey === step.textKey ? shownAt(previous.task) : undefined;
  if (before !== undefined) return all.slice(before).join("\n\n");
  return plainText(step.text, level);
}

// ----------------------------------------------------------------------------
// Adaptiv nivå: börja lågt för att sänka tröskeln, höj när eleven klarar sig
// utan stöd, sänk när eleven får fel.
// ----------------------------------------------------------------------------

export type Outcome = "correct" | "correct_with_support" | "wrong";

export type AdaptState = { level: Level; streak: number };

export const START_ADAPT: AdaptState = { level: 1, streak: 0 };

/** Antal rätt i rad utan stöd som krävs för att höja nivån. */
const STREAK_TO_LEVEL_UP = 2;

/** Högsta textnivån. Alla texter finns inte på alla nivåer, se maxLevelFor. */
export const MAX_LEVEL: Level = 4;

/** Den längsta nivå en text finns på. */
export function maxLevelFor(text: ReadingText): Level {
  if (text.level4?.length) return 4;
  if (text.level3?.length) return 3;
  return text.level2?.length ? 2 : 1;
}

/** Antal ord eleven läser på en nivå. */
export function wordCount(text: ReadingText, level: Level): number {
  return paragraphsFor(text, level).join(" ").split(/\s+/).filter(Boolean).length;
}

export function adapt(state: AdaptState, outcome: Outcome): AdaptState {
  if (outcome === "wrong") {
    return { level: Math.max(1, state.level - 1) as Level, streak: 0 };
  }
  if (outcome === "correct_with_support") {
    return { ...state, streak: 0 };
  }
  const streak = state.streak + 1;
  if (streak >= STREAK_TO_LEVEL_UP && state.level < MAX_LEVEL) {
    return { level: (state.level + 1) as Level, streak: 0 };
  }
  return { level: state.level, streak };
}

/**
 * Edda jämför med elevens eget förra försök i samma förmåga, aldrig med andra.
 * Bara framsteg nämns: gick det sämre den här gången säger hon ingenting.
 */
export function comparedToLast(previous: Outcome | undefined, now: Outcome): string | null {
  if (previous === "correct_with_support" && now === "correct") {
    return "Förra gången behövde du stöd i det här. Nu klarade du det helt själv.";
  }
  if (previous === "wrong" && now === "correct") {
    return "Förra gången gick det inte hela vägen. Nu klarade du det helt själv.";
  }
  if (previous === "wrong" && now === "correct_with_support") {
    return "Förra gången gick det inte hela vägen. Nu kom du i mål, med lite stöd.";
  }
  return null;
}

/** Resan i stort, så som Edda målar upp den vid starten. */
export const JOURNEY: string[] = [...PARTS.map((p) => p.title), "En lång text, helt själv"];

/** Delen där en förmåga tränas. */
export function partFor(category: QuestionCategory): PartDefinition | undefined {
  return PARTS.find((p) =>
    Object.values(p.themes).some((t) => t.practice.some((task) => task.category === category)),
  );
}

/**
 * Extra träning som eleven väljer från läskartan. Texterna hämtas från de
 * intressen eleven inte valde, så att det alltid är en ny text. `round` räknar
 * hur många gånger eleven har tränat extra på förmågan och växlar mellan dem.
 */
export function extraPractice(
  category: QuestionCategory,
  interest: Interest,
  round: number,
  part: LessonStep["part"],
): LessonStep[] {
  const source = partFor(category);
  if (!source) return [];
  const others = INTERESTS.map((i) => i.id).filter((id) => id !== interest);
  const other = others[round % others.length];
  const theme = source.themes[other];
  const key = `extra_${category}_${round}`;
  return theme.practice
    .filter((task) => task.category === category)
    .map((task, i) => ({
      id: `${key}_${i + 1}`,
      part,
      partTitle: `Extra träning: ${CATEGORY_LABELS[category]}`,
      phase: "traning" as const,
      text: theme.practiceText,
      textKey: key,
      leveled: true,
      extra: true,
      // Den extra texten kommer från ett annat intresse: Edda säger rakt ut att ämnet är nytt
      bridge: `Nu byter vi ämne en stund, men uppgiften är av samma sort: ${theme.practiceText.title}`,
      task,
    }));
}

// ----------------------------------------------------------------------------
// Lärprofilen: en nivå per förmåga. Edda möter eleven där hen är i just den
// förmågan, och profilen justeras åt båda håll efter varje svar.
// ----------------------------------------------------------------------------

export type LearnerProfile = Record<QuestionCategory, AdaptState>;

export const START_PROFILE: LearnerProfile = {
  texttyp: START_ADAPT,
  pa_raderna: START_ADAPT,
  mellan_raderna: START_ADAPT,
  sammanfatta: START_ADAPT,
  resonera: START_ADAPT,
};

export function adaptProfile(
  profile: LearnerProfile,
  category: QuestionCategory,
  outcome: Outcome,
): LearnerProfile {
  return { ...profile, [category]: adapt(profile[category], outcome) };
}

/** Förmågorna som tränas på en text. */
export function textCategories(steps: LessonStep[], textKey: string): QuestionCategory[] {
  const found = steps.flatMap((s) =>
    s.textKey === textKey &&
    // Frågan ur minnet hör till en tidigare del och styr inte textens nivå
    s.phase !== "repetition" &&
    "category" in s.task &&
    s.task.kind !== "think_aloud"
      ? [s.task.category]
      : [],
  );
  return [...new Set(found)];
}

/**
 * Nivån en text ska läsas på: den lägsta nivån bland de förmågor som tränas
 * på texten, så att ingen del blir för svår, och aldrig högre än texten finns.
 */
export function levelForText(
  profile: LearnerProfile,
  categories: QuestionCategory[],
  text: ReadingText,
): Level {
  const lowest = categories.length
    ? (Math.min(...categories.map((c) => profile[c].level)) as Level)
    : 1;
  return Math.min(lowest, maxLevelFor(text)) as Level;
}

/** Från den här nivån i en förmåga hoppar eleven över uppvärmningen med flerval. */
const SKIP_WARMUP_FROM: Level = 3;

/**
 * En flervalsfråga i träningen är uppvärmning inför ett eget svar. Den som
 * redan är säker i förmågan går direkt till det egna svaret på samma text.
 */
export function isWarmup(steps: LessonStep[], index: number, profile: LearnerProfile): boolean {
  const step = steps[index];
  if (!step || step.phase !== "traning") return false;
  if (step.task.kind !== "choice" && step.task.kind !== "gist") return false;
  const category = step.task.category;
  if (profile[category].level < SKIP_WARMUP_FROM) return false;
  return steps
    .slice(index + 1)
    .some(
      (s) =>
        s.textKey === step.textKey &&
        s.phase === "traning" &&
        s.task.kind === "free" &&
        s.task.category === category,
    );
}

/** Nästa steg för eleven, och om en uppvärmning hoppades över på vägen. */
export function nextStepIndex(
  steps: LessonStep[],
  from: number,
  profile: LearnerProfile,
): { index: number; skipped: boolean } {
  let index = from + 1;
  let skipped = false;
  while (isWarmup(steps, index, profile)) {
    index++;
    skipped = true;
  }
  return { index, skipped };
}

// ----------------------------------------------------------------------------
// Innan du läser: ett kort stopp som bygger förförståelse. Ett stopp per text:
// antingen förutspår eleven utifrån rubriken, eller så går Edda igenom svåra
// ord och bildspråk som eleven sedan känner igen i texten.
// ----------------------------------------------------------------------------

export type Preparation =
  | { kind: "predict"; say: string; options: string[]; right: number }
  /** Temat: Edda berättar vad texten handlar om, när den inte handlar om elevens intresse. */
  | { kind: "theme"; say: string; text: string; options: string[] }
  /** Förkunskaper: eleven klickar på det hen redan känner igen. Inget är fel. */
  | { kind: "know"; say: string; ask: string; options: string[] }
  /** Egna frågor: eleven väljer en fråga att läsa efter. */
  | { kind: "ask"; say: string; options: string[] }
  | {
      kind: "words";
      say: string;
      items: { phrase: string; meaning: string }[];
      /** Kontrollfrågan: vilket av uttrycken betyder det här? */
      ask: string;
      options: string[];
      right: number;
    };

/** Stoppet tonas ut: från den här textnivån förbereder eleven sig själv. */
const PREPARE_UP_TO: Level = 2;

/**
 * Stoppen före en text, i ordning: temat om texten ligger utanför elevens intresse, det eleven redan vet, sedan rubriken eller
 * orden, och sist elevens egen fråga. `at` är vilket av stoppen som gäller.
 */
export function prepareFor(
  text: ReadingText,
  level: Level,
  at = 0,
  /** Elevens intresse, när texterna inte handlar om det. */
  offTopic: string | null = null,
): Preparation | null {
  const stops: Preparation[] = [];
  // Motståndet är störst när ämnet är främmande, så det här stoppet tonas inte bort
  if (offTopic && text.theme) {
    stops.push({
      kind: "theme",
      say: `Den här texten handlar inte om ${offTopic.toLowerCase()}, så jag berättar först vad den handlar om. ${text.theme}`,
      text: text.theme,
      options: [],
    });
  }
  if (level <= PREPARE_UP_TO && text.know) {
    const ask = `Vad vet du redan om ${text.know.about}?`;
    stops.push({
      kind: "know",
      say: `Innan du läser: ${ask} Klicka på det du känner igen.`,
      ask,
      options: text.know.options,
    });
  }
  const support = level <= PREPARE_UP_TO ? supportStop(text) : null;
  if (support) stops.push(support);
  // Frågan väljer eleven själv, så det stoppet tonas inte bort
  if (text.questions?.length) {
    stops.push({
      kind: "ask",
      say: `${stops.length ? "Titta" : "Innan du läser: titta"} på rubriken. Vilken fråga vill du ha svar på när du läser? Välj en.`,
      options: text.questions.map((q) => q.text),
    });
  }
  return stops[at] ?? null;
}

/** Stödet som tonas bort: förutspå utifrån rubriken, eller gå igenom ord och bildspråk. */
function supportStop(text: ReadingText): Preparation | null {
  if (text.predict) {
    return {
      kind: "predict",
      say: `Innan du läser: titta på rubriken. ${text.title} Vad tror du att texten handlar om?`,
      options: text.predict.options,
      right: text.predict.right,
    };
  }
  // Bildspråket först, sedan de svåra orden. Högst fyra, så att det går fort.
  const items = [
    ...(text.expressions ?? []),
    ...(text.glossary ?? []).map((g) => ({ phrase: g.term, meaning: g.meaning })),
  ].slice(0, 4);
  if (items.length < 2) return null;
  const target = items[0];
  const options = items.map((i) => i.phrase).sort((a, b) => a.localeCompare(b, "sv"));
  return {
    kind: "words",
    say: `Innan du läser går vi igenom några ord och uttryck som finns i texten. ${items
      .map((i) => `${i.phrase} betyder ${i.meaning}.`)
      .join(" ")} Vilket av dem betyder ${target.meaning}?`,
    items,
    ask: `Vilket av dem betyder ”${target.meaning}”?`,
    options,
    right: options.indexOf(target.phrase),
  };
}

/**
 * Hitta svaret på din egen fråga: eleven klickar på meningen där svaret står.
 * `chosen` är false när eleven inte har valt någon fråga, till exempel i extra träning.
 */
export function answerTask(
  text: ReadingText,
  category: QuestionCategory,
  index = 0,
  chosen = false,
): ClickTask | null {
  const question = text.questions?.[index];
  if (!question) return null;
  const lead = chosen ? "Du ville veta" : "En fråga till texten";
  return {
    kind: "click",
    category,
    prompt: `${lead}: ${question.text} Klicka på meningen där du får svaret.`,
    say: `${lead}: ${question.text} Klicka på meningen där du får svaret.`,
    need: 1,
    items: [{ phrase: question.answer, kind: "Svaret på frågan" }],
    miss: "Där står inte svaret på frågan. Leta vidare.",
    done: {
      board: "Du läste med en fråga och hittade svaret.",
      say: "Där står svaret. Den som har en fråga med sig när hen läser vet vad hen letar efter, och då fastnar texten bättre.",
    },
  };
}

/** Byter frågan i steget "hitta svaret" mot den eleven själv valde före läsningen. */
export function withOwnQuestions(steps: LessonStep[], asked: Record<string, number>): LessonStep[] {
  return steps.map((s) => {
    const index = s.textKey ? asked[s.textKey] : undefined;
    if (!s.id.endsWith("_fraga") || !s.text || index === undefined || s.task.kind !== "click") return s;
    return { ...s, task: answerTask(s.text, s.task.category, index, true) ?? s.task };
  });
}

/** Det Edda säger efter läsningen om elevens gissning. */
export function predictionNote(text: ReadingText, guess: number | undefined): string | null {
  if (!text.predict || guess === undefined) return null;
  const { options, right } = text.predict;
  return guess === right
    ? "Du gissade rätt om vad texten handlar om."
    : `Du gissade: ${options[guess]}. Texten handlar om: ${options[right].toLowerCase()}.`;
}

/** Samma ord, oavsett stor bokstav och skiljetecken. */
export function sameWord(a: string, b: string): boolean {
  const plain = (x: string) => x.toLowerCase().replace(/[^a-zåäöé]/g, "");
  return plain(a) === plain(b);
}

/** Delar ett stycke i meningar, så att eleven kan klicka på en av dem. */
export function sentencesOf(paragraph: string): string[] {
  return paragraph.match(/[^.!?]+(?:[.!?]+["”’']?|$)\s*/g)?.filter((x) => x.trim()) ?? [paragraph];
}

// ----------------------------------------------------------------------------
// Eleven är med under genomgången: innan Edda visar var hon tittar får eleven
// gissa genom att klicka i texten. Det gäller högst varannan tanke.
// ----------------------------------------------------------------------------

/** Förmågorna som tränas i en del, för det intresse eleven har valt. */
export function partCategories(part: number, interest: Interest): QuestionCategory[] {
  const found = PARTS.find((p) => p.part === part)?.themes[interest].practice.map((t) => t.category);
  return [...new Set(found ?? [])];
}

/**
 * De valbara uppgifterna: vad de heter och vad eleven gör i dem. Nyckeln är
 * slutet på stegets id.
 */
export const OPTIONAL_TASKS: Record<string, { name: string; about: string }> = {
  bild: { name: "Inre bilder", about: "Välj bilden som stämmer med texten." },
  oklart: { name: "Svårt ord", about: "Red ut ett ord med hjälp av texten runt det." },
  stycken: { name: "Nyckelord", about: "Klicka på nyckelorden i varje stycke." },
  dra: { name: "Uppbyggnad och språk", about: "Dra korten till rätt hög." },
  forsvara: { name: "Försvara", about: "Hitta stöd i texten för ett påstående." },
  motivera: { name: "Motivera", about: "Säg varför skribenten har skrivit som hen har gjort." },
  granska: { name: "Bedöm", about: "Granska något som Edda litar för mycket på." },
};

/** Så många av de valbara uppgifterna eleven gör. */
export const OPTIONAL_PICK = 2;

/** Från så här många valbara uppgifter får eleven välja. Är de färre gör eleven alla. */
const MENU_FROM = 3;

/**
 * Var valet kommer i träningen: före uppgiften med det här numret, eller efter
 * alla. I del 3 kommer det före det egna svaret, så att nyckelorden kan
 * väljas innan eleven hittar kärnan.
 */
const MENU_AT: Record<number, number | "after"> = { 1: "after", 3: 2, 4: "after" };

/** Tar bort de valbara uppgifter som eleven inte valde. Utan val står alla kvar. */
export function withChoices(steps: LessonStep[], choices: Record<string, string[]>): LessonStep[] {
  return steps.filter((s) => !s.optional || !choices[s.optional] || choices[s.optional].includes(s.id));
}

/** Lässtrategierna övas före den här uppgiften i träningen, så att rubrikparningen och valet ligger kvar. */
const STRATEGIES_BEFORE = 2;

/** Tankarna där eleven får gissa var Edda tittar, innan hon visar det. */
export function guessableThoughts(task: ThinkAloudTask): number[] {
  const found: number[] = [];
  let last = -2;
  task.thoughts.forEach((thought, i) => {
    if (i > 0 && thought.highlight && i - last >= 2) {
      found.push(i);
      last = i;
    }
  });
  return found;
}

// ----------------------------------------------------------------------------
// Slutdiagnosen är provlik: poäng på varje fråga och en tidsram. När tiden är
// slut avslutas diagnosen, precis som på nationella provet.
// ----------------------------------------------------------------------------

/** Tidsramen för slutdiagnosen: läsa texten och svara på alla frågor. */
export const DIAGNOS_MINUTES = 25;

/**
 * Ungefärliga poäng för ett svar. En fråga på en poäng ger poäng om svaret är
 * godkänt. Större frågor ger ungefär hälften för ett svar med grunden, och
 * full poäng kräver den högsta nivån först när frågan är värd fyra eller mer.
 */
export function earnedPoints(
  points: number,
  result: { passed: boolean; quality?: string | null } | null | undefined,
): number {
  if (!result) return 0;
  const quality = result.quality ?? (result.passed ? "utvecklad" : "inte_an");
  if (quality === "inte_an") return 0;
  if (points <= 1) return result.passed ? points : 0;
  if (quality === "grundlaggande") return Math.max(1, Math.floor(points / 2));
  if (quality === "utvecklad") return points >= 4 ? points - 1 : points;
  return points;
}

/** Hur eleven använde tiden: det Edda säger efter slutdiagnosen. */
export function timeAdvice(
  seconds: { label: string; seconds: number }[],
  ranOut: boolean,
): string {
  const used = seconds.reduce((sum, s) => sum + s.seconds, 0);
  const minutes = Math.max(1, Math.round(used / 60));
  const longest = seconds.reduce<{ label: string; seconds: number } | null>(
    (top, s) => (!top || s.seconds > top.seconds ? s : top),
    null,
  );
  const parts = [
    ranOut
      ? `Tiden tog slut efter ${DIAGNOS_MINUTES} minuter.`
      : `Du använde ${minutes} av ${DIAGNOS_MINUTES} minuter.`,
  ];
  if (longest && used > 0 && longest.seconds / used >= 0.4 && seconds.length > 2) {
    parts.push(
      `${longest.label} tog nästan hälften av tiden. På provet: skriv det du kan och gå vidare, så hinner du visa vad du kan på alla frågor.`,
    );
  } else if (ranOut) {
    parts.push("Titta igenom frågorna först nästa gång, så vet du hur lång tid varje fråga får ta.");
  } else {
    parts.push("Du fördelade tiden jämnt över frågorna.");
  }
  return parts.join(" ");
}

/**
 * Stödtrappan: hur mycket stöd Edda ger, beroende på elevens nivå i förmågan.
 * Stödet minskar när eleven blir bättre, och kommer tillbaka om nivån sjunker.
 */
export function supportFor(level: Level): {
  /** Meningsstartaren visas i svarsrutan. */
  starter: boolean;
  /** Så länge väntar Edda innan hon hjälper en elev som inte kommer igång. */
  startNudgeMs: number;
  /** Så länge väntar hon sedan innan hon pekar ut var i texten svaret finns. */
  placeNudgeMs: number;
  /** Läsfiguren och strategikortet visas. På de översta nivåerna avgör eleven lässättet själv. */
  figure: boolean;
  /** Vad Edda pekar ut efter ett fel svar: frasen, bara stycket, eller ingenting. */
  point: "phrase" | "paragraph" | "none";
  /** Efter ett fel klick säger Edda vad eleven ska leta efter. Annars bara att det var fel. */
  missHint: boolean;
  /** Så många frågor eleven får ställa till Edda per uppgift. */
  questions: number;
} {
  if (level <= 1) {
    return { starter: true, startNudgeMs: 20_000, placeNudgeMs: 35_000, figure: true, point: "phrase", missHint: true, questions: 3 };
  }
  if (level === 2) {
    return { starter: true, startNudgeMs: 30_000, placeNudgeMs: 45_000, figure: true, point: "paragraph", missHint: true, questions: 2 };
  }
  return { starter: false, startNudgeMs: 45_000, placeNudgeMs: 60_000, figure: false, point: "none", missHint: false, questions: 1 };
}

// ----------------------------------------------------------------------------
// Flödet: Start → (Del 1–4: modellering → träna → återkalla) 
//         → slutdiagnos → resultat
// ----------------------------------------------------------------------------

/**
 * Elevens val: vid den här uppgiften i träningen (räknat från noll) väljer
 * eleven om hen tar den eller nästa först. Båda görs, så valet gäller hur
 * eleven tränar, aldrig om.
 */
export const OFFER_AT: Record<number, number> = { 1: 1, 2: 2, 3: 2, 4: 0 };

/** Kort namn på en uppgift, så att eleven kan välja mellan två. */
export function taskName(task: Task): string {
  switch (task.kind) {
    case "choice":
      return task.click ? "Klicka fram svaret" : "Välj rätt svar";
    case "click":
      return "Edda har fel";
    case "sort":
      return "Sortera meningar";
    case "drag":
      return "Dra till högen";
    case "gist":
      return "Stycke för stycke";
    case "menu":
      return "Välj uppgifter";
    case "match":
      return "Rubrik till stycke";
    case "predict":
      return "Gissa fortsättningen";
    case "which":
      return "Vilken läsare behövs?";
    case "free":
      if (task.pick) return task.pick.mode === "core" ? "Hitta kärnan" : task.pick.kinds ? "Visa dragen" : "Ledtrådspussel";
      return task.build ? "Bygg ett resonemang" : "Skriv ett svar";
    default:
      return "";
  }
}

/** Byter plats på en uppgift och den som kommer efter, när eleven har valt den andra först. */
export function swapWithNext(steps: LessonStep[], ids: string[]): LessonStep[] {
  const list = [...steps];
  for (const id of ids) {
    const at = list.findIndex((s) => s.id === id);
    if (at >= 0 && at + 1 < list.length) [list[at], list[at + 1]] = [list[at + 1], list[at]];
  }
  return list;
}

/**
 * En text till i elevens eget intresse, när återkallningen i en del inte höll.
 * Eleven tränar med stöd en gång till innan nästa kapitel.
 */
export function bonusSteps(part: number, interest: Interest): LessonStep[] {
  const source = PARTS.find((p) => p.part === part);
  const bonus = source?.themes[interest].bonus;
  if (!source || !bonus) return [];
  const key = `del${part}_${interest}_extra`;
  return bonus.tasks.map((task, i) => ({
    id: `${key}_${i + 1}`,
    part: source.part,
    partTitle: `Del ${part}: ${source.title}`,
    phase: "traning" as const,
    text: bonus.text,
    textKey: key,
    leveled: false,
    extra: true,
    bridge: `Vi tar en text till: ${bonus.text.title}`,
    task,
  }));
}

/**
 * Var eleven fortsätter nästa gång. Samma intresse: där texten hen höll på med
 * börjar, så att den går att läsa om. Annat intresse: där kapitlet börjar.
 * Den som var klar, eller aldrig kom förbi starten, börjar från början.
 */
export function resumeIndex(
  steps: LessonStep[],
  saved: { stepId: string; part: number } | null | undefined,
): number | null {
  if (!saved || saved.part < 1 || saved.stepId === "resultat") return null;
  const at = steps.findIndex((s) => s.id === saved.stepId);
  if (at < 0) {
    const start = steps.findIndex((s) => s.part === saved.part);
    return start > 0 ? start : null;
  }
  const key = steps[at].textKey;
  if (!key) return at;
  return steps.findIndex((s) => s.textKey === key);
}

// ----------------------------------------------------------------------------
// Fördelad inlärning: när eleven kommer tillbaka efter en paus börjar Edda med
// frågor om det eleven gjorde förra gången, innan lektionen fortsätter. Det som
// plockas fram ur minnet efter en tid fastnar bättre.
// ----------------------------------------------------------------------------

/** Så lång paus räknas som ett nytt besök: fyra timmar. */
export const RETURN_AFTER_MS = 4 * 60 * 60 * 1000;

/** Frågan i ordna stegen: läsfiguren gör det lättare att minnas vilket sätt att läsa det gäller. */
const ORDER_PROMPT: Record<QuestionCategory, string> = {
  texttyp: "Hur läser Journalisten?",
  pa_raderna: "Hur läser Detektiven?",
  mellan_raderna: "Hur läser Pusslaren?",
  sammanfatta: "Hur sammanfattar Analytikern?",
  resonera: "Hur resonerar Analytikern?",
};

/** Stegen i den ordning de visas: aldrig i rätt ordning från början. */
export function shuffled(steps: string[]): string[] {
  const sorted = [...steps].sort((x, y) => x.localeCompare(y, "sv"));
  const same = sorted.every((x, i) => x === steps[i]);
  return same ? [...steps].reverse() : sorted;
}

/**
 * Återkomsten har låg tröskel: först läskartan med det eleven redan har visat,
 * sedan en snabb vinst där stegen i en strategi från förra kapitlet ordnas.
 * Den som är mitt i sitt första kapitel ordnar det kapitlets steg, om
 * genomgången är gjord. Sedan fortsätter lektionen där eleven var.
 */
export function returnSteps(
  steps: LessonStep[],
  back: number,
  interest: Interest,
  strategy: Record<QuestionCategory, string[]>,
): LessonStep[] {
  const at = steps[back];
  if (!at || at.part < 1) return [];
  const base = { part: at.part, partTitle: at.partTitle, text: null, textKey: null, leveled: false, extra: true };
  const out: LessonStep[] = [{ ...base, id: "tillbaka_karta", phase: "karta", task: { kind: "map" } }];
  const last = PARTS.filter((p) => p.part < at.part).at(-1);
  const current = PARTS.find((p) => p.part === at.part);
  const source = last ?? (at.phase !== "modellering" && at.phase !== "repetition" ? current : undefined);
  const category = source ? partCategories(source.part, interest).at(-1) : undefined;
  if (source && category) {
    out.push({
      ...base,
      id: `tillbaka_del${source.part}`,
      phase: "repetition",
      task: {
        kind: "order",
        prompt: `${ORDER_PROMPT[category]} Klicka stegen i rätt ordning.`,
        say: `En snabb sak innan vi fortsätter. ${ORDER_PROMPT[category]} Klicka stegen i rätt ordning.`,
        steps: strategy[category],
        done: {
          board: "Rätt ordning. Det satt kvar.",
          say: "Rätt ordning. Det satt kvar sedan sist, och nu sitter det ännu bättre.",
        },
      },
    });
  }
  return out;
}

/** Frågan ur minnet kommer efter den andra uppgiften i träningen. */
export const FLASHBACK_AFTER = 1;

/** Så många delar bakåt hämtas repetitionsfrågan. */
export const REPETITION_GAP = 2;

export function buildSteps(interest: Interest): LessonStep[] {
  const steps: LessonStep[] = [
    {
      id: "start_intresse",
      part: 0,
      partTitle: "Start",
      phase: "intro",
      text: null,
      textKey: null,
      leveled: false,
      task: {
        kind: "interest",
        prompt:
          "Hej! Jag heter Edda. Vad är du mest intresserad av?",
      },
    },
  ];

  // Kroken: en kort text om elevens intresse och en första uppgift, före all förklaring
  steps.push({
    id: `start_${interest}_edda`,
    part: 0,
    partTitle: "Start",
    phase: "traning",
    text: HOOKS[interest].text,
    textKey: "start_krok",
    leveled: false,
    hook: true,
    task: HOOKS[interest].task,
  });
  // Läskartan presenteras direkt efter, med elevens första bit redan ifylld
  steps.push({
    id: "start_karta",
    part: 0,
    partTitle: "Din läskarta",
    phase: "karta",
    text: null,
    textKey: null,
    leveled: false,
    task: { kind: "map" },
  });

  for (const part of PARTS) {
    const p = part.part;
    const partTitle = `Del ${p}: ${part.title}`;
    const theme = part.themes[interest];
    const modelKey = `del${p}_modell`;
    const practiceKey = `del${p}_${interest}_trana`;
    const recallKey = `del${p}_${interest}_aterkalla`;

    // Utspridd repetition: börja med en fråga ur minnet från en tidigare del.
    // Två delar bakåt, så att det har hunnit gå tid sedan eleven svarade sist.
    const earlier = PARTS.find((x) => x.part === p - REPETITION_GAP);
    if (earlier) {
      steps.push({
        id: `del${p}_repetition`,
        part: p,
        partTitle,
        phase: "repetition",
        text: null,
        textKey: null,
        leveled: false,
        task: earlier.strategyRecall,
      });
    }

    // Har intresset en egen modelltext används den, annars delens gemensamma
    const model = theme.model ?? part.model;
    // Delens gemensamma modelltext handlar inte om elevens intresse: Edda säger först vad den handlar om
    const primer = !theme.model && model.text.theme ? `${model.text.theme}\n\n` : "";
    // Edda börjar med syftet och kopplingen till det eleven redan kan
    const withBridge = (task: ThinkAloudTask): ThinkAloudTask => ({
      ...task,
      // Syftet först, sedan varför: vad eleven ska klara på nationella provet
      intro: `${part.bridge} ${part.exam.say}\n\n${primer}${task.intro}`,
    });
    // Har delen ett steg för det Edda gör innan hon läser kommer det först
    if (model.before) {
      steps.push({
        id: `${modelKey}_innan`,
        part: p,
        partTitle,
        phase: "modellering",
        text: model.text,
        textKey: modelKey,
        leveled: false,
        task: withBridge(model.before),
      });
    }

    steps.push(
      {
        id: `${modelKey}_tanka_hogt`,
        part: p,
        partTitle,
        phase: "modellering",
        text: model.text,
        textKey: modelKey,
        leveled: false,
        task: model.before ? model.thinkAloud : withBridge(model.thinkAloud),
      },
      // Provteknik: så använder Edda det hon just visade på nationella provet
      ...(model.exam
        ? [
            {
              id: `${modelKey}_prov`,
              part: p,
              partTitle,
              phase: "modellering" as const,
              text: model.text,
              textKey: modelKey,
              leveled: false,
              task: model.exam,
            },
          ]
        : []),
      {
        id: `${modelKey}_exempel`,
        part: p,
        partTitle,
        phase: "modellering",
        text: model.text,
        textKey: modelKey,
        leveled: false,
        task: model.example,
      },
    );

    // Stopp mitt i texten: eleven läser bara början och gissar vad som kommer sedan
    if (theme.pause) {
      steps.push({
        id: `${practiceKey}_stopp`,
        bridge: theme.thread.practice,
        part: p,
        partTitle,
        phase: "traning",
        text: theme.practiceText,
        textKey: practiceKey,
        leveled: true,
        task: theme.pause,
      });
    }

    // Lässtrategierna kommer direkt efter läsningen: egen fråga, inre bilder, svåra ord
    const strategy = (suffix: string, task: Task | null | undefined, optional?: string) => {
      if (!task) return;
      steps.push({
        id: `${practiceKey}_${suffix}`,
        bridge: theme.thread.practice,
        part: p,
        partTitle,
        phase: "traning",
        text: theme.practiceText,
        textKey: practiceKey,
        leveled: true,
        optional,
        task,
      });
    };
    // De valbara uppgifterna på texten, i den ordning de görs
    const pool = (
      [
        ["bild", theme.picture],
        ["oklart", theme.clarify],
        ["stycken", theme.gist],
        ["dra", theme.drag],
        ["forsvara", theme.defend],
        ["motivera", theme.motivate],
        ["granska", theme.review],
      ] as [string, Task | undefined][]
    ).filter(([, task]) => !!task);
    // Finns det tillräckligt många väljer eleven själv vilka hen gör
    const menuAt = pool.length >= MENU_FROM ? MENU_AT[p] : undefined;
    const pushMenu = () => {
      const menuId = `${practiceKey}_valj`;
      strategy("valj", {
        kind: "menu",
        prompt: `Välj ${OPTIONAL_PICK} av ${pool.length} uppgifter.`,
        say: `Nu väljer du själv. Här är ${pool.length} sätt att arbeta vidare med texten. Välj de ${OPTIONAL_PICK} du vill göra.`,
        pick: OPTIONAL_PICK,
        options: pool.map(([suffix]) => ({ id: `${practiceKey}_${suffix}`, ...OPTIONAL_TASKS[suffix] })),
      });
      for (const [suffix, task] of pool) strategy(suffix, task, menuId);
    };
    const first = theme.practice[0];
    strategy("fraga", "category" in first ? answerTask(theme.practiceText, first.category) : null);

    // Klick- och sorteringsuppgifterna har egna id:n, så att frågornas nummer ligger fast
    const ownId = { match: "rubriker", click: "edda", sort: "sortera" } as const;
    let numbered = 0;
    theme.practice.forEach((task, at) => {
      // Inre bilder och svåra ord kommer mitt i träningen, före det egna svaret
      if (at === menuAt) pushMenu();
      else if (at === STRATEGIES_BEFORE && menuAt === undefined) {
        strategy("bild", theme.picture);
        strategy("oklart", theme.clarify);
        strategy("stycken", theme.gist);
      }
      steps.push({
        id:
          task.kind === "choice" || task.kind === "free"
            ? `${practiceKey}_${++numbered}`
            : `${practiceKey}_${ownId[task.kind]}`,
        bridge: theme.thread.practice,
        part: p,
        partTitle,
        phase: "traning",
        text: theme.practiceText,
        textKey: practiceKey,
        leveled: true,
        offer: at === OFFER_AT[p] && at + 1 < theme.practice.length ? true : undefined,
        task,
      });
      // Uppgiftsväxling: mitt i träningen kommer en fråga från en tidigare del, utan förvarning
      if (at === FLASHBACK_AFTER && theme.flashback) {
        steps.push({
          id: `${practiceKey}_minne`,
          part: p,
          partTitle,
          phase: "repetition",
          text: theme.practiceText,
          textKey: practiceKey,
          leveled: true,
          task: theme.flashback,
        });
      }
    });


    // Slutet av träningen väver ihop det eleven kan sedan tidigare, på samma text
    const weave = (suffix: string, phase: Phase, task: Task | undefined) => {
      if (!task) return;
      steps.push({
        id: `${practiceKey}_${suffix}`,
        part: p,
        partTitle,
        phase,
        text: theme.practiceText,
        textKey: practiceKey,
        leveled: true,
        task,
      });
    };
    // Dra till rätt hög: dragen eleven just har hittat sorteras i uppbyggnad och språk
    if (menuAt === "after") pushMenu();
    else if (menuAt === undefined) {
      weave("dra", "traning", theme.drag);
      // Signalorden: försvara något i texten, motivera ett val och bedöm kritiskt
      weave("forsvara", "traning", theme.defend);
      weave("motivera", "traning", theme.motivate);
      weave("granska", "traning", theme.review);
    }
    // En fråga till ur minnet, från en ännu äldre del
    weave("minne2", "repetition", theme.flashback2);
    // Två strategier i samma uppgift
    weave("kombo", "traning", theme.combo);
    // Eleven avgör själv vilken sorts fråga det är
    weave("vilken", "traning", theme.which);

    // Fler sorters texter: några få rader var, sist i träningen
    theme.more?.forEach((extra, i) =>
      steps.push({
        id: `del${p}_${interest}_typ${i + 1}_${extra.id}`,
        bridge: `En ny sorts text: ${(extra.text.source ?? "").toLowerCase()}.`,
        part: p,
        partTitle,
        phase: "traning",
        text: extra.text,
        textKey: `del${p}_${interest}_typ${i + 1}`,
        leveled: false,
        short: true,
        task: extra.task,
      }),
    );

    theme.recall.forEach((task, i) =>
      steps.push({
        id: `${recallKey}_${i + 1}`,
        bridge: theme.thread.recall,
        part: p,
        partTitle,
        phase: "aterkallning",
        text: theme.recallText,
        textKey: recallKey,
        leveled: true,
        task,
      }),
    );

    // En av de nya texttyperna kommer tillbaka, på en kort text som eleven inte har läst
    if (theme.recallMore) {
      steps.push({
        id: `${recallKey}_typ`,
        bridge: "En kort text till, av en sort du mötte nyss.",
        part: p,
        partTitle,
        phase: "aterkallning",
        text: theme.recallMore.text,
        textKey: `${recallKey}_typ`,
        leveled: false,
        short: true,
        task: theme.recallMore.task,
      });
    }

    // Jämför med en text från en tidigare del: analys med koppling till andra texter
    const earlierText = theme.compare
      ? PARTS.find((x) => x.part === theme.compare?.withPart)?.themes[interest].recallText
      : undefined;
    if (theme.compare && earlierText) {
      steps.push({
        id: `del${p}_${interest}_jamfor`,
        part: p,
        partTitle,
        phase: "aterkallning",
        text: theme.recallText,
        textKey: recallKey,
        leveled: true,
        compareWith: earlierText,
        task: theme.compare.task,
      });
    }

    steps.push({
      id: `del${p}_strategi`,
      part: p,
      partTitle,
      phase: "aterkallning",
      text: null,
      textKey: null,
      leveled: false,
      task: part.strategyRecall,
    });

    // Varje del avslutas med läskartan: så här långt har du kommit
    steps.push({
      id: `del${p}_karta`,
      part: p,
      partTitle,
      phase: "karta",
      text: null,
      textKey: null,
      leveled: false,
      task: { kind: "map" },
    });
  }

  DIAGNOS_TASKS.forEach((task, i) =>
    steps.push({
      id: `diagnos_${i + 1}`,
      part: 5,
      partTitle: "Slutdiagnos: lång text utan stöd",
      phase: "diagnos",
      text: DIAGNOS_TEXT,
      textKey: "diagnos",
      leveled: false,
      task,
    }),
  );

  // Läsloggen: fyra korta frågor om hur eleven själv läser, medan Edda rättar diagnosen
  steps.push({
    id: "logg",
    part: 5,
    partTitle: "Din läslogg",
    phase: "resultat",
    text: null,
    textKey: null,
    leveled: false,
    task: READING_LOG,
  });

  steps.push({
    id: "resultat",
    part: 5,
    partTitle: "Din läsprofil",
    phase: "resultat",
    text: null,
    textKey: null,
    leveled: false,
    task: { kind: "result" },
  });

  return steps;
}
