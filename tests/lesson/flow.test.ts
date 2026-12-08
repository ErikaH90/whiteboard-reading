import { describe, expect, it } from "vitest";
import {
  DIAGNOS_MINUTES,
  INTERESTS,
  MAX_LEVEL,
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
  type AdaptState,
} from "../../app/lesson/flow";
import type { Phase, ReadingText } from "../../app/lesson/types";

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
    expect(practice.every((s) => s.leveled)).toBe(true);
    expect(recallWithText.every((s) => s.leveled)).toBe(true);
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
    const first = steps.findIndex((s) => s.part === 4 && s.phase === "traning");
    expect(steps[first].task.kind).toBe("choice");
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
  it.each(["sport", "gaming", "natur"] as const)("%s: del 4 slutar med en jämförelse utan stöd", (interest) => {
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
