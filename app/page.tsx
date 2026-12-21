"use client";

import Image from "next/image";
import { Fragment, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Volume2, VolumeX } from "lucide-react";
import {
  CATEGORY_LABELS,
  INTERESTS,
  MORE_TOPICS,
  PARTS,
  PHASE_LABELS,
  MAX_LEVEL,
  START_PROFILE,
  adaptProfile,
  levelForText,
  maxLevelFor,
  DIAGNOS_MINUTES,
  swapWithNext,
  bonusSteps,
  resumeIndex,
  returnSteps,
  shuffled,
  RETURN_AFTER_MS,
  taskName,
  readPart,
  earnedPoints,
  guessableThoughts,
  nextStepIndex,
  timeAdvice,
  predictionNote,
  prepareFor,
  withChoices,
  sameWord,
  shownAt,
  withOwnQuestions,
  sentencesOf,
  supportFor,
  textCategories,
  wordCount,
  affectsLevel,
  buildSteps,
  extraPractice,
  partFor,
  isSupportFree,
  paragraphsFor,
  plainText,
  type LearnerProfile,
  comparedToLast,
  type Outcome,
} from "./lesson/flow";
import { criteriaFor, subSteps, type SubStep } from "./lesson/criteria";
import {
  clearProfile,
  hasProgress,
  loadProfile,
  pauseSince,
  saveProfile,
} from "./lesson/profileStore";
import {
  LOCATE_PROMPTS,
  HELPED,
  whyWorthIt,
  commonMiss,
  noteChecks,
  WEAK_FROM,
  type Weak,
  bestHelp,
  helpReply,
  type HelpId,
  type Helped,
  isGivingUp,
  isRealAttempt,
  minReadSeconds,
  moodOf,
  type EffortEvent,
} from "./lesson/effort";
import {
  FIGURES,
  STRATEGY,
  FIGURE_FOR,
  figureFor,
  isNewMission,
  type Figure,
} from "./lesson/figures";
import { READING_LOG } from "./lesson/content/logg";
import {
  CHOICE_LEVEL,
  EMPTY_MAP,
  LEVEL_LABELS,
  MAP_CATEGORIES,
  MAP_LABELS,
  countsOnMap,
  criteriaLabel,
  defaultTip,
  readyForDiagnos,
  earnedLevel,
  levelOf,
  levelUpMessage,
  record,
  type Quality,
  recapOf,
} from "./lesson/progress";
import { DIAGNOS_TEXT } from "./lesson/content/diagnos";
import { MAP_INTRO, MAP_INTRO_SHORT } from "./lesson/content/start";
import { LevelWedge, ReadingMapChart, ReadingMapLegend } from "./lesson/ui/ReadingMapChart";
import { ReadingSettings, readingStyle, useReadingPrefs } from "./lesson/ui/ReadingSettings";
import type {
  PickSpec,
  ChoiceTask,
  Interest,
  LessonStep,
  Level,
  OptionId,
  Phase,
  QuestionCategory,
  ThinkAloudTask,
} from "./lesson/types";

// ============================================================================
// Hjälptyper
// ============================================================================

type BoardEntry = {
  sender: "teacher" | "student";
  /** Det korta som står på tavlan (eller det eleven skrev). Det Edda säger högt står aldrig här. */
  text: string;
  tone?: "feedback" | "hint" | "note";
  ok?: boolean;
  /** Edda säger något högt till detta. Tavlan visar prickarna tills hon har tystnat. */
  spoken?: boolean;
  /** Nivån AI-Edda satte på svaret. Visas som en tårtbit i pratbubblan. */
  quality?: Quality;
  /** Bocklistan: vad som finns i svaret och vad som saknas. */
  /** Bocklistan. `self` är elevens egen bedömning, gjord innan Edda visade sin. */
  checks?: { label: string; met: boolean; self?: boolean }[];
  /** Stödord i en omvisning, med stället i texten som Edda pekar på. */
  points?: { label: string; highlight?: string }[];
};

/** Det Edda pekar på i lästexten: grönt för det eleven träffade, gult för det hon visar. */
type Marks = { phrases: string[]; good: boolean; paragraph?: number };

/** Ordet eleven har klickat på, och Eddas förklaring av det. */
type WordNote = {
  paragraph: number;
  start: number;
  end: number;
  word: string;
  status: "loading" | "speaking" | "done" | "error";
  meaning: string;
};

type WordClick = (start: number, end: number, word: string) => void;

const WORD = /[\p{L}\p{N}]+(?:[-'’:][\p{L}\p{N}]+)*/gu;

/** Meningen som ordet står i, så att Edda kan förklara ordet i sitt sammanhang. */
function sentenceAround(text: string, start: number, end: number): string {
  const before = text.slice(0, start);
  const from = Math.max(before.lastIndexOf(". "), before.lastIndexOf("! "), before.lastIndexOf("? ")) + 1;
  const rest = text.slice(end).search(/[.!?](\s|$)/);
  return text.slice(from, rest === -1 ? text.length : end + rest + 1).trim();
}
const NO_MARKS: Marks = { phrases: [], good: false };
/**
 * Automatisk extra text för den som inte nått utvecklad nivå i en del. Avstängd
 * tills det finns extra texter inom samma kapitel och intresse: idag hämtas de
 * från ett annat intresse, och då måste eleven bygga en ny förförståelse.
 */
/** Så ofta slutdiagnosens klocka räknar, i sekunder. */
const DIAG_TICK = 5;
/** Slutmålet: ungefär så lång är en sakprosatext på nationella provet. */
const GOAL_WORDS = Math.round(wordCount(DIAGNOS_TEXT, 1) / 50) * 50;

/** Mellan försöken rensas tavlan: bara själva frågan står kvar. */
function promptOnly(history: BoardEntry[]): BoardEntry[] {
  return history.filter((e) => e.sender === "teacher" && !e.tone);
}

type Evaluation = {
  passed: boolean;
  /** Saknas om AI-bedömningen inte gick att genomföra. */
  quality?: Quality | null;
  checks?: boolean[];
  quote?: string;
  strength: string;
  nextStep: string;
  boardFeedback: string;
};

type CategoryStats = { answered: number; correct: number; supported: number; times: number[] };

const CATEGORIES = Object.keys(CATEGORY_LABELS) as QuestionCategory[];

function emptyStats(): Record<QuestionCategory, CategoryStats> {
  return Object.fromEntries(
    CATEGORIES.map((c) => [c, { answered: 0, correct: 0, supported: 0, times: [] }]),
  ) as unknown as Record<QuestionCategory, CategoryStats>;
}

function secondsSince(start: number) {
  return Number(((performance.now() - start) / 1000).toFixed(1));
}

const CYCLE: Phase[] = ["modellering", "traning", "aterkallning"];

/**
 * Markerar fraser i lästexten. Frasen som Edda pratar om just nu (`current`)
 * är starkt gul, tidigare fraser är nedtonade så att blicken dras rätt. Det eleven
 * själv träffade i sitt svar (`good`) är grönt.
 */
function Highlighted({
  text,
  earlier,
  current,
  good,
  picked,
  onWord,
}: {
  text: string;
  earlier: string[];
  current: string[];
  good: string[];
  picked?: { start: number; end: number } | null;
  onWord?: WordClick;
}) {
  /** Varje ord går att klicka på när Edda får förklara. */
  const words = (chunk: string, offset: number): React.ReactNode => {
    if (!onWord) return chunk;
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const m of chunk.matchAll(WORD)) {
      const at = m.index;
      if (at > last) parts.push(chunk.slice(last, at));
      parts.push(
        <span
          key={at}
          onClick={() => onWord(offset + at, offset + at + m[0].length, m[0])}
          className="cursor-pointer rounded-sm hover:bg-[#FEF9C3]"
        >
          {m[0]}
        </span>,
      );
      last = at + m[0].length;
    }
    if (last < chunk.length) parts.push(chunk.slice(last));
    return parts;
  };

  const levels = new Array<number>(text.length).fill(0);
  const paint = (phrases: string[], level: number) => {
    for (const phrase of phrases) {
      if (!phrase) continue;
      for (let at = text.indexOf(phrase); at !== -1; at = text.indexOf(phrase, at + 1)) {
        levels.fill(level, at, at + phrase.length);
      }
    }
  };
  paint(earlier, 1);
  paint(current, 2);
  paint(good, 3);
  if (picked) levels.fill(2, picked.start, picked.end);

  const out: React.ReactNode[] = [];
  for (let start = 0; start < text.length; ) {
    let end = start + 1;
    while (end < text.length && levels[end] === levels[start]) end++;
    const chunk = text.slice(start, end);
    out.push(
      levels[start] === 0 ? (
        <Fragment key={start}>{words(chunk, start)}</Fragment>
      ) : (
        <mark
          key={start}
          data-current={levels[start] >= 2 ? "" : undefined}
          className={
            levels[start] === 3
              ? "bg-[#BFE3C4] px-0.5 rounded-sm font-medium text-zinc-950"
              : levels[start] === 2
                ? "bg-[#FDE047] px-0.5 rounded-sm font-medium text-zinc-950"
                : "bg-[#FEF9C3] rounded-sm text-inherit"
          }
        >
          {words(chunk, start)}
        </mark>
      ),
    );
    start = end;
  }
  return out;
}

/** Edda jämför sin bedömning med elevens egen: var de överens, och annars om vad? */
function compareSelf(checks: { label: string; met: boolean; self?: boolean }[]): string {
  const differs = checks.find((c) => c.self !== undefined && c.self !== c.met);
  if (!differs) return "Du bedömde ditt svar precis som jag.";
  const what = differs.label.toLowerCase();
  return differs.self
    ? `Vi såg olika på en sak: ${what}. Du tyckte att det fanns med, men jag hittar det inte än.`
    : `Du var strängare än jag: ${what} har du faktiskt med.`;
}

/** Det Edda säger när återkallningen inte höll och eleven får en text till före nästa kapitel. */
const BONUS_SAY =
  "Återkallningen höll inte hela vägen, och det är inget konstigt. Vi tar en text till tillsammans innan nästa kapitel, så sitter det bättre.";
const BONUS_SHORT = "Återkallningen höll inte hela vägen. Vi tar en text till tillsammans.";

/** Kravet som oftast har saknats i en förmåga, om det har hänt flera gånger. */
function mostMissed(weak: Weak, category: QuestionCategory): string | null {
  const counts = weak[category] ?? {};
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= WEAK_FROM ? top[0] : null;
}

/** Det Edda säger när eleven får välja mellan två uppgifter. */
const OFFER_SAY = "Nu väljer du. Du gör båda uppgifterna, men du bestämmer vilken du tar först.";

/** Frågan som står i rutan för en uppgift. */
function promptOf(task: LessonStep["task"]): string {
  if (task.kind === "free" && task.pick) return task.pick.prompt;
  return "prompt" in task ? task.prompt : "";
}

/** Kort rad på tavlan när en ny fas börjar. */
/** Eddas besked om framsteg står kvar som en kort rad under återkopplingen. */
function cheerNote(cheer: string): BoardEntry[] {
  return cheer ? [{ sender: "teacher", tone: "note", text: cheer }] : [];
}

/** Det som står kvar i rutan när Edda har förklarat ett stycke: kärnan och följdfrågan. */
function paragraphNote(p: { short: string; ask?: string }): string {
  return `Det gula stycket: ${p.short}.${p.ask ? ` ${p.ask}` : ""}`;
}

/** Lägger in elevens extra träning i flödet, i den ordning den valdes. */
function withExtras(base: LessonStep[], extras: { at: number; steps: LessonStep[] }[]) {
  return extras.reduce(
    (list, extra) => [...list.slice(0, extra.at), ...extra.steps, ...list.slice(extra.at)],
    base,
  );
}

function phaseIntro(step: LessonStep): string | null {
  switch (step.phase) {
    case "aterkallning":
      return step.text ? "Ny text. Nu provar du helt själv." : null;
    case "diagnos":
      return `Lång text, fem frågor, inget stöd. Du har ${DIAGNOS_MINUTES} minuter. Poängen visar hur utförligt svaret behöver vara.`;
    default:
      return null;
  }
}

// ============================================================================
// Komponent
// ============================================================================

export default function CompleteWhiteboardSystem() {
  const [interest, setInterest] = useState<Interest | null>(null);
  // Extra träning som eleven har valt från läskartan, och var i flödet den ligger
  const [extras, setExtras] = useState<{ at: number; steps: LessonStep[] }[]>([]);
  // Uppgifter där eleven har valt att ta nästa uppgift först
  const [swapped, setSwapped] = useState<string[]>([]);
  // Ett intresse som ännu saknar egna texter. Då förbereder Edda eleven på temat före varje text.
  const [topic, setTopic] = useState<string | null>(null);
  // Frågan eleven själv valde att läsa efter, per text
  const [ownQuestions, setOwnQuestions] = useState<Record<string, number>>({});
  // Valbara uppgifter: vilka eleven valde vid varje val. De andra hoppas över.
  const [choices, setChoices] = useState<Record<string, string[]>>({});
  const steps = useMemo(
    () =>
      withOwnQuestions(
        swapWithNext(
          withExtras(withChoices(buildSteps(interest ?? "sport"), choices), extras),
          swapped,
        ),
        ownQuestions,
      ),
    [interest, extras, swapped, ownQuestions, choices],
  );
  // Val som eleven redan har gjort, så att samma uppgifter inte erbjuds igen
  const offeredRef = useRef<Set<string>>(new Set());
  // Sätts när eleven byter ordning på två uppgifter: texten är redan läst
  const skipReadRef = useRef(false);
  const [extraRounds, setExtraRounds] = useState<Partial<Record<QuestionCategory, number>>>({});

  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex];
  const task = step.task;
  const supportFree = isSupportFree(step.phase);
  // I träningen kommer hjälpen av sig själv efter ett fel
  const helpAllowed = step.phase === "traning";
  // Edda förklarar ord så länge eleven får ha stöd
  const wordHelp = step.phase === "modellering" || step.phase === "traning";

  // Adaptiv textnivå
  // Lärprofilen: en textnivå per förmåga, som justeras åt båda håll efter varje svar
  const [profile, setProfile] = useState<LearnerProfile>(START_PROFILE);
  // Antal ord i den längsta text eleven har klarat en uppgift på
  const [longestText, setLongestText] = useState(0);
  const [textLevels, setTextLevels] = useState<Record<string, Level>>({});
  const lastLeveledLevelRef = useRef<Level | null>(null);
  const stepLevel: Level =
    step.leveled && step.textKey && step.text
      ? (textLevels[step.textKey] ??
        levelForText(profile, textCategories(steps, step.textKey), step.text))
      : 1;
  const allParagraphs = step.text ? paragraphsFor(step.text, stepLevel) : [];
  // Vid ett stopp mitt i texten visas bara början
  const paragraphs = allParagraphs.slice(0, shownAt(step.task));

  // Elevens egna läsinställningar: storlek, radavstånd, typsnitt, bakgrund, tempo
  const [prefs, setPrefs] = useReadingPrefs();
  const look = readingStyle(prefs);

  // Rutans tillstånd
  const [boardStage, setBoardStage] = useState<
    "preparing" | "listening_blank" | "choosing" | "active_task" | "showing_feedback"
  >("active_task");
  // Stoppet före läsningen, medan det pågår
  const [prepAt, setPrepAt] = useState(0);
  const prep =
    boardStage === "preparing" && step.text ? prepareFor(step.text, stepLevel, prepAt, topic) : null;
  // Förkunskaper: det eleven har klickat på att hen redan vet
  const [knowPicked, setKnowPicked] = useState<string[]>([]);
  const [boardHistory, setBoardHistory] = useState<BoardEntry[]>(() =>
    step.task.kind === "interest" ? [{ sender: "teacher", text: step.task.prompt }] : [],
  );
  const popupRef = useRef<HTMLElement | null>(null);

  // Per-steg-tillstånd
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [freeText, setFreeText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [marks, setMarks] = useState<Marks>(NO_MARKS);
  const [attempts, setAttempts] = useState(0);
  // Stöd som Edda ger självmant när eleven blir sittande: 1 = hjälp att börja, 2 = var i texten
  const [nudge, setNudge] = useState<0 | 1 | 2>(0);
  // Uppgiften i mindre steg: det eleven redan har, stegen som återstår och svaren hittills
  const [breakdown, setBreakdown] = useState<{
    stepId: string;
    base: string;
    steps: SubStep[];
    answers: string[];
    examples: string[];
  } | null>(null);
  // Visa dragen i texten: hittade drag, meningen som väntar på ett namn, och om något blev fel
  const [pickFound, setPickFound] = useState<{ sentence: string; kind: string }[]>([]);
  const [pickPending, setPickPending] = useState<{ sentence: string; kind: string } | null>(null);
  const [pickTried, setPickTried] = useState<string[]>([]);
  const [pickNote, setPickNote] = useState<string | null>(null);
  const [pickMissed, setPickMissed] = useState(false);
  // Figurerna presenteras vid starten för den som är ny
  // Ansträngning: meningen eleven har pekat ut före sitt svar, och senaste riktiga försöket
  const [located, setLocated] = useState<string | null>(null);
  const [lastAnswer, setLastAnswer] = useState("");
  // Efter att Edda har visat en lösning skriver eleven svaret med egna ord
  const [retell, setRetell] = useState(false);
  // Flerval: efter två fel visar eleven var i texten svaret står
  const [mustLocate, setMustLocate] = useState(false);
  const [locateMissed, setLocateMissed] = useState(false);
  // Edda erbjuder en lättare text när eleven verkar frustrerad
  const [offerEasier, setOfferEasier] = useState(false);
  // Elevens egna frågor till Edda på den här uppgiften
  const [askText, setAskText] = useState("");
  const [asked, setAsked] = useState(0);
  const [asking, setAsking] = useState(false);
  // Vilken text som har fått tillräckligt med lästid för att eleven ska kunna gå vidare
  const [readUnlocked, setReadUnlocked] = useState<string | null>(null);
  // Jämförelse av två texter: vilken flik som visas
  const [compareTab, setCompareTab] = useState<0 | 1>(0);
  const effortRef = useRef<EffortEvent[]>([]);
  // Under genomgången: tanken eleven just nu gissar var Edda tittar, och hur det gick
  const [guessing, setGuessing] = useState<number | null>(null);
  const [guessHit, setGuessHit] = useState<boolean | null>(null);
  // Slutdiagnosen: sekunder per moment ("läsning" eller frågans id), och om tiden tog slut
  const [diagTimes, setDiagTimes] = useState<Record<string, number>>({});
  const [diagRanOut, setDiagRanOut] = useState(false);
  // Delar där eleven redan har fått en extra text för att befästa
  // Elevens gissning före läsningen, per text
  const [predictions, setPredictions] = useState<Record<string, number>>({});
  // Fel alternativ som eleven har provat i stoppet före läsningen
  const [prepTried, setPrepTried] = useState<string[]>([]);
  // Rubrikparning: vilket stycke som står på tur, och rubrikerna som sitter på plats per text
  const [matchTried, setMatchTried] = useState<string[]>([]);
  const [matchMissed, setMatchMissed] = useState(false);
  const [placedHeadings, setPlacedHeadings] = useState<Record<string, string[]>>({});
  // Stopp mitt i texten: elevens gissning, och raden som visas när hela texten är läst
  const [predictPick, setPredictPick] = useState<number | null>(null);
  const [midGuess, setMidGuess] = useState<Record<string, string>>({});
  // Hur visste du det? Rätt svar väntar på att eleven visar ledtråden i texten
  const [whyPending, setWhyPending] = useState<ChoiceTask["options"][number] | null>(null);
  // Vad hjälpte? Frågas en gång per del, när eleven har kört fast och sedan klarat uppgiften
  const [struggled, setStruggled] = useState(false);
  const [helped, setHelped] = useState<Helped>({});
  const [helpAskedParts, setHelpAskedParts] = useState<number[]>([]);
  const [helpNote, setHelpNote] = useState<string | null>(null);
  // Ordna stegen: hur många steg som ligger på plats, och steget eleven nyss klickade fel på
  const [orderPlaced, setOrderPlaced] = useState(0);
  const [orderWrong, setOrderWrong] = useState<string | null>(null);
  // Vilken läsare behövs? Frågan som står på tur, och figurerna eleven har provat på den
  const [whichAt, setWhichAt] = useState(0);
  const [whichTried, setWhichTried] = useState<string[]>([]);
  // Självbedömning: eleven bockar själv av kraven innan Edda visar sin bedömning
  const [selfCheck, setSelfCheck] = useState<boolean[] | null>(null);
  const selfResolveRef = useRef<((ticks: boolean[]) => void) | null>(null);
  // Strategikortet: öppet eller stängt. Stängs när eleven går vidare.
  const [cardOpen, setCardOpen] = useState(false);
  // Sortera: hur många meningar som är lagda, och om eleven har valt fel hög
  const [sortAt, setSortAt] = useState(0);
  const [sortWrong, setSortWrong] = useState(false);
  const [sortMissed, setSortMissed] = useState(false);
  // Dra till rätt hög: korten som ligger rätt, kortet eleven håller i och högen det hänger över
  const [dragPlaced, setDragPlaced] = useState<string[]>([]);
  const [dragHeld, setDragHeld] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragNote, setDragNote] = useState<string | null>(null);
  const [dragMissed, setDragMissed] = useState(false);
  // Elevens val: uppgifterna hen har kryssat i innan hen bestämmer sig
  const [menuPicked, setMenuPicked] = useState<string[]>([]);
  // Läsloggen: elevens svar per fråga, vilken fråga som står på tur och Eddas svar på den förra
  const [readingLog, setReadingLog] = useState<Record<string, string>>({});
  const [reflectAt, setReflectAt] = useState(0);
  const [reflectReply, setReflectReply] = useState<string | null>(null);
  // Stycke för stycke: vilket stycke eleven är på, orden hen har valt och om Edda har visat sina
  const [gistAt, setGistAt] = useState(0);
  const [gistWords, setGistWords] = useState<string[]>([]);
  const [gistCompared, setGistCompared] = useState(false);
  // Bygg resonemanget: sidan eleven har valt, förklaringen och det som gick fel på vägen
  const [buildSide, setBuildSide] = useState<number | null>(null);
  const [buildExplain, setBuildExplain] = useState<string | null>(null);
  const [buildTried, setBuildTried] = useState<string[]>([]);
  const [buildNote, setBuildNote] = useState<string | null>(null);
  // Senaste utfallet per förmåga, så att Edda kan jämföra med elevens eget förra försök
  const [lastOutcomes, setLastOutcomes] = useState<Partial<Record<QuestionCategory, Outcome>>>({});
  // Ett svar efter ledtråd, eller efter att Edda har pekat ut stycket, räknas som svar med stöd
  const supported = attempts > 0 || nudge === 2;
  // Ordet som Edda förklarar just nu, mitt i lästexten
  const [wordNote, setWordNote] = useState<WordNote | null>(null);
  const wordTokenRef = useRef(0);
  const wordCacheRef = useRef(new Map<string, string>());
  // Alternativ som eleven redan har provat i träningen
  const [triedOptions, setTriedOptions] = useState<OptionId[]>([]);
  // -1 = Eddas inledning, 0..n-1 = en tanke i taget, n = slutsatsen
  const [thoughtIndex, setThoughtIndex] = useState(-1);
  // true medan Edda pratar: då är tavlan nästan tom, texten visas först efteråt
  const [eddaTalking, setEddaTalking] = useState(false);
  const readingRef = useRef<HTMLDivElement | null>(null);

  // Statistik & slutdiagnos
  const startTimeRef = useRef<number>(0);
  const [, setStats] = useState(emptyStats);
  const [diagResults, setDiagResults] = useState<Record<string, Evaluation | "pending" | "error">>(
    {},
  );

  // Läskartan: högsta visade nivå per förmåga, och Eddas senaste nästa steg
  const [readingMap, setReadingMap] = useState(EMPTY_MAP);
  const [mapTips, setMapTips] = useState<Partial<Record<QuestionCategory, string>>>({});
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | null>(null);
  // Läskartan öppnad från sidhuvudet, ovanpå det eleven håller på med
  const [mapOpen, setMapOpen] = useState(false);
  // Läskartan visad för läraren, med kunskapskravens ord
  const [teacherView, setTeacherView] = useState(false);
  // Felmönster: vilka krav eleven oftast missar, per förmåga. Sparas i lärprofilen.
  const [weak, setWeak] = useState<Weak>({});
  // Var eleven är i lektionen, så att hen kan fortsätta där nästa gång
  const [resume, setResume] = useState<{ stepId: string; part: number } | null>(null);
  // Kontrollen före nästa kapitel: delar där återkallningen inte höll, och delar där
  // eleven redan har fått en text till. Den ges en gång per del, aldrig i en slinga.
  const [recallMissed, setRecallMissed] = useState<number[]>([]);
  const [bonusDone, setBonusDone] = useState<number[]>([]);
  // Testa dig förbi: eleven gör kapitlets återkallning direkt, utan stöd. Ett försök per
  // kapitel. Ett enda svar som inte håller skickar eleven till kapitlets början.
  const [testPart, setTestPart] = useState<number | null>(null);
  const [testFailed, setTestFailed] = useState(false);
  const [testTried, setTestTried] = useState<number[]>([]);

  /** För in ett AI-bedömt svar på läskartan. */
  /** För in svaret på kartan. Ger Eddas besked om förmågan steg, annars null. */
  function recordOnMap(
    category: QuestionCategory,
    ev: Evaluation | null,
    supported: boolean,
  ): string | null {
    if (!ev?.quality) return null;
    const level = earnedLevel(ev.quality, supported);
    setReadingMap((m) => record(m, category, level));
    if (ev.nextStep) setMapTips((t) => ({ ...t, [category]: ev.nextStep }));
    return level > readingMap[category] ? levelUpMessage(category, level) : null;
  }


  // ==========================================================================
  // Ljud: ElevenLabs med webbläsarens röst som reserv
  // ==========================================================================
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Vilket stöd som står på tur om eleven inte kommer vidare på egen hand
  const hintPhrase = task.kind === "free" || task.kind === "choice" ? task.hint?.highlight : undefined;
  const hintParagraph = hintPhrase ? paragraphs.findIndex((p) => p.includes(hintPhrase)) : -1;
  // Stödet följer elevens nivå i just den här förmågan
  const support = supportFor(
    "category" in task && task.kind !== "think_aloud" ? profile[task.category].level : 1,
  );
  const idle =
    helpAllowed &&
    boardStage === "active_task" &&
    attempts === 0 &&
    selectedOption === null &&
    !isSubmitting &&
    !isPlayingAudio &&
    !mustLocate &&
    !whyPending &&
    (task.kind === "choice" ||
      (task.kind === "free" &&
        !task.pick &&
        (!task.build || buildExplain !== null || profile[task.category].level >= 2) &&
        freeText.trim() === "" &&
        (located !== null || !step.text)));
  const nextNudge: 0 | 1 | 2 = !idle
    ? 0
    : task.kind === "free" && nudge === 0
      ? 1
      : nudge < 2 && hintParagraph >= 0 && support.point !== "none"
        ? 2
        : 0;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const playTokenRef = useRef(0);
  const utterancesRef = useRef<SpeechSynthesisUtterance[]>([]);

  function stopAudio() {
    playTokenRef.current++; // ogiltigförklara pågående hämtningar
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Reservröst när ElevenLabs inte svarar. Texten läses mening för mening, och en
   * vakt avslutar uppläsningen om webbläsaren tystnar utan att säga till – annars
   * blir eleven stående på en sida som väntar på ett slut som aldrig kommer.
   */
  function playWithBrowserVoice(text: string, onDone: () => void) {
    const token = playTokenRef.current;
    let finished = false;
    const watch: { id?: ReturnType<typeof setInterval> } = {};
    const finish = () => {
      if (finished) return;
      finished = true;
      if (watch.id) clearInterval(watch.id);
      utterancesRef.current = [];
      if (token !== playTokenRef.current) return; // avbruten: någon annan har tagit över
      setIsPlayingAudio(false);
      onDone();
    };
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      finish();
      return;
    }
    const synth = window.speechSynthesis;
    const parts = text.match(/[^.!?…]+[.!?…]*\s*/g)?.map((p) => p.trim()).filter(Boolean) ?? [];
    if (parts.length === 0) {
      finish();
      return;
    }
    // Webbläsaren kan tappa bort upplästa meningar som ingen håller i
    utterancesRef.current = parts.map((part, i) => {
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.lang = "sv-SE";
      utterance.rate = 0.95 * look.rate;
      if (i === parts.length - 1) utterance.onend = finish;
      utterance.onerror = finish;
      return utterance;
    });
    utterancesRef.current.forEach((u) => synth.speak(u));

    let silent = 0;
    watch.id = setInterval(() => {
      if (token !== playTokenRef.current) return finish();
      silent = synth.speaking || synth.pending ? 0 : silent + 1;
      if (silent >= 3) finish();
    }, 500);
  }

  async function playText(text: string, onDone: () => void) {
    stopAudio();
    const token = playTokenRef.current;
    setIsPlayingAudio(true);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `TTS-fel ${res.status}`);
      }
      const blob = await res.blob();
      if (token !== playTokenRef.current) return; // avbruten under hämtning

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.playbackRate = look.rate;
      audioUrlRef.current = url;
      audioRef.current = audio;
      audio.onended = () => {
        if (token !== playTokenRef.current) return;
        setIsPlayingAudio(false);
        onDone();
      };
      await audio.play();
    } catch (error) {
      if (token !== playTokenRef.current) return;
      console.error("ElevenLabs-uppläsning misslyckades, använder webbläsarens röst:", error);
      playWithBrowserVoice(text, onDone);
    }
  }

  /** Edda säger något högt. Tavlan visar texten först när hon är klar. */
  function eddaSpeak(text: string) {
    setEddaTalking(true);
    playText(text, () => setEddaTalking(false));
  }

  /** Eleven avbryter Edda mitt i en replik. Uppgiften visas direkt. */
  function skipEdda() {
    stopAudio();
    setIsPlayingAudio(false);
    setEddaTalking(false);
  }

  function speakThought(t: ThinkAloudTask, index: number) {
    eddaSpeak(index < 0 ? t.intro : index < t.thoughts.length ? t.thoughts[index].text : t.summary);
  }

  function toggleSound() {
    if (audioUnlocked) {
      stopAudio();
      setIsPlayingAudio(false);
      setEddaTalking(false);
    }
    setAudioUnlocked(!audioUnlocked);
  }

  useEffect(() => () => stopAudio(), []);

  // Tidtagningen för ett svar börjar när uppgiften visas på tavlan
  useEffect(() => {
    if (boardStage === "active_task") startTimeRef.current = performance.now();
  }, [boardStage, stepIndex]);

  // Håll Eddas ruta, och stället i texten hon pekar på, inom synhåll
  useEffect(() => {
    popupRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // Rutan växer när Edda har pratat klart, så den rullas fram då också
  }, [stepIndex, thoughtIndex, marks, boardStage, boardHistory, eddaTalking, isPlayingAudio, breakdown]);

  // ==========================================================================
  // Stegnavigering
  // ==========================================================================

  /** Visar uppgiften på tavlan när texten är läst/uppläst. */
  function activateBoard(
    s: LessonStep,
    speak: boolean,
    previous: LessonStep | undefined,
    // Det Edda säger om elevens gissning före läsningen. Skickas med när läget inte hunnit sparas.
    guessNote: string | null = s.text && s.textKey && s.textKey !== previous?.textKey
      ? predictionNote(s.text, predictions[s.textKey])
      : // Efter ett stopp mitt i texten: stämde elevens gissning om fortsättningen?
        previous?.task.kind === "predict" && s.textKey
        ? (midGuess[s.textKey] ?? null)
        : null,
  ) {
    // Elevens val: två uppgifter att välja mellan innan den första börjar
    const choosing = !!s.offer && !offeredRef.current.has(s.id);
    setBoardStage(choosing ? "choosing" : "active_task");
    if (guessNote) {
      setBoardHistory((prev) => [{ sender: "teacher", tone: "note", text: guessNote }, ...prev]);
    }
    // Stycke för stycke börjar med det första stycket
    if (s.task.kind === "gist") setMarks({ phrases: [], good: false, paragraph: 0 });
    // Rubrikparningen börjar med det första stycket som saknar rubrik
    if (s.task.kind === "match" && s.textKey) {
      setMarks({ phrases: [], good: false, paragraph: placedHeadings[s.textKey]?.length ?? 0 });
    }
    if (!speak) return;
    if (s.task.kind === "think_aloud") speakThought(s.task, -1);
    else {
      const intro = [guessNote, choosing ? OFFER_SAY : taskIntro(s, previous)].filter(Boolean).join(" ");
      if (intro) eddaSpeak(intro);
    }
  }

  /** Edda tar ett kliv fram: har ett krav saknats flera gånger påminner hon om det före skrivuppgiften. */
  function missReminder(s: LessonStep): string {
    if (s.task.kind !== "free" || s.phase !== "traning") return "";
    const miss = commonMiss(weak, s.task.category, criteriaFor(s.task));
    return miss ? `Förra gången saknades ${miss.toLowerCase()}. Börja gärna där. ` : "";
  }

  /** Det Edda säger innan uppgiften: uppdraget när figuren är ny, och frågan om den ska sägas. */
  function taskIntro(s: LessonStep, previous: LessonStep | undefined): string {
    // Uppdraget och varför: vad eleven ska klara på nationella provet
    // På de översta nivåerna i stödtrappan avgör eleven lässättet själv
    const guided =
      "category" in s.task && s.task.kind !== "think_aloud"
        ? supportFor(profile[s.task.category].level).figure
        : true;
    const newFigure = guided && isNewMission(s, previous) ? figureFor(s) : null;
    // Varför delen tränas säger Edda en gång, när kapitlet börjar, inte vid varje uppdrag
    const mission = newFigure ? newFigure.say : "";
    // Värdet av mödan: före varje uppgift i träningen säger Edda vad eleven vinner på den
    const why = s.phase === "traning" ? whyWorthIt(s.task) : "";
    const say =
      s.task.kind === "choice" ||
      s.task.kind === "match" ||
      s.task.kind === "click" ||
      s.task.kind === "sort" ||
      s.task.kind === "drag" ||
      s.task.kind === "gist" ||
      s.task.kind === "reflect" ||
      s.task.kind === "menu" ||
      s.task.kind === "predict" ||
      s.task.kind === "which" ||
      s.task.kind === "order"
        ? s.task.say
        : s.task.kind === "free" && s.phase === "traning" && s.text
          ? s.task.pick
            ? s.task.pick.prompt
            : s.task.build
              ? `${missReminder(s)}${s.task.build.say}`
              : `${missReminder(s)}Innan du skriver: ${LOCATE_PROMPTS[s.task.category]}`
          : "";
    return [mission, why, say].filter(Boolean).join(" ");
  }

  function enterStep(index: number, list: LessonStep[] = steps, note?: string) {
    const next = list[index];
    const prev = list[index - 1];
    if (!next) return;

    stopAudio();
    setIsPlayingAudio(false);
    setSelectedOption(null);
    setFreeText("");
    setMarks(NO_MARKS);
    setAttempts(0);
    setNudge(0);
    setBreakdown(null);
    setPrepTried([]);
    setPrepAt(0);
    setKnowPicked([]);
    setPickFound([]);
    setPickPending(null);
    setPickTried([]);
    setPickNote(null);
    setPickMissed(false);
    setCardOpen(false);
    setSelfCheck(null);
    setWhichAt(0);
    setWhichTried([]);
    setOrderPlaced(0);
    setOrderWrong(null);
    setPredictPick(null);
    setWhyPending(null);
    setStruggled(false);
    setHelpNote(null);
    setSortAt(0);
    setSortWrong(false);
    setSortMissed(false);
    setDragPlaced([]);
    setDragHeld(null);
    setDragOver(null);
    setDragNote(null);
    setDragMissed(false);
    setGistAt(0);
    setGistWords([]);
    setGistCompared(false);
    setReflectAt(0);
    setReflectReply(null);
    setMenuPicked([]);
    setBuildSide(null);
    setBuildExplain(null);
    setBuildTried([]);
    setBuildNote(null);
    setLocated(null);
    setLastAnswer("");
    setRetell(false);
    setMustLocate(false);
    setLocateMissed(false);
    setOfferEasier(false);
    setAskText("");
    setAsked(0);
    setCompareTab(0);
    setGuessing(null);
    setGuessHit(null);
    setMatchTried([]);
    setMatchMissed(false);
    wordTokenRef.current++;
    setWordNote(null);
    setTriedOptions([]);
    setThoughtIndex(-1);
    setSelectedCategory(null);

    const entries: BoardEntry[] = [];

    // Fasintro när en ny fas eller del börjar
    // Har Edda redan något att säga om vägen hit räcker det: en rad i taget
    if (!note && (!prev || prev.phase !== next.phase || prev.part !== next.part)) {
      const intro = phaseIntro(next);
      if (intro) entries.push({ sender: "teacher", text: intro, tone: "note" });
    }

    // Lås textnivån när en ny anpassad text visas första gången
    // Edda säger varför vägen ändras, till exempel när uppvärmningen hoppas över
    if (note) entries.push({ sender: "teacher", tone: "note", text: note });

    let level: Level = 1;
    if (next.leveled && next.textKey && next.text) {
      const locked = textLevels[next.textKey];
      level = locked ?? levelForText(profile, textCategories(list, next.textKey), next.text);
      const top = maxLevelFor(next.text);
      if (!locked) {
        setTextLevels((p) => ({ ...p, [next.textKey as string]: level }));
        const last = lastLeveledLevelRef.current;
        if (last !== null && level !== last) {
          entries.push({
            sender: "teacher",
            tone: "note",
            text:
              level > last
                ? `Du klarade två i rad helt själv. Därför får du en längre text (nivå ${level} av ${top}).`
                : `Förra texten var svår. Den här är kortare (nivå ${level} av ${top}).`,
          });
        }
        lastLeveledLevelRef.current = level;
      }
    }

    // Platsen i lektionen sparas, så att eleven kan fortsätta här nästa gång
    if (next.part >= 1 && !next.extra && !next.replay) setResume({ stepId: next.id, part: next.part });

    // Kontrollen före nästa kapitel: Edda säger varför det kommer en text till
    if (
      next.phase === "karta" &&
      !next.extra &&
      recallMissed.includes(next.part) &&
      !bonusDone.includes(next.part) &&
      bonusSteps(next.part, interest ?? "sport").length > 0
    ) {
      entries.push({ sender: "teacher", tone: "note", text: BONUS_SHORT });
      if (audioUnlocked) eddaSpeak(BONUS_SAY);
    }

    // Felmönster: det eleven oftast har missat står som en kort rad före skrivuppgiften
    if (next.task.kind === "free" && next.phase === "traning" && !next.task.pick) {
      const miss = commonMiss(weak, next.task.category, criteriaFor(next.task));
      if (miss) entries.push({ sender: "teacher", tone: "note", text: `Tänk på: ${miss.toLowerCase()}` });
    }

    // Läskartan presenteras första gången: varför kapitlen ser ut som de gör
    if (next.id === "start_karta") {
      entries.push({ sender: "teacher", tone: "note", text: MAP_INTRO_SHORT });
      if (audioUnlocked) eddaSpeak(MAP_INTRO);
    }

    if (next.task.kind === "think_aloud") {
      entries.push({ sender: "teacher", text: next.task.intro });
    } else if (
      next.task.kind !== "result" &&
      next.task.kind !== "map" &&
      // Frågan visas först när eleven har valt uppgift
      !(next.offer && !offeredRef.current.has(next.id))
    ) {
      entries.push({ sender: "teacher", text: promptOf(next.task) });
    }

    setStepIndex(index);
    setBoardHistory(entries);

    // Genomgången en gång till är ett sidospår: varken den eller vägen tillbaka läser om texten
    const isNewText =
      !!next.textKey &&
      next.textKey !== prev?.textKey &&
      !next.replay &&
      !prev?.replay &&
      // Krokens text är några få rader: den visas direkt, utan förberedelse och lässpärr
      !next.hook &&
      !next.short &&
      !skipReadRef.current;
    skipReadRef.current = false;
    // Efter ett stopp mitt i texten läser eleven resten innan nästa uppgift
    const afterPause =
      !!prev && shownAt(prev.task) !== undefined && prev.textKey === next.textKey;
    if ((isNewText || afterPause) && next.text) {
      // Innan du läser: ett kort stopp som bygger förförståelse, bara i träningen
      const prep =
        isNewText && next.phase === "traning" ? prepareFor(next.text, level, 0, topic) : null;
      if (prep) {
        setBoardStage("preparing");
        // Den röda tråden först: hur den här texten hänger ihop med den förra
        if (audioUnlocked) eddaSpeak([next.bridge, prep.say].filter(Boolean).join(" "));
      } else {
        // Efter stoppet: när hela texten är läst får eleven veta om gissningen stämde
        startReading(next, level, prev, (afterPause && midGuess[next.textKey ?? ""]) || null);
      }
    } else {
      activateBoard(next, false, prev);
      // Edda säger uppdraget och uppgiften först. Sedan visas bara frågan och svaren.
      const intro =
        next.offer && !offeredRef.current.has(next.id) ? OFFER_SAY : taskIntro(next, prev);
      if (audioUnlocked && intro) eddaSpeak(intro);
    }
  }

  /** Noterar vad eleven nyss gjorde och ger hur eleven verkar må just nu. */
  function noteEffort(kind: EffortEvent["kind"]) {
    effortRef.current = [
      ...effortRef.current.slice(-5),
      { kind, seconds: secondsSince(startTimeRef.current) },
    ];
    if (kind === "wrong") setStruggled(true);
    return moodOf(effortRef.current);
  }

  /** Eleven ställer en egen fråga. Edda vägleder men ger aldrig svaret. */
  async function handleAsk(e?: React.FormEvent) {
    e?.preventDefault();
    const question = askText.trim();
    if (task.kind !== "free" || !question || asking || asked >= support.questions) return;
    setAsking(true);
    let reply = "Jag kunde inte svara just nu. Läs frågan en gång till och prova själv.";
    let index: number | null = null;
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "ask",
          question: task.prompt,
          studentQuestion: question,
          studentAnswer: freeText || lastAnswer,
          // Texten skickas inte med, bara vilket stycke som är värt att läsa om
          lookIn: hintParagraph >= 0 ? hintParagraph : undefined,
        }),
      });
      const data = await res.json();
      if (typeof data.reply === "string" && data.reply) {
        reply = data.reply;
        index = typeof data.index === "number" ? data.index : null;
      }
    } catch {
      // Reservsvaret ovan gäller
    }
    setAsking(false);
    setAsked((n) => n + 1);
    setAskText("");
    if (index !== null) setMarks((m) => ({ ...m, good: false, paragraph: index }));
    const entry = eddaReply({ tone: "hint", text: reply }, reply);
    setBoardHistory((prev) => [
      ...prev,
      { sender: "teacher", tone: "note", text: `Du frågade: ${question}` },
      entry,
    ]);
  }

  /** Eleven väljer en lättare text först och kommer sedan tillbaka till uppgiften. */
  function handleEasierText() {
    if (task.kind !== "free" && task.kind !== "choice") return;
    setOfferEasier(false);
    effortRef.current = [];
    handleExtraPractice(
      task.category,
      "Vi tar en lättare text först. Sedan kommer du tillbaka och klarar den här.",
    );
  }

  /** Texten visas och läses upp, om eleven ska få den uppläst. */
  function startReading(
    s: LessonStep,
    level: Level,
    previous: LessonStep | undefined,
    guessNote: string | null,
  ) {
    if (!s.text) return;
    setBoardStage("listening_blank");
    // Uppläsningen tonas ut: från nivå 2 läser eleven själv
    const autoRead = audioUnlocked && !isSupportFree(s.phase) && (!s.leveled || level === 1);
    if (autoRead) {
      playText(readPart(s, level, previous), () => activateBoard(s, true, previous, guessNote));
    }
  }

  /** Eleven svarar i stoppet före läsningen. Sedan visas texten. */
  function handlePrepare(option: string, index: number) {
    if (boardStage !== "preparing" || !prep || !step.text || !step.textKey) return;
    const previous = steps[stepIndex - 1];
    const key = step.textKey;
    let guess = predictions[key];
    let lead = "";
    // Steget som läses in: har eleven valt en egen fråga gäller den direkt
    let reading = step;
    if (prep.kind === "predict") {
      // En gissning kan inte vara fel: den ska bara väcka en fråga att läsa efter
      setPredictions((p) => ({ ...p, [key]: index }));
      guess = index;
    } else if (prep.kind === "know") {
      // Förkunskaper: eleven klickar i och ur det hen känner igen, och går vidare själv
      if (index >= 0) {
        setKnowPicked((k) => (k.includes(option) ? k.filter((x) => x !== option) : [...k, option]));
        return;
      }
      lead = knowPicked.length
        ? "Bra. Håll kvar det du redan vet medan du läser."
        : "Då får du veta något nytt.";
    } else if (prep.kind === "theme") {
      // Temat: Edda har berättat vad texten handlar om, och eleven går vidare
    } else if (prep.kind === "ask") {
      // Egen fråga: efter läsningen letar eleven upp svaret på just den
      setOwnQuestions((a) => ({ ...a, [key]: index }));
      reading = withOwnQuestions([step], { [key]: index })[0];
    } else if (index !== prep.right) {
      setPrepTried((t) => [...t, option]);
      return;
    }
    // Finns det ett stopp till kommer det först. Annars visas texten.
    const following = prepareFor(step.text, stepLevel, prepAt + 1, topic);
    if (following) {
      setPrepAt(prepAt + 1);
      setPrepTried([]);
      if (audioUnlocked) eddaSpeak([lead, following.say].filter(Boolean).join(" "));
      return;
    }
    startReading(reading, stepLevel, previous, predictionNote(step.text, guess));
  }

  /** Eleven vill visa att hen redan kan kapitlet: återkallningen direkt, utan stöd. */
  function handleTestOut() {
    const first = steps.findIndex((s) => s.part === step.part && s.phase === "aterkallning");
    if (first < 0 || testTried.includes(step.part)) return;
    setMapOpen(false);
    setTestPart(step.part);
    setTestFailed(false);
    setTestTried((parts) => [...parts, step.part]);
    enterStep(
      first,
      steps,
      "Du testar dig förbi kapitlet. Klarar du allt utan stöd går du vidare. Annars tar vi kapitlet från början.",
    );
  }

  function handleProceedToNextStep() {
    // Testa dig förbi: ett svar höll inte, så kapitlet börjar om från Eddas genomgång
    if (testPart === step.part && testFailed) {
      const start = steps.findIndex((s) => s.part === step.part && s.phase === "modellering" && !s.replay);
      setTestPart(null);
      setTestFailed(false);
      // Testet räknas inte som kapitlets återkallning: den gör eleven på riktigt senare
      setRecallMissed((parts) => parts.filter((x) => x !== step.part));
      enterStep(
        Math.max(start, 0),
        steps,
        "Det räckte inte hela vägen den här gången. Vi tar kapitlet från början, så sitter det sedan.",
      );
      return;
    }
    // Kontrollen före nästa kapitel: höll inte återkallningen tar Edda ett kliv fram,
    // och eleven tränar en text till med stöd. Sedan går hen vidare, hur det än gick.
    if (needBonus) {
      const added = {
        at: stepIndex + 1,
        steps: [
          ...bonusSteps(step.part, interest ?? "sport"),
          { ...step, extra: true, id: `${step.id}_efter_extra` },
        ],
      };
      setBonusDone((parts) => [...parts, step.part]);
      setExtras((e) => [...e, added]);
      enterStep(stepIndex + 1, withExtras(steps, [added]), "Den här tar vi tillsammans. Sedan går du vidare.");
      return;
    }
    const { index, skipped } = nextStepIndex(steps, stepIndex, profile);
    // Testa dig förbi: alla svar höll, och eleven är framme vid kartan
    const testPassed = testPart === step.part && steps[index]?.phase === "karta";
    if (testPassed) setTestPart(null);
    enterStep(
      index,
      steps,
      testPassed
        ? "Du klarade kapitlet utan träningen. Det har du visat själv."
        : skipped
          ? "Det här är du säker på, så du får svara med egna ord direkt."
          : undefined,
    );
  }

  /**
   * Eleven väljer själv att träna mer på en förmåga från läskartan. Träningen
   * läggs in direkt efter kartan, och sedan kommer eleven tillbaka till kartan.
   */
  function handleExtraPractice(category: QuestionCategory, note?: string) {
    const round = extraRounds[category] ?? 0;
    const practice = extraPractice(category, interest ?? "sport", round, step.part);
    if (practice.length === 0) return;
    const added = {
      at: stepIndex + 1,
      steps: [...practice, { ...step, extra: true, id: `${step.id}_efter_${category}_${round}` }],
    };
    setExtraRounds((r) => ({ ...r, [category]: round + 1 }));
    setExtras((e) => [...e, added]);
    enterStep(stepIndex + 1, withExtras(steps, [added]), note);
  }

  /**
   * Eleven vill se Eddas genomgång en gång till. Den läggs in före uppgiften,
   * och sedan kommer eleven tillbaka till samma uppgift.
   */
  function handleReplay() {
    const part = PARTS.find((p) => p.part === step.part);
    const model = steps.find((s) => s.part === step.part && s.task.kind === "think_aloud" && !s.replay);
    if (!part || !model || step.phase !== "traning") return;
    const added = {
      at: stepIndex,
      steps: [
        {
          ...model,
          id: `${model.id}_igen_${stepIndex}`,
          text: (part.themes[interest ?? "sport"].model ?? part.model).text,
          task: (part.themes[interest ?? "sport"].model ?? part.model).thinkAloud,
          replay: true,
        },
      ],
    };
    setExtras((e) => [...e, added]);
    enterStep(stepIndex, withExtras(steps, [added]));
  }

  // ==========================================================================
  // Uppläsningskontroller
  // ==========================================================================

  function handleStartAndListen() {
    if (!step.text) return;
    setAudioUnlocked(true);
    playText(readPart(step, stepLevel, steps[stepIndex - 1]), () =>
      activateBoard(step, true, steps[stepIndex - 1]),
    );
  }

  function toggleReadAloud() {
    setEddaTalking(false);
    if (isPlayingAudio) {
      stopAudio();
      setIsPlayingAudio(false);
      if (boardStage === "listening_blank") activateBoard(step, false, steps[stepIndex - 1]);
      return;
    }
    if (!step.text) return;
    setAudioUnlocked(true);
    if (boardStage === "listening_blank") {
      playText(readPart(step, stepLevel, steps[stepIndex - 1]), () =>
      activateBoard(step, true, steps[stepIndex - 1]),
    );
    } else {
      playText(readPart(step, stepLevel, steps[stepIndex - 1]), () => {});
    }
  }

  function revealBoardNow() {
    stopAudio();
    setIsPlayingAudio(false);
    activateBoard(step, audioUnlocked, steps[stepIndex - 1]);
  }

  // ==========================================================================
  // Svar och återkoppling
  // ==========================================================================

  /** Sparar utfallet. Ger Eddas jämförelse med elevens förra försök i samma förmåga, om det gick bättre. */
  function registerOutcome(category: QuestionCategory, outcome: Outcome): string | null {
    // Testa dig förbi: varje svar måste hålla
    if (testPart === step.part && outcome === "wrong") setTestFailed(true);
    // Kontrollen före nästa kapitel: höll återkallningen?
    if (step.phase === "aterkallning" && outcome === "wrong" && !recallMissed.includes(step.part)) {
      setRecallMissed((parts) => [...parts, step.part]);
    }
    if (!affectsLevel(step.phase)) return null;
    const compared = comparedToLast(lastOutcomes[category], outcome);
    setLastOutcomes((o) => ({ ...o, [category]: outcome }));
    const elapsed = secondsSince(startTimeRef.current);
    setProfile((p) => adaptProfile(p, category, outcome));
    // Hur lång text eleven har klarat: vägen mot provtextens längd
    if (outcome !== "wrong" && step.leveled && step.text) {
      const words = wordCount(step.text, stepLevel);
      setLongestText((longest) => Math.max(longest, words));
    }
    setStats((prev) => {
      const c = prev[category];
      return {
        ...prev,
        [category]: {
          answered: c.answered + 1,
          correct: c.correct + (outcome === "wrong" ? 0 : 1),
          supported: c.supported + (outcome === "correct_with_support" ? 1 : 0),
          times: [...c.times, elapsed],
        },
      };
    });
    return compared;
  }

  function handleInterestSelect(id: Interest) {
    if (boardStage !== "active_task") return;
    const choice = INTERESTS.find((i) => i.id === id)!;
    setInterest(id);
    setAudioUnlocked(true);
    // Lärprofilen från förra gången hämtas här, så att Edda möter eleven där hen var
    const saved = loadProfile();
    const returning = hasProgress(saved);
    if (returning) {
      setProfile(saved.levels);
      setReadingMap(saved.map);
      setLastOutcomes(saved.lastOutcomes);
      setLongestText(saved.longestText);
    }
    setHelped(saved.helped);
    setReadingLog(saved.log);
    setWeak(saved.weak);
    setResume(saved.resume);
    const list = buildSteps(id);
    // Fortsätt där du var: den som var mitt i lektionen slipper börja om
    const back = resumeIndex(list, saved.resume);
    if (back !== null) {
      // Återkomsten har låg tröskel: först det eleven redan har visat, sedan en snabb
      // vinst som också plockar fram förra kapitlets strategi ur minnet.
      const warmup = pauseSince(saved.lastSeen) >= RETURN_AFTER_MS ? returnSteps(list, back, id, STRATEGY) : [];
      if (warmup.length > 0) {
        const recap = recapOf(saved.map) ?? "Du har redan kommit igång.";
        const where = `Du är i kapitel ${list[back].part} av ${PARTS.length}.`;
        const added = { at: back, steps: warmup };
        setExtras([added]);
        enterStep(back, withExtras(list, [added]), `Välkommen tillbaka! ${recap} ${where}`);
        eddaSpeak(`Välkommen tillbaka! ${recap} ${where}`);
        return;
      }
      enterStep(back, list, "Välkommen tillbaka! Vi fortsätter där du var.");
      eddaSpeak(`Välkommen tillbaka! Du var i kapitel ${list[back].part}. Vi fortsätter där.`);
      return;
    }
    // Kroken: eleven börjar direkt med en kort text om sitt intresse och en första
    // uppgift. Kartan, kapitlen och figurerna förklaras först när eleven har lyckats med något.
    enterStep(1, list);
    // Valet är ett klick, så ljudet får starta här
    const hook = list[1].task;
    eddaSpeak(
      `${returning ? "Välkommen tillbaka! Jag minns vad du kunde sist. " : ""}Vi börjar direkt, med en kort text om ${choice.label.toLowerCase()}. Läs den. ${
        hook.kind === "click" ? (hook.say ?? "") : ""
      }`,
    );
  }

  /**
   * Sluten loop i träningen: eleven försöker själv först. Efter ett fel
   * kommer ledtråden av sig själv. Efter två fel visar Edda just den här
   * luckan igen, på elevens egen text.
   */

  /**
   * Edda säger `say` högt om ljudet är på. Tavlan visar prickarna medan hon
   * pratar, och sedan bara det korta i `entry` för den som missade.
   */
  function eddaReply(entry: Omit<BoardEntry, "sender" | "spoken">, say?: string): BoardEntry {
    const speak = audioUnlocked && !!say;
    if (speak) eddaSpeak(say);
    return { sender: "teacher", spoken: speak, ...entry };
  }

  /**
   * Eleven klickar på ett ord: det blir gult, Edda säger vad det betyder
   * och förklaringen står sedan kvar under stycket.
   */
  async function handleWordClick(paragraph: number, start: number, end: number, word: string) {
    if (!wordHelp || !step.text || isPlayingAudio || isSubmitting) return;
    const token = ++wordTokenRef.current;
    const note = { paragraph, start, end, word };
    const sentence = sentenceAround(paragraphs[paragraph] ?? "", start, end);
    const key = `${word.toLowerCase()}|${sentence}`;

    const lower = word.toLowerCase();
    let meaning =
      step.text.glossary?.find((g) => lower.startsWith(g.term.toLowerCase()))?.meaning ??
      wordCacheRef.current.get(key);

    if (!meaning) {
      setWordNote({ ...note, status: "loading", meaning: "" });
      try {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "word", word, sentence }),
        });
        const data = await res.json();
        if (typeof data.meaning === "string" && data.meaning) meaning = data.meaning as string;
      } catch {
        // visas som fel nedan
      }
      if (token !== wordTokenRef.current) return; // eleven har klickat på något annat
      if (!meaning) {
        setWordNote({ ...note, status: "error", meaning: "" });
        return;
      }
      wordCacheRef.current.set(key, meaning);
    }

    const done: WordNote = { ...note, status: "done", meaning };
    if (!audioUnlocked) {
      setWordNote(done);
      return;
    }
    // Edda säger förklaringen först. Sedan står den i text.
    setEddaTalking(false);
    setWordNote({ ...done, status: "speaking" });
    playText(`${word}. Det betyder ${meaning}.`, () => {
      if (token === wordTokenRef.current) setWordNote(done);
    });
  }

  /** Edda tolkar ett stycke åt en elev som har fastnat i sitt resonemang. */
  async function explainParagraph(
    question: string,
    answer: string,
    highlight?: string,
  ): Promise<{ index: number; say: string; short: string; ask?: string } | null> {
    const body = paragraphs.filter((p) => p !== step.text?.signature);
    const at = highlight ? body.findIndex((p) => p.includes(highlight)) : -1;
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "paragraph",
          paragraphs: body,
          question,
          studentAnswer: answer,
          index: at === -1 ? undefined : at,
        }),
      });
      const data = await res.json();
      if (typeof data.index !== "number" || !data.say || !data.short) return null;
      return data;
    } catch {
      return null;
    }
  }

  /** Omvisning: Edda säger hur hon tänker och pekar ut ställena i texten. */
  function remodelReply(say: string, points: NonNullable<BoardEntry["points"]>): BoardEntry {
    setMarks({
      phrases: points.flatMap((p) => (p.highlight ? [p.highlight] : [])),
      good: false,
    });
    return eddaReply(
      { tone: "feedback", ok: false, points, text: "" },
      `Du har försökt två gånger, och det är så man lär sig. Den här var svår. Jag visar hur jag tänker. ${say}`,
    );
  }

  /** Rubrikparning: eleven väljer rubrik till det gula stycket. */
  function handleHeadingPick(heading: string) {
    if (task.kind !== "match" || boardStage !== "active_task" || !step.textKey) return;
    const key = step.textKey;
    const placed = placedHeadings[key] ?? [];
    if (heading !== task.headings[placed.length]) {
      setMatchTried((t) => [...t, heading]);
      setMatchMissed(true);
      return;
    }
    const now = [...placed, heading];
    setPlacedHeadings((p) => ({ ...p, [key]: now }));
    setMatchTried([]);
    if (now.length < task.headings.length) {
      setMarks({ phrases: [], good: false, paragraph: now.length });
      return;
    }
    // Alla rubriker sitter: de står kvar i texten som stomme för sammanfattningen
    setMarks(NO_MARKS);
    const compared = registerOutcome(
      task.category,
      matchMissed ? "correct_with_support" : "correct",
    );
    let gain: string | null = null;
    if (countsOnMap(step.phase)) {
      if (CHOICE_LEVEL > readingMap[task.category]) gain = levelUpMessage(task.category, CHOICE_LEVEL);
      setReadingMap((m) => record(m, task.category, CHOICE_LEVEL));
    }
    const cheer = [compared, gain].filter(Boolean).join(" ");
    const reply = eddaReply(
      { tone: "feedback", ok: true, text: "Rubrikerna visar textens huvudtankar." },
      `${task.done} ${cheer}`,
    );
    setBoardHistory((prev) => [...promptOnly(prev), reply, ...cheerNote(cheer)]);
    setBoardStage("showing_feedback");
  }

  /** Eleven väljer vilken av två uppgifter hen tar först. Båda görs. */
  function handleOffer(other: boolean) {
    const second = steps[stepIndex + 1];
    if (boardStage !== "choosing" || !second) return;
    offeredRef.current.add(step.id);
    if (!other) {
      setBoardStage("active_task");
      setBoardHistory((prev) => [...prev, { sender: "teacher", text: promptOf(step.task) }]);
      const intro = taskIntro(step, steps[stepIndex - 1]);
      if (audioUnlocked && intro) eddaSpeak(intro);
      return;
    }
    // Uppgifterna byter plats. Texten är redan läst, så den läses inte om.
    setSwapped((ids) => [...ids, step.id]);
    skipReadRef.current = true;
    enterStep(stepIndex, swapWithNext(steps, [step.id]));
  }

  /** Ledtrådspusslet: eleven drar själv slutsatsen av ledtrådarna hen har hittat. */
  function handleConclude(option: { text: string; right: boolean }) {
    if (!pick?.conclude) return;
    if (!option.right) {
      setPickMissed(true);
      setPickTried((t) => [...t, option.text]);
      noteEffort("wrong");
      return;
    }
    setPickTried([]);
    finishPick(pickFound);
  }

  /** Ordna stegen: eleven klickar strategins steg i rätt ordning. */
  function handleOrder(stepText: string) {
    if (task.kind !== "order" || boardStage !== "active_task") return;
    if (stepText !== task.steps[orderPlaced]) {
      setOrderWrong(stepText);
      return;
    }
    setOrderWrong(null);
    setOrderPlaced(orderPlaced + 1);
    if (orderPlaced + 1 < task.steps.length) return;
    const reply = eddaReply({ tone: "feedback", ok: true, text: task.done.board }, task.done.say);
    setBoardHistory((prev) => [...promptOnly(prev), reply]);
    setBoardStage("showing_feedback");
  }

  /** Vilken läsare behövs? Eleven väljer figuren som ska svara på frågan. */
  function handleWhich(reader: string) {
    if (task.kind !== "which" || boardStage !== "active_task") return;
    if (reader !== task.questions[whichAt].reader) {
      setWhichTried((t) => [...t, reader]);
      noteEffort("wrong");
      return;
    }
    setWhichTried([]);
    setWhichAt(whichAt + 1);
    if (whichAt + 1 < task.questions.length) return;
    noteEffort("correct");
    const reply = eddaReply({ tone: "feedback", ok: true, text: task.done.board }, task.done.say);
    setBoardHistory((prev) => [...promptOnly(prev), reply]);
    setBoardStage("showing_feedback");
  }

  /** Eleven är klar med sin egen bedömning och vill jämföra med Eddas. */
  function handleSelfDone() {
    if (!selfCheck) return;
    selfResolveRef.current?.(selfCheck);
    selfResolveRef.current = null;
    setSelfCheck(null);
  }

  /** Stopp mitt i texten: eleven gissar vad som kommer sedan. */
  function handlePredict(index: number) {
    if (task.kind !== "predict" || boardStage !== "active_task") return;
    setPredictPick(index);
    if (audioUnlocked) eddaSpeak("Vilken mening fick dig att tro det? Klicka på den.");
  }

  /** Eleven säger vad som hjälpte när det tog stopp. Edda minns det till nästa gång. */
  function handleHelped(id: HelpId) {
    setHelped((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }));
    setHelpAskedParts((parts) => [...parts, step.part]);
    const reply = helpReply(id);
    setHelpNote(reply);
    if (audioUnlocked) eddaSpeak(reply);
  }

  /** Sortera: eleven lägger den gula meningen i en av två högar. */
  function handleSort(pile: number) {
    if (task.kind !== "sort" || boardStage !== "active_task") return;
    if (pile !== task.items[sortAt].pile) {
      setSortWrong(true);
      setSortMissed(true);
      noteEffort("wrong");
      return;
    }
    setSortWrong(false);
    setSortAt(sortAt + 1);
    if (sortAt + 1 < task.items.length) return;
    noteEffort("correct");
    const compared = registerOutcome(task.category, sortMissed ? "correct_with_support" : "correct");
    let gain: string | null = null;
    if (countsOnMap(step.phase)) {
      if (CHOICE_LEVEL > readingMap[task.category]) gain = levelUpMessage(task.category, CHOICE_LEVEL);
      setReadingMap((m) => record(m, task.category, CHOICE_LEVEL));
    }
    const cheer = [compared, gain].filter(Boolean).join(" ");
    const reply = eddaReply(
      { tone: "feedback", ok: true, text: task.done.board },
      `${task.done.say} ${cheer}`,
    );
    setBoardHistory((prev) => [...promptOnly(prev), reply, ...cheerNote(cheer)]);
    setBoardStage("showing_feedback");
  }

  /** Elevens val: de valda uppgifterna står kvar i flödet, och de andra hoppas över. */
  function handleMenuDone() {
    if (task.kind !== "menu" || menuPicked.length !== task.pick || boardStage !== "active_task") return;
    const chosen = { ...choices, [step.id]: menuPicked };
    setChoices(chosen);
    const list = withChoices(steps, chosen);
    enterStep(nextStepIndex(list, stepIndex, profile).index, list);
  }

  /** Läsloggen: eleven svarar med ett klick. Eddas råd står kvar ovanför nästa fråga. */
  function handleReflect(option: { text: string; reply: string }) {
    if (task.kind !== "reflect" || boardStage !== "active_task") return;
    const question = task.questions[reflectAt];
    setReadingLog((log) => ({ ...log, [question.id]: option.text }));
    if (reflectAt + 1 < task.questions.length) {
      setReflectAt(reflectAt + 1);
      setReflectReply(option.reply);
      if (audioUnlocked) eddaSpeak(`${option.reply} ${task.questions[reflectAt + 1].ask}`);
      return;
    }
    setReflectReply(null);
    const reply = eddaReply(
      { tone: "feedback", ok: true, text: task.done.board },
      `${option.reply} ${task.done.say}`,
    );
    setBoardHistory((prev) => [...promptOnly(prev), reply]);
    setBoardStage("showing_feedback");
  }

  /** Stycke för stycke: eleven klickar på ett ord i det gula stycket och väljer det, eller väljer bort det. */
  function handleGistWord(word: string) {
    if (task.kind !== "gist" || gistCompared || boardStage !== "active_task") return;
    setGistWords((words) =>
      words.some((w) => sameWord(w, word))
        ? words.filter((w) => !sameWord(w, word))
        : words.length < GIST_WORDS_MAX
          ? [...words, word]
          : words,
    );
  }

  /** Stycke för stycke: eleven har jämfört sina ord med Eddas. Nästa stycke, eller klart. */
  function handleGistNext() {
    if (task.kind !== "gist" || boardStage !== "active_task") return;
    setGistWords([]);
    setGistCompared(false);
    if (gistAt + 1 < task.keywords.length) {
      setGistAt(gistAt + 1);
      setMarks({ phrases: [], good: false, paragraph: gistAt + 1 });
      return;
    }
    setMarks(NO_MARKS);
    noteEffort("correct");
    const reply = eddaReply({ tone: "feedback", ok: true, text: task.done.board }, task.done.say);
    setBoardHistory((prev) => [...promptOnly(prev), reply]);
    setBoardStage("showing_feedback");
  }

  /** Dra till rätt hög: kortet släpps på en hög, eller så trycker eleven på kortet och sedan på högen. */
  function handleDrop(pile: number, label: string | null = dragHeld) {
    if (task.kind !== "drag" || boardStage !== "active_task") return;
    setDragOver(null);
    const card = task.cards.find((c) => c.label === label);
    if (!card || dragPlaced.includes(card.label)) {
      setDragNote("Ta ett kort först.");
      return;
    }
    if (card.pile !== pile) {
      setDragMissed(true);
      setDragHeld(null);
      setDragNote(task.wrong);
      noteEffort("wrong");
      return;
    }
    setDragNote(null);
    setDragHeld(null);
    const placed = [...dragPlaced, card.label];
    setDragPlaced(placed);
    if (placed.length < task.cards.length) return;
    noteEffort("correct");
    const compared = registerOutcome(task.category, dragMissed ? "correct_with_support" : "correct");
    let gain: string | null = null;
    if (countsOnMap(step.phase)) {
      if (CHOICE_LEVEL > readingMap[task.category]) gain = levelUpMessage(task.category, CHOICE_LEVEL);
      setReadingMap((m) => record(m, task.category, CHOICE_LEVEL));
    }
    const cheer = [compared, gain].filter(Boolean).join(" ");
    const reply = eddaReply(
      { tone: "feedback", ok: true, text: task.done.board },
      `${task.done.say} ${cheer}`,
    );
    setBoardHistory((prev) => [...promptOnly(prev), reply, ...cheerNote(cheer)]);
    setBoardStage("showing_feedback");
  }

  /** Bygg resonemanget: eleven väljer förklaringen som binder ihop påstående och belägg. */
  function handleBuildExplain(option: { text: string; right: boolean }) {
    if (!option.right) {
      setBuildTried((t) => [...t, option.text]);
      noteEffort("wrong");
      return;
    }
    setBuildExplain(option.text);
    setBuildTried([]);
    if (audioUnlocked) eddaSpeak("Nu har du tre bitar. Skriv resonemanget med egna ord.");
  }

  /** Eleven säger vilket drag den valda meningen visar. */
  function handlePickKind(kind: string) {
    if (!pick || !pickPending) return;
    if (kind !== pickPending.kind) {
      setPickMissed(true);
      setPickTried((t) => [...t, kind]);
      noteEffort("wrong");
      return;
    }
    const found = [...pickFound, pickPending];
    setPickFound(found);
    setPickPending(null);
    setPickTried([]);
    if (found.length >= pick.need && !pick.conclude) finishPick(found);
  }

  /** Allt är hittat i texten. Felfritt räknas som utvecklad nivå. */
  function finishPick(found: { sentence: string; kind: string }[]) {
    if ((task.kind !== "free" && task.kind !== "click") || !pick) return;
    noteEffort("correct");
    const compared = registerOutcome(task.category, pickMissed ? "correct_with_support" : "correct");
    // En fristående klickuppgift räknas som ett flervalssvar, inte som ett eget skrivet svar
    const level = pickMissed || task.kind === "click" ? CHOICE_LEVEL : 2;
    let gain: string | null = null;
    if (countsOnMap(step.phase)) {
      if (level > readingMap[task.category]) gain = levelUpMessage(task.category, level);
      setReadingMap((m) => record(m, task.category, level));
    }
    const cheer = [compared, gain].filter(Boolean).join(" ");
    const names = found.map((f) => f.kind.toLowerCase()).join(" och ");
    const reply = pick.done
      ? eddaReply({ tone: "feedback", ok: true, text: pick.done.board }, `${pick.done.say} ${cheer}`)
      : eddaReply(
          { tone: "feedback", ok: true, text: "Två drag, och du visade var de står." },
          `Du hittade ${names}, och du visade var i texten de står. Så bevisar man vilken sorts text det är. ${cheer}`,
        );
    setBoardHistory((prev) => [...promptOnly(prev), reply, ...cheerNote(cheer)]);
    setBoardStage("showing_feedback");
  }

  /** Eleven svarar genom att klicka på en mening i texten. */
  function handleSentenceClick(sentence: string) {
    if (task.kind === "think_aloud") return handleGuess(sentence);
    // Stopp mitt i texten: eleven visar vad gissningen bygger på. En gissning bedöms inte.
    if (task.kind === "predict") {
      if (predictPick === null || !step.textKey) return;
      setLocated(sentence.trim());
      const key = step.textKey;
      setMidGuess((g) => ({ ...g, [key]: predictPick === task.right ? task.hit : task.miss }));
      const reply = eddaReply(
        { tone: "feedback", ok: true, text: "Nu har du en gissning och ett skäl." },
        "Nu har du en gissning och ett skäl. Läs vidare och se om du fick rätt.",
      );
      setBoardHistory((prev) => [
        ...promptOnly(prev),
        { sender: "student", text: task.options[predictPick] },
        reply,
      ]);
      setBoardStage("showing_feedback");
      return;
    }
    // Hur visste du det? Eleven visar ledtråden bakom ett rätt svar
    if (task.kind === "choice" && whyPending && task.hint?.highlight) {
      const pending = whyPending;
      setWhyPending(null);
      handleOptionSelect(pending, undefined, sentence.includes(task.hint.highlight));
      return;
    }
    // Visa dragen: eleven klickar på en mening och säger sedan vilket drag den visar
    if (pick && (task.kind === "free" || task.kind === "click")) {
      const item = pick.items.find((x) => sentence.includes(x.phrase));
      if (pickFound.some((f) => f.sentence === sentence.trim())) return;
      if (!item) {
        setPickMissed(true);
        const miss = support.missHint ? pick.miss : "Inte den.";
        setPickNote(miss);
        if (noteEffort("wrong") === "frustrerad") setOfferEasier(true);
        if (audioUnlocked) eddaSpeak(miss);
        return;
      }
      setPickNote(null);
      setPickTried([]);
      const hit = { sentence: sentence.trim(), kind: item.kind };
      if (pick.kinds) {
        setPickPending(hit);
        return;
      }
      // Utan namn att välja räcker klicket, men varje sorts ledtråd räknas en gång
      if (pickFound.some((f) => f.kind === item.kind)) {
        setPickNote("Det har du redan hittat. Leta efter nästa.");
        return;
      }
      const found = [...pickFound, hit];
      setPickFound(found);
      if (found.length < pick.need) return;
      // Ledtrådarna är hittade. Slutsatsen drar eleven själv, om uppgiften har en.
      if (!pick.conclude) finishPick(found);
      else if (audioUnlocked) eddaSpeak(`Nu har du hittat det. ${pick.concludeAsk ?? "Vilken slutsats kan du dra?"}`);
      return;
    }
    // Innan eleven skriver pekar hen ut ett ställe i texten att bygga svaret på
    if (task.kind === "free") {
      if (!needsLocate) return;
      // Bygg resonemanget: belägget måste stödja sidan eleven har valt
      const side = task.build && buildSide !== null ? task.build.sides[buildSide] : null;
      if (side && !side.evidence.some((phrase) => sentence.includes(phrase))) {
        const miss = support.missHint ? task.build!.miss : "Inte den.";
        setBuildNote(miss);
        noteEffort("wrong");
        if (audioUnlocked) eddaSpeak(miss);
        return;
      }
      setBuildNote(null);
      setLocated(sentence.trim());
      // Från nivå 2 skriver eleven förklaringen själv
      if (side && ownExplain && audioUnlocked) {
        eddaSpeak("Nu har du påstående och belägg. Förklaringen skriver du själv.");
      }
      return;
    }
    // Flerval efter två fel: eleven visar var svaret står
    if (task.kind === "choice" && mustLocate && task.hint?.highlight) {
      const target = task.hint.highlight;
      const right = sentence.includes(target);
      if (!right && !locateMissed) {
        setLocateMissed(true);
        const entry = eddaReply(
          { tone: "hint", text: "Inte den meningen. Läs det gula stycket en gång till." },
          "Inte den meningen. Läs det gula stycket en gång till.",
        );
        setBoardHistory((prev) => [...promptOnly(prev), entry]);
        return;
      }
      const correct = task.options.find((o) => o.isCorrect)!;
      setMustLocate(false);
      setSelectedOption(correct.id);
      registerOutcome(task.category, "wrong");
      setMarks({ phrases: [target], good: right });
      const reply = right
        ? eddaReply(
            { tone: "feedback", ok: true, text: `Där står det. Rätt svar: ${correct.id}` },
            `Där står det. Du hittade det själv. ${task.incorrectFeedback}`,
          )
        : remodelReply(task.incorrectFeedback, [
            { label: `Rätt svar: ${correct.id}`, highlight: target },
          ]);
      setBoardHistory((prev) => [...promptOnly(prev), reply]);
      setBoardStage("showing_feedback");
      return;
    }
    if (task.kind !== "choice" || !task.click || !task.hint?.highlight) return;
    const right = sentence.includes(task.hint.highlight);
    const option = task.options.find(
      (o) => o.isCorrect === right && !triedOptions.includes(o.id),
    );
    if (option) handleOptionSelect(option, sentence.trim());
  }

  function handleOptionSelect(
    opt: ChoiceTask["options"][number],
    clicked?: string,
    /** Eleven har visat ledtråden bakom sitt rätta svar: träffade hen rätt mening? */
    why?: boolean,
  ) {
    if (task.kind !== "choice") return;
    if (selectedOption !== null || isSubmitting || boardStage !== "active_task") return;
    if (triedOptions.includes(opt.id)) return;
    const answer: BoardEntry = {
      sender: "student",
      text: clicked ?? `${opt.id}: ${opt.text}`,
    };
    // Elevexempel med nivå står kvar som kort, så svaret behöver inte upprepas
    const leveled = task.options.some((o) => o.level);
    const evidence = helpAllowed && task.hint?.highlight ? [task.hint.highlight] : [];

    // Första felet i träningen: Edda ger en ledtråd och pekar i texten,
    // sedan får eleven ett försök till. Det valda alternativet stryks.
    if (!opt.isCorrect && helpAllowed && attempts === 0 && task.hint) {
      setAttempts(1);
      setTriedOptions([opt.id]);
      if (noteEffort("wrong") === "frustrerad") setOfferEasier(true);
      // När eleven ska klicka fram svaret pekar Edda bara ut stycket, inte själva meningen
      // Stödtrappan: först pekar Edda ut frasen, sedan bara stycket, till sist ingenting
      const pointParagraph =
        support.point !== "none" && (task.click || support.point === "paragraph") && hintParagraph >= 0;
      setMarks(
        support.point === "none"
          ? NO_MARKS
          : pointParagraph
            ? { phrases: [], good: false, paragraph: hintParagraph }
            : { phrases: evidence, good: false },
      );
      // Edda påminner om det eleven själv har sagt brukar hjälpa
      const remind = bestHelp(helped) ? `Förra gången hjälpte det dig att ${bestHelp(helped)}. ` : "";
      const hint = eddaReply(
        {
          tone: "hint",
          text:
            support.point === "none"
              ? "Inte riktigt än. Läs om och prova igen."
              : pointParagraph
                ? "Titta i det gula stycket."
                : evidence.length
                  ? "Titta på det gula i texten."
                  : task.hint.text,
        },
        support.point === "none"
          ? `Inte riktigt än. ${remind}Läs om texten och prova igen.`
          : `Inte riktigt än. ${remind}${task.hint.text}`,
      );
      setBoardHistory((prev) => [...promptOnly(prev), hint]);
      return;
    }

    // Facit är aldrig gratis: efter två fel får eleven inte rätt bokstav, utan
    // visar själv var i texten svaret står.
    if (
      !opt.isCorrect &&
      helpAllowed &&
      !task.click &&
      !clicked &&
      task.hint?.highlight &&
      hintParagraph >= 0
    ) {
      setAttempts(2);
      setTriedOptions((tried) => [...tried, opt.id]);
      setMustLocate(true);
      noteEffort("wrong");
      setMarks({ phrases: [], good: false, paragraph: hintParagraph });
      const entry = eddaReply(
        { tone: "hint", text: "Klicka på meningen i det gula stycket som ger svaret." },
        "Inte den heller. Frågan är klurig, så jag visar var du kan leta: svaret finns i det gula stycket. Klicka på meningen som ger svaret.",
      );
      setBoardHistory((prev) => [...promptOnly(prev), entry]);
      return;
    }

    // Självförklaring: efter ett rätt svar mellan raderna, utan ledtråd, visar eleven
    // själv vilken mening som gav ledtråden. Det påverkar inte bedömningen.
    if (
      opt.isCorrect &&
      why === undefined &&
      helpAllowed &&
      attempts === 0 &&
      nudge === 0 &&
      task.category === "mellan_raderna" &&
      !task.click &&
      !clicked &&
      task.hint?.highlight &&
      hintParagraph >= 0
    ) {
      setWhyPending(opt);
      const entry = eddaReply(
        { tone: "hint", text: "Rätt! Hur visste du det? Klicka på meningen som gav ledtråden." },
        "Rätt! Hur visste du det? Klicka på meningen som gav ledtråden.",
      );
      setBoardHistory((prev) => [...promptOnly(prev), entry]);
      return;
    }

    setSelectedOption(opt.id);
    noteEffort(opt.isCorrect ? "correct" : "wrong");
    const compared = registerOutcome(
      task.category,
      opt.isCorrect ? (supported ? "correct_with_support" : "correct") : "wrong",
    );
    let gain: string | null = null;
    if (opt.isCorrect && countsOnMap(step.phase)) {
      if (CHOICE_LEVEL > readingMap[task.category]) gain = levelUpMessage(task.category, CHOICE_LEVEL);
      setReadingMap((m) => record(m, task.category, CHOICE_LEVEL));
    }
    const cheer = [compared, gain].filter(Boolean).join(" ");

    const correct = task.options.find((o) => o.isCorrect)!;
    let reply: BoardEntry;
    if (opt.isCorrect) {
      setMarks({ phrases: evidence, good: true });
      // Den som försökte igen får höra att det var det som gav resultat
      reply = supported
        ? eddaReply(
            { tone: "feedback", ok: true, text: "Rätt! Du försökte igen, och det gav resultat." },
            `Du gav inte upp, och det gav resultat. ${task.correctFeedback.replace(/^Rätt!\s*/, "")} ${cheer}`,
          )
        : why !== undefined
          ? eddaReply(
              {
                tone: "feedback",
                ok: true,
                text: why ? "Rätt, och du visade ledtråden." : "Rätt! Ledtråden står i det gröna.",
              },
              `${why ? "Där är ledtråden. Du vet hur du tänkte." : "Ledtråden står i det gröna."} ${task.correctFeedback.replace(/^Rätt!\s*/, "")} ${cheer}`,
            )
          : eddaReply(
              { tone: "feedback", ok: true, text: "Rätt!" },
              `${task.correctFeedback} ${cheer}`,
            );
    } else if (helpAllowed) {
      reply = remodelReply(task.incorrectFeedback, [
        {
          label: task.click ? "Svaret står i det gula" : `Rätt svar: ${correct.id}`,
          highlight: evidence[0],
        },
      ]);
    } else {
      reply = eddaReply(
        { tone: "feedback", ok: false, text: `Rätt svar: ${correct.id}` },
        task.incorrectFeedback,
      );
    }
    setBoardHistory((prev) => [
      ...promptOnly(prev),
      ...(leveled ? [] : [answer]),
      reply,
      ...cheerNote(cheer),
    ]);
    setBoardStage("showing_feedback");
  }

  /**
   * Korta exempel på just de delar eleven saknar, från en annan text. Varken
   * frågan eller elevens svar skickas med, så exemplen kan inte avslöja svaret.
   */
  async function stepExamples(category: QuestionCategory, todo: SubStep[]): Promise<string[] | null> {
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "examples", category, steps: todo }),
      });
      const data = await res.json();
      return Array.isArray(data.examples) && data.examples.length === todo.length
        ? data.examples
        : null;
    } catch {
      return null;
    }
  }

  async function evaluate(
    s: LessonStep,
    answer: string,
    level: Level,
    attempt = 1,
  ): Promise<Evaluation | null> {
    if (s.task.kind !== "free") return null;
    try {
      const response = await fetch("/api/whiteboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stepId: s.id,
          category: s.task.category,
          // Bedömningen känner bara till träning, återkallning och diagnos
          phase: s.phase === "repetition" ? "aterkallning" : s.phase,
          level,
          question: s.task.prompt,
          studentAnswer: answer,
          rubricTarget: s.task.rubric,
          criteria: criteriaFor(s.task),
          // Edda berömmer den som försöker igen för just det
          attempt,
          sideText: !s.text
            ? ""
            : s.compareWith
              ? `TEXT 1:\n${plainText(s.text, level)}\n\nTEXT 2:\n${plainText(s.compareWith, 1)}`
              : plainText(s.text, level),
        }),
      });
      const data = await response.json();
      if (data.error || typeof data.passed !== "boolean") return null;
      return data as Evaluation;
    } catch {
      return null;
    }
  }

  async function handleFreeTextSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (task.kind !== "free") return;
    const val = freeText.trim();
    if (!val || isSubmitting || boardStage !== "active_task") return;

    // Uppgiften är uppdelad: eleven svarar på ett steg i taget, och när det
    // sista steget är klart bedöms hela svaret som eleven har byggt.
    let full = val;
    if (breakdown) {
      // Varje delsteg kräver att eleven skriver något eget, inte "vet inte"
      if (isGivingUp(val) || val.split(/\s+/).length < 2) {
        noteEffort("dodge");
        setFreeText("");
        const ask = breakdown.steps[breakdown.answers.length].ask;
        const entry = eddaReply(
          { tone: "hint", text: ask },
          `Det är okej att det tar emot. Skriv det du tror, även om du är osäker. Det behöver inte vara rätt. ${ask}`,
        );
        setBoardHistory((prev) => [...promptOnly(prev), entry]);
        return;
      }
      const answers = [...breakdown.answers, val];
      if (answers.length < breakdown.steps.length) {
        const next = breakdown.steps[answers.length];
        setBreakdown({ ...breakdown, answers });
        setFreeText("");
        const entry = eddaReply(
          { tone: "hint", text: next.ask },
          `Då har du det steget. Nästa steg. ${next.ask}`,
        );
        setBoardHistory((prev) => [...promptOnly(prev), entry]);
        return;
      }
      full = [breakdown.base, ...answers].filter(Boolean).join(" ");
      setBreakdown(null);
    }

    const answer: BoardEntry = { sender: "student", text: full };

    // Slutdiagnos: spara svaret, rätta i bakgrunden, visa allt på slutet
    if (step.phase === "diagnos") {
      const diagStep = step;
      setDiagResults((prev) => ({ ...prev, [diagStep.id]: "pending" }));
      evaluate(diagStep, val, stepLevel).then((r) => {
        setDiagResults((prev) => ({ ...prev, [diagStep.id]: r ?? "error" }));
        recordOnMap(task.category, r, false);
      });
      setFreeText("");
      setBoardHistory((prev) => [
        ...promptOnly(prev),
        answer,
        {
          sender: "teacher",
          tone: "note",
          text: "Svaret är sparat.",
        },
      ]);
      setBoardStage("showing_feedback");
      return;
    }

    // Hjälp kostar ett riktigt försök. "Vet inte", enstaka ord och samma svar en
    // gång till bedöms inte: Edda ger ett mindre steg i stället för mer hjälp.
    if (helpAllowed && !isRealAttempt(full, lastAnswer)) {
      const mood = noteEffort("dodge");
      setFreeText("");
      const smaller = step.text
        ? located
          ? "Du har pekat ut ett ställe i texten. Skriv en hel mening om vad det säger. Den behöver inte vara rätt."
          : LOCATE_PROMPTS[task.category]
        : "Skriv en hel mening om det du minns. Den behöver inte vara rätt.";
      const entry = eddaReply(
        { tone: "hint", text: smaller },
        `${
          mood === "uppgiven" ? "Jag ser att det tar emot just nu, och det är okej. " : ""
        }Jag behöver lite mer av dig för att kunna hjälpa till. Vi tar ett mindre steg, så kommer du vidare själv. ${smaller}`,
      );
      setBoardHistory((prev) => [...promptOnly(prev), entry]);
      return;
    }
    setLastAnswer(full);

    setIsSubmitting(true);
    wordTokenRef.current++;
    setWordNote(null);
    // Styckestolkningen hämtas samtidigt som bedömningen, men används bara
    // om eleven har fastnat: första försöket att resonera räckte inte.
    const mayExplain =
      helpAllowed && attempts === 0 && task.category === "resonera" && !!step.text;
    // Självbedömning: medan Edda läser bedömer eleven sitt eget svar mot samma krav.
    // Sedan jämförs de två, så att eleven lär sig se själv vad ett svar innehåller.
    const labels = criteriaFor(task);
    const askSelf =
      (step.phase === "traning" || step.phase === "aterkallning") && labels.length > 0 && !retell;
    const ownPromise: Promise<boolean[] | null> = askSelf
      ? new Promise((resolve) => {
          selfResolveRef.current = resolve;
          setSelfCheck(labels.map(() => false));
        })
      : Promise.resolve(null);
    if (askSelf && audioUnlocked) eddaSpeak("Innan jag svarar: vad tycker du själv att du har med?");
    const [ev, interpretation, own] = await Promise.all([
      evaluate(step, full, stepLevel, attempts + 1),
      mayExplain ? explainParagraph(task.prompt, full, task.hint?.highlight) : null,
      ownPromise,
    ]);
    setSelfCheck(null);
    const passed = ev?.passed ?? true;
    // Testa dig förbi: ett svar som inte gick att bedöma räknas inte som godkänt
    if (testPart === step.part && !ev) setTestFailed(true);

    const checks =
      ev?.checks?.length === labels.length
        ? labels.map((label, i) => ({ label, met: ev.checks![i], self: own?.[i] }))
        : undefined;
    // Edda säger sin kommentar. På tavlan står bara bocklistan.
    // Först jämför hon med elevens egen bedömning, om eleven har gjort en.
    // Felmönstret följer med: det som saknas räknas upp, det som finns med räknas ner
    if (checks) setWeak((w) => noteChecks(w, task.category, checks));
    const say = [checks && own ? compareSelf(checks) : "", ev?.boardFeedback || task.fallbackFeedback]
      .filter(Boolean)
      .join(" ");
    const feedback: Omit<BoardEntry, "sender" | "spoken"> = {
      tone: "feedback",
      ok: passed,
      text: checks ? "" : say,
      quality: ev?.quality || undefined,
      checks,
    };
    // Edda pekar i texten: grönt på det eleven träffade, gult på det som saknas
    // Stödtrappan styr hur mycket Edda pekar ut när svaret inte räckte
    const showHint = !ev?.quote && !passed && helpAllowed && !!task.hint?.highlight && support.point !== "none";
    const pointAt: Marks =
      showHint && support.point === "paragraph" && hintParagraph >= 0
        ? { phrases: [], good: false, paragraph: hintParagraph }
        : {
            phrases: ev?.quote ? [ev.quote] : showHint && task.hint?.highlight ? [task.hint.highlight] : [],
            good: passed,
          };

    // Ett svar efter ledtråd och ett nytt försök räknas som svar med stöd
    const gain = countsOnMap(step.phase) ? recordOnMap(task.category, ev, supported) : null;
    setIsSubmitting(false);

    // Första försöket i träningen räckte inte: Edda säger vad som saknas,
    // pekar i texten, och eleven förbättrar sitt svar direkt i rutan.
    if (!passed && helpAllowed && attempts === 0) {
      setAttempts(1);
      // Har eleven fastnat i resonemanget tolkar Edda stycket som ger stöd
      const stuck = ev ? interpretation : null;
      if (noteEffort("wrong") === "frustrerad") setOfferEasier(true);
      setMarks(stuck ? { ...pointAt, paragraph: stuck.index } : pointAt);
      const reply = stuck
        ? eddaReply(
            { ...feedback, text: paragraphNote(stuck) },
            `${say} Jag förklarar det gula stycket. ${stuck.say} ${stuck.ask ?? ""}`,
          )
        : eddaReply(feedback, say);
      setBoardHistory((prev) => [...promptOnly(prev), reply]);
      return;
    }

    // Andra försöket räckte inte heller: Edda delar upp uppgiften och tar det
    // som saknas ett steg i taget. Eleven bygger fortfarande svaret själv.
    const todo = !passed && helpAllowed && attempts === 1 && labels.length > 1 ? subSteps(task, ev?.checks) : [];
    if (todo.length > 0) {
      const stepId = step.id;
      // Det eleven redan har får stå kvar om något av kraven är uppfyllt
      const base = ev?.checks?.some(Boolean) ? full : "";
      setAttempts(2);
      setMarks(pointAt);
      setFreeText("");
      setBreakdown({ stepId, base, steps: todo, answers: [], examples: [] });
      // I rutan står bara delfrågan. Återkopplingen säger Edda högt.
      const reply = eddaReply(
        { tone: "hint", text: todo[0].ask },
        `${say} Vi tar det i mindre steg, ett i taget. ${todo[0].ask}`,
      );
      setBoardHistory((prev) => [...promptOnly(prev), reply]);
      // Exemplen skapas för just det eleven saknar och visas när de är klara
      stepExamples(task.category, todo).then((examples) => {
        if (examples) setBreakdown((b) => (b && b.stepId === stepId ? { ...b, examples } : b));
      });
      return;
    }

    // Efter omvisningen har eleven skrivit svaret med egna ord: utfallet är redan sparat
    const compared = retell
      ? null
      : registerOutcome(
          task.category,
          passed ? (supported ? "correct_with_support" : "correct") : "wrong",
        );
    if (!retell) {
      const mood = noteEffort(passed ? "correct" : "wrong");
      if (mood === "uttrakad" && passed) {
        // Det går för lätt: Edda höjer svårigheten ett steg till
        setProfile((p) => adaptProfile(adaptProfile(p, task.category, "correct"), task.category, "correct"));
      }
    }
    const cheer = passed ? [compared, gain].filter(Boolean).join(" ") : "";
    setFreeText("");
    // Facit är aldrig gratis: när Edda har visat hur hon tänker skriver eleven
    // svaret med egna ord innan hen går vidare.
    if (!passed && helpAllowed && task.remodel && !retell) {
      const shown = remodelReply(
        `${task.remodel.say} Nu är det din tur. Skriv svaret med egna ord.`,
        task.remodel.points,
      );
      setRetell(true);
      setAttempts((a) => a + 1);
      setBoardHistory((prev) => [...promptOnly(prev), answer, shown]);
      return;
    }
    setMarks(pointAt);
    // Den som förbättrade sitt svar får höra att det var ansträngningen som gav resultat
    const reply = eddaReply(
      feedback,
      `${passed && attempts > 0 ? `Du gav inte upp, och det gav resultat. ${say}` : say} ${
        // Ett godkänt svar helt utan stöd är precis det provet kräver
        passed && step.phase === "aterkallning" && step.text
          ? "Det där klarade du helt själv."
          : ""
      } ${cheer}`,
    );
    setBoardHistory((prev) => [...promptOnly(prev), answer, reply, ...cheerNote(cheer)]);
    setAttempts((a) => a + 1);
    setBoardStage("showing_feedback");
  }

  /**
   * Eleven har blivit sittande utan att svara. Edda väntar inte på ett fel svar
   * utan stöttar ett steg i taget: först hjälp att börja skriva, sedan var i
   * texten svaret finns. Den exakta ledtråden kommer först efter ett försök.
   */
  const giveNudge = useEffectEvent((kind: 1 | 2) => {
    if (task.kind !== "free" && task.kind !== "choice") return;
    let entry: BoardEntry;
    if (kind === 1) {
      const starter = task.kind === "free" ? task.placeholder : undefined;
      const opening = starter?.split("...")[0].trim();
      entry = eddaReply(
        {
          tone: "hint",
          text: opening
            ? `Börja med orden ”${opening} …”. Skriv lite, så hjälper jag dig vidare.`
            : "Skriv några ord, så hjälper jag dig vidare.",
        },
        `Det kan vara svårt att komma igång, och det är helt okej. ${
          opening ? `Du kan börja med orden: ${opening}. ` : ""
        }Skriv några ord, så hjälper jag dig vidare.`,
      );
    } else {
      // Hjälp kostar ett försök: Edda pekar inte ut något förrän eleven har provat
      entry = eddaReply(
        { tone: "hint", text: "Läs frågan en gång till och leta i texten. Jag hjälper dig när du har provat." },
        "Ta den tid du behöver. Läs frågan en gång till och leta i texten. Jag hjälper dig när du har provat själv.",
      );
    }
    setNudge(kind);
    setBoardHistory((prev) => [...promptOnly(prev), entry]);
  });

  useEffect(() => {
    if (!nextNudge) return;
    const timer = setTimeout(
      () => giveNudge(nextNudge),
      nextNudge === 1 ? support.startNudgeMs : support.placeNudgeMs,
    );
    return () => clearTimeout(timer);
    // Varje tangenttryck och varje ordklick visar att eleven arbetar: börja om
  }, [nextNudge, stepIndex, freeText, wordNote, support.startNudgeMs, support.placeNudgeMs]);

  // Slutdiagnosen har en tidsram. Klockan går medan eleven läser och svarar.
  const diagUsed = Object.values(diagTimes).reduce((sum, n) => sum + n, 0);
  const diagActive = step.phase === "diagnos" && !diagRanOut;
  const diagMinutesLeft = Math.max(0, Math.ceil((DIAGNOS_MINUTES * 60 - diagUsed) / 60));
  const diagMoment = boardStage === "listening_blank" ? "läsning" : step.id;

  const tickDiagnos = useEffectEvent(() => {
    setDiagTimes((t) => ({ ...t, [diagMoment]: (t[diagMoment] ?? 0) + DIAG_TICK }));
    if (diagUsed + DIAG_TICK < DIAGNOS_MINUTES * 60) return;
    // Tiden är slut: det eleven hunnit skriva lämnas in, och diagnosen avslutas
    setDiagRanOut(true);
    const written = freeText.trim();
    if (written && task.kind === "free" && boardStage === "active_task") {
      const diagStep = step;
      const category = task.category;
      setDiagResults((prev) => ({ ...prev, [diagStep.id]: "pending" }));
      evaluate(diagStep, written, stepLevel).then((r) => {
        setDiagResults((prev) => ({ ...prev, [diagStep.id]: r ?? "error" }));
        recordOnMap(category, r, false);
      });
    }
    // Läsloggen kommer före resultatet, även när tiden tog slut
    const result = steps.findIndex(
      (s, i) => i > stepIndex && (s.task.kind === "reflect" || s.task.kind === "result"),
    );
    if (result >= 0) {
      enterStep(result, steps, "Tiden är slut. Först fyra korta frågor, sedan ser du vad du hann visa.");
    }
  });

  useEffect(() => {
    if (!diagActive) return;
    const timer = setInterval(() => tickDiagnos(), DIAG_TICK * 1000);
    return () => clearInterval(timer);
  }, [diagActive]);

  // Skydd mot att klicka förbi texten: "jag har läst klart" går att trycka först
  // när eleven rimligen har hunnit läsa. Uppläsning låser upp på samma sätt.
  const readWords = step.text ? wordCount(step.text, stepLevel) : 0;
  useEffect(() => {
    if (boardStage !== "listening_blank") return;
    const id = step.id;
    const timer = setTimeout(() => setReadUnlocked(id), minReadSeconds(readWords) * 1000);
    return () => clearTimeout(timer);
  }, [boardStage, step.id, readWords]);

  // Lärprofilen sparas i webbläsaren efter varje ändring, när eleven har kommit igång
  useEffect(() => {
    if (!interest) return;
    saveProfile({
      interest,
      levels: profile,
      map: readingMap,
      lastOutcomes,
      longestText,
      helped,
      weak,
      log: readingLog,
      resume,
      lastSeen: Date.now(),
    });
  }, [interest, profile, readingMap, lastOutcomes, longestText, helped, weak, readingLog, resume]);

  /** Eleven börjar om med tom lärprofil. Lektionen fortsätter där den är. */
  function handleResetProfile() {
    clearProfile();
    setProfile(START_PROFILE);
    setReadingMap(EMPTY_MAP);
    setLastOutcomes({});
    setLongestText(0);
    setHelped({});
    setWeak({});
    setMapTips({});
    setSelectedCategory(null);
  }

  function handleNextThought() {
    if (task.kind !== "think_aloud") return;
    const n = thoughtIndex + 1;
    setGuessHit(null);
    // Eleven är med under genomgången: först en gissning om var Edda tittar
    if (guessableThoughts(task).includes(n)) {
      setGuessing(n);
      if (audioUnlocked) {
        eddaSpeak(
          `Nu letar jag efter: ${task.thoughts[n].label}. Var i texten tror du att jag tittar? Klicka på en mening.`,
        );
      }
      return;
    }
    setThoughtIndex(n);
    if (audioUnlocked) speakThought(task, n);
  }

  /** Eleven har gissat var Edda tittar. Nu visar hon. */
  function handleGuess(sentence: string) {
    if (task.kind !== "think_aloud" || guessing === null) return;
    const thought = task.thoughts[guessing];
    const target = thought.highlight ?? "";
    const hit = sentence.includes(target) || target.includes(sentence.trim());
    setGuessHit(hit);
    setThoughtIndex(guessing);
    setGuessing(null);
    if (audioUnlocked) {
      eddaSpeak(`${hit ? "Precis där." : "Bra försök. Jag tittar här."} ${thought.text}`);
    }
  }

  // ==========================================================================
  // Härledda värden för rendering
  // ==========================================================================

  const isLastStep = stepIndex === steps.length - 1;

  const earlierHighlights: string[] = [];
  const currentHighlights: string[] = [];
  if (task.kind === "think_aloud" && boardStage !== "listening_blank") {
    task.thoughts.slice(0, thoughtIndex + 1).forEach((t, i) => {
      if (t.highlight) (i === thoughtIndex ? currentHighlights : earlierHighlights).push(t.highlight);
    });
  }
  // Det Edda tittar på just nu som inte är löptext: källan, titeln eller bilden
  const lookingAt =
    task.kind === "think_aloud" && thoughtIndex >= 0 ? task.thoughts[thoughtIndex]?.look : undefined;
  // Dragen eleven har hittat är gröna, och meningen som väntar på ett namn är gul
  if (pickPending) currentHighlights.push(pickPending.sentence);
  // Stället eleven själv har pekat ut som stöd för sitt svar
  if (located && (task.kind === "free" || task.kind === "predict")) earlierHighlights.push(located);
  const goodHighlights: string[] = [];
  if (!supportFree || boardStage === "showing_feedback") {
    (marks.good ? goodHighlights : currentHighlights).push(...marks.phrases);
  }
  // Dra till rätt hög: stället i texten blir grönt när kortet ligger rätt
  if (task.kind === "drag") {
    for (const card of task.cards) {
      if (card.phrase && dragPlaced.includes(card.label)) goodHighlights.push(card.phrase);
    }
  }
  // Sortera: meningen som står på tur är gul, de som redan är lagda är nedtonade
  if (task.kind === "sort") {
    task.items.forEach((item, i) => {
      if (i < sortAt) earlierHighlights.push(item.phrase);
      else if (i === sortAt && boardStage === "active_task") currentHighlights.push(item.phrase);
    });
  }
  // Kärnan eleven har hittat är gul, andra träffar i texten är gröna
  const corePick = task.kind === "free" && task.pick?.mode === "core";
  (corePick ? currentHighlights : goodHighlights).push(...pickFound.map((f) => f.sentence));
  // När hela kärnan är gul tonas resten av texten ned
  const coreDone = corePick && boardStage === "showing_feedback" && pickFound.length > 0;
  const paragraphMark = !supportFree && !marks.good ? marks.paragraph : undefined;
  // Eddas ruta sitter vid stycket hon pekar på. Pekar hon inte på något
  // särskilt står rutan bredvid texten (under den på små skärmar).
  const findParagraph = (phrases: string[]) =>
    paragraphs.findIndex((p) => phrases.some((ph) => ph && p.includes(ph)));
  let anchor = paragraphMark ?? findParagraph(currentHighlights);
  if (anchor < 0) anchor = findParagraph(goodHighlights);
  if (anchor < 0) anchor = findParagraph(earlierHighlights.slice(-1));
  // Under modelleringen berättar Edda själv; rutan visar bara det hon just har sagt.
  const showHistory = task.kind !== "think_aloud";
  const eddaSpeaking = eddaTalking && isPlayingAudio;

  // Mer träning går att välja när kartan visas och delen för förmågan är avklarad
  const canTrainMore =
    !!selectedCategory &&
    // Från sidhuvudet går det att välja mer träning medan eleven tränar, aldrig mitt i ett prov
    (task.kind === "map" || task.kind === "result" || (mapOpen && step.phase === "traning")) &&
    (partFor(selectedCategory)?.part ?? 99) <= step.part;
  // Kontrollen före nästa kapitel: återkallningen höll inte, och eleven har inte fått sin text till
  const needBonus =
    task.kind === "map" &&
    !step.extra &&
    recallMissed.includes(step.part) &&
    !bonusDone.includes(step.part) &&
    bonusSteps(step.part, interest ?? "sport").length > 0;
  // Testa dig förbi går att välja för kapitlet eleven är i, före återkallningen, en gång
  const canTestOut =
    mapOpen &&
    !!selectedCategory &&
    partFor(selectedCategory)?.part === step.part &&
    (step.phase === "modellering" || step.phase === "traning") &&
    testPart === null &&
    !testTried.includes(step.part);
  // Jämförelse av två texter: fliken avgör vilken text som visas
  const viewText = compareTab === 1 && step.compareWith ? step.compareWith : step.text;
  const viewParagraphs =
    boardStage === "preparing"
      ? []
      : viewText && viewText !== step.text
        ? paragraphsFor(viewText, 1)
        : paragraphs;
  // Skydd mot att klicka förbi texten: knappen går att trycka när eleven har hunnit läsa
  const readReady = readUnlocked === step.id;
  // Visa dragen i texten: bara i träningen, där eleven får stöd
  const pick: PickSpec | undefined =
    task.kind === "click" ? task : helpAllowed && task.kind === "free" ? task.pick : undefined;
  // Bygg resonemanget: påstående, belägg och förklaring innan eleven skriver
  const build = helpAllowed && task.kind === "free" ? task.build : undefined;
  // De färdiga förklaringarna tonas bort: från nivå 2 skriver eleven förklaringen själv
  const ownExplain = !!build && task.kind === "free" && profile[task.category].level >= 2;
  const building =
    !!build && !!step.text && !breakdown && !retell && attempts === 0 && boardStage === "active_task";
  const buildStage = !building
    ? null
    : buildSide === null
      ? "claim"
      : located === null
        ? "evidence"
        : buildExplain === null && !ownExplain
          ? "explain"
          : null;
  // Ledtrådarna är hittade, och nu väljer eleven själv vilken slutsats de leder till
  const concluding = !!pick?.conclude && pickFound.length >= pick.need && boardStage === "active_task";
  const picking = !!pick && boardStage === "active_task" && pickPending === null && !concluding;
  // Innan eleven skriver ett eget svar i träningen pekar hen ut ett ställe i texten
  const needsLocate =
    helpAllowed &&
    task.kind === "free" &&
    !pick &&
    !!step.text &&
    located === null &&
    buildStage !== "claim" &&
    !breakdown &&
    !retell &&
    attempts === 0 &&
    boardStage === "active_task";
  // Stycke för stycke: eleven väljer nyckelord genom att klicka på ord i det gula stycket
  const gistPicking =
    task.kind === "gist" && boardStage === "active_task" && !gistCompared && !eddaSpeaking;
  // Eleven svarar genom att klicka i texten
  const clickMode =
    !eddaSpeaking &&
    boardStage === "active_task" &&
    ((task.kind === "choice" && (!!task.click || mustLocate) && selectedOption === null) ||
      (task.kind === "think_aloud" && guessing !== null) ||
      (task.kind === "predict" && predictPick !== null) ||
      (task.kind === "choice" && whyPending !== null) ||
      picking ||
      needsLocate);
  // Vad hjälpte? Bara när eleven har kört fast och sedan klarat uppgiften, en gång per del
  const askHelp =
    helpAllowed &&
    !step.hook &&
    boardStage === "showing_feedback" &&
    struggled &&
    !helpAskedParts.includes(step.part) &&
    boardHistory.some((e) => e.tone === "feedback" && e.ok);
  // Figuren som läser i det här steget, om eleven tränar med stöd
  const figure = support.figure ? figureFor(step) : null;
  const mapPanel = (
    <div className="flex flex-col items-center gap-4">
      <ReadingMapChart
        map={readingMap}
        selected={selectedCategory}
        onSelect={(c) => setSelectedCategory(c === selectedCategory ? null : c)}
      />
      <ReadingMapLegend />
      <p className="text-lg text-zinc-500 text-center">
        Grön betyder redo. Klicka på en del för tips och mer träning.
      </p>
      <button
        onClick={() => setTeacherView((v) => !v)}
        aria-expanded={teacherView}
        className="font-whiteboard text-lg text-[#1F6FB2] underline-offset-4 hover:underline"
      >
        {teacherView ? "Dölj lärarvyn" : "Visa min läskarta för läraren"}
      </button>
      {/* Lärarvyn: samma nivåer med kunskapskravens ord, textnivå och felmönster */}
      {teacherView && (
        <div className="w-full max-w-2xl space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
          <p className="text-sm font-bold text-zinc-900">Till läraren</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-zinc-700">
              <thead className="text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="py-1.5 pr-3 font-semibold">Förmåga</th>
                  <th className="py-1.5 pr-3 font-semibold">På kartan</th>
                  <th className="py-1.5 pr-3 font-semibold">Kunskapskraven</th>
                  <th className="py-1.5 pr-3 font-semibold">Textnivå</th>
                  <th className="py-1.5 font-semibold">Saknas oftast</th>
                </tr>
              </thead>
              <tbody>
                {MAP_CATEGORIES.map((c) => (
                  <tr key={c} className="border-t border-zinc-200 align-top">
                    <td className="py-1.5 pr-3 font-semibold text-zinc-900">{MAP_LABELS[c]}</td>
                    <td className="py-1.5 pr-3">{LEVEL_LABELS[readingMap[c]]}</td>
                    <td className="py-1.5 pr-3">{criteriaLabel(c, readingMap[c])}</td>
                    <td className="py-1.5 pr-3">
                      {profile[c].level} av {MAX_LEVEL}
                    </td>
                    <td className="py-1.5">{mostMissed(weak, c)?.toLowerCase() ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-zinc-500">
            Kartan visar den högsta nivå eleven har visat i varje förmåga. Svar som kom till med
            ledtråd eller efter ett nytt försök räknas högst som bra start (grundläggande).
            Redo för slutdiagnos: {readyForDiagnos(readingMap) ? "ja" : "inte än"}.
          </p>
        </div>
      )}
      {/* Vägen mot slutmålet: hur lång text eleven har klarat hittills */}
      <div className="w-full max-w-md space-y-1.5">
        <div className="h-2 overflow-hidden rounded-full bg-zinc-200">
          <div
            className="h-full rounded-full bg-[#3B62E3] transition-all"
            style={{ width: `${Math.min(100, Math.round((longestText / GOAL_WORDS) * 100))}%` }}
          />
        </div>
        <p className="text-center text-sm text-zinc-500">
          {longestText > 0
            ? `Längsta text du har klarat: ${longestText} ord. Provtexten i slutet är ungefär ${GOAL_WORDS} ord.`
            : `Texterna blir längre när du blir säkrare. Provtexten i slutet är ungefär ${GOAL_WORDS} ord.`}
        </p>
      </div>
      <button onClick={handleResetProfile} className="text-xs text-zinc-400 underline hover:text-zinc-600">
        Börja om med tom lärprofil
      </button>
      {selectedCategory && (
        <div className="w-full max-w-2xl">
          <EddaSays
            badge={<LevelWedge level={readingMap[selectedCategory]} category={selectedCategory} />}
          >
            <p className="font-bold">{CATEGORY_LABELS[selectedCategory]}</p>
            <p className="text-sm text-zinc-500">
              Här läser du som {FIGURES[FIGURE_FOR[selectedCategory]].name}. Textnivå just nu:{" "}
              {profile[selectedCategory].level} av {MAX_LEVEL}.
            </p>
            <p>
              {(readingMap[selectedCategory] < 3 && mapTips[selectedCategory]) ||
                defaultTip(readingMap[selectedCategory])}
            </p>
            {/* Felmönster: det krav som oftast har saknats i elevens svar */}
            {mostMissed(weak, selectedCategory) && (
              <p className="text-sm text-zinc-500">
                Det som oftast har saknats: {mostMissed(weak, selectedCategory)!.toLowerCase()}.
              </p>
            )}
          </EddaSays>
          {canTrainMore && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={() => {
                  // Från sidhuvudet: kartan stängs, och eleven kommer tillbaka till uppgiften efteråt
                  const fromHeader = mapOpen;
                  setMapOpen(false);
                  handleExtraPractice(
                    selectedCategory,
                    fromHeader ? "Du valde mer träning. Sedan kommer du tillbaka hit." : undefined,
                  );
                }}
                className={PRIMARY}
              >
                Träna mer på det här
              </button>
            </div>
          )}
          {canTestOut && (
            <div className="mt-3 flex flex-col items-center gap-1.5">
              <button onClick={handleTestOut} className={SECONDARY_BTN}>
                Jag kan det här. Testa mig.
              </button>
              <p className="text-center text-sm text-zinc-500">
                Du svarar utan stöd. Håller inte alla svar börjar kapitlet om.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
  const diagSteps = steps.filter((s) => s.phase === "diagnos");
  // Frågor som eleven inte hann svara på när tiden tog slut väntar inte på någon rättning
  const diagPending = diagSteps.some(
    (s) => diagResults[s.id] === "pending" || (!diagResults[s.id] && !diagRanOut),
  );

  const partInfo = PARTS.find((p) => p.part === step.part);
  const chapterTitle = partInfo?.title ?? step.partTitle;
  const cycleIndex = CYCLE.indexOf(step.phase);
  const eyebrow =
    cycleIndex >= 0
      ? step.hook
        ? "Vi börjar direkt"
        : step.short
        ? "Fler sorters texter"
        : step.extra
        ? "Extra träning"
        : `${PHASE_LABELS[step.phase]} · steg ${cycleIndex + 1} av ${CYCLE.length}`
      : PHASE_LABELS[step.phase];

  // ==========================================================================
  // Rendering
  // ==========================================================================

  // Allt Edda säger och frågar. Visas i en liten ruta intill texten.
  // Innan du läser: förutspå utifrån rubriken, eller gå igenom ord och bildspråk
  const prepPanel = prep && (
    <>
      <p className="text-xs font-semibold uppercase tracking-wider text-[#5B46D6]">
        Innan du läser
      </p>
      {eddaSpeaking ? (
        <EddaTalking onSkip={skipEdda} />
      ) : (
        <div className="space-y-3">
          {step.bridge && <p className="text-sm leading-snug text-zinc-500">{step.bridge}</p>}
          {prep.kind === "predict" ? (
            <EddaSays>
              <p className="font-bold">Titta på rubriken. Vad tror du att texten handlar om?</p>
            </EddaSays>
          ) : prep.kind === "theme" ? (
            <>
              <EddaSays>
                <p className="font-bold">Det här handlar texten om</p>
              </EddaSays>
              <p className="text-[15px] leading-snug text-zinc-700">{prep.text}</p>
              <button onClick={() => handlePrepare("", -1)} className={PRIMARY}>
                Jag är med
              </button>
            </>
          ) : prep.kind === "know" ? (
            <>
              <EddaSays>
                <p className="font-bold">{prep.ask}</p>
              </EddaSays>
              <p className={BODY}>Klicka på det du känner igen.</p>
            </>
          ) : prep.kind === "ask" ? (
            <EddaSays>
              <p className="font-bold">Vilken fråga vill du ha svar på när du läser?</p>
            </EddaSays>
          ) : (
            <>
              <EddaSays>
                <p className="font-bold">Ord och uttryck som finns i texten</p>
              </EddaSays>
              <dl className="space-y-1.5 rounded-xl bg-zinc-50 px-3.5 py-2.5 text-[15px] leading-snug">
                {prep.items.map((item) => (
                  <div key={item.phrase}>
                    <dt className="inline font-bold text-zinc-900">{item.phrase}</dt>
                    <dd className="inline text-zinc-700"> – {item.meaning}</dd>
                  </div>
                ))}
              </dl>
              <p className={BODY}>{prep.ask}</p>
            </>
          )}
          <div className="space-y-2">
            {prep.options.map((option, index) => (
              <button
                key={option}
                onClick={() => handlePrepare(option, index)}
                disabled={prepTried.includes(option)}
                aria-pressed={prep.kind === "know" ? knowPicked.includes(option) : undefined}
                className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through ${
                  prep.kind === "know" && knowPicked.includes(option)
                    ? "border-[#5B46D6] bg-[#F1EEFF]"
                    : ""
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          {prep.kind === "know" && (
            <button onClick={() => handlePrepare("", -1)} className={PRIMARY}>
              {knowPicked.length ? "Vidare" : "Inget av det här"}
            </button>
          )}
          {prepTried.length > 0 && (
            <p className="text-sm text-zinc-500">Inte det. Titta i listan en gång till.</p>
          )}
        </div>
      )}
    </>
  );

  const taskPanel = (
    <>
            {/* Var eleven befinner sig */}
            {!eddaSpeaking && (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5B46D6]">
                {eyebrow}
                {diagActive && (
                  <span className={diagMinutesLeft <= 5 ? "text-amber-700" : "text-zinc-500"}>
                    {" "}
                    · {diagMinutesLeft} min kvar
                  </span>
                )}
              </p>
            )}

            {/* Rutan är nästan tom medan texten läses */}
            {boardStage === "listening_blank" && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-zinc-900">
                  {supportFree || (audioUnlocked && !isPlayingAudio)
                    ? "Läs texten"
                    : "Lyssna nu"}
                </h2>
                {/* Den röda tråden visas när ingen röst läser: aldrig läsa och lyssna samtidigt */}
                {step.bridge && !isPlayingAudio && !prepareFor(step.text!, stepLevel, 0, topic) && (
                  <p className="text-sm leading-snug text-zinc-500">{step.bridge}</p>
                )}
                {supportFree ? (
                  <>
                    <p className={BODY}>Läs texten själv.</p>
                    <button onClick={revealBoardNow} disabled={!readReady} className={PRIMARY}>
                      Jag har läst klart
                    </button>
                  </>
                ) : !audioUnlocked ? (
                  <div className="flex flex-col items-start gap-3">
                    <button onClick={handleStartAndListen} className={PRIMARY}>
                      Lyssna på texten
                    </button>
                    <button
                      onClick={revealBoardNow}
                      disabled={!readReady}
                      className={`${LINK} disabled:opacity-40 disabled:hover:no-underline`}
                    >
                      Starta utan att lyssna
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={revealBoardNow}
                    disabled={!readReady}
                    className={`${LINK} disabled:opacity-40 disabled:hover:no-underline`}
                  >
                    Jag är redo – gå vidare
                  </button>
                )}
              </div>
            )}

            {/* Uppgift, svar och återkoppling */}
            {/* Medan Edda pratar syns bara hon och prickarna. Eleven lyssnar. */}
            {boardStage !== "listening_blank" && eddaSpeaking && <EddaTalking onSkip={skipEdda} />}

            {boardStage !== "listening_blank" && !eddaSpeaking && (
              <div className="space-y-4">
                {/* Rubrik för steget */}
                {!eddaSpeaking &&
                  // I delstegen står bara det aktuella steget i rutan
                  !breakdown &&
                  (figure ? (
                    // Bara figuren och namnet. Vad figuren gör presenterades vid starten, och
                    // Edda påminner muntligt när uppdraget är nytt. Utan ljud står påminnelsen
                    // som en kort rad, eftersom eleven annars inte får den alls.
                    <MissionCard
                      figure={figure}
                      steps={"category" in task ? STRATEGY[task.category] : undefined}
                      open={cardOpen}
                      onToggle={() => setCardOpen((o) => !o)}
                      onReplay={boardStage === "active_task" ? handleReplay : undefined}
                      reminder={
                        !audioUnlocked &&
                        boardStage === "active_task" &&
                        attempts === 0 &&
                        isNewMission(step, steps[stepIndex - 1])
                      }
                    />
                  ) : (
                    <h2 className="text-lg font-bold text-zinc-900">{phaseHeading(step)}</h2>
                  ))}

                {/* Utan ljud står skälet som en kort rad, eftersom eleven annars inte får det alls */}
                {!audioUnlocked &&
                  step.phase === "traning" &&
                  boardStage === "active_task" &&
                  attempts === 0 &&
                  whyWorthIt(task) && (
                    <p className="text-sm leading-snug text-zinc-500">{whyWorthIt(task)}</p>
                  )}

                {(showHistory ? boardHistory : []).map((item, idx) => {
                  if (item.sender === "student") {
                    return (
                      <div key={idx} className="space-y-1.5">
                        <p className="text-sm text-zinc-500">Ditt svar</p>
                        <p className="text-[15px] leading-snug text-zinc-700 whitespace-pre-line rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
                          {item.text}
                        </p>
                      </div>
                    );
                  }
                  if (!item.tone) {
                    // Delfrågan ersätter den stora frågan medan eleven tar ett steg i taget
                    if (breakdown) return null;
                    return (
                      <p key={idx} className={`${BODY} whitespace-pre-line`}>
                        {item.text}
                      </p>
                    );
                  }
                  // Det Edda säger högt visas först när hon har pratat klart
                  if (item.spoken && idx === boardHistory.length - 1 && eddaSpeaking) {
                    return (
                      <EddaTalking key={idx} />
                    );
                  }
                  // Efter talet står bara bocklistan eller stödorden kvar på tavlan
                  return (
                    <EddaSays
                      key={idx}
                      badge={
                        item.quality && item.quality !== "inte_an" ? (
                          <LevelWedge
                            level={levelOf(item.quality)}
                            category={task.kind === "free" ? task.category : undefined}
                          />
                        ) : item.tone === "feedback" && item.ok && task.kind === "choice" ? (
                          <CorrectMark />
                        ) : null
                      }
                    >
                      {item.text && <p>{item.text}</p>}
                      {item.checks && (
                        <ul className="space-y-1.5">
                          {item.checks.map((c) => (
                            <li
                              key={c.label}
                              className="flex items-center gap-2.5 text-[15px]"
                            >
                              {c.met ? (
                                <CorrectMark small />
                              ) : (
                                <span
                                  role="img"
                                  aria-label="Saknas"
                                  className="h-6 w-6 shrink-0 rounded-full border-2 border-zinc-400"
                                />
                              )}
                              <span className={c.met ? "text-zinc-500" : "text-zinc-900"}>
                                {c.label}
                              </span>
                              {/* Där eleven och Edda såg olika på svaret */}
                              {c.self !== undefined && c.self !== c.met && (
                                <span className="shrink-0 whitespace-nowrap text-sm text-zinc-400">
                                  du: {c.self ? "ja" : "nej"}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.points && (
                        <ol className="space-y-1.5">
                          {item.points.map((point, i) => (
                            <li key={point.label} className="text-[15px]">
                              <span className="font-bold text-[#5B46D6]">{i + 1}.</span>{" "}
                              {point.highlight ? (
                                <mark className="rounded-sm bg-[#FDE047] px-1 text-zinc-950">
                                  {point.label}
                                </mark>
                              ) : (
                                point.label
                              )}
                            </li>
                          ))}
                        </ol>
                      )}
                    </EddaSays>
                  );
                })}

                {/* MODELLERING: Edda berättar, sedan står bara stödordet kvar */}
                {task.kind === "think_aloud" &&
                  (eddaSpeaking ? (
                    <EddaTalking onSkip={skipEdda} />
                  ) : guessing !== null ? (
                    // Eleven gissar var Edda tittar, innan hon visar det
                    <EddaSays>
                      <p className="font-bold">Nu letar jag efter: {task.thoughts[guessing].label}</p>
                      <p>Var i texten tror du att jag tittar? Klicka på en mening.</p>
                    </EddaSays>
                  ) : thoughtIndex < 0 ? (
                    <>
                      {partInfo && (
                        <EddaSays>
                          <p className="font-bold">Målet</p>
                          <p>{partInfo.goal}</p>
                          <p className="text-sm text-zinc-500">{partInfo.exam.short}</p>
                        </EddaSays>
                      )}
                      <button onClick={handleNextThought} className={PRIMARY}>
                        Visa hur du tänker
                      </button>
                    </>
                  ) : thoughtIndex < task.thoughts.length ? (
                    <>
                      <EddaSays>
                        {guessHit !== null && (
                          <p className="text-sm text-zinc-500">
                            {guessHit ? "Precis där!" : "Bra försök. Jag tittar på det gula."}
                          </p>
                        )}
                        <p className="font-bold">
                          <span className="text-[#5B46D6]">{thoughtIndex + 1}.</span>{" "}
                          {task.thoughts[thoughtIndex].label}
                        </p>
                      </EddaSays>
                      <button onClick={handleNextThought} className={PRIMARY}>
                        {thoughtIndex === task.thoughts.length - 1
                          ? "Visa slutsatsen"
                          : "Nästa tanke"}
                      </button>
                    </>
                  ) : (
                    <>
                      <EddaSays>
                        <p className="font-bold">Så här gjorde jag</p>
                        <ol>
                          {task.thoughts.map((t, i) => (
                            <li key={i}>
                              <span className="font-bold text-[#5B46D6]">{i + 1}.</span> {t.label}
                            </li>
                          ))}
                        </ol>
                      </EddaSays>
                      <button onClick={handleProceedToNextStep} className={PRIMARY}>
                        {steps[stepIndex + 1]?.task.kind === "think_aloud"
                          ? "Jag hänger med – fortsätt"
                          : "Jag hänger med – visa ett bra exempel"}
                      </button>
                    </>
                  ))}

                {/* START: välj intresse */}
                {task.kind === "interest" && boardStage === "active_task" && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {INTERESTS.map((i) => (
                      <button
                        key={i.id}
                        onClick={() => handleInterestSelect(i.id)}
                        className="group flex items-center gap-3 overflow-hidden rounded-xl border border-zinc-200 text-left transition hover:border-[#3B62E3] hover:shadow-md sm:block"
                      >
                        <span className="relative block aspect-[4/3] w-28 shrink-0 overflow-hidden bg-zinc-100 sm:w-full">
                          <Image
                            src={i.image}
                            alt=""
                            fill
                            loading="eager"
                            sizes="(max-width: 640px) 112px, 220px"
                            className="object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        </span>
                        <span className="block text-[15px] font-medium leading-snug text-zinc-900 sm:px-3 sm:py-2.5">
                          {i.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {/* FLER INTRESSEN: saknas egna texter väljer eleven det närmaste, och Edda förbereder temat */}
                {task.kind === "interest" && boardStage === "active_task" && (
                  <div className="space-y-2 pt-1">
                    <p className="text-sm text-zinc-500">
                      {topic
                        ? `Texter om ${topic.toLowerCase()} är på väg. Välj det som ligger närmast här ovanför så länge. Jag berättar vad varje text handlar om innan du läser.`
                        : "Gillar du något annat mer?"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {MORE_TOPICS.map((name) => (
                        <button
                          key={name}
                          onClick={() => setTopic((t) => (t === name ? null : name))}
                          aria-pressed={topic === name}
                          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                            topic === name
                              ? "border-[#5B46D6] bg-[#F1EEFF] text-zinc-900"
                              : "border-zinc-200 text-zinc-700 hover:border-[#3B62E3]"
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* FLERVAL A/B/C */}
                {/* ELEVENS VAL: två uppgifter, eleven väljer vilken hen tar först */}
                {boardStage === "choosing" && steps[stepIndex + 1] && (
                  <div className="space-y-2">
                    <p className={BODY}>Vilken vill du börja med?</p>
                    <button onClick={() => handleOffer(false)} className={OPTION}>
                      {taskName(task)}
                    </button>
                    <button onClick={() => handleOffer(true)} className={OPTION}>
                      {taskName(steps[stepIndex + 1].task)}
                    </button>
                  </div>
                )}

                {/* ORDNA STEGEN: en snabb vinst som plockar fram strategin ur minnet */}
                {task.kind === "order" && (boardStage === "active_task" || boardStage === "showing_feedback") && (
                  <div className="space-y-3">
                    {orderPlaced > 0 && (
                      <ol className="space-y-1.5">
                        {task.steps.slice(0, orderPlaced).map((text, i) => (
                          <li key={text} className="flex items-center gap-2.5 text-[15px]">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6FB076] text-xs font-bold text-white">
                              {i + 1}
                            </span>
                            <span className="text-zinc-800">{text}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    {boardStage === "active_task" && (
                      <>
                        <div className="space-y-2">
                          {shuffled(task.steps)
                            .filter((text) => !task.steps.slice(0, orderPlaced).includes(text))
                            .map((text) => (
                              <button key={text} onClick={() => handleOrder(text)} className={OPTION}>
                                {text}
                              </button>
                            ))}
                        </div>
                        <p className="text-sm text-zinc-500">
                          {orderWrong ? "Inte den än. Vad gör du först?" : `Steg ${orderPlaced + 1} av ${task.steps.length}`}
                        </p>
                      </>
                    )}
                  </div>
                )}

                {/* VILKEN LÄSARE BEHÖVS? Eleven väljer figur, men svarar inte på frågan */}
                {task.kind === "which" && boardStage === "active_task" && (
                  <div className="space-y-3">
                    <p className="rounded-xl bg-[#F5F7FE] px-3.5 py-2.5 text-[15px] leading-snug text-zinc-800">
                      {task.questions[whichAt].text}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {task.readers.map((id) => (
                        <button
                          key={id}
                          onClick={() => handleWhich(id)}
                          disabled={whichTried.includes(id)}
                          className={`${OPTION} disabled:pointer-events-none disabled:opacity-40`}
                        >
                          <span className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-zinc-50">
                            <Image src={FIGURES[id].image} alt="" fill sizes="36px" className="object-contain" />
                          </span>
                          <span>{FIGURES[id].name}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-zinc-500">
                      {whichTried.length > 0
                        ? "Inte den. Vad frågar frågan efter?"
                        : `Fråga ${whichAt + 1} av ${task.questions.length}`}
                    </p>
                  </div>
                )}

                {/* STOPP MITT I TEXTEN: gissa vad som kommer, och visa vad gissningen bygger på */}
                {task.kind === "predict" && boardStage === "active_task" && (
                  <div className="space-y-2">
                    {predictPick === null ? (
                      task.options.map((option, i) => (
                        <button key={option} onClick={() => handlePredict(i)} className={OPTION}>
                          {option}
                        </button>
                      ))
                    ) : (
                      <>
                        <p className="text-sm text-zinc-500">Du tror: {task.options[predictPick]}</p>
                        <p className={BODY}>Vilken mening fick dig att tro det? Klicka på den.</p>
                      </>
                    )}
                  </div>
                )}

                {/* SORTERA: den gula meningen läggs i en av två högar */}
                {task.kind === "sort" && boardStage === "active_task" && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      {task.piles.map((name, i) => (
                        <button key={name} onClick={() => handleSort(i)} className={`${OPTION} justify-center`}>
                          {name}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-zinc-500">
                      {sortWrong ? task.wrong : `Mening ${sortAt + 1} av ${task.items.length}`}
                    </p>
                  </div>
                )}

                {/* ELEVENS VAL: vilka av de valbara uppgifterna hen vill göra */}
                {task.kind === "menu" && boardStage === "active_task" && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      {task.options.map((option) => {
                        const picked = menuPicked.includes(option.id);
                        const full = !picked && menuPicked.length >= task.pick;
                        return (
                          <button
                            key={option.id}
                            onClick={() =>
                              setMenuPicked((ids) =>
                                picked ? ids.filter((id) => id !== option.id) : [...ids, option.id],
                              )
                            }
                            disabled={full}
                            aria-pressed={picked}
                            className={`${OPTION} flex-col !gap-0.5 disabled:opacity-40 ${
                              picked ? "border-[#5B46D6] bg-[#F1EEFF]" : ""
                            }`}
                          >
                            <span className="font-bold">{option.name}</span>
                            <span className="text-sm text-zinc-600">{option.about}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={handleMenuDone}
                      disabled={menuPicked.length !== task.pick}
                      className={PRIMARY}
                    >
                      {menuPicked.length === task.pick
                        ? "Kör"
                        : `Välj ${task.pick - menuPicked.length} till`}
                    </button>
                  </div>
                )}

                {/* LÄSLOGGEN: en fråga i taget om hur eleven själv läser */}
                {task.kind === "reflect" && boardStage === "active_task" && (
                  <div className="space-y-3">
                    <p className="text-sm text-zinc-500">
                      Fråga {reflectAt + 1} av {task.questions.length}
                    </p>
                    {reflectReply && (
                      <p className="rounded-xl bg-zinc-50 px-3.5 py-2.5 text-[15px] leading-snug text-zinc-700">
                        {reflectReply}
                      </p>
                    )}
                    <p className={BODY}>{task.questions[reflectAt].ask}</p>
                    <div className="space-y-2">
                      {task.questions[reflectAt].options.map((option) => (
                        <button key={option.text} onClick={() => handleReflect(option)} className={OPTION}>
                          {option.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* STYCKE FÖR STYCKE: eleven klickar på nyckelorden i det gula stycket */}
                {task.kind === "gist" && boardStage === "active_task" && (
                  <div className="space-y-3">
                    <p className="text-sm text-zinc-500">
                      Stycke {gistAt + 1} av {task.keywords.length}
                    </p>
                    {gistWords.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5">
                        {gistWords.map((word) => (
                          <li
                            key={word}
                            className="rounded-full bg-[#FDE047] px-3 py-1 text-sm font-semibold text-zinc-900"
                          >
                            {word}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!gistCompared ? (
                      <>
                        <p className={BODY}>
                          Klicka på två eller tre ord i det gula stycket som bär innehållet.
                        </p>
                        <button
                          onClick={() => setGistCompared(true)}
                          disabled={gistWords.length < 2}
                          className={PRIMARY}
                        >
                          Klar med orden
                        </button>
                      </>
                    ) : (
                      <>
                        <p className={BODY}>Edda valde: {task.keywords[gistAt].join(", ")}.</p>
                        {gistWords.some((w) => task.keywords[gistAt].some((k) => sameWord(k, w))) && (
                          <p className="text-sm leading-snug text-zinc-600">
                            Ni valde båda:{" "}
                            {gistWords
                              .filter((w) => task.keywords[gistAt].some((k) => sameWord(k, w)))
                              .join(", ")}
                            .
                          </p>
                        )}
                        <button onClick={handleGistNext} className={PRIMARY}>
                          {gistAt + 1 < task.keywords.length ? "Nästa stycke" : "Klar"}
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* DRA TILL RÄTT HÖG: korten dras till en av två högar */}
                {task.kind === "drag" && boardStage === "active_task" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {task.cards
                        .filter((card) => !dragPlaced.includes(card.label))
                        .map((card) => (
                          <button
                            key={card.label}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", card.label);
                              e.dataTransfer.effectAllowed = "move";
                              setDragHeld(card.label);
                              setDragNote(null);
                            }}
                            onDragEnd={() => setDragOver(null)}
                            onClick={() => {
                              setDragHeld((held) => (held === card.label ? null : card.label));
                              setDragNote(null);
                            }}
                            aria-pressed={dragHeld === card.label}
                            className={`cursor-grab touch-manipulation rounded-xl border-2 px-3 py-2 text-left text-[15px] font-semibold leading-snug text-zinc-900 shadow-sm transition active:cursor-grabbing ${
                              dragHeld === card.label
                                ? "border-[#5B46D6] bg-[#F1EEFF]"
                                : "border-zinc-200 bg-white hover:border-[#5B46D6]"
                            }`}
                          >
                            {card.label}
                          </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {task.piles.map((name, i) => (
                        <button
                          key={name}
                          onClick={() => handleDrop(i)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOver(i);
                          }}
                          onDragLeave={() => setDragOver(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDrop(i, e.dataTransfer.getData("text/plain"));
                          }}
                          className={`flex min-h-28 flex-col gap-1.5 rounded-xl border-2 border-dashed p-2.5 text-left transition ${
                            dragOver === i || dragHeld
                              ? "border-[#5B46D6] bg-[#F7F5FF]"
                              : "border-zinc-300 bg-zinc-50"
                          }`}
                        >
                          <span className="text-sm font-bold text-zinc-900">{name}</span>
                          {task.cards
                            .filter((card) => card.pile === i && dragPlaced.includes(card.label))
                            .map((card) => (
                              <span key={card.label} className="flex items-start gap-1.5 text-sm leading-snug text-zinc-700">
                                <CorrectMark small />
                                {card.label}
                              </span>
                            ))}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-zinc-500">
                      {dragNote ?? "Dra varje kort till rätt hög. Du kan också trycka på kortet och sedan på högen."}
                    </p>
                  </div>
                )}

                {/* PARA IHOP: rubrik till det gula stycket */}
                {task.kind === "match" && boardStage === "active_task" && step.textKey && (
                  <div className="space-y-2">
                    {[...task.headings]
                      .sort((a, b) => a.localeCompare(b, "sv"))
                      .filter((h) => !(placedHeadings[step.textKey as string] ?? []).includes(h))
                      .map((heading) => (
                        <button
                          key={heading}
                          onClick={() => handleHeadingPick(heading)}
                          disabled={matchTried.includes(heading)}
                          className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through`}
                        >
                          {heading}
                        </button>
                      ))}
                    {matchTried.length > 0 && (
                      <p className="text-sm text-zinc-500">
                        Inte den. Läs det gula stycket en gång till: vad handlar det mest om?
                      </p>
                    )}
                  </div>
                )}

                {task.kind === "choice" &&
                  !task.click &&
                  !mustLocate &&
                  !whyPending &&
                  selectedOption === null &&
                  boardStage === "active_task" && (
                    <div className="space-y-2">
                      {task.options.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => handleOptionSelect(opt)}
                          disabled={triedOptions.includes(opt.id)}
                          className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through`}
                        >
                          <span className="font-bold text-[#5B46D6]">{opt.id}</span>
                          <span>{opt.text}</span>
                        </button>
                      ))}
                    </div>
                  )}

                {/* ELEVEXEMPEL: svaren står kvar med sin nivå när eleven har valt */}
                {task.kind === "choice" &&
                  selectedOption !== null &&
                  !eddaSpeaking &&
                  task.options.some((o) => o.level) && (
                    <ul className="space-y-2">
                      {task.options.map(
                        (opt) =>
                          opt.level && (
                            <li
                              key={opt.id}
                              className="space-y-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5"
                            >
                              <p className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                                <LevelWedge level={opt.level.step} category={task.category} />
                                <span>
                                  Svar {opt.id}: {opt.level.name}
                                </span>
                              </p>
                              <p className="text-[15px] leading-snug text-zinc-700">{opt.text}</p>
                              <p className="text-sm text-zinc-500">{opt.level.why}</p>
                            </li>
                          ),
                      )}
                    </ul>
                  )}

                {/* FRITEXT */}
                {/* VISA VAR I TEXTEN: innan eleven skriver pekar hen ut ett ställe att bygga på */}
                {needsLocate && task.kind === "free" && !build && (
                  <EddaSays>
                    <p className="font-bold">Innan du skriver</p>
                    <p>{LOCATE_PROMPTS[task.category]}</p>
                  </EddaSays>
                )}

                {/* BYGG RESONEMANGET: påstående, belägg och förklaring, en bit i taget */}
                {build && buildStage && (
                  <div className="space-y-3">
                    {buildSide !== null && (
                      <p className="flex items-center gap-2.5 text-[15px]">
                        <CorrectMark small />
                        <span className="font-bold text-zinc-900">{build.sides[buildSide].claim}</span>
                      </p>
                    )}
                    {buildStage === "claim" && (
                      <>
                        <p className={BODY}>1. Vad tycker du?</p>
                        <div className="space-y-2">
                          {build.sides.map((side, i) => (
                            <button key={side.claim} onClick={() => setBuildSide(i)} className={OPTION}>
                              {side.claim}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    {buildStage === "evidence" && (
                      <>
                        <p className={BODY}>2. Klicka på en mening i texten som stöder dig.</p>
                        {buildNote && <p className="text-[15px] leading-snug text-zinc-700">{buildNote}</p>}
                      </>
                    )}
                    {buildStage === "explain" && buildSide !== null && (
                      <>
                        <p className={BODY}>3. Vilken förklaring binder ihop dem?</p>
                        <div className="space-y-2">
                          {build.sides[buildSide].explain.map((option) => (
                            <button
                              key={option.text}
                              onClick={() => handleBuildExplain(option)}
                              disabled={buildTried.includes(option.text)}
                              className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through`}
                            >
                              {option.text}
                            </button>
                          ))}
                        </div>
                        {buildTried.length > 0 && (
                          <p className="text-sm text-zinc-500">
                            Den förklarar inte varför. Leta efter ordet eftersom.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* LÄTTARE TEXT: Edda erbjuder en annan väg när det har kört ihop sig */}
                {offerEasier && boardStage === "active_task" && !breakdown && (
                  <div className="space-y-2 rounded-xl bg-[#F5F7FE] px-3.5 py-3">
                    <p className="text-[15px] leading-snug text-zinc-800">
                      Den här var svår, och det är okej att det känns surt. Vill du ta en lättare text först?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleEasierText} className={PRIMARY}>
                        Lättare text
                      </button>
                      <button onClick={() => setOfferEasier(false)} className={LINK}>
                        Fortsätt här
                      </button>
                    </div>
                  </div>
                )}

                {/* VISA DRAGEN: klicka på en mening och säg vilket drag den visar */}
                {pick && boardStage === "active_task" && (
                  <div className="space-y-3">
                    {pickFound.length > 0 && (
                      <ul className="space-y-1.5">
                        {pickFound.map((f) => (
                          <li key={f.sentence} className="flex items-center gap-2.5 text-[15px]">
                            <CorrectMark small />
                            <span className="font-bold text-zinc-900">{f.kind}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {concluding && pick.conclude ? (
                      <>
                        <p className={BODY}>{pick.concludeAsk ?? "Vilken slutsats kan du dra?"}</p>
                        <div className="space-y-2">
                          {[...pick.conclude]
                            .sort((a, b) => a.text.localeCompare(b.text, "sv"))
                            .map((option) => (
                            <button
                              key={option.text}
                              onClick={() => handleConclude(option)}
                              disabled={pickTried.includes(option.text)}
                              className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through`}
                            >
                              {option.text}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : pickPending && pick.kinds ? (
                      <>
                        <p className={BODY}>Vilket drag är det?</p>
                        <div className="space-y-2">
                          {pick.kinds.map((kind) => (
                            <button
                              key={kind}
                              onClick={() => handlePickKind(kind)}
                              disabled={pickTried.includes(kind)}
                              className={`${OPTION} disabled:pointer-events-none disabled:opacity-40 disabled:line-through`}
                            >
                              {kind}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      pickNote && <p className="text-[15px] leading-snug text-zinc-700">{pickNote}</p>
                    )}
                  </div>
                )}

                {/* SJÄLVBEDÖMNING: eleven bockar av kraven själv, innan Edda visar sin bedömning */}
                {selfCheck && task.kind === "free" && !eddaSpeaking && (
                  <div className="space-y-3">
                    <p className="text-sm leading-snug text-zinc-500">
                      Ditt svar: <span className="italic text-zinc-700">{lastAnswer}</span>
                    </p>
                    <p className={BODY}>Vad tycker du själv att du har med?</p>
                    <div className="space-y-2">
                      {criteriaFor(task).map((label, i) => (
                        <button
                          key={label}
                          type="button"
                          role="checkbox"
                          aria-checked={selfCheck[i]}
                          onClick={() => setSelfCheck((ticks) => ticks && ticks.map((t, n) => (n === i ? !t : t)))}
                          className={OPTION}
                        >
                          {selfCheck[i] ? (
                            <CorrectMark small />
                          ) : (
                            <span className="h-6 w-6 shrink-0 rounded-full border-2 border-zinc-400" />
                          )}
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                    <button onClick={handleSelfDone} className={PRIMARY}>
                      Jämför med Edda
                    </button>
                  </div>
                )}

                {boardStage === "active_task" && task.kind === "free" && !needsLocate && !pick && !buildStage && !selfCheck && (
                  <form onSubmit={handleFreeTextSubmit} className="space-y-3">
                    {build && buildSide !== null && located && (buildExplain || ownExplain) && !breakdown && (
                      <ol className="space-y-1 text-sm leading-snug text-zinc-500">
                        <li>
                          Påstående: <span className="text-zinc-700">{build.sides[buildSide].claim}</span>
                        </li>
                        <li>
                          Belägg: <span className="italic text-zinc-700">{located}</span>
                        </li>
                        <li>
                          Förklaring:{" "}
                          <span className="text-zinc-700">
                            {buildExplain ?? "skriv den själv, med eftersom"}
                          </span>
                        </li>
                      </ol>
                    )}
                    {located && !breakdown && !build && (
                      <p className="text-sm leading-snug text-zinc-500">
                        Du valde:{" "}
                        <span className="italic text-zinc-700">{located}</span>
                      </p>
                    )}
                    {/* DELSTEG: det eleven har byggt hittills och ett exempel på just det här steget */}
                    {breakdown && (breakdown.base || breakdown.answers.length > 0) && (
                      <div className="space-y-1">
                        <p className="text-sm text-zinc-500">Hittills</p>
                        <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-[15px] leading-snug text-zinc-700">
                          {[breakdown.base, ...breakdown.answers].filter(Boolean).join(" ")}
                        </p>
                      </div>
                    )}
                    {breakdown?.examples[breakdown.answers.length] && (
                      <p className="text-sm leading-snug text-zinc-500">
                        T.ex.{" "}
                        <span className="italic text-zinc-700">
                          {breakdown.examples[breakdown.answers.length]}
                        </span>
                      </p>
                    )}
                    <label className="block space-y-2">
                      <span className="text-sm text-zinc-500">
                        {supportFree
                          ? `Ditt svar, utan ledtråd${task.points ? ` · ${task.points} poäng` : ""}`
                          : retell
                            ? "Skriv svaret med egna ord"
                            : breakdown
                              ? `Steg ${breakdown.answers.length + 1} av ${breakdown.steps.length}`
                            : attempts > 0
                            ? "Förbättra ditt svar"
                            : "Ditt svar"}
                      </span>
                      <textarea
                        value={freeText}
                        onChange={(e) => setFreeText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleFreeTextSubmit();
                        }}
                        rows={4}
                        placeholder={
                          breakdown
                            ? "Skriv här..."
                            : (!supportFree && support.starter && task.placeholder) ||
                              "Skriv ditt svar här..."
                        }
                        disabled={isSubmitting}
                        className="block w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-base text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-[#3B62E3] select-text"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={!freeText.trim() || isSubmitting}
                      className={PRIMARY}
                    >
                      {isSubmitting ? "Edda läser..." : "Svara"}
                    </button>
                  </form>
                )}

                {/* FRÅGA EDDA: efter ett eget försök kan eleven ställa en egen fråga */}
                {helpAllowed &&
                  task.kind === "free" &&
                  boardStage === "active_task" &&
                  attempts > 0 &&
                  !pick &&
                  !needsLocate && (
                    <form onSubmit={handleAsk} className="space-y-1.5 border-t border-zinc-200 pt-3">
                      <label className="block space-y-1.5">
                        {asked >= support.questions && (
                          <span className="text-sm text-zinc-500">Nu klarar du resten själv.</span>
                        )}
                        {asked < support.questions && (
                          <span className="flex gap-2">
                            <input
                              type="text"
                              value={askText}
                              onChange={(e) => setAskText(e.target.value)}
                              maxLength={200}
                              disabled={asking}
                              aria-label={`Fråga Edda. ${support.questions - asked} frågor kvar.`}
                              placeholder={`Fråga Edda (${support.questions - asked} kvar)`}
                              className="min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-[15px] text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-[#3B62E3] select-text"
                            />
                            <button
                              type="submit"
                              disabled={!askText.trim() || asking}
                              className="shrink-0 rounded-xl border border-[#3B62E3] px-3.5 py-2 text-sm font-bold text-[#3B62E3] transition hover:bg-[#F5F7FE] disabled:opacity-40"
                            >
                              {asking ? "Edda tänker..." : "Fråga"}
                            </button>
                          </span>
                        )}
                      </label>
                    </form>
                  )}

                {/* RESULTAT: läsprofil efter slutdiagnosen */}
                {/* LÄSKARTAN: så här långt har du kommit */}
                {task.kind === "map" && (
                  <>
                    {mapPanel}
                    <div className="flex justify-end border-t border-zinc-200 pt-5">
                      <button onClick={handleProceedToNextStep} className={PRIMARY}>
                        {step.id === "tillbaka_karta"
                          ? "Fortsätt"
                          : needBonus
                          ? "En text till"
                          : step.part === 0
                            ? "Börja kapitel 1"
                            : step.part < PARTS.length
                              ? "Nästa del"
                              : "Gå vidare"}
                      </button>
                    </div>
                  </>
                )}

                {task.kind === "result" &&
                  (diagPending ? (
                    <p className={`${BODY} animate-pulse motion-reduce:animate-none`}>Edda rättar din slutdiagnos...</p>
                  ) : (
                    <div className="space-y-4">
                      {mapPanel}
                      {/* Läsloggen: det eleven själv har sagt om hur hen läser */}
                      {Object.keys(readingLog).length > 0 && (
                        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-3">
                          <p className="text-base font-semibold text-zinc-900">Din läslogg</p>
                          <dl className="mt-1.5 space-y-1 text-[15px] leading-snug">
                            {READING_LOG.questions
                              .filter((question) => readingLog[question.id])
                              .map((question) => (
                                <div key={question.id}>
                                  <dt className="inline text-zinc-500">{question.ask} </dt>
                                  <dd className="inline font-medium text-zinc-900">{readingLog[question.id]}</dd>
                                </div>
                              ))}
                          </dl>
                        </div>
                      )}
                      {diagSteps.map((s) => {
                        const r = diagResults[s.id];
                        const ev = r && r !== "pending" && r !== "error" ? r : null;
                        const cat = s.task.kind === "free" ? s.task.category : "resonera";
                        return (
                          <div
                            key={s.id}
                            className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-3"
                          >
                            <p
                              className={`text-base font-semibold ${
                                ev?.passed ? "text-emerald-800" : "text-amber-800"
                              }`}
                            >
                              {ev ? (ev.passed ? "✓" : "→") : "•"} {CATEGORY_LABELS[cat]}
                              {s.task.kind === "free" && s.task.points ? (
                                <span className="font-normal text-zinc-500">
                                  {" "}
                                  · {earnedPoints(s.task.points, ev)} av {s.task.points} poäng
                                </span>
                              ) : null}
                            </p>
                            <p className="text-[15px] text-zinc-600">
                              {ev
                                ? ev.boardFeedback
                                : r === undefined
                                  ? "Den här frågan hann du inte svara på."
                                  : "Kunde inte rättas automatiskt."}
                            </p>
                            {ev && !ev.passed && ev.nextStep && (
                              <p className="text-[15px] text-zinc-600">
                                Nästa steg: {ev.nextStep}
                              </p>
                            )}
                          </div>
                        );
                      })}
                      {(() => {
                        const evs = diagSteps
                          .map((s) => diagResults[s.id])
                          .filter((r): r is Evaluation => !!r && typeof r === "object");
                        const passedCount = evs.filter((e) => e.passed).length;
                        // Poängen är Eddas uppskattning, inte en riktig provrättning
                        const scored = diagSteps.flatMap((s) => {
                          if (s.task.kind !== "free" || !s.task.points) return [];
                          const r = diagResults[s.id];
                          const ev = r && typeof r === "object" ? r : null;
                          return [{ max: s.task.points, got: earnedPoints(s.task.points, ev) }];
                        });
                        const times = [
                          { label: "Läsningen", seconds: diagTimes["läsning"] ?? 0 },
                          ...diagSteps.map((s, i) => ({
                            label: `Fråga ${i + 1}`,
                            seconds: diagTimes[s.id] ?? 0,
                          })),
                        ];
                        return (
                          <EddaSays>
                            <p>
                              Du klarade {passedCount} av {diagSteps.length} frågor helt utan stöd.
                              Det motsvarar ungefär {scored.reduce((sum, x) => sum + x.got, 0)} av{" "}
                              {scored.reduce((sum, x) => sum + x.max, 0)} poäng.
                            </p>
                            <p>{timeAdvice(times, diagRanOut)}</p>
                          </EddaSays>
                        );
                      })()}
                    </div>
                  ))}

                {/* VIDARE EFTER ÅTERKOPPLING */}
                {/* VAD HJÄLPTE? Eleven sätter ord på sin egen strategi */}
                {askHelp && !eddaSpeaking && (
                  <div className="space-y-2">
                    <p className={BODY}>Det tog stopp, men du klarade det. Vill du säga vad som hjälpte?</p>
                    <div className="space-y-2">
                      {HELPED.map((h) => (
                        <button key={h.id} onClick={() => handleHelped(h.id)} className={OPTION}>
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {helpNote && boardStage === "showing_feedback" && !eddaSpeaking && (
                  <p className="text-[15px] leading-snug text-zinc-700">{helpNote}</p>
                )}
                {boardStage === "showing_feedback" && !isLastStep && !eddaSpeaking && (
                  <button onClick={handleProceedToNextStep} className={PRIMARY}>
                    Gå vidare
                  </button>
                )}
                {isLastStep && !diagPending && (
                  <p className="inline-flex items-center gap-2 text-base text-emerald-700">
                    <Check size={18} />
                    <span>Alla steg genomförda!</span>
                  </p>
                )}
              </div>
            )}
    </>
  );

  const panel = prepPanel || taskPanel;

  return (
    <main
      style={{ backgroundColor: look.background }}
      className="min-h-screen flex flex-col select-none antialiased text-zinc-900 transition-colors"
    >

      {/* SIDHUVUD: titel, del och progression */}
      <header className="border-b border-black/5 px-4 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center gap-x-10 gap-y-3">
        <div className="shrink-0">
          <h1 className="text-xl font-bold leading-tight text-zinc-900">Läsförståelse</h1>
          <p className="text-sm text-zinc-500">
            {step.part >= 1 ? `Del ${step.part} av ${TOTAL_PARTS} · ${chapterTitle}` : "Start"}
          </p>
        </div>
        <div
          className="flex flex-1 min-w-[200px] items-center gap-2"
          role="progressbar"
          aria-label="Delar i lektionen"
          aria-valuemin={0}
          aria-valuemax={TOTAL_PARTS}
          aria-valuenow={step.part}
        >
          {Array.from({ length: TOTAL_PARTS }, (_, i) => i + 1).map((n) => (
            <span
              key={n}
              className={`h-2 flex-1 rounded-full transition-colors ${
                n < step.part
                  ? "bg-[#3B62E3]"
                  : n === step.part
                    ? "bg-white ring-2 ring-inset ring-[#3B62E3]"
                    : "bg-[#CDD3E0]"
              }`}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(null);
              setMapOpen(true);
            }}
            disabled={!interest || task.kind === "map" || task.kind === "result"}
            aria-label="Visa läskartan"
            title="Visa läskartan"
            className="cursor-pointer rounded-full bg-white p-0.5 ring-1 ring-[#CDD3E0] transition hover:bg-[#F5F7FE] hover:ring-2 hover:ring-[#3B62E3] focus-visible:ring-2 focus-visible:ring-[#3B62E3] disabled:cursor-default disabled:ring-0 disabled:pointer-events-none"
          >
            <ReadingMapChart map={readingMap} mini />
          </button>
          {diagActive && (
            <span
              role="timer"
              aria-label={`Tid kvar: ${diagMinutesLeft} minuter`}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                diagMinutesLeft <= 5 ? "bg-amber-100 text-amber-900" : "bg-zinc-100 text-zinc-700"
              }`}
            >
              {diagMinutesLeft} min kvar
            </span>
          )}
          <ReadingSettings prefs={prefs} onChange={setPrefs} />
          <button
            onClick={toggleSound}
            aria-pressed={audioUnlocked}
            className="rounded-xl border border-[#C5CEF0] bg-[#EEF1FB] px-4 py-2 text-sm font-bold text-[#3B62E3] transition hover:bg-[#E0E6FA]"
          >
            {audioUnlocked ? "Ljud på" : "Ljud av"}
          </button>
        </div>
      </header>

      {/* LÄSKARTAN från sidhuvudet: eleven ser var hen står och kan välja mer träning */}
      {mapOpen && task.kind !== "map" && task.kind !== "result" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Min läskarta"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-900/30 p-4 sm:p-8"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="w-full max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(40,40,80,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900">Min läskarta</h2>
              <button onClick={() => setMapOpen(false)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-zinc-600 hover:bg-zinc-100">
                Stäng
              </button>
            </div>
            {mapPanel}
          </div>
        </div>
      )}

      {/* Eddas ruta kan sitta vid sista stycket: lämna plats under texten så att den går att rulla fram */}
      <div className={`flex-1 px-5 pt-8 sm:px-8 lg:pt-12 ${step.text ? "pb-24 lg:pb-[26rem]" : "pb-24"}`}>
        {step.text ? (
          <article className="mx-auto max-w-[1060px] lg:grid lg:grid-cols-[640px_380px] lg:items-start lg:gap-x-10">
            <div>
              {step.compareWith && (
                <div className="mb-4 flex gap-2" role="tablist" aria-label="Texter att jämföra">
                  {(["Text 1", "Text 2 (från förra delen)"] as const).map((label, tab) => (
                    <button
                      key={label}
                      role="tab"
                      aria-selected={compareTab === tab}
                      onClick={() => setCompareTab(tab as 0 | 1)}
                      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                        compareTab === tab
                          ? "bg-[#3B62E3] text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <div className="mb-3 flex items-center justify-between gap-3">
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    lookingAt === "source"
                      ? "rounded-sm bg-[#FDE047] px-1.5 py-0.5 text-zinc-950"
                      : "text-zinc-400"
                  }`}
                >
                  {viewText?.source || "Lästext"}
                </span>
                {!supportFree && boardStage !== "preparing" && (
                  <button
                    onClick={toggleReadAloud}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      isPlayingAudio
                        ? "bg-red-50 text-red-600"
                        : "bg-[#EEF1FB] text-[#3B62E3] hover:bg-[#E0E6FA]"
                    }`}
                  >
                    {isPlayingAudio ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isPlayingAudio ? "Pausa" : "Lyssna"}</span>
                  </button>
                )}
              </div>

              <h2 className={`mb-6 text-3xl leading-tight text-zinc-900 sm:text-4xl ${look.fontClass}`}>
                <span
                  className={
                    lookingAt === "title" ? "rounded-sm bg-[#FDE047] box-decoration-clone px-1" : ""
                  }
                >
                  {viewText?.title}
                </span>
              </h2>
              {/* Före läsningen syns bara rubriken: eleven ska förutspå, inte tjuvläsa */}
              {boardStage === "preparing" && (
                <p className="font-sans text-base text-zinc-400">Texten visas när du har svarat.</p>
              )}
              {viewText?.image && boardStage !== "preparing" && (
                <figure
                  className={`mb-6 max-w-[440px] overflow-hidden rounded-xl transition ${
                    lookingAt === "image" ? "ring-4 ring-[#FDE047]" : ""
                  }`}
                >
                  <div className="relative aspect-[5/3] bg-zinc-100">
                    <Image
                      src={viewText?.image.src}
                      alt={viewText?.image.alt}
                      fill
                      loading="eager"
                      sizes="(max-width: 700px) 100vw, 640px"
                      className="object-cover"
                    />
                  </div>
                  {viewText?.image.caption && (
                    <figcaption className="bg-zinc-50 px-3 py-2 font-sans text-sm text-zinc-500">
                      {viewText?.image.caption}
                    </figcaption>
                  )}
                </figure>
              )}
              <div
                ref={readingRef}
                style={look.text}
                className={`space-y-5 text-zinc-800 select-text ${look.fontClass} ${
                  prefs.focus
                    ? "[&>div>p]:opacity-35 [&>div>p]:transition-opacity [&>div:hover>p]:opacity-100 [&>div:has([data-current])>p]:opacity-100"
                    : ""
                }`}
              >
                {viewParagraphs.map((p, i) => (
                  <div key={i} className="relative">
                    {/* Rubriken eleven har satt på stycket står kvar som stomme */}
                    {step.textKey && placedHeadings[step.textKey]?.[i] && (
                      <p className="-mb-1 font-sans text-[0.8em] font-bold tracking-normal text-[#5B46D6]">
                        {placedHeadings[step.textKey][i]}
                      </p>
                    )}
                    <p
                      data-current={paragraphMark === i ? "" : undefined}
                      className={
                        p === viewText?.signature
                          ? "text-right text-base italic"
                          : paragraphMark === i
                            ? "-mx-3 rounded-xl bg-[#FEF9C3] px-3 py-2"
                            : coreDone
                              ? "text-zinc-400 transition-colors duration-700"
                              : viewText?.layout?.[i] === "ingress"
                                ? "font-bold"
                              : viewText?.layout?.[i] === "underrubrik"
                                ? "-mb-3 pt-2 font-sans text-[0.95em] font-bold tracking-normal text-zinc-900"
                                : ""
                      }
                    >
                      {clickMode && !(pick && i >= (step.text?.paragraphs.length ?? 0)) ? (
                        // Eleven svarar genom att klicka på meningen där svaret står
                        sentencesOf(p).map((sentence, n) => (
                          <span
                            key={n}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSentenceClick(sentence)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleSentenceClick(sentence);
                              }
                            }}
                            className={`cursor-pointer rounded-sm outline-none transition hover:bg-[#DBE4FB] focus-visible:bg-[#DBE4FB] ${
                              pickFound.some((f) => f.sentence === sentence.trim())
                                ? corePick
                                  ? "bg-[#FDE047]"
                                  : "bg-[#BBF7D0]"
                                : ""
                            }`}
                          >
                            {sentence}
                          </span>
                        ))
                      ) : (
                      <Highlighted
                        text={p}
                        earlier={earlierHighlights}
                        current={currentHighlights}
                        good={goodHighlights}
                        picked={wordNote?.paragraph === i ? wordNote : null}
                        onWord={
                          gistPicking
                            ? i === gistAt
                              ? (_start, _end, word) => handleGistWord(word)
                              : undefined
                            : wordHelp
                              ? (start, end, word) => handleWordClick(i, start, end, word)
                              : undefined
                        }
                      />
                      )}
                    </p>
                    {wordNote?.paragraph === i && (
                      <WordExplanation note={wordNote} onClose={() => setWordNote(null)} />
                    )}
                    {/* Eddas ruta sitter intill det stycke hon pratar om */}
                    {anchor === i && (
                      <aside
                        ref={popupRef}
                        style={{ zoom: look.zoom }}
                        className={`${POPUP} relative mt-4 lg:absolute lg:left-full lg:top-0 lg:ml-10 lg:mt-0 lg:w-[380px]`}
                      >
                        <span
                          aria-hidden
                          className="absolute -left-[9px] top-7 hidden h-4 w-4 rotate-45 border-b border-l border-zinc-200 bg-white lg:block"
                        />
                        {panel}
                      </aside>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {anchor < 0 && (
              <aside ref={popupRef} style={{ zoom: look.zoom }} className={`${POPUP} mt-8 lg:sticky lg:top-6 lg:mt-[88px]`}>
                {panel}
              </aside>
            )}
          </article>
        ) : task.kind === "map" || task.kind === "result" ? (
          <div className="mx-auto max-w-3xl space-y-4">{panel}</div>
        ) : (
          <section ref={popupRef} style={{ zoom: look.zoom }} className={`${POPUP} mx-auto mt-6 max-w-xl`}>
            {panel}
          </section>
        )}
      </div>
    </main>
  );
}

// ============================================================================
// Utseende: delade stilar och Edda
// ============================================================================

/** Del 1–4 plus slutdiagnosen. */
const TOTAL_PARTS = PARTS.length + 1;

/** Stycke för stycke: så många nyckelord som mest per stycke. */
const GIST_WORDS_MAX = 3;

const BODY = "text-[17px] font-semibold leading-snug text-zinc-900";
const PRIMARY =
  "inline-flex items-center justify-center rounded-xl bg-[#3B62E3] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2F52C9] disabled:opacity-40";
const LINK = "text-sm font-semibold text-[#3B62E3] transition hover:underline";
const SECONDARY_BTN =
  "rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-zinc-800 transition hover:bg-zinc-50";

const OPTION =
  "flex w-full items-start gap-2.5 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-left text-[15px] leading-snug text-zinc-900 transition hover:border-[#3B62E3] hover:bg-[#F5F7FE]";
/** Eddas lilla ruta intill texten. */
const POPUP =
  "space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 font-sans text-base leading-snug tracking-normal [word-spacing:normal] text-zinc-900 shadow-[0_12px_40px_rgba(40,40,80,0.12)] select-none";

function phaseHeading(step: LessonStep): string {
  switch (step.phase) {
    case "intro":
      return "Välkommen!";
    case "repetition":
      if (step.task.kind === "order") return "Vad minns du?";
      return step.text ? "Ur minnet, utan stöd" : "Börja med att återkalla";
    case "modellering":
      if (step.task.kind === "think_aloud" && step.task.heading) return step.task.heading;
      return step.task.kind === "choice" ? "Ett bra exempel" : "Edda visar hur hon tänker";
    case "traning":
      return step.hook ? "Har Edda rätt?" : step.short ? "En ny sorts text" : "Nu är det din tur";
    case "aterkallning":
      return step.text ? "Återkalla utan stöd" : "Återkalla ur minnet";
    case "karta":
      if (step.id === "tillbaka_karta") return "Det här har du redan klarat";
      return step.part === 0 ? "Det här är din läskarta" : "Så här långt har du kommit";
    case "diagnos":
      return "Slutdiagnos";
    case "resultat":
      return step.task.kind === "reflect" ? "Din läslogg" : "Din läsprofil";
  }
}

/** Visas i pratbubblan medan Edda pratar, i stället för text. */
function TalkingDots() {
  return (
    <span role="status" aria-label="Edda pratar" className="flex h-7 items-center gap-1.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-2.5 w-2.5 rounded-full bg-[#8B7ADB] animate-pulse motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

/** Eddas ordförklaring, direkt under stycket där ordet står. */
function WordExplanation({ note, onClose }: { note: WordNote; onClose: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-[#FDE047] bg-white px-4 py-2.5 font-sans leading-snug text-zinc-800">
      {note.status === "loading" || note.status === "speaking" ? (
        <TalkingDots />
      ) : note.status === "error" ? (
        <p className="flex-1">Jag kunde inte förklara ordet just nu. Prova igen.</p>
      ) : (
        <p className="flex-1">
          <span className="font-semibold">{note.word}</span>: {note.meaning}
        </p>
      )}
      {(note.status === "done" || note.status === "error") && (
        <button
          onClick={onClose}
          aria-label="Stäng förklaringen"
          className="shrink-0 rounded-full px-2 text-lg leading-none text-zinc-400 hover:text-zinc-700"
        >
          ×
        </button>
      )}
    </div>
  );
}

/** Eddas figur i litet format. */
function EddaFace() {
  return (
    <span
      aria-hidden
      className="flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#7B66DC] to-[#5B46C8]"
    >
      <span className="h-2 w-1 rounded-full bg-white" />
      <span className="h-2 w-1 rounded-full bg-white" />
    </span>
  );
}

/** Edda pratar och eleven lyssnar: bara figuren och tre pulserande prickar. */
function EddaTalking({ onSkip }: { onSkip?: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <EddaFace />
      <TalkingDots />
      {/* Eleven bestämmer tempot: ett klick tystar Edda och visar uppgiften */}
      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="ml-auto rounded-full px-3 py-1.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100"
        >
          Hoppa över
        </button>
      )}
    </div>
  );
}

/** Det Edda säger till eleven: figuren och en kort text. */
function EddaSays({
  children,
  badge = null,
}: {
  children: React.ReactNode;
  /** Tårtbit eller bock som visas efter ett svar. */
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <EddaFace />
      <div className="flex min-w-0 flex-1 items-center gap-3 pt-1.5 text-[15px] leading-snug text-zinc-800">
        {badge}
        <div className="min-w-0 flex-1 space-y-1.5 whitespace-pre-line">{children}</div>
      </div>
    </div>
  );
}

/** Figuren som läser just nu: bara bilden och namnet. */
function MissionCard({
  figure,
  reminder = false,
  steps,
  open = false,
  onToggle,
  onReplay,
}: {
  figure: Figure;
  reminder?: boolean;
  /** Strategikortet: hur figuren läser, i några stödord. */
  steps?: string[];
  open?: boolean;
  onToggle?: () => void;
  /** Eddas genomgång en gång till. */
  onReplay?: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={onToggle}
        disabled={!steps || !onToggle}
        aria-expanded={open}
        aria-label={`Läs som ${figure.name}. Visa hur ${figure.name} läser.`}
        className="-m-1 flex items-center gap-3 rounded-xl p-1 text-left transition hover:bg-zinc-50 disabled:pointer-events-none"
      >
        <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-zinc-50">
          <Image src={figure.image} alt="" fill sizes="40px" className="object-contain" />
        </span>
        <span className="min-w-0">
          <span className="block text-lg font-bold leading-tight text-zinc-900">Läs som {figure.name}</span>
          {reminder && (
            <span className="block text-sm leading-snug text-zinc-500">
              {figure.name} {figure.short}.
            </span>
          )}
        </span>
        {steps && onToggle && (
          <ChevronDown
            size={18}
            className={`shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>
      {open && steps && (
        <ol className="space-y-1 rounded-xl bg-[#F5F7FE] px-3.5 py-2.5 text-[15px] leading-snug text-zinc-800">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-2">
              <span className="font-bold text-[#5B46D6]">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
          {onReplay && (
            <li className="pt-1">
              <button
                type="button"
                onClick={onReplay}
                className="text-sm font-semibold text-[#3B5BDB] underline-offset-2 hover:underline"
              >
                Visa mig igen
              </button>
            </li>
          )}
        </ol>
      )}
    </div>
  );
}

/** Grön bock för ett rätt flervalssvar. */
function CorrectMark({ small = false }: { small?: boolean }) {
  return (
    <span
      role="img"
      aria-label={small ? "Finns med" : "Rätt svar"}
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#6FB076] text-white ${
        small ? "h-6 w-6" : "h-8 w-8"
      }`}
    >
      <Check size={small ? 15 : 20} strokeWidth={3} />
    </span>
  );
}
