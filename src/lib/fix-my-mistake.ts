import {
  diffPermissionMatrices,
  matrixToOctal,
  parseOctalMode,
  type PermissionMatrix,
} from "@/lib/linux-permissions-model";

export interface FixAttemptEvaluation {
  octal: string;
  targetMode: string;
  correct: boolean;
  headlineConsequence: string;
  diffs: ReturnType<typeof diffPermissionMatrices>;
}

export function evaluatePermissionAttempt(
  matrix: PermissionMatrix,
  targetMode: string
): FixAttemptEvaluation {
  const expected = parseOctalMode(targetMode);
  if (!expected) {
    throw new Error(`Invalid target octal mode: ${targetMode}`);
  }
  const octal = matrixToOctal(matrix);
  const diffs = diffPermissionMatrices(matrix, expected);
  const correct = diffs.length === 0;
  const headlineConsequence = correct
    ? `Exact match for chmod ${targetMode}. Every role has only the access it needs.`
    : diffs[0]!.consequence;

  return {
    octal,
    targetMode,
    correct,
    headlineConsequence,
    diffs,
  };
}

export interface VivaCheckResult {
  correct: boolean;
  feedback: string;
}

/**
 * Deterministic offline viva-style check for:
 * "Which permission does the group lose when chmod 650 changes to 640?"
 * Correct answer: execute permission (1 / x). Read (4 / r) remains.
 * Accepts English, Hindi, and Telugu responses without hard-coded full sentences.
 */
export function evaluateVivaMiddleDigitDrop(answer: string): VivaCheckResult {
  const raw = answer.trim().toLowerCase();
  if (raw.length < 1) {
    return {
      correct: false,
      feedback:
        "Please name the permission the group loses when chmod 650 changes to 640 (e.g., execute, read, or write).",
    };
  }

  const normalized = raw.replace(/[.!?।,;]+/g, " | ");
  const clauses = normalized
    .split("|")
    .map((c) => c.trim())
    .filter(Boolean);

  const execRegex = /\b(execute|exec|run|running|script|\bx\b|1)\b|चला|रन|एक्जीक्यूट|एक्सिक्यूट|అమలు|నడప/i;
  const readRegex = /\b(read|reading|\br\b|4)\b|पढ़|చదవ/i;
  const writeRegex = /\b(write|writing|edit|editing|\bw\b|2)\b|लिख|రాయ/i;
  const allAccessRegex = /\b(all\s+(?:access|permissions?)|everything|full\s+access|no\s+access)\b|सभी\s*अनुमति|పూర్తి\s*అనుమతి/i;
  const staysRegex =
    /\b(remain(?:s|ed)?|stay(?:s|ed)?|keep(?:s|t)?|kept|still\s+(?:has|have|can)|unchanged|retains?|not\s+lost|doesn't\s+lose|does\s+not\s+lose|not\s+removed|intact)\b|रहता|रहती|रहेगा|बचा|ఉంటుంది|ఉంటాయి|పోదు|మారదు/i;
  const wrongRoleClaimRegex =
    /\b(owner|others?|everyone|public)\s+(?:loses?|drops?|misses?)\b|मालिक\s*खो|अन्य\s*खो|యజమాని\s*కోల్పో|ఇతరులు\s*కోల్పో/i;

  if (wrongRoleClaimRegex.test(raw)) {
    return {
      correct: false,
      feedback:
        "Check which digit changed: 650 → 640 only changes the middle digit (group) from 5 (r-x) to 4 (r--). Owner (6) and others (0) stay unchanged.",
    };
  }

  if (allAccessRegex.test(raw)) {
    return {
      correct: false,
      feedback:
        "Not all access is lost! In chmod 640 the group still has 4 (r--: read). Only execute (1 / x) is removed from 5 (r-x).",
    };
  }

  const mentionsExec = execRegex.test(raw);
  const claimsReadLost = clauses.some((c) => readRegex.test(c) && !staysRegex.test(c));
  const claimsWriteLost = clauses.some((c) => writeRegex.test(c) && !staysRegex.test(c));
  const mentionsExecAsKeptOnly =
    mentionsExec &&
    clauses.some((c) => execRegex.test(c) && staysRegex.test(c)) &&
    !clauses.some((c) => execRegex.test(c) && !staysRegex.test(c));

  if (mentionsExecAsKeptOnly) {
    return {
      correct: false,
      feedback:
        "Reverse check: execute (1 / x) is the permission that is REMOVED when 5 (4+1) drops to 4. Read (4 / r) remains.",
    };
  }

  if (claimsReadLost && claimsWriteLost) {
    return {
      correct: false,
      feedback:
        "Neither read nor write is lost. Read (4) remains for the group, and the group never had write (2) in 650. Only execute (1 / x) is lost.",
    };
  }

  if (claimsReadLost) {
    return {
      correct: false,
      feedback:
        "Read (4 / r) remains! Dropping the middle digit from 5 (r-x = 4+1) to 4 (r-- = 4) removes execute (1 / x), not read.",
    };
  }

  if (claimsWriteLost) {
    return {
      correct: false,
      feedback:
        "The group never had write (2 / w) in chmod 650 (5 = 4+1 = read + execute). Dropping 5 to 4 removes execute (1 / x); read remains.",
    };
  }

  if (mentionsExec) {
    return {
      correct: true,
      feedback:
        "Correct! Changing chmod 650 (r-x) to 640 (r--) removes execute (1 / x) permission from the group. Read (4 / r) remains.",
    };
  }

  return {
    correct: false,
    feedback:
      "Compare the group digit in 650 (5 = 4+1 = r-x) vs 640 (4 = r--). Name the single permission bit that drops to 0.",
  };
}

export interface PythonBoundaryResult {
  accepted: boolean;
  reason: string;
  category: "valid" | "whitespace_trimmed_valid" | "out_of_range" | "unsafe_code" | "invalid_type";
}

/**
 * Safe, zero-eval Python boundary validator for age/percentage input in range 1..100.
 * Never executes learner input.
 */
export function evaluatePythonBoundaryInput(rawInput: string): PythonBoundaryResult {
  if (/\b(eval|exec|__import__|os\.system|subprocess)\b/i.test(rawInput)) {
    return {
      accepted: false,
      category: "unsafe_code",
      reason: "Rejected: code-like payload detected. Never pass untrusted text to eval() or exec().",
    };
  }
  const trimmed = rawInput.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) {
    return {
      accepted: false,
      category: "invalid_type",
      reason: "Rejected (ValueError): input is not a clean whole number.",
    };
  }
  const value = Number(trimmed);
  if (value < 1 || value > 100) {
    return {
      accepted: false,
      category: "out_of_range",
      reason: `Rejected (range check): ${value} is a valid integer, but outside the allowed 1–100 boundary.`,
    };
  }
  if (rawInput !== trimmed) {
    return {
      accepted: true,
      category: "whitespace_trimmed_valid",
      reason: `Accepted after .strip(): ${value} is inside 1–100.`,
    };
  }
  return {
    accepted: true,
    category: "valid",
    reason: `Accepted: ${value} is a valid integer inside 1–100.`,
  };
}
