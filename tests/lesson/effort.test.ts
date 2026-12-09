import { INTERESTS, buildSteps } from "../../app/lesson/flow";
import { describe, expect, it } from "vitest";
import {
  isRealAttempt,
  minReadSeconds,
  moodOf,
  type EffortEvent,
  HELPED,
  commonMiss,
  noteChecks,
  whyWorthIt,
  bestHelp,
  helpReply,
} from "../../app/lesson/effort";

describe("isRealAttempt (hjälp kostar ett riktigt försök)", () => {
  it.each([
    "",
    "   ",
    "vet inte",
    "Jag vet inte.",
    "jag fattar inte",
    "ingen aning",
    "idk",
    "orkar inte",
    "ge mig svaret",
    "vad är svaret?",
    "???",
    "ja",
    "det är bra",
    "asdf asdf asdf asdf",
    "aaaaaaa aaaaaaa aaaaa aaaa",
  ])("räknar inte %j som ett försök", (answer) => {
    expect(isRealAttempt(answer)).toBe(false);
  });

  it.each([
    "Det är en debattartikel för skribenten kräver något",
    "nej för dom får skador när dom tränar samma sak",
    "Jag vet inte riktigt men jag tror att hon var ledsen för att ingen pratade med henne",
    "Texten handlar om träd i städer",
  ])("räknar %j som ett försök", (answer) => {
    expect(isRealAttempt(answer)).toBe(true);
  });

  it("räknar inte samma svar en gång till som ett nytt försök", () => {
    const answer = "Det är en debattartikel för skribenten kräver något";
    expect(isRealAttempt(answer, answer)).toBe(false);
    expect(isRealAttempt(`  ${answer.toUpperCase()} `, answer)).toBe(false);
    expect(isRealAttempt(`${answer} och använder värdeladdade ord`, answer)).toBe(true);
  });
});

describe("moodOf (uttråkad, uppgiven eller frustrerad)", () => {
  const e = (kind: EffortEvent["kind"], seconds: number): EffortEvent => ({ kind, seconds });

  it("ser uppgivenhet när eleven två gånger i rad inte försöker", () => {
    expect(moodOf([e("correct", 20), e("dodge", 5), e("dodge", 4)])).toBe("uppgiven");
    expect(moodOf([e("dodge", 5), e("wrong", 30)])).toBeNull();
  });

  it("ser frustration vid tre fel i rad där eleven gissar snabbt", () => {
    expect(moodOf([e("wrong", 3), e("wrong", 2), e("wrong", 12)])).toBe("frustrerad");
    expect(moodOf([e("wrong", 30), e("wrong", 40), e("wrong", 25)])).toBeNull();
  });

  it("ser uttråkning vid tre snabba rätt i rad", () => {
    expect(moodOf([e("correct", 3), e("correct", 4), e("correct", 2)])).toBe("uttrakad");
    expect(moodOf([e("correct", 3), e("correct", 40), e("correct", 2)])).toBeNull();
  });

  it("säger ingenting när underlaget är för litet", () => {
    expect(moodOf([])).toBeNull();
    expect(moodOf([e("wrong", 2)])).toBeNull();
  });
});

describe("minReadSeconds (skydd mot att klicka förbi texten)", () => {
  it("växer med textens längd men blir aldrig orimligt lång", () => {
    expect(minReadSeconds(50)).toBeLessThan(minReadSeconds(300));
    expect(minReadSeconds(850)).toBeLessThanOrEqual(60);
    expect(minReadSeconds(10)).toBeGreaterThanOrEqual(3);
  });
});

describe("vad hjälpte när det tog stopp", () => {
  it("påminner om det eleven oftast har sagt hjälper", () => {
    expect(bestHelp({})).toBeNull();
    expect(bestHelp({ reread: 1, word: 3 })).toBe("leta efter ett viktigt ord");
  });

  it("påminner aldrig om Eddas ledtråd, för den kan eleven inte ge sig själv", () => {
    expect(bestHelp({ edda: 5 })).toBeNull();
    expect(bestHelp({ edda: 5, card: 1 })).toBe("titta på strategikortet");
    expect(helpReply("edda")).toMatch(/läsa om stycket/);
    // Edda motiverar inte med provet varje gång
    for (const h of HELPED) expect(helpReply(h.id)).not.toMatch(/provet/);
    expect(HELPED.filter((h) => h.again === null).map((h) => h.id)).toEqual(["edda"]);
  });
});

describe("varför övningen är värd mödan", () => {
  const steps = INTERESTS.flatMap((i) => buildSteps(i.id));
  const practice = steps.filter((s) => s.phase === "traning");

  it("har ett kort skäl för varje uppgift i träningen", () => {
    for (const s of practice) {
      const why = whyWorthIt(s.task);
      expect(why.length, s.id).toBeGreaterThan(10);
      expect(why.split(" ").length, s.id).toBeLessThanOrEqual(18);
    }
  });

  it("handlar om vad eleven vinner, inte om provet eller om vad eleven måste", () => {
    for (const s of practice) {
      expect(whyWorthIt(s.task), s.id).not.toMatch(/provet|måste|\bska\b/i);
    }
  });

  it("varierar mellan uppgifterna i ett kapitel", () => {
    for (const part of [1, 2, 3, 4]) {
      const whys = new Set(
        practice.filter((s) => s.part === part && s.id.includes("_sport_")).map((s) => whyWorthIt(s.task)),
      );
      expect(whys.size, `del ${part}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("felmönster: Edda tar ett kliv fram, och ett tillbaka", () => {
  const miss = [{ label: "Belägg", met: false }, { label: "Påstående", met: true }];

  it("tar upp ett krav först när det har saknats flera gånger", () => {
    const once = noteChecks({}, "resonera", miss);
    expect(commonMiss(once, "resonera", ["Belägg", "Påstående"])).toBeNull();
    const twice = noteChecks(once, "resonera", miss);
    expect(commonMiss(twice, "resonera", ["Belägg", "Påstående"])).toBe("Belägg");
    // Bara krav som uppgiften faktiskt har
    expect(commonMiss(twice, "resonera", ["Påstående"])).toBeNull();
    expect(commonMiss(twice, "sammanfatta", ["Belägg"])).toBeNull();
  });

  it("backar när eleven får med kravet igen", () => {
    let weak = noteChecks(noteChecks({}, "resonera", miss), "resonera", miss);
    weak = noteChecks(weak, "resonera", [{ label: "Belägg", met: true }]);
    expect(commonMiss(weak, "resonera", ["Belägg"])).toBeNull();
    weak = noteChecks(weak, "resonera", [{ label: "Belägg", met: true }]);
    expect(weak.resonera).toEqual({});
  });
});
