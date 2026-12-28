import {
  calcOctalDigit,
  calcSymbolicTriplet,
  describeRoleBits,
  parseOctalDigit,
  parseOctalMode,
  parseSymbolicTriplet,
  PERMISSION_BITS,
  PERMISSION_ROLES,
  type PermissionBit,
  type PermissionRole,
  type RoleBits,
} from "@/lib/linux-permissions-model";

export interface RolePermissionMismatch {
  mode: string;
  role: PermissionRole;
  expectedBits: RoleBits;
  assertedSummary: string;
  wrongBits: Array<{ bit: PermissionBit; expected: boolean; claimed: boolean }>;
  explanationEn: string;
  explanationHi: string;
  explanationTe: string;
}

export interface ClaimBindingResult {
  modesChecked: string[];
  extractedClaimsCount: number;
  mismatches: RolePermissionMismatch[];
  omittedRolesByMode: Record<string, PermissionRole[]>;
  ambiguousModes: string[];
  summaryMessageEn: string | null;
  summaryMessageHi: string | null;
  summaryMessageTe: string | null;
}

const ROLE_PATTERNS: Array<{ role: PermissionRole; regex: RegExp }> = [
  // Match "everyone else" / "anyone else" / "everybody else" as `others` FIRST!
  {
    role: "others",
    regex:
      /\b(?:everyone\s+else|everybody\s+else|anyone\s+else|anybody\s+else|all\s+others?|other\s+users?|others?|the\s+rest|rest\s+of\s+(?:the\s+)?(?:users?|people))\b|अन्य\s+लोग|अन्य|बाकी\s+सब|ఇతరులు|మిగతా\s+వారు|ఇతర\s+వినియోగదారులు/i,
  },
  {
    role: "owner",
    regex:
      /\b(?:owner|file\s+owner|user)\b|(?:\(\s*u\s*\))|मालिक|ఓనర్|యజమాని/i,
  },
  {
    role: "group",
    regex:
      /\b(?:group|team\s+group|team)\b|(?:\(\s*g\s*\))|समूह|ग्रुप|సమూహం|గ్రూప్/i,
  },
];

const EVERYONE_ALL_REGEX =
  /\b(?:everyone|everybody|anyone|anybody|all\s+users?|public|world)\b(?!\s+else)|सभी\s+लोग|सभी|అందరూ|ప్రతి\s+ఒక్కరూ/i;

const NO_ACCESS_REGEX =
  /\bno\s+(?:permissions?|access|rights?|bits?)\b|\bnothing\b|\bnone\b|\bzero\s+access\b|\bzero\s+permissions?\b|\bno\s+one\s+can\b|\bcannot\s+(?:access|do\s+anything)\b|\bcan't\s+(?:access|do\s+anything)\b|\bhas\s+0\b|\bgets\s+0\b|\bblocked\b|\bdenied\b|कोई\s*(?:अनुमति|पहुँच|अधिकार)\s*नहीं|कुछ\s*नहीं|ఎలాంటి\s*(?:అనుమతి|యాక్సెస్)\s*లేదు|అనుమతి\s*లేదు|అనుమతి\s*ఇవ్వదు|అనుమతులు\s*లేవు|ఏమీ\s*లేదు/i;

const FULL_ACCESS_REGEX =
  /\bfull\s+(?:access|permissions?|control|rights?)\b|\ball\s+(?:permissions?|access|rights?|bits?)\b|\beverything\b|\bcomplete\s+access\b|पूर्ण\s*(?:पहुँच|अनुमति|अधिकार)|सभी\s*अनुमति|పూర్తి\s*(?:అనుమతి|అనుమతులు|యాక్సెస్)/i;

const EXCLUSIVITY_REGEX =
  /\bonly\b|\bjust\b|\bexclusively\b|\bsolely\b|-only\b|\bnothing\s+else\b|\bnot\s+anything\s+else\b|केवल|सिर्फ|मात्र|మాత్రమే|కేవలం/i;

const NEG_BEFORE_BIT_REGEX =
  /\b(?:no|not|cannot|can't|can\s+not|never|don't|do\s+not|does\s+not|doesn't|unable\s+to|denied|without|nor|neither)\b|नहीं|मत|లేద|కాదు|వద్దు|కూడదు|లేరు/i;

const BIT_PATTERNS: Record<PermissionBit, RegExp> = {
  r: /\bread(?:ing|able)?\b|\bview\b|पढ़(?:ने|ना| सकता| सकती| सकते)?|చదవ(?:డం|గలరు|లేరు|చ్చు|డానికి)?/i,
  w: /\bwrit(?:e|ing|able)\b|\bedit(?:ing)?\b|\bmodif(?:y|ying)\b|\bchange\b|लिख(?:ने|ना| सकता| सकती| सकते)?|రాయ(?:డం|గలరు|లేరు|చ్చు|డానికి)?|మార్చ/i,
  x: /\bexecut(?:e|ing|able)\b|\brun(?:ning)?\b|चला(?:ने|ना| सकता| सकती| सकते)?|अमल|అమలు|నడప/i,
};

const ROLE_LABELS_HI: Record<PermissionRole, string> = {
  owner: "owner (मालिक)",
  group: "group (समूह)",
  others: "others (अन्य)",
};

const ROLE_LABELS_TE: Record<PermissionRole, string> = {
  owner: "owner (యజమాని)",
  group: "group (సమూహం)",
  others: "others (ఇతరులు)",
};

interface SegmentRoleClaim {
  roles: PermissionRole[];
  claimed: Partial<Record<PermissionBit, boolean>>;
  exclusive: boolean;
  source: string;
}

/**
 * Splits a sentence into role-anchored fragments so clauses like
 * "the owner can only read, the group can read and write, and everyone else has no permissions"
 * evaluate each role strictly with ITS OWN permission phrase.
 */
function splitRoleSegments(sentence: string): Array<{ roles: PermissionRole[]; text: string }> {
  const rawParts = sentence
    .split(/[,;—]|(?:\band\b(?=\s+(?:(?:gives?|grants?|allows?|lets?|sets?|has|have|gets?|means?|with|for|that|to)\s+)?(?:the\s+)?(?:owner|file\s+owner|user|group|team|others?|everyone(?:\s+else)?|everybody(?:\s+else)?|anyone(?:\s+else)?|all\s+users?|public)))|(?:और\s+(?=(?:मालिक|समूह|ग्रुप|अन्य|बाकी)))|(?:మరియు\s+(?=(?:యజమాని|సమూహం|గ్రూప్|ఇతరులు|మిగతా)))|(?:\bwhile\b|\bwhereas\b|\bbut\b)/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const out: Array<{ roles: PermissionRole[]; text: string }> = [];
  for (const part of rawParts) {
    // Strip leading "with chmod 640" / "for mode 640" / "chmod 640 gives" so mode intro doesn't mask role start
    const roles: PermissionRole[] = [];
    let working = part;

    for (const rp of ROLE_PATTERNS) {
      if (rp.regex.test(working)) {
        if (!roles.includes(rp.role)) roles.push(rp.role);
        working = working.replace(new RegExp(rp.regex.source, "gi"), " ");
      }
    }

    // A fragment listing multiple distinct roles together with "permissions/bits" (e.g.
    // "read write execute permissions owner group others ki untayi") is a general topic list,
    // NOT a claim granting identical bits to every role on the mode.
    if (roles.length >= 2 && !EVERYONE_ALL_REGEX.test(part)) {
      continue;
    }

    // Handle "everyone" / "all users" (without "else") -> binds all 3 roles!
    if (roles.length === 0 && EVERYONE_ALL_REGEX.test(part)) {
      roles.push("owner", "group", "others");
    }

    if (roles.length > 0) {
      out.push({ roles, text: part });
    }
  }
  return out;
}

function isBitNegatedLocally(text: string, bitRegex: RegExp): boolean {
  const m = bitRegex.exec(text);
  if (!m) return false;
  // Look closely BEFORE the action word (up to 32 chars), and also handle Hindi/Telugu trailing negation!
  const before = text.slice(Math.max(0, m.index - 32), m.index);
  // "does not only read" / "not just read" means the bit IS granted (plus more), NOT denied!
  if (
    /\b(?:not|doesn't|does\s+not|don't|do\s+not|cannot|can't)\s+(?:only|just|solely|exclusively)\s*$/i.test(
      before
    )
  ) {
    return false;
  }
  if (NEG_BEFORE_BIT_REGEX.test(before)) return true;

  // Handle "read and write are NOT allowed" / "cannot read or write"
  const after = text.slice(m.index + m[0].length, m.index + m[0].length + 28);
  if (
    /^\s*(?:is|are)?\s*(?:not|denied|blocked|forbidden|disallowed|prohibited)\b|^\s*(?:नहीं|लेద|లేరు|కూడదు|వద్దు)/i.test(
      after
    )
  ) {
    return true;
  }

  // Handle "cannot read and write" / "neither read nor write"
  if (/\b(?:cannot|can't|can\s+not|no|neither)\b[^.;]{0,28}$/i.test(before)) {
    return true;
  }
  return false;
}

function extractClaimFromSegment(
  roles: PermissionRole[],
  segmentText: string
): SegmentRoleClaim | null {
  const text = segmentText.trim();

  // 1. Symbolic triplet explicitly attached to role (e.g., "owner gets rw-", "group has r--", "others ---")
  const symMatch = /(?:^|[\s(:=])([r-][w-][x-])(?:$|[\s),.:;])/i.exec(text);
  if (symMatch && symMatch[1]) {
    const parsed = parseSymbolicTriplet(symMatch[1]);
    if (parsed) {
      return { roles, claimed: parsed, exclusive: true, source: text };
    }
  }

  // 2. Numeric octal digit assigned directly to a single role (e.g., "owner = 6", "owner gets 4", "group is 6", "others 0")
  if (roles.length === 1) {
    const digitMatch =
      /(?:=|is|gets?|has|have|gives?|means?|equals?|becomes?|:|\s)\s*([0-7])\s*(?:$|[).,;])/i.exec(
        text.replace(/\b[0-7]{3}\b/g, " ")
      );
    // Avoid misreading standalone bit weights like "read is 4"
    const isBitWeightPhrase = /\b(?:read|write|execute|r|w|x)\s*(?:is|=|means|equals?)\s*[124]\b/i.test(
      text
    );
    if (digitMatch && digitMatch[1] && !isBitWeightPhrase) {
      const d = Number(digitMatch[1]);
      if (d >= 0 && d <= 7) {
        return {
          roles,
          claimed: parseOctalDigit(d),
          exclusive: true,
          source: text,
        };
      }
    }
  }

  // 3. Explicit "no permissions" / "no access" / "nothing" / "none"
  if (NO_ACCESS_REGEX.test(text)) {
    return {
      roles,
      claimed: { r: false, w: false, x: false },
      exclusive: true,
      source: text,
    };
  }

  // 4. Explicit "full access" / "all permissions"
  if (FULL_ACCESS_REGEX.test(text)) {
    const negatedFull = /\b(?:not|cannot|can't|no|never|without|unsafe|shouldn't|should\s+not)\b[^.;]{0,24}(?:full|all|everything)/i.test(
      text
    );
    if (!negatedFull) {
      return {
        roles,
        claimed: { r: true, w: true, x: true },
        exclusive: true,
        source: text,
      };
    }
  }

  // 5. Named actions (read / write / execute, plus Telugu & Hindi) with negation + exclusivity!
  const claimed: Partial<Record<PermissionBit, boolean>> = {};
  let foundAny = false;
  for (const bit of PERMISSION_BITS) {
    const re = BIT_PATTERNS[bit];
    if (re.test(text)) {
      foundAny = true;
      const negated = isBitNegatedLocally(text, re);
      claimed[bit] = !negated;
    }
  }

  // 6. Bare symbolic shorthand letters inside a role phrase (e.g., "owner has r and w", "group has only r")
  if (!foundAny) {
    const letterChecks: Array<[PermissionBit, RegExp]> = [
      ["r", /(?:^|[\s,(])r(?=$|[\s,.)/])/],
      ["w", /(?:^|[\s,(])w(?=$|[\s,.)/])/],
      ["x", /(?:^|[\s,(])x(?=$|[\s,.)/])/],
    ];
    for (const [bit, re] of letterChecks) {
      if (re.test(text)) {
        foundAny = true;
        claimed[bit] = !isBitNegatedLocally(text, re);
      }
    }
  }

  if (!foundAny) return null;

  const negatedExclusivity =
    /\b(?:not|doesn't|does\s+not|don't|do\s+not|cannot|can't)\s+(?:only|just|solely|exclusively)\b/i.test(
      text
    );
  const exclusive = EXCLUSIVITY_REGEX.test(text) && !negatedExclusivity;
  // If exclusivity is stated ("can only read", "read-only"), every unmentioned bit is asserted FALSE!
  if (exclusive) {
    for (const bit of PERMISSION_BITS) {
      if (claimed[bit] === undefined) {
        claimed[bit] = false;
      }
    }
  }

  return { roles, claimed, exclusive, source: text };
}

/**
 * Verifies every role-bound permission claim against the mathematically derived
 * octal permission matrix for the mode named in the SAME sentence scope.
 * Never uses hard-coded sentence matching; works for 640, 650, 600, 644, 755, 777, etc.
 */
export function verifyPermissionClaims(explanation: string): ClaimBindingResult {
  const sentences = explanation
    .split(/[.!?;।]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const modesCheckedSet = new Set<string>();
  const mentionedRolesByMode: Record<string, Set<PermissionRole>> = {};
  const mismatches: RolePermissionMismatch[] = [];
  const seenMismatchKey = new Set<string>();
  const ambiguousModesSet = new Set<string>();
  let extractedClaimsCount = 0;

  let activeMode: string | null = null;

  for (const sentence of sentences) {
    const modeMatches = Array.from(sentence.matchAll(/\b([0-7]{3})\b/g)).map(
      (m) => m[1]!
    );
    const hasPermissionWords =
      /(?:read|write|execute|edit|run|permissions?|access|owner|group|others?|everyone|rwx|rw-|r--|r-x|---|पढ़|लिख|चला|मालिक|समूह|अन्य|చదవ|రాయ|అమలు|యజమాని|సమూహం|ఇతరులు|అనుమతి)/i.test(
        sentence
      );

    // Pick the sentence's explicit octal mode if present; otherwise skip inheriting if sentence is just bit-weight intro
    if (modeMatches.length > 0) {
      activeMode = modeMatches[0]!;
    }
    if (!activeMode || modeMatches.length > 1) {
      // Multiple modes inside one short sentence can be ambiguous — skip automatic role binding rather than guessing!
      if (modeMatches.length > 1 && hasPermissionWords) {
        for (const mm of modeMatches) ambiguousModesSet.add(mm);
      }
      continue;
    }

    const matrix = parseOctalMode(activeMode);
    if (!matrix) continue;

    // Skip sentences that ONLY warn "chmod 777 is unsafe" with no role assertion
    const segments = splitRoleSegments(sentence);
    if (segments.length === 0) {
      continue;
    }

    // Check claims only when the sentence explicitly mentions a mode OR directly continues a mode claim
    const shouldCheck =
      modeMatches.length === 1 ||
      /\b(?:it|this\s+mode|here|owner|group|others?|everyone\s+else)\b|मालिक|समूह|ग्रुप|अन्य|యజమాని|సమూహం|గ్రూప్|ఇతరులు/i.test(
        sentence
      );
    if (!shouldCheck) continue;

    modesCheckedSet.add(activeMode);
    mentionedRolesByMode[activeMode] ??= new Set<PermissionRole>();

    let boundInSentence = 0;
    for (const seg of segments) {
      const claim = extractClaimFromSegment(seg.roles, seg.text);
      if (!claim) continue;
      boundInSentence += 1;
      extractedClaimsCount += 1;

      for (const role of claim.roles) {
        mentionedRolesByMode[activeMode]!.add(role);
        const expected = matrix[role];
        const wrongBits: Array<{ bit: PermissionBit; expected: boolean; claimed: boolean }> = [];

        for (const bit of PERMISSION_BITS) {
          const claimedVal = claim.claimed[bit];
          if (claimedVal !== undefined && claimedVal !== expected[bit]) {
            wrongBits.push({ bit, expected: expected[bit], claimed: claimedVal });
          }
        }

        if (wrongBits.length > 0) {
          const key = `${activeMode}:${role}`;
          if (seenMismatchKey.has(key)) continue;
          seenMismatchKey.add(key);

          const expectedDigit = calcOctalDigit(expected);
          const expectedSym = calcSymbolicTriplet(expected);
          const expectedDesc = describeRoleBits(expected);

          // Summarize asserted bits concisely for clear corrective feedback
          const assertedParts: string[] = [];
          for (const bit of PERMISSION_BITS) {
            const v = claim.claimed[bit];
            if (v === true) {
              assertedParts.push(bit === "r" ? "read" : bit === "w" ? "write" : "execute");
            }
          }
          const assertedSummary =
            assertedParts.length === 0
              ? "no permissions"
              : claim.exclusive
                ? `${assertedParts.join(" and ")} only`
                : `can ${assertedParts.join(" and ")}`;

          const wrongListEn = wrongBits
            .map((wb) => {
              const name = wb.bit === "r" ? "read" : wb.bit === "w" ? "write" : "execute";
              return wb.claimed
                ? `incorrectly grants ${name}`
                : `incorrectly omits/denies ${name}`;
            })
            .join(", ");

          mismatches.push({
            mode: activeMode,
            role,
            expectedBits: expected,
            assertedSummary,
            wrongBits,
            explanationEn: `For chmod ${activeMode}, ${role} gets ${expectedDigit} (${expectedSym}: ${expectedDesc}) — your claim (${assertedSummary}) ${wrongListEn}.`,
            explanationHi: `chmod ${activeMode} में ${ROLE_LABELS_HI[role]} को ${expectedDigit} (${expectedSym}: ${expectedDesc}) मिलता है — आपके उत्तर (${assertedSummary}) में त्रुटि है।`,
            explanationTe: `chmod ${activeMode} లో ${ROLE_LABELS_TE[role]} కు ${expectedDigit} (${expectedSym}: ${expectedDesc}) ఉంటుంది — మీ సమాధానంలో (${assertedSummary}) తప్పు ఉంది.`,
          });
        }
      }
    }

    if (modeMatches.length === 1 && boundInSentence === 0 && hasPermissionWords) {
      ambiguousModesSet.add(activeMode);
    }
  }

  const omittedRolesByMode: Record<string, PermissionRole[]> = {};
  for (const mode of modesCheckedSet) {
    const seen = mentionedRolesByMode[mode] ?? new Set<PermissionRole>();
    omittedRolesByMode[mode] = PERMISSION_ROLES.filter((r) => !seen.has(r));
  }

  const summaryMessageEn =
    mismatches.length > 0
      ? mismatches.map((m) => m.explanationEn).join(" ")
      : null;
  const summaryMessageHi =
    mismatches.length > 0
      ? mismatches.map((m) => m.explanationHi).join(" ")
      : null;
  const summaryMessageTe =
    mismatches.length > 0
      ? mismatches.map((m) => m.explanationTe).join(" ")
      : null;

  return {
    modesChecked: Array.from(modesCheckedSet),
    extractedClaimsCount,
    mismatches,
    omittedRolesByMode,
    ambiguousModes: Array.from(ambiguousModesSet),
    summaryMessageEn,
    summaryMessageHi,
    summaryMessageTe,
  };
}
