import type { LessonStep, QuestionCategory } from "./types";

// ============================================================================
// Läsfigurerna gör det abstrakta konkret: fyra sätt att läsa samma text,
// utifrån kursplanen i svenska för årskurs 9. Figuren säger vilket mål
// eleven läser med just nu.
// ============================================================================

export type FigureId = "detektiven" | "pusslaren" | "analytikern" | "journalisten";

export type Figure = {
  id: FigureId;
  name: string;
  image: string;
  /** Läsmålet i två–tre ord. */
  goal: string;
  /** Frågan figuren ställer till texten. */
  question: string;
  /** Det Edda säger när eleven får uppdraget: en muntlig påminnelse om vad figuren gör. */
  say: string;
  /** Vad figuren gör, i några få ord. Visas när figurerna presenteras vid starten. */
  short: string;
  /** Varför eleven tränar det: vad som väntar på nationella provet. Sägs av Edda. */
  why: string;
};

export const FIGURES: Record<FigureId, Figure> = {
  detektiven: {
    id: "detektiven",
    name: "Detektiven",
    image: "/figurer/detektiven.png",
    goal: "Hitta information",
    question: "Vad står det rakt ut i texten?",
    say: "Nu läser du som Detektiven. Leta efter det som står rakt ut i texten.",
    short: "hittar det som står rakt ut",
    why: "På nationella provet finns frågor där svaret står rakt ut i texten. De poängen ska du inte tappa.",
  },
  pusslaren: {
    id: "pusslaren",
    name: "Pusslaren",
    image: "/figurer/pusslaren.png",
    goal: "Dra slutsatser",
    question: "Vad kan jag förstå av ledtrådarna?",
    say: "Nu läser du som Pusslaren. Samma text, nytt mål: lägg ihop ledtrådarna och förstå det som inte står rakt ut.",
    short: "lägger ihop ledtrådar",
    why: "På nationella provet står svaret ofta inte rakt ut. Då måste du lägga ihop ledtrådar, precis som nu.",
  },
  analytikern: {
    id: "analytikern",
    name: "Analytikern",
    image: "/figurer/analytikern.png",
    goal: "Sammanföra och tolka",
    question: "Vad betyder det när jag ser helheten?",
    say: "Nu läser du som Analytikern. Knyt ihop det som står på olika ställen i texten och se helheten.",
    short: "ser helheten",
    why: "På nationella provet ska du kunna se helheten i en lång text och resonera om den. Det tränar du nu.",
  },
  journalisten: {
    id: "journalisten",
    name: "Journalisten",
    image: "/figurer/journalisten.png",
    goal: "Granska och värdera",
    question: "Hur är texten skriven, och varför?",
    say: "Nu läser du som Journalisten. Granska vem som har skrivit texten och vad den vill.",
    short: "granskar vem som skriver, och varför",
    why: "På nationella provet får du frågor om varför en text är skriven som den är. Därför tränar du på att se vad texten vill.",
  },
};

/** Ordningen figurerna presenteras i: från det som står rakt ut till att granska hela texten. */
export const FIGURE_ORDER: FigureId[] = ["detektiven", "pusslaren", "analytikern", "journalisten"];

/** Det Edda säger när hon presenterar figurerna vid starten. */
export const FIGURES_INTRO = `Du kommer att läsa på fyra sätt. ${FIGURE_ORDER.map(
  (id) => `${FIGURES[id].name} ${FIGURES[id].short}.`,
).join(" ")} När du ser en av dem vet du vad du ska leta efter. Klicka på figuren om du vill se hur den läser.`;

/**
 * Strategikortet: hur man gör, i några stödord. Eleven öppnar det genom att
 * klicka på figuren under träningen. Det säger aldrig vad svaret är.
 */
export const STRATEGY: Record<QuestionCategory, string[]> = {
  texttyp: ["Vem skriver, och till vem?", "Vad vill texten?", "Vilka drag visar det?"],
  pa_raderna: ["Vad frågar frågan efter?", "Sökläs efter ordet eller siffran", "Svaret står rakt ut"],
  mellan_raderna: ["Leta efter ledtrådar", "Lägg ihop dem", "Dra en slutsats som texten stöder"],
  sammanfatta: ["Ämnet", "Det viktigaste i varje stycke", "Stryk exempel och detaljer", "Egna ord, inga egna åsikter"],
  resonera: [
    "Påstående",
    "Belägg ur texten",
    "Förklara: eftersom, vilket leder till",
    "Andra sidan: samtidigt",
    "Ett större sammanhang",
  ],
};

/** Vilken figur som läser i varje förmåga. */
export const FIGURE_FOR: Record<QuestionCategory, FigureId> = {
  texttyp: "journalisten",
  pa_raderna: "detektiven",
  mellan_raderna: "pusslaren",
  sammanfatta: "analytikern",
  resonera: "analytikern",
};

/**
 * Figuren för ett steg. Bara i träningen: i återkallning och slutdiagnos ska
 * eleven själv välja hur texten ska läsas, så där får ingen figur visa vägen.
 */
export function figureFor(step: LessonStep | undefined): Figure | null {
  // Kroken kommer före allt annat: figurerna presenteras först när de behövs
  if (!step || step.phase !== "traning" || step.hook || step.short) return null;
  if (!("category" in step.task) || step.task.kind === "think_aloud") return null;
  return FIGURES[FIGURE_FOR[step.task.category]];
}

/** Ett nytt uppdrag börjar när texten är ny eller när figuren byts på samma text. */
export function isNewMission(step: LessonStep, previous: LessonStep | undefined): boolean {
  const figure = figureFor(step);
  if (!figure) return false;
  return previous?.textKey !== step.textKey || figureFor(previous)?.id !== figure.id;
}
