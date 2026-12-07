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
  /** Det Edda säger när eleven får uppdraget. */
  say: string;
  /** Uppdragskortet: vad figuren gör. */
  points: string[];
};

export const FIGURES: Record<FigureId, Figure> = {
  detektiven: {
    id: "detektiven",
    name: "Detektiven",
    image: "/figurer/detektiven.png",
    goal: "Hitta information",
    question: "Vad står det rakt ut i texten?",
    say: "Nu läser du som Detektiven. Leta efter det som står rakt ut i texten.",
    points: [
      "Hittar fakta, siffror och namn som står utskrivna.",
      "Läser runt omkring ordet för att få rätt sammanhang.",
      "Sorterar bort detaljer som liknar svaret men är fel.",
    ],
  },
  pusslaren: {
    id: "pusslaren",
    name: "Pusslaren",
    image: "/figurer/pusslaren.png",
    goal: "Dra slutsatser",
    question: "Vad kan jag förstå av ledtrådarna?",
    say: "Nu läser du som Pusslaren. Samma text, nytt mål: lägg ihop ledtrådarna och förstå det som inte står rakt ut.",
    points: [
      "Läser mellan raderna och ser vad texten antyder.",
      "Drar slutsatser om känslor, motiv och orsaker.",
      "Visar vilka ledtrådar i texten slutsatsen bygger på.",
    ],
  },
  analytikern: {
    id: "analytikern",
    name: "Analytikern",
    image: "/figurer/analytikern.png",
    goal: "Sammanföra och tolka",
    question: "Vad betyder det när jag ser helheten?",
    say: "Nu läser du som Analytikern. Knyt ihop det som står på olika ställen i texten och se helheten.",
    points: [
      "Knyter ihop information från olika delar av texten.",
      "Upptäcker motstridiga perspektiv och underliggande mönster.",
      "Stöder alltid sin tolkning med flera konkreta textbelägg.",
    ],
  },
  journalisten: {
    id: "journalisten",
    name: "Journalisten",
    image: "/figurer/journalisten.png",
    goal: "Granska och värdera",
    question: "Hur är texten skriven, och varför?",
    say: "Nu läser du som Journalisten. Granska vem som har skrivit texten och vad den vill.",
    points: [
      "Granskar vem som står bakom texten och i vilket sammanhang.",
      "Avgör om texten vill informera eller påverka.",
      "Visar det med drag ur texten, som ordval och uppbyggnad.",
    ],
  },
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
  if (!step || step.phase !== "traning") return null;
  if (step.task.kind !== "choice" && step.task.kind !== "free" && step.task.kind !== "match") {
    return null;
  }
  return FIGURES[FIGURE_FOR[step.task.category]];
}

/** Ett nytt uppdrag börjar när texten är ny eller när figuren byts på samma text. */
export function isNewMission(step: LessonStep, previous: LessonStep | undefined): boolean {
  const figure = figureFor(step);
  if (!figure) return false;
  return previous?.textKey !== step.textKey || figureFor(previous)?.id !== figure.id;
}
