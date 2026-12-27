import { describe, expect, it } from "vitest";
import {
  diffPermissionMatrices,
  matrixToOctal,
  parseOctalMode,
} from "@/lib/linux-permissions-model";
import { verifyPermissionClaims } from "@/lib/permission-claim-verifier";

describe("linux-permissions-model (single source of truth)", () => {
  it("parses 640 and 650 accurately and computes cell diffs", () => {
    const m640 = parseOctalMode("640")!;
    expect(m640.owner).toEqual({ r: true, w: true, x: false });
    expect(m640.group).toEqual({ r: true, w: false, x: false });
    expect(m640.others).toEqual({ r: false, w: false, x: false });
    expect(matrixToOctal(m640)).toBe("640");

    const m650 = parseOctalMode("650")!;
    expect(m650.group).toEqual({ r: true, w: false, x: true });
    const diffs = diffPermissionMatrices(m640, m650);
    expect(diffs).toHaveLength(1);
    expect(diffs[0]?.role).toBe("group");
    expect(diffs[0]?.bit).toBe("x");
  });

  it("rejects non-octal modes cleanly", () => {
    expect(parseOctalMode("888")).toBeNull();
    expect(parseOctalMode("64")).toBeNull();
    expect(parseOctalMode("abc")).toBeNull();
  });
});

describe("permission-claim-verifier (actor + action + mode + negation + exclusivity)", () => {
  it("passes Answer A (correct chmod 640 role bindings)", () => {
    const res = verifyPermissionClaims(
      "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can read and write, the group can only read, and everyone else has no permissions. Giving everyone full access with 777 is unsafe."
    );
    expect(res.mismatches).toEqual([]);
    expect(res.modesChecked).toContain("640");
  });

  it("catches Answer B (swapped owner/group on chmod 640) and names BOTH wrong roles", () => {
    const res = verifyPermissionClaims(
      "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can only read, the group can read and write, and everyone else has no permissions. Giving everyone full access with 777 is unsafe."
    );
    expect(res.mismatches).toHaveLength(2);
    const roles = res.mismatches.map((m) => m.role).sort();
    expect(roles).toEqual(["group", "owner"]);
    expect(res.summaryMessageEn).toContain("6 (rw-");
    expect(res.summaryMessageEn).toContain("4 (r--");
  });

  it("handles reordered roles (others first, then group, then owner)", () => {
    const good = verifyPermissionClaims(
      "For chmod 640, others have no access, the group has only read, and the owner can read and write."
    );
    expect(good.mismatches).toEqual([]);

    const bad = verifyPermissionClaims(
      "For chmod 640, others have no access, the group can read and write, and the owner has only read."
    );
    expect(bad.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);
  });

  it("handles symbolic triplets (rw-, r--, r-x, ---) and numeric assignments", () => {
    const okSym = verifyPermissionClaims(
      "chmod 650 gives owner rw-, group r-x, and others ---."
    );
    expect(okSym.mismatches).toEqual([]);

    const badSym = verifyPermissionClaims(
      "chmod 650 gives owner r-x, group rw-, and others ---."
    );
    expect(badSym.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);

    const badNum = verifyPermissionClaims(
      "With chmod 640, owner gets 4, group gets 6, and others get 0."
    );
    expect(badNum.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);
  });

  it("catches wrong exclusivity (owner read-only on 640) and wrong grants (group write on 640)", () => {
    const ownerReadOnly = verifyPermissionClaims(
      "With chmod 640, the owner is read-only."
    );
    expect(ownerReadOnly.mismatches).toHaveLength(1);
    expect(ownerReadOnly.mismatches[0]?.role).toBe("owner");

    const groupWrite = verifyPermissionClaims(
      "With chmod 640, the group can write to the file."
    );
    expect(groupWrite.mismatches).toHaveLength(1);
    expect(groupWrite.mismatches[0]?.role).toBe("group");
  });

  it("does NOT confuse negated claims with false grants", () => {
    const res = verifyPermissionClaims(
      "With chmod 640, the owner can read and write, the group cannot write, and others cannot read or write."
    );
    expect(res.mismatches).toEqual([]);
  });

  it("distinguishes omitted facts from contradictions", () => {
    const res = verifyPermissionClaims(
      "With chmod 640, the owner can read and write."
    );
    expect(res.mismatches).toEqual([]);
    expect(res.omittedRolesByMode["640"]).toEqual(["group", "others"]);
  });

  it("works accurately for different valid modes like 600, 650, and 755", () => {
    expect(
      verifyPermissionClaims(
        "chmod 600 means owner can read and write, group has no access, and others have no access."
      ).mismatches
    ).toEqual([]);
    expect(
      verifyPermissionClaims(
        "chmod 600 means group can read."
      ).mismatches[0]?.role
    ).toBe("group");
    expect(
      verifyPermissionClaims(
        "chmod 755 means owner can read, write, and execute, group can only read and execute, and others can only read and execute."
      ).mismatches
    ).toEqual([]);
  });

  it("verifies Telugu and Hindi role-bound claims (including Telugu రాయడం write bit & 2-sentence HI/TE)", () => {
    const teBad = verifyPermissionClaims(
      "chmod 640 లో యజమాని మాత్రమే చదవగలరు, సమూహం చదవడం మరియు రాయడం చేయగలరు, ఇతరులు అనుమతి లేదు."
    );
    expect(teBad.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);

    const teGood = verifyPermissionClaims(
      "chmod 640 లో యజమాని చదవడం మరియు రాయడం చేయగలరు, సమూహం మాత్రమే చదవగలరు, ఇతరులు అనుమతి లేదు."
    );
    expect(teGood.mismatches).toEqual([]);

    const hiBad = verifyPermissionClaims(
      "chmod 640 में मालिक केवल पढ़ सकता है और समूह पढ़ और लिख सकता है।"
    );
    expect(hiBad.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);

    const hiTwoSentenceBad = verifyPermissionClaims(
      "chmod 640 सुरक्षित अनुमति है। मालिक केवल पढ़ सकता है और समूह लिख सकता है।"
    );
    expect(hiTwoSentenceBad.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);
  });

  it("handles unseen paraphrases, contradictory claims, and 'not only' negation safely", () => {
    const paraphraseSwap = verifyPermissionClaims(
      "640 means only reading for owner, reading and writing for group, and nothing for others."
    );
    expect(paraphraseSwap.mismatches.map((m) => m.role).sort()).toEqual(["group", "owner"]);

    const contradictory = verifyPermissionClaims(
      "With chmod 640, the owner can read and write. With chmod 640, the owner can only read."
    );
    expect(contradictory.mismatches.some((m) => m.role === "owner")).toBe(true);

    const notOnly = verifyPermissionClaims(
      "With chmod 640, the owner does not only read — the owner can read and write."
    );
    expect(notOnly.mismatches).toEqual([]);
  });

  it("detects ambiguous multi-mode sentences cleanly without false claims", () => {
    const res = verifyPermissionClaims(
      "Compare chmod 640 and 777 when checking permissions."
    );
    expect(res.mismatches).toEqual([]);
    expect(res.ambiguousModes).toContain("640");
  });
});
