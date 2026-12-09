import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, hasProgress, parseProfile } from "../../app/lesson/profileStore";

describe("sparad lärprofil", () => {
  it("börjar tom när inget är sparat eller när det sparade är trasigt", () => {
    expect(parseProfile(null)).toEqual(EMPTY_PROFILE);
    expect(parseProfile("inte json")).toEqual(EMPTY_PROFILE);
    expect(parseProfile("[1,2]").levels.resonera.level).toBe(1);
  });

  it("läser tillbaka nivåer, karta och senaste utfall", () => {
    const saved = parseProfile(
      JSON.stringify({
        interest: "natur",
        levels: { resonera: { level: 3, streak: 1 } },
        map: { resonera: 2, sammanfatta: 1 },
        lastOutcomes: { resonera: "correct_with_support" },
        longestText: 172,
      }),
    );
    expect(saved.interest).toBe("natur");
    expect(saved.levels.resonera).toEqual({ level: 3, streak: 1 });
    expect(saved.levels.texttyp).toEqual({ level: 1, streak: 0 });
    expect(saved.map.resonera).toBe(2);
    expect(saved.lastOutcomes.resonera).toBe("correct_with_support");
    expect(saved.longestText).toBe(172);
    expect(hasProgress(saved)).toBe(true);
  });

  it("släpper inte in värden utanför skalan", () => {
    const saved = parseProfile(
      JSON.stringify({
        interest: "hackare",
        levels: { resonera: { level: 99, streak: -3 } },
        map: { resonera: 7 },
        lastOutcomes: { resonera: "fusk" },
        longestText: "massor",
      }),
    );
    expect(saved).toEqual(EMPTY_PROFILE);
    expect(hasProgress(saved)).toBe(false);
  });
});

describe("sparar vad eleven säger hjälper", () => {
  it("läser bara kända strategier med rimliga tal", () => {
    const saved = parseProfile(JSON.stringify({ helped: { reread: 2, okänd: 4, word: -1, card: "x" } }));
    expect(saved.helped).toEqual({ reread: 2 });
    expect(parseProfile("{}").helped).toEqual({});
  });
});

describe("sparar felmönster och platsen i lektionen", () => {
  it("läser bara rimliga felmönster", () => {
    const saved = parseProfile(
      JSON.stringify({ weak: { resonera: { Belägg: 3, Konstigt: -2, X: "a" }, okänd: { A: 1 } } }),
    );
    expect(saved.weak).toEqual({ resonera: { Belägg: 3 } });
  });

  it("läser platsen i lektionen, men inte trasiga värden", () => {
    expect(parseProfile(JSON.stringify({ resume: { stepId: "del2_sport_trana_1", part: 2 } })).resume).toEqual({
      stepId: "del2_sport_trana_1",
      part: 2,
    });
    expect(parseProfile(JSON.stringify({ resume: { stepId: "<script>", part: 2 } })).resume).toBeNull();
    expect(parseProfile("{}").resume).toBeNull();
  });
});
