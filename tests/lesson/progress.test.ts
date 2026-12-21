import { describe, expect, it } from "vitest";
import {
  CHOICE_LEVEL,
  EMPTY_MAP,
  MAP_CATEGORIES,
  earnedLevel,
  readyForDiagnos,
  record,
  type ReadingMap,
} from "../../app/lesson/progress";

describe("läskartan", () => {
  it("ger full nivå för ett självständigt svar", () => {
    expect(earnedLevel("inte_an", false)).toBe(0);
    expect(earnedLevel("grundlaggande", false)).toBe(1);
    expect(earnedLevel("utvecklad", false)).toBe(2);
    expect(earnedLevel("valutvecklad", false)).toBe(3);
  });

  it("räknar ett svar med stöd högst som grundläggande", () => {
    expect(earnedLevel("valutvecklad", true)).toBe(1);
    expect(earnedLevel("utvecklad", true)).toBe(1);
    expect(earnedLevel("inte_an", true)).toBe(0);
  });

  it("låter ett flervalssvar bara visa grunden", () => {
    expect(CHOICE_LEVEL).toBe(1);
  });

  it("höjer nivån men sänker den aldrig", () => {
    let map: ReadingMap = record(EMPTY_MAP, "sammanfatta", 2);
    expect(map.sammanfatta).toBe(2);
    map = record(map, "sammanfatta", 1);
    expect(map.sammanfatta).toBe(2);
    map = record(map, "sammanfatta", 3);
    expect(map.sammanfatta).toBe(3);
    expect(map.texttyp).toBe(0);
  });

  it("ändrar inte den ursprungliga kartan", () => {
    record(EMPTY_MAP, "resonera", 3);
    expect(EMPTY_MAP.resonera).toBe(0);
  });

  it("är redo för slutdiagnos först när alla förmågor är minst utvecklade", () => {
    let map = EMPTY_MAP;
    expect(readyForDiagnos(map)).toBe(false);
    for (const c of MAP_CATEGORIES.slice(0, -1)) map = record(map, c, 3);
    expect(readyForDiagnos(map)).toBe(false);
    map = record(map, "resonera", 1);
    expect(readyForDiagnos(map)).toBe(false);
    map = record(map, "resonera", 2);
    expect(readyForDiagnos(map)).toBe(true);
  });
});

import { levelUpMessage } from "../../app/lesson/progress";
import { subSteps } from "../../app/lesson/criteria";
import type { FreeTask } from "../../app/lesson/types";

describe("levelUpMessage (Edda säger till när en förmåga stiger)", () => {
  it("säger vad eleven nu kan, och att det är på egen hand från utvecklad nivå", () => {
    expect(levelUpMessage("resonera", 0)).toBeNull();
    expect(levelUpMessage("resonera", 1)).toContain("grunden");
    expect(levelUpMessage("resonera", 2)).toContain("på egen hand");
    expect(levelUpMessage("sammanfatta", 3)).toContain("sammanfatta");
  });
});

describe("subSteps (uppgiften i mindre steg)", () => {
  const task: FreeTask = {
    kind: "free",
    category: "resonera",
    prompt: "Fråga",
    rubric: "Mål",
    fallbackFeedback: "",
  };

  it("tar bara de krav som saknas, i ordning", () => {
    expect(subSteps(task, [true, false, false]).map((s) => s.label)).toEqual([
      "Belägg ur texten",
      "Orsak och följd",
    ]);
  });

  it("tar alla krav när bedömningen saknas eller har fel längd", () => {
    expect(subSteps(task)).toHaveLength(3);
    expect(subSteps(task, [true])).toHaveLength(3);
  });

  it("gör inget steg av krav som handlar om vad som ska utelämnas", () => {
    const labels = subSteps({ ...task, category: "sammanfatta" }).map((s) => s.label);
    expect(labels).toEqual(["Ämnet", "Huvudpoängerna"]);
  });

  it("ger en fråga även för krav utan egen formulering", () => {
    const [step] = subSteps({ ...task, criteria: ["Något eget", "Annat"] });
    expect(step.ask).toContain("något eget");
  });
});

import { criteriaLabel, LEVEL_LABELS } from "../../app/lesson/progress";

describe("LEVEL_LABELS (nivåorden eleven ser)", () => {
  it("heter bra start, på god väg och du är där!", () => {
    expect([LEVEL_LABELS[1], LEVEL_LABELS[2], LEVEL_LABELS[3]]).toEqual([
      "bra start",
      "på god väg",
      "du är där!",
    ]);
    expect(LEVEL_LABELS[0]).toBe("inte visat än");
  });
});

describe("criteriaLabel (kunskapskravens ord, för läraren)", () => {
  it("kallar resonemang enkelt, utvecklat och välutvecklat", () => {
    expect([1, 2, 3].map((l) => criteriaLabel("resonera", l as 1 | 2 | 3))).toEqual([
      "enkelt",
      "utvecklat",
      "välutvecklat",
    ]);
  });

  it("mäter sammanfattning i säkerhet och läsförståelse som grundläggande, god och mycket god", () => {
    expect(criteriaLabel("sammanfatta", 1)).toBe("viss säkerhet");
    expect(criteriaLabel("sammanfatta", 3)).toBe("mycket god säkerhet");
    expect(criteriaLabel("mellan_raderna", 2)).toBe("god");
    expect(criteriaLabel("texttyp", 0)).toBe("inte visat än");
  });
});
