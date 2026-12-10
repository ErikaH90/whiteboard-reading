import { describe, expect, it } from "vitest";
import {
  DIAGNOS_MINUTES,
  INTERESTS,
  MAX_LEVEL,
  MORE_TOPICS,
  OPTIONAL_PICK,
  OPTIONAL_TASKS,
  PARTS,
  START_PROFILE,
  adaptProfile,
  isWarmup,
  levelForText,
  maxLevelFor,
  nextStepIndex,
  supportFor,
  textCategories,
  START_ADAPT,
  adapt,
  affectsLevel,
  buildSteps,
  comparedToLast,
  earnedPoints,
  guessableThoughts,
  partCategories,
  timeAdvice,
  extraPractice,
  isSupportFree,
  paragraphsFor,
  partFor,
  prepareFor,
  sentencesOf,
  shownAt,
  withChoices,
  withOwnQuestions,
  type AdaptState,
} from "../../app/lesson/flow";
import { READING_LOG } from "../../app/lesson/content/logg";
import { parseProfile } from "../../app/lesson/profileStore";
import type { LessonStep, Phase, ReadingText } from "../../app/lesson/types";

const TEXT: ReadingText = {
  title: "Test",
  paragraphs: ["Grund 1.", "Grund 2."],
  level2: ["Nivå 2."],
  level3: ["Nivå 3."],
  signature: "/ Avsändare",
};

describe("paragraphsFor", () => {
  it("visar bara grundtexten på nivå 1", () => {
    expect(paragraphsFor(TEXT, 1)).toEqual(["Grund 1.", "Grund 2.", "/ Avsändare"]);
  });

  it("lägger till stycken per nivå och har alltid avsändaren sist", () => {
    expect(paragraphsFor(TEXT, 2)).toEqual(["Grund 1.", "Grund 2.", "Nivå 2.", "/ Avsändare"]);
    expect(paragraphsFor(TEXT, 3)).toEqual([
      "Grund 1.",
      "Grund 2.",
      "Nivå 2.",
      "Nivå 3.",
      "/ Avsändare",
    ]);
  });

  it("muterar inte texten", () => {
    paragraphsFor(TEXT, 3);
    expect(TEXT.paragraphs).toHaveLength(2);
  });
});

describe("adapt (nivåanpassning)", () => {
  it("börjar på nivå 1 för att sänka tröskeln", () => {
    expect(START_ADAPT).toEqual({ level: 1, streak: 0 });
  });

  it("höjer nivån efter två rätt i rad utan stöd", () => {
    const one = adapt(START_ADAPT, "correct");
    expect(one).toEqual({ level: 1, streak: 1 });
    expect(adapt(one, "correct")).toEqual({ level: 2, streak: 0 });
  });

  it("räknar inte rätt-med-stöd som självständigt – svitet nollställs", () => {
    const s = adapt(START_ADAPT, "correct");
    expect(adapt(s, "correct_with_support")).toEqual({ level: 1, streak: 0 });
  });

  it("sänker nivån vid fel, men aldrig under 1", () => {
    expect(adapt({ level: 3, streak: 1 }, "wrong")).toEqual({ level: 2, streak: 0 });
    expect(adapt({ level: 1, streak: 1 }, "wrong")).toEqual({ level: 1, streak: 0 });
  });

  it("går aldrig över högsta nivån", () => {
    let s: AdaptState = { level: MAX_LEVEL, streak: 0 };
    s = adapt(adapt(s, "correct"), "correct");
    expect(s.level).toBe(MAX_LEVEL);
  });
});

describe("fasregler", () => {
  it("återkallning och diagnos är helt utan stöd – inget annat", () => {
    const all: Phase[] = [
      "intro",
      "modellering",
      "traning",
      "aterkallning",
      "diagnos",
      "resultat",
    ];
    expect(all.filter(isSupportFree)).toEqual(["aterkallning", "diagnos"]);
  });

  it("bara träning och återkallning påverkar textnivån", () => {
    expect(affectsLevel("traning")).toBe(true);
    expect(affectsLevel("aterkallning")).toBe(true);
    expect(affectsLevel("modellering")).toBe(false);
    expect(affectsLevel("diagnos")).toBe(false);
  });
});

describe.each(INTERESTS.map((i) => i.id))("buildSteps(%s)", (interest) => {
  const steps = buildSteps(interest);

  it("har unika steg-id:n", () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("börjar med intresseval och slutar med resultat", () => {
    expect(steps[0].task.kind).toBe("interest");
    expect(steps.at(-1)?.task.kind).toBe("result");
  });

  it.each([1, 2, 3, 4])("del %i följer modellering → träna → återkalla", (part) => {
    const allPartSteps = steps.filter((s) => s.part === part);
    const partSteps = allPartSteps.filter((s) => s.phase !== "karta" && s.phase !== "repetition");
    const order: Phase[] = ["modellering", "traning", "aterkallning"];

    // Faserna kommer i rätt ordning och ingen saknas
    const phases = partSteps.map((s) => s.phase);
    expect([...new Set(phases)]).toEqual(order);
    const ranks = phases.map((p) => order.indexOf(p));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));

    // Modellering: först tänka högt, sedan ett bra exempel
    const model = partSteps.filter((s) => s.phase === "modellering").map((s) => s.task.kind);
    expect(model[0]).toBe("think_aloud");
    expect(model.at(-1)).toBe("choice");
    expect(model.slice(0, -1).every((k) => k === "think_aloud")).toBe(true);

    // Träning och återkallning sker på olika, anpassade texter
    const practice = partSteps.filter((s) => s.phase === "traning");
    const recallWithText = partSteps.filter((s) => s.phase === "aterkallning" && s.text);
    expect(practice.length).toBeGreaterThanOrEqual(2);
    expect(recallWithText.length).toBeGreaterThanOrEqual(1);
    // De korta texterna sist i del 1 finns bara i en nivå
    expect(practice.every((s) => s.leveled || s.short)).toBe(true);
    expect(recallWithText.every((s) => s.leveled || s.short)).toBe(true);
    expect(practice[0].textKey).not.toBe(recallWithText[0].textKey);

    // Delen avslutas med att strategin återkallas ur minnet, utan text
    const last = partSteps.at(-1)!;
    expect(last.phase).toBe("aterkallning");
    expect(last.text).toBeNull();
    expect(last.task.kind).toBe("free");

    // Sist visas läskartan, en gång per del
    expect(allPartSteps.filter((s) => s.phase === "karta")).toHaveLength(1);
    expect(allPartSteps.at(-1)!.task.kind).toBe("map");
  });

  it("börjar del 3 och 4 med en repetitionsfråga från två delar tidigare", () => {
    const first = (part: number) => steps.find((s) => s.part === part)!;
    expect(first(1).phase).toBe("modellering");
    expect(first(2).phase).toBe("modellering");
    for (const part of [3, 4]) {
      const rep = first(part);
      expect(rep.phase).toBe("repetition");
      expect(rep.text).toBeNull();
      expect(rep.task).toBe(PARTS.find((p) => p.part === part - 2)!.strategyRecall);
    }
  });

  it("låter Edda börja varje modellering med syftet", () => {
    for (const part of PARTS) {
      const model = steps.find((s) => s.part === part.part && s.task.kind === "think_aloud")!;
      if (model.task.kind !== "think_aloud") throw new Error("fel uppgiftstyp");
      expect(model.task.intro.startsWith(part.bridge)).toBe(true);
    }
  });

  it("slutar med en slutdiagnos med fem frågor på samma text, utan högläsningssteg", () => {
    const diag = steps.filter((s) => s.phase === "diagnos");
    expect(diag).toHaveLength(5);
    expect(steps.some((s) => (s.task.kind as string) === "dictation")).toBe(false);
    // Slutdiagnosen kommer direkt efter den sista delens läskarta
    expect(steps[steps.indexOf(diag[0]) - 1].phase).toBe("karta");
    expect(new Set(diag.map((s) => s.textKey)).size).toBe(1);
    expect(diag.every((s) => !s.leveled)).toBe(true);
  });
});

describe("intresseanpassning", () => {
  it("ger olika träningstexter för olika intressen men samma diagnostext", () => {
    const title = (interest: "sport" | "gaming" | "natur", phase: Phase) =>
      buildSteps(interest)
        .filter((s) => s.phase === phase && s.text)
        .map((s) => s.text!.title);

    expect(title("sport", "traning")).not.toEqual(title("gaming", "traning"));
    expect(title("gaming", "traning")).not.toEqual(title("natur", "traning"));
    expect(title("sport", "diagnos")).toEqual(title("natur", "diagnos"));
  });
});

describe("extraPractice (mer träning från läskartan)", () => {
  it("ger en ny text från ett intresse eleven inte valde, bara i vald förmåga", () => {
    const steps = extraPractice("mellan_raderna", "sport", 0, 2);
    expect(steps.length).toBeGreaterThan(0);
    const own = buildSteps("sport").map((s) => s.text?.title);
    for (const s of steps) {
      expect(s.phase).toBe("traning");
      expect(s.extra).toBe(true);
      expect(s.task.kind === "free" || s.task.kind === "choice").toBe(true);
      if (s.task.kind === "free" || s.task.kind === "choice") {
        expect(s.task.category).toBe("mellan_raderna");
      }
      expect(own).not.toContain(s.text?.title);
    }
  });

  it("växlar text mellan omgångarna och har egna id:n", () => {
    const first = extraPractice("resonera", "natur", 0, 4);
    const second = extraPractice("resonera", "natur", 1, 4);
    expect(first[0].text?.title).not.toBe(second[0].text?.title);
    expect(first[0].id).not.toBe(second[0].id);
    expect(first[0].textKey).not.toBe(second[0].textKey);
  });

  it("finns för varje förmåga på kartan", () => {
    for (const c of ["texttyp", "pa_raderna", "mellan_raderna", "sammanfatta", "resonera"] as const) {
      expect(partFor(c)).toBeDefined();
      expect(extraPractice(c, "gaming", 0, 5).length).toBeGreaterThan(0);
    }
  });
});

describe("comparedToLast (jämför med elevens eget förra försök)", () => {
  it("uppmärksammar när eleven klarar sig med mindre stöd än förra gången", () => {
    expect(comparedToLast("correct_with_support", "correct")).toContain("helt själv");
    expect(comparedToLast("wrong", "correct")).toContain("helt själv");
    expect(comparedToLast("wrong", "correct_with_support")).toContain("stöd");
  });

  it("säger ingenting första gången eller när det inte gick bättre", () => {
    expect(comparedToLast(undefined, "correct")).toBeNull();
    expect(comparedToLast("correct", "correct")).toBeNull();
    expect(comparedToLast("correct", "wrong")).toBeNull();
    expect(comparedToLast("correct", "correct_with_support")).toBeNull();
  });
});

describe("lästeknik: Edda visar vad hon gör före och under läsningen", () => {
  const model = buildSteps("sport").filter(
    (s) => s.part === 2 && s.phase === "modellering" && s.task.kind === "think_aloud",
  );
  const labels = model.flatMap((s) =>
    s.task.kind === "think_aloud" ? s.task.thoughts.map((t) => t.label.toLowerCase()) : [],
  );

  it("har ett steg innan läsningen, ett under och ett om provteknik, på samma text", () => {
    expect(model).toHaveLength(3);
    expect(new Set(model.map((s) => s.textKey)).size).toBe(1);
  });

  it.each([
    "granska texten",
    "granska titeln",
    "layout",
    "bilden",
    "vad vet jag redan",
    "förutspå",
    "frågor till texten",
    "skumläsa",
    "på raderna",
    "mellan raderna",
    "inre bilder",
    "svåra ord",
  ])("visar tekniken: %s", (technique) => {
    expect(labels.some((l) => l.includes(technique))).toBe(true);
  });

  it("slutar läsningen med att tänka efter", () => {
    expect(labels.some((l) => l.includes("efteråt"))).toBe(true);
  });

  it.each([2, 3, 4])("del %i: Edda förbereder läsningen och tar fram det hon redan vet", (part) => {
    const before = buildSteps("natur").find((s) => s.part === part && s.id.endsWith("_innan"));
    if (before?.task.kind !== "think_aloud") throw new Error("förberedelsen saknas");
    const found = before.task.thoughts.map((t) => t.label.toLowerCase());
    expect(found.some((l) => l.includes("förutspå"))).toBe(true);
    expect(found.some((l) => l.includes("vad vet jag redan"))).toBe(true);
  });

  it("har bild och layout att peka på", () => {
    expect(model[0].text?.image).toBeDefined();
    expect(Object.values(model[0].text?.layout ?? {})).toEqual(
      expect.arrayContaining(["ingress", "underrubrik"]),
    );
  });
});

describe("lärprofilen: en nivå per förmåga", () => {
  const steps = buildSteps("sport");

  it("justerar bara den förmåga eleven just visade, åt båda håll", () => {
    let p = adaptProfile(adaptProfile(START_PROFILE, "resonera", "correct"), "resonera", "correct");
    expect(p.resonera.level).toBe(2);
    expect(p.sammanfatta.level).toBe(1);
    p = adaptProfile(p, "resonera", "wrong");
    expect(p.resonera.level).toBe(1);
  });

  it("läser en text på den lägsta nivån bland förmågorna som tränas där", () => {
    const practice = steps.find((s) => s.part === 2 && s.phase === "traning")!;
    const cats = textCategories(steps, practice.textKey!);
    expect(cats).toEqual(expect.arrayContaining(["pa_raderna", "mellan_raderna"]));
    const profile = {
      ...START_PROFILE,
      pa_raderna: { level: 3 as const, streak: 0 },
      mellan_raderna: { level: 2 as const, streak: 0 },
    };
    expect(levelForText(profile, cats, practice.text!)).toBe(2);
  });

  it("ger aldrig en högre nivå än texten finns på", () => {
    const practice = steps.find((s) => s.part === 1 && s.phase === "traning")!;
    const top = { level: MAX_LEVEL, streak: 0 };
    const profile = { ...START_PROFILE, texttyp: top };
    expect(levelForText(profile, ["texttyp"], practice.text!)).toBe(maxLevelFor(practice.text!));
  });

  it("låter den som är säker hoppa över uppvärmningen, men bara när ett eget svar följer", () => {
    // Före flervalsfrågan letar eleven upp svaret på sin egen fråga
    const first = steps.findIndex((s) => s.part === 4 && s.phase === "traning" && s.task.kind === "choice");
    expect(steps[first - 1].id.endsWith("_fraga")).toBe(true);
    expect(isWarmup(steps, first, START_PROFILE)).toBe(false);
    const sure = { ...START_PROFILE, resonera: { level: 3 as const, streak: 0 } };
    expect(isWarmup(steps, first, sure)).toBe(true);
    expect(nextStepIndex(steps, first - 1, sure)).toEqual({ index: first + 1, skipped: true });
    // Detektivens enda fråga i del 2 har inget eget svar efter sig och får aldrig hoppas över
    const detective = steps.findIndex(
      (s) => s.part === 2 && s.phase === "traning" && s.task.kind === "choice" && s.task.category === "pa_raderna",
    );
    const all = Object.fromEntries(
      Object.keys(START_PROFILE).map((c) => [c, { level: MAX_LEVEL, streak: 0 }]),
    ) as typeof START_PROFILE;
    expect(isWarmup(steps, detective, all)).toBe(false);
  });

  it("ger mer stöd på låg nivå och mindre på hög", () => {
    expect(supportFor(1).starter).toBe(true);
    expect(supportFor(3).starter).toBe(false);
    expect(supportFor(1).startNudgeMs).toBeLessThan(supportFor(3).startNudgeMs);
  });
});

describe("provteknik i modelleringen", () => {
  const steps = buildSteps("gaming");
  const exam = steps.filter((s) => s.id.endsWith("_prov"));

  it("visar hur man tolkar frågan, förvaltar tiden och svarar utförligt", () => {
    const headings = exam.map((s) => (s.task.kind === "think_aloud" ? s.task.heading : ""));
    expect(headings.some((h) => h?.includes("tolka frågan"))).toBe(true);
    expect(headings.some((h) => h?.includes("förvalta tiden"))).toBe(true);
    expect(headings.some((h) => h?.includes("svara utförligt"))).toBe(true);
  });

  it("ligger i modelleringen, efter att Edda har tänkt högt och före exemplet", () => {
    for (const s of exam) {
      expect(s.phase).toBe("modellering");
      const part = steps.filter((x) => x.part === s.part && x.phase === "modellering");
      expect(part.indexOf(s)).toBeGreaterThan(0);
      expect(part.at(-1)?.task.kind).toBe("choice");
    }
  });
});

describe("eleven är med under genomgången", () => {
  const steps = buildSteps("sport");

  it("låter eleven gissa var Edda tittar i minst en tanke per del, men högst varannan", () => {
    for (const part of [1, 2, 3, 4]) {
      const asked = steps
        .filter((s) => s.part === part && s.task.kind === "think_aloud")
        .flatMap((s) => (s.task.kind === "think_aloud" ? [guessableThoughts(s.task)] : []));
      expect(asked.flat().length, `del ${part}`).toBeGreaterThan(0);
      for (const list of asked) {
        for (let i = 1; i < list.length; i++) expect(list[i] - list[i - 1]).toBeGreaterThanOrEqual(2);
        expect(list).not.toContain(0);
      }
    }
  });

  it("frågar bara där Edda faktiskt pekar i texten", () => {
    for (const s of steps) {
      if (s.task.kind !== "think_aloud") continue;
      for (const i of guessableThoughts(s.task)) expect(s.task.thoughts[i].highlight).toBeTruthy();
    }
  });
});

describe("provlik slutdiagnos", () => {
  const diag = buildSteps("natur").filter((s) => s.phase === "diagnos");

  it("har poäng på varje fråga, flest på resonemanget", () => {
    const points = diag.map((s) => (s.task.kind === "free" ? (s.task.points ?? 0) : 0));
    expect(points.every((p) => p > 0)).toBe(true);
    expect(Math.max(...points)).toBe(points.at(-1));
    expect(DIAGNOS_MINUTES).toBeGreaterThanOrEqual(20);
  });

  it("ger inga poäng för ett obesvarat eller felaktigt svar och full poäng för ett välutvecklat", () => {
    expect(earnedPoints(4, null)).toBe(0);
    expect(earnedPoints(4, { passed: false, quality: "inte_an" })).toBe(0);
    expect(earnedPoints(4, { passed: false, quality: "grundlaggande" })).toBe(2);
    expect(earnedPoints(4, { passed: true, quality: "utvecklad" })).toBe(3);
    expect(earnedPoints(4, { passed: true, quality: "valutvecklad" })).toBe(4);
    expect(earnedPoints(2, { passed: true, quality: "utvecklad" })).toBe(2);
    expect(earnedPoints(1, { passed: false, quality: "grundlaggande" })).toBe(0);
  });

  it("säger till när en fråga tog nästan hälften av tiden, och när tiden tog slut", () => {
    const even = [
      { label: "Läsningen", seconds: 240 },
      { label: "Fråga 1", seconds: 200 },
      { label: "Fråga 2", seconds: 220 },
      { label: "Fråga 3", seconds: 210 },
    ];
    expect(timeAdvice(even, false)).toContain("jämnt");
    const stuck = [...even.slice(0, 3), { label: "Fråga 3", seconds: 900 }];
    expect(timeAdvice(stuck, false)).toContain("Fråga 3");
    expect(timeAdvice(stuck, false)).toContain("gå vidare");
    expect(timeAdvice(even, true)).toContain("Tiden tog slut");
  });
});

describe("mer läsning på rätt nivå", () => {
  it("vet vilka förmågor som tränas i varje del", () => {
    expect(partCategories(1, "sport")).toEqual(["texttyp"]);
    expect(partCategories(2, "sport")).toEqual(
      expect.arrayContaining(["pa_raderna", "mellan_raderna"]),
    );
    expect(partCategories(4, "natur")).toEqual(["resonera"]);
  });
});

describe("jämför två texter (analys med koppling till andra texter)", () => {
  it.each(["sport", "gaming", "natur", "musik"] as const)("%s: del 4 slutar med en jämförelse utan stöd", (interest) => {
    const steps = buildSteps(interest);
    const compare = steps.filter((s) => s.compareWith);
    expect(compare).toHaveLength(1);
    const [step] = compare;
    expect(step.part).toBe(4);
    expect(isSupportFree(step.phase)).toBe(true);
    expect(step.task.kind).toBe("free");
    // Texten att jämföra med är återkallningstexten eleven läste i del 3
    const earlier = steps.find((s) => s.part === 3 && s.phase === "aterkallning" && s.text)!;
    expect(step.compareWith?.title).toBe(earlier.text?.title);
    expect(step.text?.title).not.toBe(step.compareWith?.title);
    // Eleven har redan läst båda texterna när jämförelsen kommer
    expect(steps.indexOf(step)).toBeGreaterThan(steps.indexOf(earlier));
    const sameText = steps.filter((s) => s.textKey === step.textKey);
    expect(sameText.at(-1)?.id).toBe(step.id);
  });

  it("ber eleven koppla till något utanför texten i slutdiagnosens resonemang", () => {
    const last = buildSteps("sport").filter((s) => s.phase === "diagnos").at(-1)!;
    if (last.task.kind !== "free") throw new Error("fel uppgiftstyp");
    expect(last.task.prompt).toMatch(/erfarenhet|samhället/);
  });
});

describe("målet hålls levande: nationella provet", () => {
  it("säger i varje del vad eleven ska klara på provet, och visar det kort", () => {
    const steps = buildSteps("sport");
    for (const part of PARTS) {
      expect(part.exam.say).toContain("nationella provet");
      expect(part.exam.short.startsWith("På provet:")).toBe(true);
      expect(part.exam.short.split(" ").length).toBeLessThanOrEqual(12);
      const first = steps.find((s) => s.part === part.part && s.task.kind === "think_aloud")!;
      if (first.task.kind !== "think_aloud") throw new Error("fel uppgiftstyp");
      expect(first.task.intro).toContain(part.exam.say);
    }
  });
});

describe("stödtrappan: stödet minskar när eleven blir bättre", () => {
  const steps = ([1, 2, 3, 4] as const).map((level) => supportFor(level));

  it("ger aldrig mer stöd på en högre nivå", () => {
    const rank = { phrase: 2, paragraph: 1, none: 0 };
    for (let i = 1; i < steps.length; i++) {
      const lower = steps[i - 1];
      const higher = steps[i];
      expect(higher.questions).toBeLessThanOrEqual(lower.questions);
      expect(rank[higher.point]).toBeLessThanOrEqual(rank[lower.point]);
      expect(higher.startNudgeMs).toBeGreaterThanOrEqual(lower.startNudgeMs);
      if (!lower.figure) expect(higher.figure).toBe(false);
      if (!lower.missHint) expect(higher.missHint).toBe(false);
      if (!lower.starter) expect(higher.starter).toBe(false);
    }
  });

  it("visar figuren på de två första nivåerna och tar bort den i sista biten", () => {
    expect(steps.map((s) => s.figure)).toEqual([true, true, false, false]);
    expect(steps.map((s) => s.point)).toEqual(["phrase", "paragraph", "none", "none"]);
    expect(steps.map((s) => s.questions)).toEqual([3, 2, 1, 1]);
  });
});

describe("lässtrategierna: eleven övar på det Edda har visat", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));
  const practiceText = (steps: LessonStep[], part: number) =>
    steps.find((s) => s.part === part && s.phase === "traning" && !s.hook)!.text!;
  const sentences = (text: ReadingText) => text.paragraphs.flatMap(sentencesOf);

  it("aktiverar förkunskaper före träningstexten i del 2, 3 och 4", () => {
    for (const { interest, steps } of all) {
      for (const part of [2, 3, 4]) {
        const text = practiceText(steps, part);
        expect(text.know?.options.length, `del ${part} ${interest}`).toBe(3);
        expect(prepareFor(text, 1)?.kind).toBe("know");
      }
    }
  });

  it("låter eleven välja en egen fråga i del 2 och 4, och svaret står i en mening i grundtexten", () => {
    for (const { interest, steps } of all) {
      for (const part of [2, 4]) {
        const text = practiceText(steps, part);
        expect(text.questions?.length, `del ${part} ${interest}`).toBe(3);
        for (const q of text.questions ?? []) {
          expect(sentences(text).filter((x) => x.includes(q.answer)).length, q.text).toBe(1);
        }
        // Frågan väljer eleven själv, så det stoppet finns kvar på alla nivåer
        expect(prepareFor(text, 4)?.kind).toBe("ask");
        const step = steps.find((s) => s.part === part && s.id.endsWith("_fraga"));
        expect(step?.task.kind).toBe("click");
      }
    }
  });

  it("byter till frågan eleven valde", () => {
    const steps = buildSteps("natur");
    const step = steps.find((s) => s.part === 2 && s.id.endsWith("_fraga"))!;
    const chosen = withOwnQuestions(steps, { [step.textKey!]: 2 }).find((s) => s.id === step.id)!;
    const third = step.text!.questions![2];
    if (chosen.task.kind !== "click") throw new Error("fel uppgiftstyp");
    expect(chosen.task.prompt).toContain(`Du ville veta: ${third.text}`);
    expect(chosen.task.items[0].phrase).toBe(third.answer);
    // Utan val står den första frågan kvar
    expect(withOwnQuestions(steps, {})).toEqual(steps);
  });

  it("övar inre bilder i del 2 och 3 och svåra ord i del 3 och 4", () => {
    for (const { interest, steps } of all) {
      const has = (part: number, suffix: string) =>
        steps.some((s) => s.part === part && s.phase === "traning" && s.id.endsWith(suffix));
      expect(has(2, "_bild") && has(3, "_bild"), `bild ${interest}`).toBe(true);
      expect(has(3, "_oklart") && has(4, "_oklart"), `oklart ${interest}`).toBe(true);
    }
  });

  it("reder ut ord som inte redan förklaras före läsningen, med exakt en rätt betydelse", () => {
    for (const { steps } of all) {
      for (const s of steps.filter((x) => x.id.endsWith("_oklart"))) {
        if (s.task.kind !== "click" || !s.text) throw new Error("fel uppgiftstyp");
        expect(s.task.conclude?.filter((c) => c.right)).toHaveLength(1);
        expect(s.task.concludeAsk).toBeTruthy();
        const taught = [...(s.text.glossary ?? []).map((g) => g.term), ...(s.text.expressions ?? []).map((e) => e.phrase)];
        const word = s.task.concludeAsk!.match(/”(.+)”/)![1];
        expect(taught).not.toContain(word);
        for (const item of s.task.items) {
          expect(sentences(s.text).some((x) => x.includes(item.phrase)), item.phrase).toBe(true);
        }
      }
    }
  });
});

describe("eleven tänker medan hen läser och granskar texten", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));

  it("stannar mitt i träningstexten i varje del, före alla andra uppgifter på texten", () => {
    for (const { interest, steps } of all) {
      for (const part of [1, 2, 3, 4]) {
        const onText = steps.filter((s) => s.part === part && s.phase === "traning" && !s.hook);
        const stop = onText[0];
        const shown = shownAt(stop.task);
        expect(stop.id.endsWith("_stopp"), `del ${part} ${interest}`).toBe(true);
        expect(shown).toBeGreaterThan(0);
        expect(shown).toBeLessThan(stop.text!.paragraphs.length);
        expect(onText.filter((s) => shownAt(s.task) !== undefined)).toHaveLength(1);
      }
    }
  });

  it("låter eleven svara på stoppet med ett klick i den del av texten som syns", () => {
    for (const { steps } of all) {
      for (const s of steps.filter((x) => x.id.endsWith("_stopp"))) {
        if (s.task.kind !== "click") continue;
        expect(s.task.need).toBe(1);
        expect(s.task.conclude).toBeUndefined();
        const visible = s.text!.paragraphs.slice(0, s.task.show).flatMap(sentencesOf);
        for (const item of s.task.items) {
          expect(visible.some((x) => x.includes(item.phrase)), item.phrase).toBe(true);
        }
      }
    }
  });

  it("granskar texten i del 1, 3 och 4: ett klick i texten och exakt ett rätt skäl", () => {
    for (const { interest, steps } of all) {
      for (const part of [1, 3, 4]) {
        const s = steps.find((x) => x.part === part && x.id.endsWith("_granska"));
        if (s?.task.kind !== "click") throw new Error(`granskning saknas: del ${part} ${interest}`);
        expect(s.phase).toBe("traning");
        expect(s.task.conclude?.filter((c) => c.right)).toHaveLength(1);
        const sentences = s.text!.paragraphs.flatMap(sentencesOf);
        for (const item of s.task.items) {
          expect(sentences.some((x) => x.includes(item.phrase)), item.phrase).toBe(true);
        }
      }
    }
  });

  it("låter Edda granska texten när hon tänker högt i del 1 och 4", () => {
    for (const { interest, steps } of all) {
      for (const part of [1, 4]) {
        const labels = steps
          .filter((s) => s.part === part && s.phase === "modellering")
          .flatMap((s) => (s.task.kind === "think_aloud" ? s.task.thoughts.map((t) => t.label) : []));
        expect(labels.some((l) => l.startsWith("Granska")), `del ${part} ${interest}`).toBe(true);
      }
    }
  });
});

describe("texttyper: uppbyggnad och språk", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));

  it("låter eleven dra dragen till två högar, med lika många kort i varje", () => {
    for (const { interest, steps } of all) {
      const s = steps.find((x) => x.part === 1 && x.id.endsWith("_dra"));
      if (s?.task.kind !== "drag") throw new Error(`dra-uppgiften saknas: ${interest}`);
      expect(s.task.piles).toEqual(["Uppbyggnad", "Språk"]);
      expect(s.task.cards.filter((c) => c.pile === 0)).toHaveLength(2);
      expect(s.task.cards.filter((c) => c.pile === 1)).toHaveLength(2);
      expect(new Set(s.task.cards.map((c) => c.label)).size).toBe(s.task.cards.length);
      // Korten ligger inte sorterade hög för hög
      expect(s.task.cards.map((c) => c.pile).join("")).not.toMatch(/^0+1+$|^1+0+$/);
      const base = s.text!.paragraphs.join(" ");
      for (const card of s.task.cards) {
        if (card.phrase) expect(base.includes(card.phrase), card.phrase).toBe(true);
      }
    }
  });

  it("bygger ut texterna i alla delar: underrubriker på högre nivåer, och ingress utom i del 3", () => {
    for (const part of PARTS) {
      for (const th of Object.values(part.themes)) {
        for (const text of [th.practiceText, th.recallText]) {
          if (text.source?.startsWith("Insändare")) continue;
          // I del 3 ska eleven själv sammanfatta, så där finns ingen ingress som gör det åt hen
          expect(text.layout?.[0], text.title).toBe(part.part === 3 ? undefined : "ingress");
          const count = (level: 1 | 2 | 3) =>
            paragraphsFor(text, level).filter((_, i) => text.layout?.[i] === "underrubrik");
          expect(count(2).length, text.title).toBe(count(1).length + 1);
          expect(count(3).length, text.title).toBe(count(1).length + 2);
          // Först i del 4 har grundtexten en egen underrubrik
          expect(count(1).length, text.title).toBe(part.part === 4 ? 1 : 0);
          for (const h of count(3)) expect(h.split(" ").length, h).toBeLessThan(8);
        }
      }
    }
  });

  it("bygger ut artiklarna i del 1: ingress i grundtexten och en underrubrik per högre nivå", () => {
    for (const th of Object.values(PARTS[0].themes)) {
      for (const text of [th.practiceText, th.recallText]) {
        if (text.source?.startsWith("Insändare")) continue;
        expect(text.layout?.[0], text.title).toBe("ingress");
        for (const level of [2, 3] as const) {
          const shown = paragraphsFor(text, level);
          const headings = shown.filter((_, i) => text.layout?.[i] === "underrubrik");
          expect(headings, `${text.title} nivå ${level}`).toHaveLength(level - 1);
          for (const h of headings) expect(h.split(" ").length).toBeLessThan(8);
        }
        // På nivå 1 finns inga underrubriker än
        expect(paragraphsFor(text, 1).some((_, i) => text.layout?.[i] === "underrubrik")).toBe(false);
      }
    }
  });
});

describe("signalorden: försvara, motivera och bedöm", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));
  const WORDS = { forsvara: "Försvara:", motivera: "Motivera:", granska: "Bedöm:" } as const;
  const PLAN: Record<keyof typeof WORDS, number[]> = { forsvara: [3, 4], motivera: [1, 4], granska: [1, 3, 4] };

  it("står först i uppgiften, och svaret börjar med ett klick i texten", () => {
    for (const { interest, steps } of all) {
      for (const [suffix, word] of Object.entries(WORDS)) {
        for (const part of PLAN[suffix as keyof typeof WORDS]) {
          const s = steps.find((x) => x.part === part && x.id.endsWith(`_${suffix}`));
          if (s?.task.kind !== "click") throw new Error(`${word} saknas: del ${part} ${interest}`);
          expect(s.task.prompt.startsWith(word), s.id).toBe(true);
          expect(s.task.say?.toLowerCase()).toContain("signalordet");
          expect(s.task.need).toBe(1);
          const sentences = s.text!.paragraphs.flatMap(sentencesOf);
          for (const item of s.task.items) {
            expect(sentences.some((x) => x.includes(item.phrase)), item.phrase).toBe(true);
          }
          // Försvara är ett enda klick. Motivera och bedöm slutar med ett val av skäl.
          expect(s.task.conclude?.filter((c) => c.right).length ?? 0).toBe(suffix === "forsvara" ? 0 : 1);
        }
      }
    }
  });

  it("möter eleven alla tre i det sista kapitlet, i ordningen försvara, motivera, bedöm", () => {
    for (const { steps } of all) {
      const ids = steps.filter((s) => s.part === 4).map((s) => s.id.split("_").at(-1));
      const at = ["forsvara", "motivera", "granska"].map((x) => ids.indexOf(x));
      expect(at.every((i) => i >= 0)).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
  });
});

describe("sammanfatta stycke för stycke (GIST)", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));

  it("har nyckelord för varje stycke i grundtexten, och orden står i sitt stycke", () => {
    for (const { interest, steps } of all) {
      const s = steps.find((x) => x.part === 3 && x.id.endsWith("_stycken"));
      if (s?.task.kind !== "gist") throw new Error(`saknas: ${interest}`);
      expect(s.task.keywords).toHaveLength(s.text!.paragraphs.length);
      s.task.keywords.forEach((words, i) => {
        expect(words.length).toBeGreaterThanOrEqual(2);
        expect(words.length).toBeLessThanOrEqual(3);
        const inParagraph = s.text!.paragraphs[i].split(/[^A-Za-zåäöÅÄÖé]+/);
        for (const w of words) expect(inParagraph, `${interest} stycke ${i + 1}: ${w}`).toContain(w);
      });
    }
  });

  it("kommer före hitta kärnan, där eleven klickar i texten i stället för att skriva", () => {
    for (const { steps } of all) {
      const training = steps.filter((x) => x.part === 3 && x.phase === "traning");
      const gist = training.findIndex((x) => x.id.endsWith("_stycken"));
      const core = training.findIndex((x) => x.task.kind === "free" && x.task.pick?.mode === "core");
      expect(gist).toBeGreaterThan(0);
      expect(core).toBeGreaterThan(gist);
    }
  });

  it("tonas bort: den som är säker på att sammanfatta hoppar över nyckelorden", () => {
    const steps = buildSteps("gaming");
    const gist = steps.findIndex((x) => x.id.endsWith("_stycken"));
    expect(isWarmup(steps, gist, START_PROFILE)).toBe(false);
    const sure = { ...START_PROFILE, sammanfatta: { level: 3 as const, streak: 0 } };
    expect(isWarmup(steps, gist, sure)).toBe(true);
  });
});

describe("fler intressen: Edda förbereder eleven på temat", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));
  const practiceText = (steps: LessonStep[], part: number) =>
    steps.find((s) => s.part === part && s.phase === "traning" && !s.hook)!.text!;

  it("har fler intressen att välja än de tre som har egna texter", () => {
    expect(MORE_TOPICS.length).toBeGreaterThanOrEqual(5);
    expect(new Set(MORE_TOPICS).size).toBe(MORE_TOPICS.length);
    for (const name of MORE_TOPICS) {
      expect(INTERESTS.some((i) => i.label.toLowerCase().includes(name.toLowerCase()))).toBe(false);
    }
  });

  it("börjar med temat före varje träningstext när texten ligger utanför elevens intresse", () => {
    for (const { interest, steps } of all) {
      for (const part of [1, 2, 3, 4]) {
        const text = practiceText(steps, part);
        expect(text.theme?.startsWith("Texten handlar om"), `del ${part} ${interest}`).toBe(true);
        const first = prepareFor(text, 1, 0, "Musik");
        if (first?.kind !== "theme") throw new Error("temat saknas");
        expect(first.say).toContain("handlar inte om musik");
        expect(first.say).toContain(text.theme!);
        // Motståndet beror inte på textnivån, så stoppet finns kvar på alla nivåer
        expect(prepareFor(text, 4, 0, "Musik")?.kind).toBe("theme");
        // Den som läser om sitt eget intresse får inget sådant stopp
        expect(prepareFor(text, 1)?.kind).not.toBe("theme");
        // De andra stoppen kommer efter temat, i samma ordning som förut
        expect(prepareFor(text, 1, 1, "Musik")).toEqual(prepareFor(text, 1, 0));
      }
    }
  });

  it("låter Edda säga vad hennes egen text handlar om när den är gemensam för alla intressen", () => {
    for (const { steps } of all) {
      for (const part of PARTS.filter((p) => p.part >= 2)) {
        expect(part.model.text.theme?.startsWith("Min text handlar om"), part.title).toBe(true);
        const first = steps.find((s) => s.part === part.part && s.task.kind === "think_aloud")!;
        if (first.task.kind !== "think_aloud") throw new Error("fel uppgiftstyp");
        expect(first.task.intro).toContain(part.model.text.theme!);
      }
    }
  });
});

describe("fler sorters texter i del 1", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));

  it("har en krönika, en recension och början på en novell för varje intresse, sist i träningen", () => {
    for (const { interest, steps } of all) {
      const short = steps.filter((s) => s.short && s.phase === "traning");
      expect(short.map((s) => s.text!.source), interest).toEqual(["Krönika", "Recension", "Novell"]);
      expect(short.map((s) => s.id.split("_").at(-1))).toEqual(["kronika", "recension", "berattelse"]);
      const training = steps.filter((s) => s.part === 1 && s.phase === "traning");
      expect(training.slice(-3)).toEqual(short);
      for (const s of short) {
        expect(s.part).toBe(1);
        expect(s.leveled).toBe(false);
        expect(s.bridge).toContain(s.text!.source!.toLowerCase());
        // Några få rader: går att läsa på en halv minut
        expect(s.text!.paragraphs.join(" ").split(" ").length).toBeLessThanOrEqual(60);
      }
    }
  });

  it("låter eleven visa texttypen med ett klick och välja vad som utmärker den", () => {
    const titles = new Set<string>();
    for (const { steps } of all) {
      for (const s of steps.filter((x) => x.short && x.phase === "traning")) {
        if (s.task.kind !== "click") throw new Error("fel uppgiftstyp");
        expect(s.task.need).toBe(1);
        expect(s.task.conclude?.filter((c) => c.right)).toHaveLength(1);
        const sentences = s.text!.paragraphs.flatMap(sentencesOf);
        for (const item of s.task.items) {
          expect(sentences.filter((x) => x.includes(item.phrase)), item.phrase).toHaveLength(1);
        }
        // Minst en mening i texten är inte ett rätt svar, så klicket betyder något
        const hits = sentences.filter((x) => s.task.kind === "click" && s.task.items.some((i) => x.includes(i.phrase)));
        expect(hits.length, s.id).toBeLessThan(sentences.length);
        titles.add(s.text!.title);
      }
    }
    expect(titles.size).toBe(3 * INTERESTS.length);
  });

  it("säger i kontrasttexten att den inte är sakprosa", () => {
    for (const { steps } of all) {
      const story = steps.find((s) => s.id.endsWith("_berattelse"))!;
      if (story.task.kind !== "click") throw new Error("fel uppgiftstyp");
      expect(story.task.say).toContain("inte sakprosa");
    }
  });
});

describe("de nya texttyperna kommer tillbaka i återkallningen", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));

  it("har en kort krönika eller recension sist i återkallningen i del 1, utan stöd", () => {
    const kinds = new Set<string>();
    for (const { interest, steps } of all) {
      const recall = steps.filter((s) => s.part === 1 && s.phase === "aterkallning" && s.text);
      const s = recall.at(-1)!;
      expect(s.short, interest).toBe(true);
      if (s.task.kind !== "choice") throw new Error("fel uppgiftstyp");
      expect(s.task.hint).toBeUndefined();
      // Källraden avslöjar inte vilken sorts text det är
      expect(s.text!.source).toBe("Kort text");
      const right = s.task.options.filter((o) => o.isCorrect);
      expect(right).toHaveLength(1);
      kinds.add(right[0].text.split(":")[0]);
      // Eleven har inte läst texten tidigare i lektionen
      expect(steps.filter((x) => x.text?.title === s.text!.title)).toHaveLength(1);
    }
    expect(kinds).toEqual(new Set(["En krönika", "En recension"]));
  });
});

describe("läsloggen: eleven får syn på hur hen själv läser", () => {
  const steps = buildSteps("musik");

  it("ligger sist i lektionen, efter slutdiagnosen och före läsprofilen", () => {
    const at = steps.findIndex((s) => s.id === "logg");
    expect(steps[at - 1].phase).toBe("diagnos");
    expect(steps[at + 1].id).toBe("resultat");
    expect(steps.at(-1)!.id).toBe("resultat");
    expect(steps[at].task).toBe(READING_LOG);
  });

  it("är kort: fyra frågor med ett klick var, och ett råd från Edda till varje svar", () => {
    expect(READING_LOG.questions.map((q) => q.id)).toEqual(["fastnar", "ord", "strategi", "onskar"]);
    for (const question of READING_LOG.questions) {
      expect(question.ask.endsWith("?")).toBe(true);
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map((o) => o.text)).size).toBe(4);
      for (const option of question.options) {
        expect(option.text.split(" ").length).toBeLessThanOrEqual(9);
        expect(option.reply.length).toBeGreaterThan(20);
      }
    }
  });

  it("sparar bara svar som finns bland alternativen", () => {
    const answer = READING_LOG.questions[1].options[0].text;
    const saved = parseProfile(JSON.stringify({ log: { ord: answer, fastnar: "något annat", okand: answer } }));
    expect(saved.log).toEqual({ ord: answer });
    expect(parseProfile(null).log).toEqual({});
  });
});

describe("elevens val: två av de valbara uppgifterna", () => {
  const all = INTERESTS.map((i) => ({ interest: i.id, steps: buildSteps(i.id) }));
  const menuOf = (steps: LessonStep[], part: number) =>
    steps.find((s) => s.part === part && s.task.kind === "menu");

  it("finns i del 1, 3 och 4, där det finns minst tre att välja mellan", () => {
    for (const { interest, steps } of all) {
      for (const part of [1, 3, 4]) {
        const menu = menuOf(steps, part);
        if (menu?.task.kind !== "menu") throw new Error(`valet saknas: del ${part} ${interest}`);
        expect(menu.task.pick).toBe(OPTIONAL_PICK);
        expect(menu.task.options.length).toBeGreaterThanOrEqual(3);
        const optional = steps.filter((s) => s.optional === menu.id);
        expect(optional.map((s) => s.id)).toEqual(menu.task.options.map((o) => o.id));
        // Valet kommer före uppgifterna, så att inget som redan är gjort tas bort
        expect(steps.indexOf(menu)).toBeLessThan(steps.indexOf(optional[0]));
        for (const option of menu.task.options) {
          expect(option.name).toBe(OPTIONAL_TASKS[option.id.split("_").at(-1)!].name);
          expect(option.about.split(" ").length).toBeLessThanOrEqual(10);
        }
      }
      // I del 2 finns för få valbara uppgifter, så där gör eleven dem som förut
      expect(menuOf(steps, 2)).toBeUndefined();
      expect(steps.some((s) => s.part === 2 && s.optional)).toBe(false);
    }
  });

  it("tar bort de uppgifter eleven inte valde, och bara dem", () => {
    for (const { steps } of all) {
      const menu = menuOf(steps, 3)!;
      if (menu.task.kind !== "menu") throw new Error("fel uppgiftstyp");
      const chosen = menu.task.options.slice(0, OPTIONAL_PICK).map((o) => o.id);
      const after = withChoices(steps, { [menu.id]: chosen });
      const dropped = menu.task.options.length - OPTIONAL_PICK;
      expect(after).toHaveLength(steps.length - dropped);
      expect(after.filter((s) => s.optional === menu.id).map((s) => s.id)).toEqual(chosen);
      // Kärnuppgifterna står kvar, och de andra delarnas valbara uppgifter är orörda
      expect(after.filter((s) => !s.optional)).toEqual(steps.filter((s) => !s.optional));
      expect(after.filter((s) => s.part === 4)).toEqual(steps.filter((s) => s.part === 4));
      // Utan val står allt kvar
      expect(withChoices(steps, {})).toEqual(steps);
    }
  });

  it("gör träningen kortare i del 3 och 4", () => {
    const steps = buildSteps("sport");
    const onText = (list: LessonStep[], part: number) =>
      list.filter((s) => s.part === part && s.id.includes("_trana_") && s.task.kind !== "menu").length;
    const choices: Record<string, string[]> = {};
    for (const part of [1, 3, 4]) {
      const menu = menuOf(steps, part)!;
      if (menu.task.kind === "menu") choices[menu.id] = menu.task.options.slice(0, OPTIONAL_PICK).map((o) => o.id);
    }
    const after = withChoices(steps, choices);
    expect(onText(after, 3)).toBe(onText(steps, 3) - 3);
    expect(onText(after, 4)).toBe(onText(steps, 4) - 2);
    expect(onText(after, 1)).toBe(onText(steps, 1) - 1);
  });
});
