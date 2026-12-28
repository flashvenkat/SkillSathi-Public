import { describe, expect, it } from "vitest";
import { evaluateTeachBackDemo } from "@/lib/evaluate-demo";
import { getLessonById } from "@/lib/lessons";

const linux = getLessonById("linux-permissions-01")!;

const ANSWER_A =
  "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can read and write, the group can only read, and everyone else has no permissions. Giving everyone full access with 777 is unsafe.";

const ANSWER_B =
  "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can only read, the group can read and write, and everyone else has no permissions. Giving everyone full access with 777 is unsafe.";

describe("P0 Reproduction — chmod 640 owner/group swap defect", () => {
  it("Answer A (correct chmod 640 role bindings) passes cleanly", () => {
    const res = evaluateTeachBackDemo(linux, ANSWER_A);
    expect(res.score).toBe(100);
    expect(res.detectedMisconceptions).toEqual([]);
  });

  it("Answer B (swapped owner/group on chmod 640) MUST fail, explain wrong permissions, and block mastery", () => {
    const res = evaluateTeachBackDemo(linux, ANSWER_B);
    expect(res.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(res.score).toBeLessThanOrEqual(33);
    expect(res.summary.en.toLowerCase()).toContain("owner");
    expect(res.summary.en.toLowerCase()).toContain("group");
  });

  it("blocks incomplete, contradictory, paraphrased-swap, and HI/TE swapped answers from false mastery", () => {
    const incomplete = evaluateTeachBackDemo(linux, "With chmod 640, the owner can read and write.");
    expect(incomplete.score).toBeLessThan(100);

    const contradictory = evaluateTeachBackDemo(
      linux,
      "Read is 4, write is 2, execute is 1. With chmod 640 the owner can read and write. With chmod 640 the owner can only read and group can read and write."
    );
    expect(contradictory.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(contradictory.score).toBeLessThanOrEqual(33);

    const paraphraseSwap = evaluateTeachBackDemo(
      linux,
      "Read is 4, write is 2, execute is 1. 640 means only reading for owner, reading and writing for group, and nothing for others."
    );
    expect(paraphraseSwap.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(paraphraseSwap.score).toBeLessThanOrEqual(33);

    const hiBad = evaluateTeachBackDemo(
      linux,
      "read 4, write 2, execute 1 होता है। chmod 640 में मालिक केवल पढ़ सकता है और समूह पढ़ और लिख सकता है और अन्य को कोई अनुमति नहीं है।"
    );
    expect(hiBad.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(hiBad.score).toBeLessThanOrEqual(33);

    const teBad = evaluateTeachBackDemo(
      linux,
      "read 4, write 2, execute 1. chmod 640 లో యజమాని మాత్రమే చదవగలరు, సమూహం చదవడం మరియు రాయడం చేయగలరు, ఇతరులు అనుమతి లేదు."
    );
    expect(teBad.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(teBad.score).toBeLessThanOrEqual(33);

    const teGood = evaluateTeachBackDemo(
      linux,
      "read 4, write 2, execute 1 ఉంటుంది. chmod 640 లో యజమాని చదవడం మరియు రాయడం చేయగలరు, సమూహం మాత్రమే చదవగలరు, ఇతరులు అనుమతి లేదు."
    );
    expect(teGood.detectedMisconceptions).toEqual([]);
    expect(teGood.score).toBe(100);
  });

  it("does NOT penalize valid negation explaining what chmod 640 denies", () => {
    const validNeg = evaluateTeachBackDemo(
      linux,
      "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can read and write, the group cannot write, and others cannot read or write."
    );
    expect(validNeg.detectedMisconceptions).toEqual([]);
    expect(validNeg.score).toBe(100);
  });

  it("catches verb-bridged parenthetical swapped-role paraphrases discovered in independent judge audit", () => {
    const verbBridgedSwap = evaluateTeachBackDemo(
      linux,
      "Read is 4, write is 2 and execute is 1. chmod 640 gives owner only read (4) and gives team group read and write (6), and others have no permissions."
    );
    expect(verbBridgedSwap.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(verbBridgedSwap.score).toBeLessThanOrEqual(33);

    const grantsSwap = evaluateTeachBackDemo(
      linux,
      "Read is 4, write is 2, execute is 1. chmod 640 gives owner read only and grants group read and write."
    );
    expect(grantsSwap.detectedMisconceptions).toContain("mode_role_mismatch");
    expect(grantsSwap.score).toBeLessThanOrEqual(33);
  });
});
