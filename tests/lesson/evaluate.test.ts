import { describe, expect, it } from "vitest";
import { alignChecks, alignQuality, alignQuote, countLinks, reasoningQuality } from "../../app/ai/evaluate";

describe("efterbehandling av AI-bedömningen", () => {
  it("håller nivån förenlig med godkännandet", () => {
    expect(alignQuality(true, "inte_an")).toBe("grundlaggande");
    expect(alignQuality(true, "valutvecklad")).toBe("valutvecklad");
    expect(alignQuality(false, "valutvecklad")).toBe("grundlaggande");
    expect(alignQuality(false, "inte_an")).toBe("inte_an");
  });

  it("ger exakt en bock per krav", () => {
    expect(alignChecks([true, false], 2, true)).toEqual([true, false]);
    expect(alignChecks([true, false, true, true], 2, true)).toEqual([true, false]);
    expect(alignChecks([true], 3, false)).toEqual([true, false, false]);
    expect(alignChecks([], 2, true)).toEqual([true, true]);
  });

  it("pekar bara på fraser som står ordagrant i texten", () => {
    const text = "Elin var tretton år. Ett halvår senare var Elin lagkapten.";
    expect(alignQuote(" Elin var tretton år ", text)).toBe("Elin var tretton år");
    expect(alignQuote("Elin var fjorton år", text)).toBe("");
    expect(alignQuote("Elin var tretton år", "")).toBe("");
    expect(alignQuote("", text)).toBe("");
  });
});

describe("reasoningQuality (resonemangets nivå enligt kunskapskraven)", () => {
  const base = { claim: true, evidence: true, links: 0, otherSide: false, context: false };

  it("kräver påstående och belägg för att räknas alls", () => {
    expect(reasoningQuality({ ...base, claim: false, links: 3 })).toBe("inte_an");
    expect(reasoningQuality({ ...base, evidence: false, links: 3 })).toBe("inte_an");
  });

  it("är enkelt med påstående och belägg men högst ett led", () => {
    expect(reasoningQuality(base)).toBe("grundlaggande");
    expect(reasoningQuality({ ...base, links: 1, otherSide: true, context: true })).toBe("grundlaggande");
  });

  it("är utvecklat med orsak och följd i minst två led", () => {
    expect(reasoningQuality({ ...base, links: 2 })).toBe("utvecklad");
    expect(reasoningQuality({ ...base, links: 3, otherSide: true })).toBe("utvecklad");
    expect(reasoningQuality({ ...base, links: 3, context: true })).toBe("utvecklad");
  });

  it("är välutvecklat först med både andra sidan och ett större sammanhang", () => {
    expect(reasoningQuality({ ...base, links: 2, otherSide: true, context: true })).toBe("valutvecklad");
  });
});

describe("countLinks (led i ett resonemang)", () => {
  it("räknar orsaker och följder med vanliga bindeord", () => {
    expect(
      countLinks(
        "De får skador, eftersom samma muskler belastas. Det betyder att kroppen inte vilar, vilket leder till att de slutar.",
      ),
    ).toBe(3);
  });

  it("räknar också talspråk och enkla meningar", () => {
    expect(countLinks("nej för dom får skador när dom gör samma sak och då måste dom sluta")).toBe(2);
    expect(countLinks("de slutar så då blir det färre och därför att det är tråkigt")).toBe(2);
  });

  it("räknar inte småord som inte binder ihop något", () => {
    expect(countLinks("Det är bra för barn. Så är det. Då och då tränar de.")).toBe(0);
    expect(countLinks("Jag tycker inte det. I texten står det att de får skador.")).toBe(0);
  });
});
