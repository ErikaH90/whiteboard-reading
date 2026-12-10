import { describe, expect, it } from "vitest";
import { buildSteps } from "../../app/lesson/flow";
import {
  FIGURES,
  FIGURES_INTRO,
  STRATEGY,
  FIGURE_FOR,
  FIGURE_ORDER,
  figureFor,
  isNewMission,
} from "../../app/lesson/figures";
import { MAP_CATEGORIES } from "../../app/lesson/progress";

const steps = buildSteps("sport");

describe("läsfigurerna", () => {
  it("har en figur för varje förmåga, och alla fyra används", () => {
    for (const c of MAP_CATEGORIES) expect(FIGURES[FIGURE_FOR[c]]).toBeDefined();
    expect(new Set(Object.values(FIGURE_FOR)).size).toBe(4);
  });

  it("presenterar varje figur med några få ord och en muntlig påminnelse", () => {
    for (const f of Object.values(FIGURES)) {
      expect(f.short.split(" ").length).toBeLessThanOrEqual(7);
      expect(f.say).toContain(f.name);
      expect(FIGURES_INTRO).toContain(f.name);
      // Edda motiverar träningen med vad som väntar på nationella provet
      expect(f.why).toContain("nationella provet");
    }
    expect(FIGURE_ORDER).toHaveLength(4);
  });

  it("visar figuren i träningen men aldrig där eleven ska arbeta utan stöd", () => {
    for (const s of steps) {
      const figure = figureFor(s);
      // När eleven själv ska avgöra vilken läsare som behövs får ingen figur visa vägen
      if (s.task.kind === "which" || s.task.kind === "menu" || s.hook || s.short) expect(figure, s.id).toBeNull();
      else if (s.phase === "traning") expect(figure, s.id).not.toBeNull();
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
    const practice = steps.filter((s) => s.part === 2 && s.phase === "traning" && figureFor(s));
    const index = (i: number) => steps.indexOf(practice[i]);
    expect(isNewMission(practice[0], steps[index(0) - 1])).toBe(true);
    const flags = practice.map((s, i) => isNewMission(s, steps[index(i) - 1]));
    const changes = practice.filter(
      (s, i) => i > 0 && figureFor(s)?.id !== figureFor(practice[i - 1])?.id,
    ).length;
    expect(flags.filter(Boolean)).toHaveLength(1 + changes);
  });
});

describe("strategikortet", () => {
  it("har tre till fem korta stödord per förmåga", () => {
    for (const steps of Object.values(STRATEGY)) {
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(steps.length).toBeLessThanOrEqual(5);
      for (const s of steps) expect(s.split(" ").length, s).toBeLessThanOrEqual(7);
    }
  });
});
