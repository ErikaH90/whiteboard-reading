import type { QuestionCategory, Task } from "./types";

// ============================================================================
// Ansträngning: Edda är en tränare, inte en svarsmaskin. Hjälp kostar ett
// riktigt försök, facit är aldrig gratis och eleven gör det kognitiva arbetet.
// Reglerna här avgör vad som räknas som ett försök och hur eleven verkar må.
// ============================================================================

/** Minsta antal ord för att ett svar ska räknas som ett försök. */
export const MIN_ATTEMPT_WORDS = 4;

/** Svar som betyder att eleven inte har försökt. */
const GIVING_UP = [
  /^(jag )?(vet|kan|fattar|förstår|orkar|ids|hinner) (inte|ej|icke)\b/,
  /^(ingen|inget|ingenting) (aning|koll)?/,
  /^(vet ej|idk|dunno|nej|nä|nope|pass|hjälp|svar|svaret|säg svaret|ge mig svaret)\b/,
  /^(vad är svaret|kan du (bara )?säga|kan du svara)/,
];

/** Säger eleven rakt ut att hen inte tänker försöka? */
export function isGivingUp(answer: string): boolean {
  const bare = answer.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?…,;:]+$/g, "");
  return !bare || (GIVING_UP.some((p) => p.test(bare)) && bare.split(" ").length <= 6);
}

/**
 * Är svaret ett riktigt försök? "Vet inte", enstaka ord, upprepade tecken och
 * samma svar en gång till räknas inte: då har eleven inte gjort något arbete
 * som Edda kan bygga vidare på.
 */
export function isRealAttempt(answer: string, previous?: string): boolean {
  const text = answer.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) return false;
  if (previous && text === previous.trim().toLowerCase().replace(/\s+/g, " ")) return false;
  const bare = text.replace(/[.!?…,;:]+$/g, "");
  if (GIVING_UP.some((pattern) => pattern.test(bare)) && bare.split(" ").length <= 6) return false;
  const words = bare.split(" ").filter((w) => /[a-zåäö]/.test(w));
  if (words.length < MIN_ATTEMPT_WORDS) return false;
  // "asdf asdf asdf" och "aaaaaa bbbbb": för få olika ord eller bokstäver
  if (new Set(words).size < Math.min(3, words.length)) return false;
  if (new Set(bare.replace(/[^a-zåäö]/g, "")).size < 5) return false;
  return true;
}

/** Vad eleven nyss gjorde. `seconds` är tiden från att uppgiften visades. */
export type EffortEvent = { kind: "dodge" | "wrong" | "correct"; seconds: number };

export type Mood = "uttrakad" | "uppgiven" | "frustrerad";

/** Svar som kommer så här fort har eleven knappast hunnit tänka igenom. */
const FAST_SECONDS = 6;

/**
 * Hur eleven verkar må, utifrån de senaste händelserna:
 * - uppgiven: två gånger i rad utan att försöka
 * - frustrerad: tre fel i rad, varav minst två mycket snabba (gissningar)
 * - uttråkad: tre rätt i rad, alla mycket snabba
 */
export function moodOf(events: EffortEvent[]): Mood | null {
  const last = events.slice(-3);
  if (last.slice(-2).length === 2 && last.slice(-2).every((e) => e.kind === "dodge")) {
    return "uppgiven";
  }
  if (last.length < 3) return null;
  if (
    last.every((e) => e.kind === "wrong") &&
    last.filter((e) => e.seconds < FAST_SECONDS).length >= 2
  ) {
    return "frustrerad";
  }
  if (last.every((e) => e.kind === "correct" && e.seconds < FAST_SECONDS)) return "uttrakad";
  return null;
}

/** Det minsta steget: eleven pekar ut ett ställe i texten innan hen skriver. */
export const LOCATE_PROMPTS: Record<QuestionCategory, string> = {
  texttyp: "Klicka på en mening i texten som visar vilken sorts text det är.",
  pa_raderna: "Klicka på meningen i texten där svaret står.",
  mellan_raderna: "Klicka på en ledtråd i texten som du bygger din slutsats på.",
  sammanfatta: "Klicka på den mening som säger mest om vad texten handlar om.",
  resonera: "Klicka på en mening i texten som du vill använda som belägg.",
};

/** Så länge behöver eleven minst för att läsa en text, innan hen kan gå vidare. */
export function minReadSeconds(words: number): number {
  // Ungefär tio ord i sekunden är snabbare än någon läser: bara ett skydd mot att klicka förbi
  return Math.min(60, Math.max(3, Math.round(words / 10)));
}

/** Tränarrollen, sagd rakt ut. */
export const COACH_LINE =
  "Jag är din tränare. Jag ger dig inte svaren, för målet är att du klarar det själv. Du bestämmer mycket på vägen, och jag finns här när du vill ha hjälp.";

/** Högst så här många egna frågor till Edda per uppgift. */
export const MAX_QUESTIONS = 3;

// ----------------------------------------------------------------------------
// Strategimedvetenhet: när eleven har kört fast och sedan klarat uppgiften får
// hen säga vad som hjälpte. Edda påminner om det nästa gång det tar stopp.
// ----------------------------------------------------------------------------

export const HELPED = [
  { id: "reread", label: "Läste om stycket", again: "läsa om stycket" },
  { id: "word", label: "Letade efter ett viktigt ord", again: "leta efter ett viktigt ord" },
  { id: "card", label: "Tittade på strategikortet", again: "titta på strategikortet" },
  // Eddas ledtråd är inget eleven kan göra själv, så den påminner hon aldrig om
  { id: "edda", label: "Fick en ledtråd av Edda", again: null },
] as const;

export type HelpId = (typeof HELPED)[number]["id"];
export type Helped = Partial<Record<HelpId, number>>;

/** Det eleven oftast säger har hjälpt, bland sådant som går att göra själv. */
export function bestHelp(helped: Helped): string | null {
  let best: { again: string; count: number } | null = null;
  for (const h of HELPED) {
    const count = helped[h.id] ?? 0;
    if (h.again && count > 0 && (!best || count > best.count)) best = { again: h.again, count };
  }
  return best?.again ?? null;
}

/** Det Edda svarar när eleven har sagt vad som hjälpte. */
export function helpReply(id: HelpId): string {
  return id === "edda"
    ? "Bra att du vet det. Nästa gång kan du prova att läsa om stycket först, innan du tar hjälp."
    : "Bra. Då vet du vad som fungerar för dig.";
}

// ----------------------------------------------------------------------------
// Varför övningen är värd mödan: en kort mening som Edda säger före varje
// uppgift i träningen. Den handlar om vad eleven själv vinner på att anstränga
// sig, inte om provet och inte om vad eleven måste göra.
// ----------------------------------------------------------------------------

const WHY_CHOICE: Record<QuestionCategory, string> = {
  texttyp: "När du ser vad en text vill kan du själv avgöra hur mycket du litar på den.",
  pa_raderna: "Den som hittar snabbt i en text slipper läsa om allt.",
  mellan_raderna: "Det intressanta i en text står ofta mellan raderna. Här tränar du på att se det.",
  sammanfatta: "Den som skiljer viktigt från oviktigt minns mer av det hen läser.",
  resonera: "Ett bra belägg gör att andra lyssnar på det du säger.",
};

/** Varför uppgiften är värd ansträngningen. Tom för uppgifter som inte är träning. */
export function whyWorthIt(task: Task): string {
  switch (task.kind) {
    case "choice":
      return task.click ? WHY_CHOICE.pa_raderna : WHY_CHOICE[task.category];
    case "click":
      return task.conclude
        ? "Kluriga frågor kräver ofta två steg. Här tränar du på att ta dem i tur och ordning."
        : "Den som kan kontrollera ett påstående mot texten blir svår att lura.";
    case "sort":
      return "Den som ser skillnad på fakta och åsikt blir svårare att påverka.";
    case "menu":
      return "Den som själv väljer hur hen tränar får mer ut av det.";
    case "gist":
      return "Den som ser nyckelorden i ett stycke vet vad stycket handlar om.";
    case "drag":
      return "Den som ser både hur en text är byggd och hur den är skriven känner igen texttypen direkt.";
    case "match":
      return "När varje stycke har en rubrik kan du hålla hela texten i huvudet.";
    case "predict":
      return "En gissning ger dig något att läsa efter, och då fastnar mer.";
    case "which":
      return "Den som själv väljer hur hen läser klarar vilken text som helst.";
    case "free":
      if (task.pick) {
        if (task.pick.mode === "core") return "Kärnan är det du har kvar när du har läst klart. Den hittar du bäst själv.";
        return task.pick.kinds
          ? "När du kan peka på var det står kan du visa att du har rätt."
          : "En slutsats du själv har lagt ihop av ledtrådar litar du på.";
      }
      return task.build
        ? "Ett resonemang du har byggt själv kan du stå för."
        : "När du skriver med egna ord märker du vad du faktiskt har förstått.";
    default:
      return "";
  }
}

// ----------------------------------------------------------------------------
// Felmönster: vilket krav eleven oftast missar i en förmåga. Edda tar ett kliv
// fram och påminner om just det före nästa skrivuppgift. När eleven får med
// kravet räknas det ner igen, så att Edda backar när det sitter.
// ----------------------------------------------------------------------------

export type Weak = Partial<Record<QuestionCategory, Record<string, number>>>;

/** Så många gånger ska ett krav ha saknats innan Edda tar upp det. */
export const WEAK_FROM = 2;

/** Uppdaterar felmönstret efter ett bedömt svar. */
export function noteChecks(
  weak: Weak,
  category: QuestionCategory,
  checks: { label: string; met: boolean }[],
): Weak {
  const counts = { ...(weak[category] ?? {}) };
  for (const c of checks) {
    const next = Math.max(0, Math.min(9, (counts[c.label] ?? 0) + (c.met ? -1 : 1)));
    if (next === 0) delete counts[c.label];
    else counts[c.label] = next;
  }
  return { ...weak, [category]: counts };
}

/** Kravet eleven oftast har missat, bland dem som den här uppgiften har. */
export function commonMiss(weak: Weak, category: QuestionCategory, labels: string[]): string | null {
  const counts = weak[category] ?? {};
  let best: string | null = null;
  for (const label of labels) {
    const n = counts[label] ?? 0;
    if (n >= WEAK_FROM && (best === null || n > (counts[best] ?? 0))) best = label;
  }
  return best;
}
