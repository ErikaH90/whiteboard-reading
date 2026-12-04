import type { FreeTask, QuestionCategory } from "./types";

// ============================================================================
// Bocklistan: de två–tre korta krav som eleven får se efter ett fritextsvar.
// Edda bockar av dem i stället för att skriva en lång kommentar.
// ============================================================================

/** Standardkrav per förmåga. En fråga kan ha egna krav i fältet `criteria`. */
export const DEFAULT_CRITERIA: Record<QuestionCategory, string[]> = {
  texttyp: ["Två drag", "Stöd i texten"],
  pa_raderna: ["Rätt uppgifter ur texten"],
  mellan_raderna: ["En slutsats", "Stöd i texten"],
  sammanfatta: ["Ämnet", "Huvudpoängerna", "Inga detaljer eller åsikter"],
  resonera: ["Påstående", "Belägg ur texten", "Orsak och följd"],
};

export function criteriaFor(task: FreeTask): string[] {
  return task.criteria ?? DEFAULT_CRITERIA[task.category];
}

// ============================================================================
// Delsteg: när eleven har försökt två gånger delar Edda upp uppgiften och tar
// ett krav i taget. Eleven bygger fortfarande svaret själv.
// ============================================================================

export type SubStep = { label: string; ask: string };

/** Frågan Edda ställer för ett krav. Krav utan egen fråga får en allmän. */
const STEP_ASKS: Record<string, string> = {
  "Två drag": "Nämn två saker i texten som visar vilken sorts text det är.",
  "Stöd i texten": "Var i texten ser du det? Skriv av några ord eller berätta.",
  "Rätt uppgifter ur texten": "Leta upp stället i texten. Vad står det där?",
  "En slutsats": "Vad tror du, fast det inte står rakt ut? Svara med en mening.",
  "Ämnet": "Vad handlar texten om? Svara med en mening.",
  "Huvudpoängerna": "Vilka är de två eller tre viktigaste sakerna texten säger?",
  "Påstående": "Vad tycker du? Svara med en mening.",
  "Belägg ur texten": "Vad i texten stöder det du tycker? Skriv av eller berätta.",
  "Orsak och följd": "Varför är det så, och vad leder det till? Börja med ”eftersom”.",
  "Vad skribenten menar": "Vad vill skribenten säga? Svara med en mening.",
};

/** Krav som handlar om vad som ska utelämnas går inte att skriva som ett eget steg. */
const NOT_A_STEP = new Set(["Inga detaljer eller åsikter", "Stryka detaljer"]);

/**
 * Stegen eleven får ta ett i taget: de krav som ännu inte är uppfyllda.
 * Utan bedömning (`checks` saknas eller har fel längd) blir det alla krav.
 */
export function subSteps(task: FreeTask, checks?: boolean[] | null): SubStep[] {
  const labels = criteriaFor(task);
  const known = checks?.length === labels.length;
  return labels
    .filter((label, i) => !(known && checks![i]) && !NOT_A_STEP.has(label))
    .map((label) => ({
      label,
      ask: STEP_ASKS[label] ?? `Ta bara en sak nu: ${label.toLowerCase()}.`,
    }));
}
