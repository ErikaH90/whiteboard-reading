import { STRATEGY } from "../../app/lesson/figures";
import { describe, expect, it } from "vitest";
import { criteriaFor } from "../../app/lesson/criteria";
import {
  INTERESTS,
  PARTS,
  returnSteps,
  shuffled,
  bonusSteps,
  resumeIndex,
  swapWithNext,
  taskName,
  readPart,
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

const partCategoriesOf = (part: number, interest: (typeof INTERESTS)[number]["id"]) =>
  PARTS.find((p) => p.part === part)!.themes[interest].practice.flatMap((t) => ("category" in t ? [t.category] : []));

describe("faser utan stöd", () => {
  const supportFree = allSteps.filter(
    (s) => s.phase === "aterkallning" || s.phase === "diagnos" || s.phase === "repetition",
  );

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
      // Klick- och sorteringsuppgifterna svarar direkt när eleven klickar fel
      if (t.kind === "click" || t.kind === "sort" || t.kind === "drag" || t.kind === "gist" || t.kind === "menu") return;
      // En gissning om fortsättningen kan inte vara fel och behöver ingen ledtråd
      if (t.kind === "predict") return;
      // Här väljer eleven lässätt och svarar inte på frågan
      if (t.kind === "which") return;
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
      // Rubrikparningen kommer direkt efter stoppet mitt i texten
      expect(steps.find((x) => !x.id.endsWith("_stopp"))?.id).toBe(s.id);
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
      // Kroken är några få rader och visas direkt, utan förberedelse
      allSteps.filter((s) => s.phase === "traning" && s.text && !s.hook && !s.short).map((s) => [s.textKey, s.text!]),
    ).values(),
  ];

  it.each(practiceTexts.map((t) => [t.title, t] as const))(
    "%s har ett stopp före läsningen på de lägre nivåerna",
    (_, t) => {
      const stops = [0, 1, 2].flatMap((at) => prepareFor(t, 1, at) ?? []);
      expect(stops.length).toBeGreaterThan(0);
      for (const prep of stops) {
        if (prep.kind !== "predict" && prep.kind !== "words") continue;
        expect(prep.right).toBeGreaterThanOrEqual(0);
        expect(prep.right).toBeLessThan(prep.options.length);
      }
      // Stödet tonas bort. Kvar finns bara frågan eleven väljer själv.
      const later = prepareFor(t, 3);
      expect(later === null || later.kind === "ask").toBe(true);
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
    const kinds = new Set(
      practiceTexts.flatMap((t) => [0, 1, 2].map((at) => prepareFor(t, 1, at)?.kind)),
    );
    expect(kinds.has("predict")).toBe(true);
    expect(kinds.has("words")).toBe(true);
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
            .filter((s) => s.part === part && s.text && !s.short && (s.phase === "traning" || s.phase === "aterkallning"))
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

describe("svara genom att klicka i texten i stället för att skriva", () => {
  const picks = allSteps.filter((s) => s.task.kind === "free" && s.task.pick);
  const pickOf = (s: (typeof picks)[number]) => (s.task.kind === "free" ? s.task.pick! : undefined)!;

  it("gäller skrivuppgiften i träningen i del 1, 2 och 3, för alla tre intressena", () => {
    for (const part of [1, 2, 3]) {
      expect(picks.filter((s) => s.part === part)).toHaveLength(INTERESTS.length);
    }
    for (const s of picks) expect(s.phase).toBe("traning");
  });

  it("del 1 namnger dragen, del 2 är ledtrådspussel och del 3 hittar kärnan", () => {
    for (const s of picks) {
      const pick = pickOf(s);
      expect(!!pick.kinds, s.id).toBe(s.part === 1);
      expect(pick.mode === "core", s.id).toBe(s.part === 3);
      if (s.part !== 1) expect(pick.done?.say.trim().length, s.id).toBeGreaterThan(0);
    }
  });

  it.each(picks.map((s) => [label(s), s] as const))("%s: varje träff står i en egen mening i grundtexten", (_, s) => {
    const pick = pickOf(s);
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    const hit = new Set<string>();
    for (const item of pick.items) {
      const found = sentences.filter((sentence) => sentence.includes(item.phrase));
      expect(found, item.phrase).toHaveLength(1);
      expect(hit.has(found[0]), item.phrase).toBe(false);
      hit.add(found[0]);
      if (pick.kinds) expect(pick.kinds, item.kind).toContain(item.kind);
    }
    const kinds = new Set(pick.items.map((i) => i.kind));
    if (pick.kinds) {
      expect(pick.items.length).toBeGreaterThanOrEqual(pick.need);
      // Det finns alltid minst ett namn att välja bort
      expect(kinds.size).toBeLessThan(pick.kinds.length);
    } else {
      // Varje sorts ledtråd räknas en gång, så det måste finnas tillräckligt många sorter
      expect(kinds.size).toBeGreaterThanOrEqual(pick.need);
      // Det går att klicka fel: minst en mening i grundtexten räknas inte
      expect(hit.size).toBeLessThan(sentences.length);
    }
    expect(pick.prompt).toMatch(/Klicka/);
  });

  it("hitta kärnan kräver en mening ur varje stycke", () => {
    for (const s of picks.filter((x) => x.part === 3)) {
      const pick = pickOf(s);
      expect(pick.need).toBe(s.text!.paragraphs.length);
      const perKind = new Map<string, Set<number>>();
      for (const item of pick.items) {
        const at = s.text!.paragraphs.findIndex((p) => p.includes(item.phrase));
        perKind.set(item.kind, (perKind.get(item.kind) ?? new Set()).add(at));
      }
      // En sort hör till ett stycke, utom när ämnet och första poängen delar stycke
      expect(perKind.size).toBe(pick.need);
    }
  });

  it("ersätter aldrig skrivandet i faser utan stöd", () => {
    for (const s of allSteps) {
      if (s.phase === "traning" || s.task.kind !== "free") continue;
      expect(s.task.pick, s.id).toBeUndefined();
    }
  });
});

describe("träningen prövar samma förmåga på flera sätt", () => {
  const practice = allSteps.filter((s) => s.phase === "traning" && !s.extra);
  const form = (s: (typeof practice)[number]) => {
    const t = s.task;
    if (t.kind === "choice") return t.click ? "klicka svaret" : "flerval";
    if (t.kind === "free") return t.pick ? "klicka i texten" : t.build ? "bygg och skriv" : "skriv";
    return t.kind;
  };

  it("har minst tre olika arbetssätt per del och intresse", () => {
    for (const { id: interest } of INTERESTS) {
      for (const part of [1, 2, 3, 4]) {
        const forms = new Set(
          practice.filter((s) => s.part === part && s.id.includes(`_${interest}_`)).map(form),
        );
        expect(forms.size, `del ${part} ${interest}: ${[...forms].join(", ")}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("låter skrivuppgifternas id ligga fast när nya övningar läggs till", () => {
    for (const s of practice) {
      if (s.task.kind === "click") expect(s.id).toMatch(/_(edda|kombo|fraga|oklart|stopp|granska|forsvara|motivera|kronika|recension|berattelse)$/);
      if (s.task.kind === "sort") expect(s.id).toMatch(/_sortera$/);
    }
    expect(new Set(practice.map((s) => s.id)).size).toBe(practice.length);
  });

  const clicks = practice.filter((s) => s.task.kind === "click" && s.id.endsWith("_edda"));
  it("har Edda har fel i del 2, 3 och 4", () => {
    for (const part of [2, 3, 4]) {
      expect(clicks.filter((s) => s.part === part)).toHaveLength(INTERESTS.length);
    }
  });

  it.each(clicks.map((s) => [label(s), s] as const))("%s: beviset står i grundtexten och går att missa", (_, s) => {
    if (s.task.kind !== "click") return;
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    const hit = new Set<string>();
    for (const item of s.task.items) {
      const found = sentences.filter((sentence) => sentence.includes(item.phrase));
      expect(found, item.phrase).toHaveLength(1);
      hit.add(found[0]);
    }
    expect(hit.size).toBeLessThan(sentences.length);
    expect(s.task.prompt).toMatch(/Klicka/);
    expect(s.task.say).toMatch(/jag har fel/);
  });

  const sorts = practice.filter((s) => s.task.kind === "sort");
  it("har en sortering i del 1 för varje intresse", () => {
    expect(sorts).toHaveLength(INTERESTS.length);
    for (const s of sorts) expect(s.part).toBe(1);
  });

  it.each(sorts.map((s) => [label(s), s] as const))("%s: varje mening står en gång i grundtexten", (_, s) => {
    if (s.task.kind !== "sort") return;
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    expect(s.task.items.length).toBeGreaterThanOrEqual(3);
    const hit = new Set<string>();
    for (const item of s.task.items) {
      const found = sentences.filter((sentence) => sentence.includes(item.phrase));
      expect(found, item.phrase).toHaveLength(1);
      expect(hit.has(found[0]), item.phrase).toBe(false);
      hit.add(found[0]);
    }
    expect(new Set(s.task.piles).size).toBe(2);
  });

  const builds = practice.filter((s) => s.task.kind === "free" && s.task.build);
  it("bygger resonemanget före skrivandet i del 4, för varje intresse", () => {
    expect(builds).toHaveLength(INTERESTS.length);
    for (const s of builds) expect(s.part).toBe(4);
  });

  it.each(builds.map((s) => [label(s), s] as const))("%s: två sidor med belägg i texten och en förklaring som håller", (_, s) => {
    if (s.task.kind !== "free" || !s.task.build) return;
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    expect(s.task.build.sides).toHaveLength(2);
    for (const side of s.task.build.sides) {
      expect(side.claim.length).toBeLessThanOrEqual(34);
      expect(side.evidence.length).toBeGreaterThanOrEqual(2);
      for (const phrase of side.evidence) {
        expect(sentences.some((sentence) => sentence.includes(phrase)), phrase).toBe(true);
      }
      const right = side.explain.filter((e) => e.right);
      expect(right).toHaveLength(1);
      expect(right[0].text).toMatch(/eftersom/i);
      for (const wrong of side.explain.filter((e) => !e.right)) expect(wrong.text).not.toMatch(/eftersom/i);
    }
  });

  it("bygger aldrig resonemanget åt eleven i faser utan stöd", () => {
    for (const s of allSteps) {
      if (s.phase === "traning" || s.task.kind !== "free") continue;
      expect(s.task.build, s.id).toBeUndefined();
    }
  });
});

describe("ur minnet: uppgiftsväxling utan förvarning", () => {
  const flashbacks = allSteps.filter((s) => /_minne2?$/.test(s.id));

  it("kommer en gång i del 2 och två gånger i del 3 och 4, för varje intresse", () => {
    expect(flashbacks.filter((s) => s.part === 2)).toHaveLength(INTERESTS.length);
    for (const part of [3, 4]) {
      expect(flashbacks.filter((s) => s.part === part)).toHaveLength(2 * INTERESTS.length);
    }
  });

  it("hämtar de två frågorna i samma del från olika tidigare delar", () => {
    for (const { id: interest } of INTERESTS) {
      for (const part of [3, 4]) {
        const both = flashbacks.filter((s) => s.part === part && s.id.includes(`_${interest}_`));
        const cats = both.map((s) => (s.task.kind === "choice" ? s.task.category : ""));
        expect(new Set(cats).size, `del ${part} ${interest}`).toBe(2);
      }
    }
  });

  it.each(flashbacks.map((s) => [label(s), s] as const))("%s: en tidigare förmåga, mitt i träningen och utan stöd", (_, s) => {
    expect(s.phase).toBe("repetition");
    if (s.task.kind !== "choice") throw new Error("fel uppgiftstyp");
    // Förmågan tränades i en tidigare del
    const category = s.task.category;
    const taughtIn = PARTS.find((p) =>
      Object.values(p.themes).some((t) => t.practice.some((task) => task.category === category)),
    )!.part;
    expect(taughtIn).toBeLessThan(s.part);
    // Ingen förvarning och inget stöd
    expect(s.task.say).toBeUndefined();
    expect(s.task.hint).toBeUndefined();
    expect(s.task.click).toBeUndefined();
    // Samma text som träningen, med träning både före och efter
    const at = allSteps.indexOf(s);
    expect(allSteps[at - 1].phase).toBe("traning");
    expect(allSteps[at + 1].phase).toBe("traning");
    expect(allSteps[at - 1].textKey).toBe(s.textKey);
    expect(allSteps[at + 1].textKey).toBe(s.textKey);
  });
});

describe("stopp mitt i texten", () => {
  const pauses = allSteps.filter((s) => s.task.kind === "predict");

  it("finns i del 2 för varje intresse, först på träningstexten", () => {
    expect(pauses).toHaveLength(INTERESTS.length);
    for (const s of pauses) {
      expect(s.part).toBe(2);
      expect(s.phase).toBe("traning");
      expect(allSteps.find((x) => x.textKey === s.textKey)!.id).toBe(s.id);
    }
  });

  it.each(pauses.map((s) => [label(s), s] as const))("%s: visar bara början och har tre gissningar", (_, s) => {
    if (s.task.kind !== "predict") return;
    expect(s.task.show).toBeGreaterThanOrEqual(1);
    expect(s.task.show).toBeLessThan(s.text!.paragraphs.length);
    expect(s.task.options).toHaveLength(3);
    expect(s.task.right).toBeGreaterThanOrEqual(0);
    expect(s.task.right).toBeLessThan(3);
    // Det som läses upp vid stoppet slutar där texten stannar, och resten läses i nästa steg
    const next = allSteps[allSteps.indexOf(s) + 1];
    const first = readPart(s, 1);
    const rest = readPart(next, 1, s);
    expect(first).toContain(s.text!.paragraphs[s.task.show - 1]);
    expect(first).not.toContain(s.text!.paragraphs[s.task.show]);
    expect(rest).toContain(s.text!.paragraphs[s.task.show]);
    expect(rest).not.toContain(s.text!.paragraphs[0]);
  });
});

describe("autonomi: eleven drar slutsatsen och väljer själv", () => {
  const practice = allSteps.filter((s) => s.phase === "traning");

  it("låter eleven dra slutsatsen själv i ledtrådspusslet", () => {
    const puzzles = practice.filter((s) => s.task.kind === "free" && s.task.pick && s.part === 2);
    expect(puzzles).toHaveLength(INTERESTS.length);
    for (const s of puzzles) {
      if (s.task.kind !== "free" || !s.task.pick) continue;
      const conclude = s.task.pick.conclude!;
      expect(conclude).toHaveLength(3);
      const right = conclude.filter((c) => c.right);
      expect(right).toHaveLength(1);
      // Edda säger inte slutsatsen i förväg
      expect(s.task.pick.prompt).not.toContain(right[0].text.replace(/\.$/, ""));
      expect(s.task.pick.prompt).toMatch(/\?/);
    }
  });

  it("ger eleven ett val av ordning i varje del, och båda uppgifterna görs", () => {
    for (const { id: interest } of INTERESTS) {
      const steps = buildSteps(interest);
      for (const part of [1, 2, 3, 4]) {
        const offers = steps.filter((s) => s.part === part && s.offer);
        expect(offers, `del ${part} ${interest}`).toHaveLength(1);
        const at = steps.indexOf(offers[0]);
        const next = steps[at + 1];
        expect(offers[0].phase).toBe("traning");
        expect(next.phase).toBe("traning");
        expect(next.textKey).toBe(offers[0].textKey);
        expect(taskName(next.task)).not.toBe(taskName(offers[0].task));
        // Bytet ändrar bara ordningen
        const swapped = swapWithNext(steps, [offers[0].id]);
        expect(swapped[at].id).toBe(next.id);
        expect(swapped[at + 1].id).toBe(offers[0].id);
        expect(swapped).toHaveLength(steps.length);
      }
    }
  });

  it("har ett kort namn på varje träningsuppgift", () => {
    for (const s of practice) {
      expect(taskName(s.task).length, s.id).toBeGreaterThan(3);
      expect(taskName(s.task).split(" ").length, s.id).toBeLessThanOrEqual(3);
    }
  });
});

describe("interleaving: kombinera och skilja på lässätt", () => {
  const combos = allSteps.filter((s) => s.id.endsWith("_kombo"));
  const whiches = allSteps.filter((s) => s.task.kind === "which");

  it("har en kombinationsuppgift i del 3 och 4 för varje intresse", () => {
    for (const part of [3, 4]) expect(combos.filter((s) => s.part === part)).toHaveLength(INTERESTS.length);
  });

  it.each(combos.map((s) => [label(s), s] as const))("%s: först hitta i texten, sedan en slutsats", (_, s) => {
    if (s.task.kind !== "click") throw new Error("fel uppgiftstyp");
    const sentences = s.text!.paragraphs.flatMap(sentencesOf);
    for (const item of s.task.items) {
      expect(sentences.filter((x) => x.includes(item.phrase)), item.phrase).toHaveLength(1);
    }
    expect(s.task.conclude).toHaveLength(3);
    expect(s.task.conclude!.filter((c) => c.right)).toHaveLength(1);
    expect(s.task.done.say).toMatch(/på raderna.*mellan raderna/);
  });

  it("låter eleven avgöra vilken läsare som behövs, sist i träningen i del 2, 3 och 4", () => {
    for (const part of [2, 3, 4]) expect(whiches.filter((s) => s.part === part)).toHaveLength(INTERESTS.length);
    for (const s of whiches) {
      if (s.task.kind !== "which") continue;
      expect(s.phase).toBe("traning");
      expect(allSteps[allSteps.indexOf(s) + 1].phase).toBe("aterkallning");
      // Bara figurer som eleven har tränat med hittills
      expect(s.task.readers).toHaveLength(s.part === 2 ? 3 : 4);
      expect(s.task.questions).toHaveLength(3);
      const readers = s.task.questions.map((q) => q.reader);
      expect(new Set(readers).size).toBe(3);
      for (const r of readers) expect(s.task.readers).toContain(r);
    }
  });
});

describe("starten fångar eleven: kroken, kartan och en egen första text", () => {
  it.each(INTERESTS.map((i) => [i.id] as const))("%s: börjar med en kort uppgift på en text med bild", (interest) => {
    const steps = buildSteps(interest);
    const hook = steps[1];
    expect(steps[0].task.kind).toBe("interest");
    expect(hook.hook).toBe(true);
    expect(hook.text!.image?.src).toBeTruthy();
    // Kort nog att läsa på en halv minut
    expect(hook.text!.paragraphs.join(" ").split(" ").length).toBeLessThanOrEqual(60);
    if (hook.task.kind !== "click") throw new Error("fel uppgiftstyp");
    const sentences = hook.text!.paragraphs.flatMap(sentencesOf);
    expect(sentences.filter((x) => x.includes(hook.task.kind === "click" ? hook.task.items[0].phrase : ""))).toHaveLength(1);
    // Direkt efter visas läskartan, och sedan börjar kapitel 1
    expect(steps[2].id).toBe("start_karta");
    expect(steps[2].task.kind).toBe("map");
    expect(steps[3].part).toBe(1);
  });

  it.each(INTERESTS.map((i) => [i.id] as const))("%s: Eddas första text handlar om elevens intresse och har en bild", (interest) => {
    const steps = buildSteps(interest);
    const model = steps.filter((s) => s.part === 1 && s.phase === "modellering");
    const own = PARTS[0].themes[interest].model!;
    expect(own.text.image?.src).toBeTruthy();
    for (const s of model) expect(s.text).toBe(own.text);
    // Texten börjar med en fråga som väcker något, och varje intresse har sin egen
    expect(own.text.paragraphs[0]).toMatch(/^[^.!]*\?/);
    const titles = INTERESTS.map((i) => PARTS[0].themes[i.id].model!.text.title);
    expect(new Set(titles).size).toBe(INTERESTS.length);
  });

  it("använder bara bilder som finns i projektet", async () => {
    const { existsSync } = await import("node:fs");
    const images = allSteps.map((s) => s.text?.image?.src).filter((x): x is string => !!x);
    for (const src of new Set(images)) expect(existsSync(`public${src}`), src).toBe(true);
  });
});

describe("kontrollen före nästa kapitel: en text till i elevens eget intresse", () => {
  const all = INTERESTS.flatMap((i) => [1, 2, 3, 4].map((part) => ({ interest: i.id, part, steps: bonusSteps(part, i.id) })));

  it("finns för varje del och intresse, med en klickuppgift och en skrivuppgift med stöd", () => {
    expect(all).toHaveLength(4 * INTERESTS.length);
    for (const { part, interest, steps } of all) {
      expect(steps.map((s) => s.task.kind), `del ${part} ${interest}`).toEqual(["click", "free"]);
      for (const s of steps) {
        expect(s.phase).toBe("traning");
        expect(s.extra).toBe(true);
        expect(s.bridge).toContain(s.text!.title);
      }
      // Skrivuppgiften tränar delens förmåga, med ledtråd
      const free = steps[1].task;
      if (free.kind !== "free") throw new Error("fel uppgiftstyp");
      expect(partCategoriesOf(part, interest)).toContain(free.category);
      expect(free.hint?.text.length).toBeGreaterThan(10);
      if (free.hint?.highlight) expect(inBaseText(steps[1].text, free.hint.highlight), free.hint.highlight).toBe(true);
    }
  });

  it("har ett bevis som står i exakt en mening i varje klickuppgift", () => {
    for (const { steps } of all) {
      const task = steps[0].task;
      if (task.kind !== "click") throw new Error("fel uppgiftstyp");
      const sentences = steps[0].text!.paragraphs.flatMap(sentencesOf);
      for (const item of task.items) {
        expect(sentences.filter((x) => x.includes(item.phrase)), item.phrase).toHaveLength(1);
      }
      expect(sentences.length).toBeGreaterThan(task.items.length);
    }
  });

  it("använder texter som eleven inte har läst tidigare i lektionen", () => {
    const used = new Set(allSteps.map((s) => s.text?.title).filter(Boolean));
    const titles = all.map((x) => x.steps[0].text!.title);
    expect(new Set(titles).size).toBe(4 * INTERESTS.length);
    for (const t of titles) expect(used.has(t), t).toBe(false);
  });
});

describe("fortsätt där du var", () => {
  const steps = buildSteps("sport");

  it("börjar från början för den som är ny, var klar eller aldrig kom förbi starten", () => {
    expect(resumeIndex(steps, null)).toBeNull();
    expect(resumeIndex(steps, { stepId: "resultat", part: 5 })).toBeNull();
    expect(resumeIndex(steps, { stepId: "start_karta", part: 0 })).toBeNull();
  });

  it("fortsätter där texten eleven höll på med börjar", () => {
    const mid = steps.filter((s) => s.part === 2 && s.phase === "traning")[3];
    const back = resumeIndex(steps, { stepId: mid.id, part: 2 })!;
    expect(steps[back].textKey).toBe(mid.textKey);
    expect(steps[back - 1].textKey).not.toBe(mid.textKey);
  });

  it("fortsätter där kapitlet börjar om eleven byter intresse", () => {
    const other = buildSteps("natur").find((s) => s.part === 3 && s.phase === "aterkallning")!;
    const back = resumeIndex(steps, { stepId: other.id, part: 3 })!;
    expect(steps[back].part).toBe(3);
    expect(steps[back - 1].part).toBe(2);
  });
});

describe("återkomsten: låg tröskel, en snabb vinst och förra kapitlets strategi ur minnet", () => {
  const steps = buildSteps("sport");
  const at = (pred: (s: LessonStep) => boolean) => steps.findIndex(pred);
  const warmup = (back: number) => returnSteps(steps, back, "sport", STRATEGY);

  it("börjar med läskartan och låter sedan eleven ordna stegen från förra kapitlet", () => {
    const q = warmup(at((s) => s.part === 3 && s.phase === "traning"));
    expect(q.map((s) => s.task.kind)).toEqual(["map", "order"]);
    const order = q[1].task;
    if (order.kind !== "order") throw new Error("fel uppgiftstyp");
    // Kapitel 2 slutar med att läsa mellan raderna
    expect(order.steps).toEqual(STRATEGY.mellan_raderna);
    for (const s of q) {
      expect(s.extra).toBe(true);
      expect(s.text).toBeNull();
    }
  });

  it("kräver aldrig att eleven skriver något vid återkomsten", () => {
    for (const s of steps.filter((x) => x.part >= 1)) {
      for (const w of warmup(steps.indexOf(s))) expect(w.task.kind, s.id).not.toBe("free");
    }
  });

  it("ger bara kartan till den som inte har hunnit förbi genomgången i sitt första kapitel", () => {
    expect(warmup(at((s) => s.part === 1 && s.phase === "modellering")).map((s) => s.task.kind)).toEqual(["map"]);
    const later = warmup(at((s) => s.part === 1 && s.phase === "traning"));
    expect(later.map((s) => s.task.kind)).toEqual(["map", "order"]);
  });

  it("visar aldrig stegen i rätt ordning från början", () => {
    for (const list of Object.values(STRATEGY)) {
      expect(shuffled(list)).not.toEqual(list);
      expect([...shuffled(list)].sort()).toEqual([...list].sort());
    }
  });
});
