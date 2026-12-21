import type { Phase, QuestionCategory } from "./types";

// ============================================================================
// Läskartan: elevens visade nivå per förmåga.
//
// Tre nivåer som eleven ser som bra start, på god väg och du är där! Bakom
// dem ligger betygsstegen i årskurs 9 (grundläggande, utvecklad och
// välutvecklad). AI-Edda bedömer nivån på varje fritextsvar, och kartan visar
// den högsta nivå eleven har visat i varje förmåga.
// ============================================================================

/** Nivån på ett enskilt svar, som AI-bedömningen anger den. */
export type Quality = "inte_an" | "grundlaggande" | "utvecklad" | "valutvecklad";

/** 0 = inte visat än, 1 = bra start, 2 = på god väg, 3 = du är där! */
export type MapLevel = 0 | 1 | 2 | 3;

export type ReadingMap = Record<QuestionCategory, MapLevel>;

export const MAP_CATEGORIES: QuestionCategory[] = [
  "texttyp",
  "pa_raderna",
  "mellan_raderna",
  "sammanfatta",
  "resonera",
];

/** Korta namn som får plats runt kartan. */
export const MAP_LABELS: Record<QuestionCategory, string> = {
  texttyp: "Texttyp",
  pa_raderna: "På raderna",
  mellan_raderna: "Mellan raderna",
  sammanfatta: "Sammanfatta",
  resonera: "Resonera",
};

/** Nivåorden som eleven ser, på kartan och i Eddas återkoppling. */
export const LEVEL_LABELS: Record<MapLevel, string> = {
  0: "inte visat än",
  1: "bra start",
  2: "på god väg",
  3: "du är där!",
};

/**
 * Nivåerna med kunskapskravens ord i svenska för årskurs 9, för läraren:
 * läsförståelsen är grundläggande, god eller mycket god; eleven sammanfattar
 * med viss, god eller mycket god säkerhet; resonemangen är enkla, utvecklade
 * eller välutvecklade. Eleven ser bara LEVEL_LABELS.
 */
const CRITERIA_WORDS: Record<QuestionCategory, [string, string, string]> = {
  texttyp: ["grundläggande", "god", "mycket god"],
  pa_raderna: ["grundläggande", "god", "mycket god"],
  mellan_raderna: ["grundläggande", "god", "mycket god"],
  sammanfatta: ["viss säkerhet", "god säkerhet", "mycket god säkerhet"],
  resonera: ["enkelt", "utvecklat", "välutvecklat"],
};

/** Nivån med kunskapskravens ord för just den förmågan. Visas bara för läraren. */
export function criteriaLabel(category: QuestionCategory, level: MapLevel): string {
  return level === 0 ? LEVEL_LABELS[0] : CRITERIA_WORDS[category][level - 1];
}

export const EMPTY_MAP: ReadingMap = {
  texttyp: 0,
  pa_raderna: 0,
  mellan_raderna: 0,
  sammanfatta: 0,
  resonera: 0,
};

const QUALITY_LEVEL: Record<Quality, MapLevel> = {
  inte_an: 0,
  grundlaggande: 1,
  utvecklad: 2,
  valutvecklad: 3,
};

export function levelOf(quality: Quality): MapLevel {
  return QUALITY_LEVEL[quality];
}

/**
 * Nivån ett svar ger på kartan. Självständighet väger tungt: ett svar som
 * kom till med ledtråd eller efter ett nytt försök räknas högst som
 * grundläggande, hur bra det än blev.
 */
export function earnedLevel(quality: Quality, supported: boolean): MapLevel {
  const level = levelOf(quality);
  return supported ? (Math.min(level, 1) as MapLevel) : level;
}

/** Faser där elevens svar förs in på kartan. Modelleringens exempel räknas inte. */
export function countsOnMap(phase: Phase): boolean {
  return (
    phase === "traning" || phase === "aterkallning" || phase === "repetition" || phase === "diagnos"
  );
}

/** Ett rätt flervalssvar kan bara visa grunden – det går inte att utveckla. */
export const CHOICE_LEVEL: MapLevel = 1;

/** Kartan visar framsteg: nivån i en förmåga höjs men sänks aldrig. */
export function record(map: ReadingMap, category: QuestionCategory, level: MapLevel): ReadingMap {
  return level > map[category] ? { ...map, [category]: level } : map;
}

/** Grön betyder redo: alla förmågor är minst på god väg. */
export function readyForDiagnos(map: ReadingMap): boolean {
  return MAP_CATEGORIES.every((c) => map[c] >= 2);
}

/** Edda tips när eleven klickar på en del av kartan och inget eget nästa steg finns sparat. */
export function defaultTip(level: MapLevel): string {
  switch (level) {
    case 0:
      return "Här har du inte hunnit visa vad du kan än. Det kommer längre fram.";
    case 1:
      return "Du har grunden. Nästa steg är att visa det i ett eget svar och peka på var i texten du hittar stödet.";
    case 2:
      return "Det här kan du. För att nå längre: var mer exakt och ta med mer än ett stöd ur texten.";
    case 3:
      return "Det här behärskar du. Fortsätt använda det i längre texter.";
  }
}

/** Vad eleven kan när förmågan syns på kartan. Står efter "att" eller "du". */
const CAN_DO: Record<QuestionCategory, string> = {
  texttyp: "känna igen texttypen och visa det med drag ur texten",
  pa_raderna: "hitta det som står i texten",
  mellan_raderna: "dra slutsatser med stöd i texten",
  sammanfatta: "sammanfatta det viktigaste med egna ord",
  resonera: "resonera med stöd i texten",
};

/** Det Edda säger när en förmåga har stigit på kartan. */
export function levelUpMessage(category: QuestionCategory, level: MapLevel): string | null {
  switch (level) {
    case 0:
      return null;
    case 1:
      return `Nytt på kartan: du har visat grunden i att ${CAN_DO[category]}.`;
    case 2:
      return `Nytt på kartan: nu kan du ${CAN_DO[category]} på egen hand.`;
    case 3:
      return `Nytt på kartan: nu kan du ${CAN_DO[category]} säkert, helt själv.`;
  }
}

/**
 * Det eleven redan har visat, sagt i en mening. Edda börjar med det när eleven
 * kommer tillbaka, så att hen möts av vad hen kan och inte av vad som återstår.
 */
export function recapOf(map: ReadingMap): string | null {
  const best = [...MAP_CATEGORIES].sort((a, b) => map[b] - map[a])[0];
  switch (map[best]) {
    case 0:
      return null;
    case 1:
      return `Sist visade du grunden i att ${CAN_DO[best]}.`;
    case 2:
      return `Sist klarade du att ${CAN_DO[best]} på egen hand.`;
    case 3:
      return `Sist klarade du att ${CAN_DO[best]} säkert, helt själv.`;
  }
}
