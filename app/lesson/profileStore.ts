import { START_PROFILE, type LearnerProfile, type Outcome } from "./flow";
import { EMPTY_MAP, MAP_CATEGORIES, type MapLevel, type ReadingMap } from "./progress";
import { HELPED, type Helped, type Weak } from "./effort";
import { READING_LOG } from "./content/logg";
import type { Interest, Level, QuestionCategory } from "./types";

// ============================================================================
// Lärprofilen sparas i elevens webbläsare, så att Edda minns var eleven är
// nästa gång. Ingenting skickas till någon server.
// ============================================================================

export const PROFILE_KEY = "larprofil";

export type SavedProfile = {
  interest: Interest | null;
  /** Textnivå och svit per förmåga. */
  levels: LearnerProfile;
  /** Läskartan: högsta visade nivå per förmåga. */
  map: ReadingMap;
  /** Senaste utfallet per förmåga. */
  lastOutcomes: Partial<Record<QuestionCategory, Outcome>>;
  /** Antal ord i den längsta text eleven har klarat en uppgift på. */
  longestText: number;
  /** Vad eleven själv har sagt hjälper när det tar stopp, och hur många gånger. */
  helped: Helped;
  /** Felmönster: hur ofta varje krav har saknats, per förmåga. */
  weak: Weak;
  /** Läsloggen: elevens svar på frågorna om hur hen själv läser, per fråga. */
  log: Record<string, string>;
  /** Var eleven var i lektionen sist, så att hen kan fortsätta där. */
  resume: { stepId: string; part: number } | null;
  /** När eleven senast var i lektionen, i millisekunder. Styr frågorna från förra gången. */
  lastSeen: number;
};

export const EMPTY_PROFILE: SavedProfile = {
  interest: null,
  levels: START_PROFILE,
  map: EMPTY_MAP,
  lastOutcomes: {},
  longestText: 0,
  helped: {},
  weak: {},
  log: {},
  resume: null,
  lastSeen: 0,
};

const INTERESTS: Interest[] = ["sport", "gaming", "natur", "musik"];
const OUTCOMES: Outcome[] = ["correct", "correct_with_support", "wrong"];

function int(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max
    ? value
    : fallback;
}

/** Läser en sparad profil. Det som saknas eller är trasigt ersätts med startvärden. */
export function parseProfile(raw: string | null | undefined): SavedProfile {
  if (!raw) return EMPTY_PROFILE;
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return EMPTY_PROFILE;
    data = parsed as Record<string, unknown>;
  } catch {
    return EMPTY_PROFILE;
  }
  const levelsIn = (data.levels ?? {}) as Record<string, { level?: unknown; streak?: unknown }>;
  const mapIn = (data.map ?? {}) as Record<string, unknown>;
  const lastIn = (data.lastOutcomes ?? {}) as Record<string, unknown>;
  const levels = { ...START_PROFILE };
  const map = { ...EMPTY_MAP };
  const lastOutcomes: SavedProfile["lastOutcomes"] = {};
  for (const c of MAP_CATEGORIES) {
    levels[c] = {
      level: int(levelsIn[c]?.level, 1, 4, 1) as Level,
      streak: int(levelsIn[c]?.streak, 0, 1, 0),
    };
    map[c] = int(mapIn[c], 0, 3, 0) as MapLevel;
    const last = lastIn[c];
    if (OUTCOMES.includes(last as Outcome)) lastOutcomes[c] = last as Outcome;
  }
  const helpedIn = (data.helped ?? {}) as Record<string, unknown>;
  const helped: Helped = {};
  for (const h of HELPED) {
    const count = int(helpedIn[h.id], 1, 999, 0);
    if (count > 0) helped[h.id] = count;
  }
  const weakIn = (data.weak ?? {}) as Record<string, unknown>;
  const weak: Weak = {};
  for (const c of MAP_CATEGORIES) {
    const row = weakIn[c];
    if (!row || typeof row !== "object") continue;
    const counts: Record<string, number> = {};
    for (const [label, n] of Object.entries(row as Record<string, unknown>).slice(0, 8)) {
      const count = int(n, 1, 9, 0);
      if (count > 0 && label.length <= 40) counts[label] = count;
    }
    if (Object.keys(counts).length > 0) weak[c] = counts;
  }
  // Läsloggen: bara svar som finns bland alternativen sparas
  const logIn = (data.log ?? {}) as Record<string, unknown>;
  const log: Record<string, string> = {};
  for (const question of READING_LOG.questions) {
    const answer = logIn[question.id];
    if (question.options.some((o) => o.text === answer)) log[question.id] = answer as string;
  }
  const resumeIn = data.resume as { stepId?: unknown; part?: unknown } | null | undefined;
  const resume =
    resumeIn && typeof resumeIn.stepId === "string" && /^[a-z0-9_]{1,60}$/.test(resumeIn.stepId)
      ? { stepId: resumeIn.stepId, part: int(resumeIn.part, 0, 5, 0) }
      : null;
  return {
    interest: INTERESTS.includes(data.interest as Interest) ? (data.interest as Interest) : null,
    levels,
    map,
    lastOutcomes,
    longestText: int(data.longestText, 0, 100_000, 0),
    helped,
    weak,
    log,
    resume,
    lastSeen: int(data.lastSeen, 0, 9_999_999_999_999, 0),
  };
}

/** Har eleven hunnit visa något som är värt att minnas? */
export function hasProgress(profile: SavedProfile): boolean {
  return (
    profile.longestText > 0 ||
    MAP_CATEGORIES.some((c) => profile.map[c] > 0 || profile.levels[c].level > 1)
  );
}

export function loadProfile(): SavedProfile {
  try {
    return parseProfile(window.localStorage.getItem(PROFILE_KEY));
  } catch {
    return EMPTY_PROFILE;
  }
}

export function saveProfile(profile: SavedProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Privat läge eller full lagring: lektionen fungerar ändå, men minns inte
  }
}

export function clearProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Inget att göra
  }
}

/** Hur länge sedan eleven var här sist, i millisekunder. Noll om det är första gången. */
export function pauseSince(lastSeen: number): number {
  return lastSeen > 0 ? Math.max(0, Date.now() - lastSeen) : 0;
}
