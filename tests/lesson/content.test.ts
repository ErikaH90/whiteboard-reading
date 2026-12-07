import { describe, expect, it } from "vitest";
import { criteriaFor } from "../../app/lesson/criteria";
import {
  INTERESTS,
  PARTS,
  buildSteps,
  paragraphsFor,
  predictionNote,
  prepareFor,
  sentencesOf,
} from "../../app/lesson/flow";
import { DIAGNOS_TEXT } from "../../app/lesson/content/diagnos";
import type { LessonStep, ReadingText } from "../../app/lesson/types";

// Kvalitetskontroller av lektionsinnehållet. Körs på alla intressen.

const allSteps: LessonStep[] = INTERESTS.flatMap((i) => buildSteps(i.id));
const label = (s: LessonStep) => s.id;

const words = (t: ReadingText, level: 1 | 2 | 3 | 4) =>
  paragraphsFor(t, level).join(" ").split(/\s+/).filter(Boolean).length;

/** Fraser som markeras måste finnas ordagrant i grundtexten (nivå 1). */
const inBaseText = (t: ReadingText | null, phrase: string) =>
  !!t && paragraphsFor(t, 1).some((p) => p.includes(phrase));

describe("flervalsfrågor", () => {
  const choices = allSteps.filter((s) => s.task.kind === "choice");

  it.each(choices.map((s) => [label(s), s] as const))("%s har exakt ett rätt svar", (_, s) => {
    if (s.task.kind !== "choice") return;
    expect(s.task.options.filter((o) => o.isCorrect)).toHaveLength(1);
    const ids = s.task.options.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("markeringar och ledtrådar", () => {
  it.each(allSteps.map((s) => [label(s), s] as const))(
    "%s: alla markerade fraser finns i grundtexten",
    (_, s) => {
      const t = s.task;
      const phrases: string[] = [];
      if (t.kind === "think_aloud") t.thoughts.forEach((th) => th.highlight && phrases.push(th.highlight));
      if ((t.kind === "choice" || t.kind === "free") && t.hint?.highlight) phrases.push(t.hint.highlight);
      for (const p of phrases) expect(inBaseText(s.text, p), `"${p}"`).toBe(true);
    },
  );
});

describe("faser utan stöd", () => {
  const supportFree = allSteps.filter((s) => s.phase === "aterkallning" || s.phase === "diagnos");

  it.each(supportFree.map((s) => [label(s), s] as const))(
    "%s har varken ledtråd eller meningsstartare",
    (_, s) => {
      const t = s.task;
      if (t.kind === "choice") expect(t.hint).toBeUndefined();
      if (t.kind === "free") {
        expect(t.hint).toBeUndefined();
        expect(t.placeholder).toBeUndefined();
      }
    },
  );
});

describe("fritextfrågor", () => {
  const free = allSteps.filter((s) => s.task.kind === "free");

  it.each(free.map((s) => [label(s), s] as const))(
    "%s har bedömningskriterium och reservåterkoppling",
    (_, s) => {
      if (s.task.kind !== "free") return;
      expect(s.task.rubric.length).toBeGreaterThan(30);
      expect(s.task.fallbackFeedback.length).toBeGreaterThan(0);
    },
  );
});

describe("nivåtexter", () => {
  const leveledTexts = [
    ...new Map(
      allSteps.filter((s) => s.leveled && s.text).map((s) => [s.textKey, s.text!]),
    ).values(),
  ];

  it.each(leveledTexts.map((t) => [t.title, t] as const))(
    "%s blir längre för varje nivå",
    (_, t) => {
      expect(t.level2?.length).toBeGreaterThan(0);
      expect(t.level3?.length).toBeGreaterThan(0);
      expect(words(t, 2)).toBeGreaterThan(words(t, 1));
      expect(words(t, 3)).toBeGreaterThan(words(t, 2));
    },
  );
});

describe("progression mot nationella provet", () => {
  it("grundtexterna blir i snitt längre del för del", () => {
    const avg = PARTS.map((p) => {
      const lens = Object.values(p.themes).map((th) => words(th.practiceText, 1));
      return lens.reduce((a, b) => a + b, 0) / lens.length;
    });
    for (let i = 1; i < avg.length; i++) expect(avg[i]).toBeGreaterThan(avg[i - 1]);
  });

  it("diagnostexten är längre än alla träningstexter på högsta nivån", () => {
    const longest = Math.max(
      ...PARTS.flatMap((p) =>
        Object.values(p.themes).flatMap((th) => [
          words(th.practiceText, 4),
          words(th.recallText, 4),
        ]),
      ),
    );
    expect(words(DIAGNOS_TEXT, 1)).toBeGreaterThan(longest);
  });

  it("slutdiagnosen har ungefär samma längd som en sakprosatext på nationella provet", () => {
    expect(words(DIAGNOS_TEXT, 1)).toBeGreaterThan(800);
    expect(words(DIAGNOS_TEXT, 1)).toBeLessThan(1100);
  });

  it("texterna i del 3 och 4 har en fjärde nivå som är tydligt längre", () => {
    for (const p of PARTS.filter((x) => x.part >= 3)) {
      for (const th of Object.values(p.themes)) {
        for (const text of [th.practiceText, th.recallText]) {
          expect(text.level4?.length, text.title).toBeGreaterThan(0);
          expect(words(text, 4), text.title).toBeGreaterThan(words(text, 3) + 60);
        }
      }
    }
  });

  it("underrubrikerna i slutdiagnosen pekar på korta rader", () => {
    for (const [index, kind] of Object.entries(DIAGNOS_TEXT.layout ?? {})) {
      const paragraph = DIAGNOS_TEXT.paragraphs[Number(index)];
      expect(paragraph, index).toBeDefined();
      if (kind === "underrubrik") expect(paragraph.split(" ").length).toBeLessThan(8);
    }
  });
});

describe("modellering: stödord på tavlan", () => {
  it.each(allSteps.filter((s) => s.task.kind === "think_aloud").map((s) => [label(s), s] as const))(
    "%s: varje tanke har ett kort stödord",
    (_, s) => {
      if (s.task.kind !== "think_aloud") return;
      for (const th of s.task.thoughts) {
        expect(th.label.trim().length, th.text).toBeGreaterThan(0);
        expect(th.label.length, th.label).toBeLessThanOrEqual(30);
      }
    },
  );
});

describe("träning: hjälpen kommer utan att eleven ber om den", () => {
  const practice = allSteps.filter((s) => s.phase === "traning");

  it.each(practice.map((s) => [label(s), s] as const))(
    "%s har ledtråd, och fritextfrågor har en omvisning",
    (_, s) => {
      const t = s.task;
      // Rubrikparningen stöttar på sitt eget sätt: Edda markerar ett stycke i taget
      if (t.kind === "match") return;
      if (t.kind !== "choice" && t.kind !== "free") throw new Error("fel uppgiftstyp");
      expect(t.hint?.text.trim().length).toBeGreaterThan(0);
      if (t.kind === "free") {
        expect(t.remodel?.say.trim().length).toBeGreaterThan(0);
        expect(t.remodel?.points.length).toBeGreaterThanOrEqual(2);
        for (const point of t.remodel?.points ?? []) {
          expect(point.label.length, point.label).toBeLessThanOrEqual(34);
          if (point.highlight) expect(inBaseText(s.text, point.highlight), point.highlight).toBe(true);
        }
      }
    },
  );

  it("ger aldrig omvisning i faser utan stöd", () => {
    for (const s of allSteps) {
      if (s.phase === "traning" || s.task.kind !== "free") continue;
      expect(s.task.remodel, s.id).toBeUndefined();
    }
  });
});

describe("bocklistan", () => {
  const free = allSteps.filter((s) => s.task.kind === "free");

  it.each(free.map((s) => [label(s), s] as const))("%s har en till tre korta krav", (_, s) => {
    if (s.task.kind !== "free") return;
    const criteria = criteriaFor(s.task);
    expect(criteria.length).toBeGreaterThanOrEqual(1);
    expect(criteria.length).toBeLessThanOrEqual(3);
    for (const c of criteria) expect(c.length, c).toBeLessThanOrEqual(30);
  });
});

describe("lekfulla övningar i träningen", () => {
  const practice = allSteps.filter((s) => s.phase === "traning");

  it("låter eleven klicka fram svaret i texten när frågan gäller det som står på raderna", () => {
    const clicks = practice.filter((s) => s.task.kind === "choice" && s.task.click);
    expect(clicks.length).toBeGreaterThanOrEqual(3);
    for (const s of clicks) {
      if (s.task.kind !== "choice") continue;
      expect(s.task.category).toBe("pa_raderna");
      const target = s.task.hint?.highlight;
      expect(target, s.id).toBeTruthy();
      // Svaret ska stå i exakt en mening, annars går det inte att klicka rätt
      const hits = paragraphsFor(s.text!, 1)
        .flatMap(sentencesOf)
        .filter((sentence) => sentence.includes(target!));
      expect(hits, s.id).toHaveLength(1);
      expect(s.task.prompt).not.toMatch(/\b[ABC]\b/);
      expect(s.task.incorrectFeedback).not.toContain("Rätt svar är");
    }
  });

  it("har en rubrik per stycke i grundtexten i rubrikparningen, före sammanfattningen", () => {
    const matches = practice.filter((s) => s.task.kind === "match");
    expect(matches).toHaveLength(INTERESTS.length);
    for (const s of matches) {
      if (s.task.kind !== "match") continue;
      expect(s.task.headings).toHaveLength(s.text!.paragraphs.length);
      expect(new Set(s.task.headings).size).toBe(s.task.headings.length);
      const steps = allSteps.filter((x) => x.textKey === s.textKey);
      expect(steps[0].id).toBe(s.id);
      expect(steps.some((x) => x.task.kind === "free")).toBe(true);
    }
  });

  it("delar stycken i hela meningar utan att tappa text", () => {
    const p = "Elin var tretton år. – Jag älskade det, säger hon. Vad hände sedan?";
    expect(sentencesOf(p)).toHaveLength(3);
    expect(sentencesOf(p).join("")).toBe(p);
  });
});

describe("innan du läser", () => {
  const practiceTexts = [
    ...new Map(
      allSteps.filter((s) => s.phase === "traning" && s.text).map((s) => [s.textKey, s.text!]),
    ).values(),
  ];

  it.each(practiceTexts.map((t) => [t.title, t] as const))(
    "%s har ett stopp före läsningen på de lägre nivåerna",
    (_, t) => {
      const prep = prepareFor(t, 1);
      expect(prep).not.toBeNull();
      expect(prep!.right).toBeGreaterThanOrEqual(0);
      expect(prep!.right).toBeLessThan(prep!.options.length);
      expect(prepareFor(t, 3)).toBeNull();
    },
  );

  it("förbereder bara uttryck som faktiskt står i grundtexten", () => {
    for (const t of practiceTexts) {
      for (const e of t.expressions ?? []) {
        const inTitle = t.title.includes(e.phrase);
        expect(inTitle || inBaseText(t, e.phrase), `${t.title}: ${e.phrase}`).toBe(true);
      }
    }
  });

  it("använder både förutspå och ord och bildspråk", () => {
    const kinds = new Set(practiceTexts.map((t) => prepareFor(t, 1)?.kind));
    expect(kinds).toEqual(new Set(["predict", "words"]));
    expect(practiceTexts.some((t) => (t.expressions ?? []).length > 0)).toBe(true);
  });

  it("säger efter läsningen om gissningen stämde", () => {
    const t = practiceTexts.find((x) => x.predict)!;
    expect(predictionNote(t, t.predict!.right)).toContain("rätt");
    const wrong = (t.predict!.right + 1) % t.predict!.options.length;
    expect(predictionNote(t, wrong)).toContain(t.predict!.options[wrong]);
    expect(predictionNote(t, undefined)).toBeNull();
  });
});

describe("röd tråd inom kapitlet", () => {
  it.each(INTERESTS.map((i) => [i.id] as const))("%s: Edda knyter ihop texterna i varje del", (interest) => {
    const steps = buildSteps(interest);
    for (const part of [1, 2, 3, 4]) {
      const texts = [
        ...new Map(
          steps
            .filter((s) => s.part === part && s.text && (s.phase === "traning" || s.phase === "aterkallning"))
            .map((s) => [s.textKey, s]),
        ).values(),
      ];
      expect(texts.length, `del ${part}`).toBe(2);
      for (const first of texts) {
        // Bron står på textens första steg, är en eller två korta meningar och nämner ämnet
        const firstStep = steps.find((s) => s.textKey === first.textKey)!;
        expect(firstStep.bridge, firstStep.id).toBeTruthy();
        expect(firstStep.bridge!.split(" ").length).toBeLessThanOrEqual(30);
      }
    }
  });

  it("avslöjar inte texttypen i bron till återkallningen i del 1", () => {
    for (const p of PARTS.filter((x) => x.part === 1)) {
      for (const th of Object.values(p.themes)) {
        expect(th.thread.recall).not.toMatch(/nyhet|debatt|insändare|faktatext|artikel/i);
      }
    }
  });
});

describe("visa dragen genom att klicka (del 1)", () => {
  const picks = allSteps.filter((s) => s.task.kind === "free" && s.task.pick);

  it("gäller frågan om två drag i träningen, för alla tre intressena", () => {
    expect(picks).toHaveLength(INTERESTS.length);
    for (const s of picks) {
      expect(s.phase).toBe("traning");
      expect(s.part).toBe(1);
    }
  });

  it.each(picks.map((s) => [label(s), s] as const))("%s: varje drag står i en egen mening i grundtexten", (_, s) => {
    if (s.task.kind !== "free" || !s.task.pick) return;
    const pick = s.task.pick;
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    expect(pick.items.length).toBeGreaterThanOrEqual(pick.need);
    const hit = new Set<string>();
    for (const item of pick.items) {
      const found = sentences.filter((sentence) => sentence.includes(item.phrase));
      expect(found, item.phrase).toHaveLength(1);
      expect(hit.has(found[0]), item.phrase).toBe(false);
      hit.add(found[0]);
      expect(pick.kinds, item.kind).toContain(item.kind);
    }
    // Det finns alltid minst ett namn att välja bort
    expect(new Set(pick.items.map((i) => i.kind)).size).toBeLessThan(pick.kinds.length);
    expect(pick.prompt).toMatch(/Klicka/);
  });
});
