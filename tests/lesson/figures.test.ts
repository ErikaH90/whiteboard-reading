import { describe, expect, it } from "vitest";
import { buildSteps } from "../../app/lesson/flow";
import { FIGURES, FIGURE_FOR, figureFor, isNewMission } from "../../app/lesson/figures";
import { MAP_CATEGORIES } from "../../app/lesson/progress";

const steps = buildSteps("sport");

describe("läsfigurerna", () => {
  it("har en figur för varje förmåga, och alla fyra används", () => {
    for (const c of MAP_CATEGORIES) expect(FIGURES[FIGURE_FOR[c]]).toBeDefined();
    expect(new Set(Object.values(FIGURE_FOR)).size).toBe(4);
  });

  it("ger varje figur ett uppdragskort med tre punkter", () => {
    for (const f of Object.values(FIGURES)) {
      expect(f.points).toHaveLength(3);
      expect(f.say).toContain(f.name);
    }
  });

  it("visar figuren i träningen men aldrig där eleven ska arbeta utan stöd", () => {
    for (const s of steps) {
      const figure = figureFor(s);
      if (s.phase === "traning") expect(figure, s.id).not.toBeNull();
      else expect(figure, s.id).toBeNull();
    }
  });

  it("låter eleven läsa samma text med nytt mål i lästeknik-delen", () => {
    const practice = steps.filter((s) => s.part === 2 && s.phase === "traning");
    const figures = practice.map((s) => figureFor(s)?.id);
    expect(figures).toContain("detektiven");
    expect(figures).toContain("pusslaren");
    expect(new Set(practice.map((s) => s.textKey)).size).toBe(1);
  });

  it("räknar ny text eller ny figur som ett nytt uppdrag, men inte samma figur igen", () => {
    const practice = steps.filter((s) => s.part === 2 && s.phase === "traning");
    const index = (i: number) => steps.indexOf(practice[i]);
    expect(isNewMission(practice[0], steps[index(0) - 1])).toBe(true);
    const flags = practice.map((s, i) => isNewMission(s, steps[index(i) - 1]));
    const changes = practice.filter(
      (s, i) => i > 0 && figureFor(s)?.id !== figureFor(practice[i - 1])?.id,
    ).length;
    expect(flags.filter(Boolean)).toHaveLength(1 + changes);
  });
});
