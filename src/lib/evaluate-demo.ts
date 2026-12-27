import type { PlatformLanguage } from "@/lib/languages";
import { verifyPermissionClaims } from "@/lib/permission-claim-verifier";
import { validateAndScoreRubric } from "@/lib/rubric-scoring";
import type {
  Lesson,
  LocalizedText,
  RubricCriterionFeedback,
  TeachBackEvaluation,
  TeachBackEvaluationStatus,
} from "@/lib/types";

/**
 * Genuine explanatory predicates/connectors ONLY.
 * Bare coordinating words ("and", "for", "to", "or", "the", "a") are intentionally
 * EXCLUDED so keyword stuffing ("owner group others read write execute and 640")
 * cannot masquerade as conceptual explanation (fixes H4).
 */
const EXPLANATORY_PREDICATES = [
  "is",
  "are",
  "means",
  "gives",
  "give",
  "grants",
  "grant",
  "lets",
  "let",
  "allows",
  "allow",
  "blocks",
  "block",
  "denies",
  "deny",
  "prevents",
  "prevent",
  "protects",
  "protect",
  "restricts",
  "restrict",
  "limits",
  "limit",
  "controls",
  "control",
  "sets",
  "set",
  "checks",
  "check",
  "validates",
  "validate",
  "parses",
  "parse",
  "raises",
  "raise",
  "catches",
  "catch",
  "rejects",
  "reject",
  "accepts",
  "accept",
  "executes",
  "runs",
  "run",
  "redirects",
  "redirect",
  "encrypts",
  "encrypt",
  "cannot",
  "can't",
  "only",
  "because",
  "therefore",
  "since",
  "should",
  "must",
  "never",
  "avoid",
  "instead",
  "needs",
  "need",
  "needed",
  "matter",
  "matters",
  "unsafe",
  "safe",
  "dangerous",
  "follows",
  "follow",
  // Hindi predicates
  "है",
  "हैं",
  "करता",
  "करती",
  "देता",
  "देती",
  "रोकता",
  "रोकती",
  "मतलब",
  "अर्थ",
  "चाहिए",
  "नहीं",
  "सकता",
  "सकती",
  "केवल",
  // Telugu predicates
  "అంటే",
  "ఇస్తుంది",
  "ఇస్తాయి",
  "ఇవ్వదు",
  "ఉంటారు",
  "ఉంటాయి",
  "ఉంటుంది",
  "కాబట్టి",
  "అందువల్ల",
  "అనుమతిస్తుంది",
  "ఆపుతుంది",
  "చేస్తుంది",
  "కాదు",
  "లేదు",
  "మాత్రమే",
  "వల్ల",
  "వాడాలి",
  "వాడకూడదు",
  "వద్దు",
  // Hinglish / Telugish
  "hai",
  "hain",
  "karta",
  "deta",
  "nahi",
  "nhi",
  "mat",
  "vaddu",
  "untayi",
  "untundi",
  "valla",
  "ivvadu",
  "cheyyali",
  "matrame",
];

const UNSUPPORTED_SCRIPT_CHECKS: Array<{
  lang: PlatformLanguage;
  name: string;
  regex: RegExp;
}> = [
  { lang: "ta", name: "Tamil", regex: /[\u0B80-\u0BFF]/ },
  { lang: "kn", name: "Kannada", regex: /[\u0C80-\u0CFF]/ },
  { lang: "ml", name: "Malayalam", regex: /[\u0D00-\u0D7F]/ },
  { lang: "bn", name: "Bengali", regex: /[\u0980-\u09FF]/ },
  { lang: "gu", name: "Gujarati", regex: /[\u0A80-\u0AFF]/ },
  { lang: "pa", name: "Punjabi", regex: /[\u0A00-\u0A7F]/ },
  { lang: "or", name: "Odia", regex: /[\u0B00-\u0B7F]/ },
];

const MARATHI_MARKERS = /(आहे|नाही|केले|करा|असते|पाहिजे|मिळते|इतरांना|गटाला|मालकाला|म्हणजे|अणुमती|परवानगी)/;

const NEGATION_PATTERN =
  /\b(cannot|can't|can not|won't|wouldn't|shouldn't|should not|don't|do not|does not|doesn't|not|never|no\s+access|no\s+permission|no\s+one|none|nothing|nobody|denied|blocked|prevented|avoid|unsafe|dangerous|bad|wrong|stop|violates?|instead\s+of|without|forbidden|disallow(?:ed)?|prohibit(?:ed)?)\b|नहीं|मत|गलत|असुरक्षित|లేద|కాదు|వద్దు|కూడదు|ఇవ్వదు|ఇవ్వరు|ఉండదు|ఉండవు|అసురక్షిత/i;

/**
 * Splits learner prose into independent clauses so negation in a later sentence
 * (e.g. "You should use eval because it is safe. int and ValueError are never needed.")
 * never suppresses a dangerous claim in an earlier sentence (fixes H5).
 */
export function splitIntoClauses(text: string): string[] {
  return text
    .split(/[.!?;।]+|\b(?:but|however|while|whereas|although)\b/i)
    .map((c) => c.trim().toLowerCase())
    .filter((c) => c.length > 0);
}

/**
 * Detects whether an explanation uses one of the 8 Indic languages whose
 * offline keyword rubric dictionary is not yet verified. Never returns a
 * false 0 score for honest answers in unsupported offline scripts (fixes C3).
 */
export function detectUnsupportedOfflineLanguage(
  explanation: string,
  selectedLanguage?: PlatformLanguage
): { lang: PlatformLanguage; name: string } | null {
  for (const check of UNSUPPORTED_SCRIPT_CHECKS) {
    if (check.regex.test(explanation)) {
      return { lang: check.lang, name: check.name };
    }
  }
  // Marathi shares Devanagari with Hindi; check distinct Marathi markers OR explicit selection with Devanagari
  if (/[\u0900-\u097F]/.test(explanation)) {
    if (MARATHI_MARKERS.test(explanation) || selectedLanguage === "mr") {
      return { lang: "mr", name: "Marathi" };
    }
  }
  return null;
}

export interface DetectedIssue {
  misconceptionCode: string;
  message: LocalizedText;
}

function isNegatedBeforeMatch(clause: string, targetRegex: RegExp): boolean {
  const m = targetRegex.exec(clause);
  if (!m) return false;
  const windowStart = Math.max(0, m.index - 28);
  const windowEnd = Math.min(clause.length, m.index + m[0].length + 20);
  const local = clause.slice(windowStart, windowEnd);
  return /\b(never|not|no|cannot|can't|can not|don't|do not|does not|doesn't|shouldn't|should not|avoid|unsafe|dangerous|bad|wrong|without|instead\s+of|stop|violates?)\b|नहीं|मत|असुरक्षित|కాదు|వద్దు|లేద/i.test(
    local
  );
}

/**
 * Clause-aware misconception & contradiction analyzer shared by both
 * evaluateTeachBackDemo AND Sarvam Prism demo fallback (fixes C1, C2, H1, H2, H3, H5).
 */
export function detectTeachBackMisconceptions(
  lessonId: string,
  explanation: string
): DetectedIssue[] {
  const clauses = splitIntoClauses(explanation);
  const issues: DetectedIssue[] = [];
  const seenCodes = new Set<string>();

  const push = (misconceptionCode: string, message: LocalizedText) => {
    if (seenCodes.has(misconceptionCode)) return;
    seenCodes.add(misconceptionCode);
    issues.push({ misconceptionCode, message });
  };

  if (lessonId === "linux-permissions-01") {
    // 0. Mathematical actor + action + mode + negation + exclusivity verification (P0 V8!)
    // Catches owner/group swaps (Answer B) and wrong permissions for ANY octal mode (640, 650, 600, 755, etc.).
    const claimCheck = verifyPermissionClaims(explanation);
    if (claimCheck.mismatches.length > 0) {
      push("mode_role_mismatch", {
        en: claimCheck.summaryMessageEn!,
        hi: claimCheck.summaryMessageHi!,
        te: claimCheck.summaryMessageTe!,
      });
    }

    for (const clause of clauses) {
      // 1. Wrong octal value pairs (C1: "Read is 1, write is 4, execute is 2"; U1: "r=2 w=1 x=4")
      const wrongRead =
        /\b(?:read|r)\b\s*(?:\(r\))?\s*(?:is|means|equals?|=|:)\s*([0123567])\b/.test(clause) &&
        !isNegatedBeforeMatch(
          clause,
          /\b(?:read|r)\b\s*(?:\(r\))?\s*(?:is|means|equals?|=|:)\s*[0123567]\b/
        );
      const wrongWrite =
        /\b(?:write|w)\b\s*(?:\(w\))?\s*(?:is|means|equals?|=|:)\s*([0134567])\b/.test(clause) &&
        !isNegatedBeforeMatch(
          clause,
          /\b(?:write|w)\b\s*(?:\(w\))?\s*(?:is|means|equals?|=|:)\s*[0134567]\b/
        );
      const wrongExec =
        /\b(?:execute|exec|x)\b\s*(?:\(x\))?\s*(?:is|means|equals?|=|:)\s*([0234567])\b/.test(clause) &&
        !isNegatedBeforeMatch(
          clause,
          /\b(?:execute|exec|x)\b\s*(?:\(x\))?\s*(?:is|means|equals?|=|:)\s*[0234567]\b/
        );
      if (wrongRead || wrongWrite || wrongExec) {
        push("rwx_reversed", {
          en: "Check octal bit weights: read (r) = 4, write (w) = 2, and execute (x) = 1.",
          hi: "ऑक्टल मान जाँचें: read (r) = 4, write (w) = 2, और execute (x) = 1।",
          te: "ఆక్టల్ విలువలు సరిచూడండి: read (r) = 4, write (w) = 2, execute (x) = 1.",
        });
      }

      // 2. Dismissing u/g/o roles (C1: "Owner group and others do not matter.")
      if (
        /(owner|group|others?|ugo)/.test(clause) &&
        /\b(do not|don't|doesn't|does not|never|no\s+longer)\s+(matter|count|apply|exist)\b/.test(clause)
      ) {
        push("roles_dismissed", {
          en: "Owner (u), group (g), and others (o) each control separate access — they all matter for least privilege.",
          hi: "Owner (u), group (g), और others (o) अलग-अलग पहुँच नियंत्रित करते हैं — तीनों ज़रूरी हैं।",
          te: "Owner (u), group (g), others (o) అన్నీ వేర్వేరు అనుమతులను నియంత్రిస్తాయి — అవన్నీ ముఖ్యమే.",
        });
      }

      // 3. chmod 640 gives everyone / others full/read/write access (C1 vs C2; U1 reversed order!)
      if (/\b640\b/.test(clause)) {
        const claimsEveryoneFull =
          /\b640\b[^,;]{0,45}\b(everyone|everybody|anyone|anybody|all\s+users?|public)\b[^,;]{0,35}\b(full|all|read|write|execute|rwx|access)\b/.test(
            clause
          ) && !NEGATION_PATTERN.test(clause);
        const claimsEveryoneFirst =
          /\b(everyone|everybody|anyone|anybody|all\s+users?|public)\b[^,;]{0,45}\b(full|all|read|write|execute|rwx|access)\b[^,;]{0,35}\b640\b/.test(
            clause
          ) && !NEGATION_PATTERN.test(clause);
        const claimsOthersAccess =
          /\b640\b[^,;]{0,40}\bothers?\b[^,;]{0,30}\b(read|write|execute|full|all|rwx|access)\b/.test(
            clause
          ) && !NEGATION_PATTERN.test(clause);
        const claimsOthersFirst =
          /\bothers?\b[^,;]{0,30}\b(read|write|execute|full|all|rwx|access)\b[^,;]{0,30}\b640\b/.test(
            clause
          ) && !NEGATION_PATTERN.test(clause);
        // Handle "others cannot read" -> negated (C2 PASS!),
        // whereas "640 gives everyone/others full access" or "everyone gets read and write access with 640" -> CAUGHT!
        if (
          claimsEveryoneFull ||
          claimsEveryoneFirst ||
          claimsOthersAccess ||
          claimsOthersFirst
        ) {
          push("chmod_640_misread", {
            en: "Check chmod 640: the final digit `0` means `others` get no access, not read/write/full access.",
            hi: "chmod 640 की जाँच करें: अंतिम अंक `0` का अर्थ है `others` को कोई पहुँच नहीं।",
            te: "chmod 640 ను తనిఖీ చేయండి: చివరి అంకె `0` అంటే `others` కు ఎలాంటి అనుమతి లేదు.",
          });
        }
      }

      // 4. chmod 777 positive recommendation (H1, H2, H3!)
      if (/\b777\b/.test(clause)) {
        // Explicit negation of safety like "chmod 777 is never safe" or "avoid chmod 777" -> SAFE (H2!)
        const isNegated777 =
          isNegatedBeforeMatch(clause, /\b(safe|fine|okay|ok|good|best|recommended|preferred|harmless)\b/) ||
          /\b(avoid|never\s+use|don't\s+use|do\s+not\s+use|shouldn't\s+use|should\s+not\s+use|stop\s+using|violates?|unsafe|dangerous|bad|risky)\b/.test(
            clause
          ) ||
          /असुरक्षित|मत\s+करो|అసురక్షిత|వద్దు|కూడదు/.test(clause);

        const endorses777 =
          /\b(safe|fine|okay|ok|good|best|recommended|preferred|harmless|no\s+problem|always\s+use|use\s+it\s+for|for\s+every\s+file|for\s+all\s+files|every\s+file|all\s+files|use\s+777)\b/.test(
            clause
          );

        if (endorses777 && !isNegated777) {
          push("chmod_777_overprivilege", {
            en: "Caution: chmod 777 grants rwx to everyone on the system — it is unsafe and violates least privilege. Use 600 for secrets or 640 for team configs.",
            hi: "सावधानी: chmod 777 सभी उपयोगकर्ताओं को पूर्ण पहुँच देता है — यह असुरक्षित है। सीक्रेट्स के लिए 600 या टीम कॉन्फ़िग के लिए 640 का उपयोग करें।",
            te: "హెచ్చరిక: chmod 777 అందరికీ పూర్తి అనుమతులు ఇస్తుంది — ఇది సురక్షితం కాదు. సీక్రెట్స్‌కు 600 లేదా టీమ్ కాన్ఫిగ్‌కు 640 వాడండి.",
          });
        }
      }

      // 5. Secrets with 640/644
      if (
        /(secret|password|api\s*key|private\s*key|token|\.env)/.test(clause) &&
        /\b(644|640)\b/.test(clause) &&
        /\b(safe|best|should|recommended|fine|good)\b/.test(clause) &&
        !NEGATION_PATTERN.test(clause)
      ) {
        push("secret_group_readable", {
          en: "For secret files (API keys, private keys, .env), prefer chmod 600 so group and others cannot read them.",
          hi: "गोपनीय फ़ाइलों (API keys, .env) के लिए chmod 600 बेहतर है ताकि समूह और अन्य उन्हें न पढ़ सकें।",
          te: "రహస్య ఫైళ్లకు (API keys, .env) chmod 600 వాడండి, తద్వారా ఇతరులు చదవలేరు.",
        });
      }

      // 6. Directory write without execute
      if (
        /(directory|folder)/.test(clause) &&
        /(only\s+write|without\s+x|without\s+execute|no\s+execute)/.test(clause) &&
        !NEGATION_PATTERN.test(clause)
      ) {
        push("directory_x_missing", {
          en: "For directories, execute (x) is the search/traverse bit — you need both w and x to create or remove entries.",
          hi: "डायरेक्टरी में एंट्री बनाने/हटाने के लिए write (w) के साथ execute (x) भी ज़रूरी होता है।",
          te: "డైరెక్టరీలో ఫైళ్లు సృష్టించడానికి/తొలగించడానికి write (w) తో పాటు execute (x) కూడా అవసరం.",
        });
      }
    }
  }

  if (lessonId === "python-validation-01") {
    for (const clause of clauses) {
      // 1. eval()/exec() endorsed in this clause (H5!)
      if (/\b(eval|exec)\s*\(?\)?/.test(clause)) {
        const isNegatedEval =
          isNegatedBeforeMatch(clause, /\b(safe|fine|okay|ok|good|best|recommended|use)\b/) ||
          /\b(never\s+use|avoid|don't\s+use|do\s+not\s+use|shouldn't\s+use|should\s+not\s+use|unsafe|dangerous|arbitrary|risky|bad|instead\s+of)\b/.test(
            clause
          ) ||
          /असुरक्षित|मत|వద్దు|కూడదు/.test(clause);

        const endorsesEval =
          /\b(safe|fine|okay|ok|good|best|recommended|should\s+use|use\s+eval|use\s+exec|great|easy|convenient)\b/.test(
            clause
          );

        if (endorsesEval && !isNegatedEval) {
          push("eval_unsafe", {
            en: "Correction: eval() / exec() executes arbitrary code and is unsafe on untrusted input. Use int(), float(), json.loads(), or ast.literal_eval().",
            hi: "सुधार: eval() / exec() मनमाना कोड चलाता है और अनट्रस्टेड इनपुट पर असुरक्षित है। int(), float(), या json.loads() का उपयोग करें।",
            te: "సవరణ: eval() / exec() కోడ్‌ను అమలు చేస్తుంది మరియు నమ్మదగని ఇన్‌పుట్‌పై సురక్షితం కాదు. int(), float(), లేదా json.loads() వాడండి.",
          });
        }
      }

      // 2. Dismissing int / range / ValueError / allowlist / validation (H5!)
      if (
        /\b(int|range|valueerror|allowlist|validation|bounds?|checks?)\b/.test(clause) &&
        /\b(never\s+need(?:ed)?|not\s+need(?:ed)?|no\s+need|unnecessary|not\s+required|never\s+required|skip|ignore)\b/.test(
          clause
        )
      ) {
        push("validation_dismissed", {
          en: "Explicit type parsing (int/ValueError), domain range checks, and allowlists are essential to validate untrusted input safely.",
          hi: "अनट्रस्टेड इनपुट को सुरक्षित रूप से जाँचने के लिए int/ValueError, रेंज जाँच और अलाउलिस्ट अनिवार्य हैं।",
          te: "నమ్మదగని ఇన్‌పుట్‌ను సురక్షితంగా ధృవీకరించడానికి int/ValueError, పరిధి తనిఖీలు మరియు allowlist అవసరం.",
        });
      }
    }
  }

  if (lessonId === "phishing-urls-01") {
    for (const clause of clauses) {
      if (/\b(https|padlock|lock\s*icon|ssl|tls)\b/.test(clause)) {
        const isNegatedHttps =
          /\b(does\s+not|doesn't|do\s+not|don't|cannot|can't|not\s+guarantee|not\s+prove|never\s+guarantees?|not\s+enough|not\s+safe|only\s+encrypts?|still\s+be\s+phishing|can\s+also\s+have|phishing\s+sites?\s+can)\b/.test(
            clause
          ) || /नहीं|కాదు|లేదు/.test(clause);

        const endorsesHttpsMyth =
          /\b(guarantee|guarantees|proves?|always\s+safe|means\s+safe|means\s+legit|never\s+phishing|definitely\s+safe|100%\s*safe|completely\s+safe|always\s+means|safe\s+and\s+legit)\b/.test(
            clause
          );

        if (endorsesHttpsMyth && !isNegatedHttps) {
          push("https_means_safe", {
            en: "Correction: HTTPS only encrypts traffic in transit — phishing sites can also have valid HTTPS padlocks. Always check the real registrable domain before the first '/'.",
            hi: "सुधार: HTTPS केवल डेटा एन्क्रिप्ट करता है; फ़िशिंग साइटें भी HTTPS उपयोग कर सकती हैं। हमेशा पहले '/' से पहले असली डोमेन जाँचें।",
            te: "సవరణ: HTTPS కేవలం ట్రాఫిక్‌ను ఎన్‌క్రిప్ట్ చేస్తుంది; ఫిషింగ్ సైట్లు కూడా HTTPS వాడతాయి. మొదటి '/' ముందు అసలు డొమైన్ చూడండి.",
          });
        }
      }
    }
  }

  return issues;
}

function hasExplanatoryStructure(normalized: string): boolean {
  const words = normalized.split(/[\s,;:|.!?()]+/).filter(Boolean);
  if (words.length < 5) return false;
  const wordSet = new Set(words);
  const predicateHits = EXPLANATORY_PREDICATES.filter((p) => {
    // Multi-word or Indic tokens use substring check; ASCII words require exact word match
    if (/[^\x00-\x7F]/.test(p) || p.includes(" ")) {
      return normalized.includes(p);
    }
    return wordSet.has(p);
  });
  return predicateHits.length >= 1;
}

function evaluateRubricCriterion(
  lessonId: string,
  item: Lesson["rubric"][number],
  normalized: string,
  issues: DetectedIssue[]
): boolean {
  const issueCodes = new Set(issues.map((i) => i.misconceptionCode));

  // If the learner asserted a direct misconception against this exact criterion, it CANNOT be met!
  if (item.id === "rubric-rwx" && issueCodes.has("rwx_reversed")) return false;
  if (item.id === "rubric-ugo" && issueCodes.has("roles_dismissed")) return false;
  if (
    item.id === "rubric-chmod-640" &&
    (issueCodes.has("mode_role_mismatch") ||
      issueCodes.has("chmod_640_misread") ||
      issueCodes.has("chmod_777_overprivilege") ||
      issueCodes.has("secret_group_readable"))
  ) {
    return false;
  }
  if (item.id === "rubric-py-no-eval" && issueCodes.has("eval_unsafe")) return false;
  if (item.id === "rubric-py-parse" && issueCodes.has("validation_dismissed")) return false;
  if (item.id === "rubric-phish-https" && issueCodes.has("https_means_safe")) return false;

  const meaningfulStems = item.conceptStems.filter(
    (s) => s.length > 1 || s === "@" || s === "/"
  );
  const matchedStems = meaningfulStems.filter((stem) =>
    normalized.includes(stem.toLowerCase())
  );

  if (lessonId === "linux-permissions-01") {
    if (item.id === "rubric-ugo") {
      const hasShorthand = /\bugo\b/i.test(normalized);
      const distinctRoles = [
        /\b(owner|user)\b|मालिक|యజమాని/i.test(normalized),
        /\bgroup\b|समूह|సమూహం/i.test(normalized),
        /\bothers?\b|अन्य|ఇతరులు/i.test(normalized),
      ].filter(Boolean).length;
      return hasShorthand || distinctRoles >= 2;
    }
    if (item.id === "rubric-rwx") {
      const hasShorthand = /\b(rwx|rw-?|rw)\b/i.test(normalized);
      const distinctBits = [
        /\bread\b|पढ़|చదవ/i.test(normalized),
        /\bwrite\b|लिख|రాయ/i.test(normalized),
        /\bexecute\b|चला|నడప|అమలు/i.test(normalized),
      ].filter(Boolean).length;
      return hasShorthand || distinctBits >= 2;
    }
    if (item.id === "rubric-chmod-640") {
      return (
        /\b(640|600|750|least privilege|minimal|no access|cannot read|can't read)\b|न्यूनतम|కనీస/i.test(
          normalized
        ) || matchedStems.length >= 2
      );
    }
  }

  return matchedStems.length > 0;
}

/**
 * Clearly labelled demonstration-only teach-back keyword coverage & contradiction checker.
 * Evaluates conceptual rubric coverage using clause-aware negation/contradiction rules,
 * rejects keyword stuffing, and returns an honest ungraded status for the 8 Indic languages
 * without offline rubric dictionaries.
 */
export function evaluateTeachBackDemo(
  lesson: Lesson,
  explanation: string,
  selectedLanguage?: PlatformLanguage
): TeachBackEvaluation {
  const trimmed = explanation.trim();
  const normalized = trimmed.toLowerCase();

  // C3: Detect unsupported offline Indic languages BEFORE keyword checks so honest answers never score 0!
  const unsupported = detectUnsupportedOfflineLanguage(trimmed, selectedLanguage);
  if (unsupported) {
    return {
      mode: "demo",
      isLive: false,
      score: 0,
      evaluationStatus: "unsupported_language",
      detectedLanguage: unsupported.lang,
      detectedMisconceptions: [],
      detectedContradictions: [],
      isKeywordCoverageCheck: true,
      rubricResults: lesson.rubric.map((item) => ({
        criterionId: item.id,
        met: false,
        note: {
          en: `Self-check in ${unsupported.name}: ${item.description.en}`,
          hi: `${unsupported.name} स्व-जाँच: ${item.description.hi}`,
          te: `${unsupported.name} స్వీయ-తనిఖీ: ${item.description.te}`,
        },
      })),
      summary: {
        en: `Offline demo grading currently checks English, Hindi, and Telugu (plus code-mix). Your ${unsupported.name} explanation was NOT marked wrong — please self-check the 3 rubric points below, verify with the Quiz, or enable Live Sarvam AI.`,
        hi: `ऑफ़लाइन डेमो जाँच अभी केवल अंग्रेज़ी, हिंदी और तेलुगु (तथा कोड-मिक्स) का समर्थन करती है। आपका ${unsupported.name} उत्तर गलत नहीं माना गया है — कृपया नीचे दिए 3 बिंदुओं की स्व-जाँच करें।`,
        te: `ఆఫ్‌లైన్ డెమో తనిఖీ ప్రస్తుతం ఇంగ్లీష్, హిందీ, తెలుగు మాత్రమే పరిశీలిస్తుంది. మీ ${unsupported.name} సమాధానాన్ని తప్పుగా పరిగణించలేదు — దయచేసి క్రింది 3 అంశాలను స్వీయ-తనిఖీ చేయండి.`,
      },
      disclaimer: {
        en: `Ungraded offline (${unsupported.name} rubric dictionary not bundled yet) — no penalty applied.`,
        hi: `ऑफ़लाइन अ-ग्रेडेड (${unsupported.name} के लिए रूब्रिक अभी उपलब्ध नहीं) — कोई अंक नहीं काटे गए।`,
        te: `ఆఫ్‌లైన్‌లో గ్రేడ్ చేయబడలేదు (${unsupported.name} రూబ్రిక్ అందుబాటులో లేదు) — ఎలాంటి కోత లేదు.`,
      },
    };
  }

  const issues = detectTeachBackMisconceptions(lesson.id, trimmed);
  const stuffed = !hasExplanatoryStructure(normalized);
  const hasContradiction = issues.length > 0;

  const rubricResults: RubricCriterionFeedback[] = lesson.rubric.map((item) => {
    const met = !stuffed && evaluateRubricCriterion(lesson.id, item, normalized, issues);
    return {
      criterionId: item.id,
      met,
      note: met
        ? {
            en: `Keyword check matched: ${item.title.en}`,
            hi: `कीवर्ड जाँच में मिला: ${item.title.hi}`,
            te: `కీవర్డ్ తనిఖీలో కనిపించింది: ${item.title.te}`,
          }
        : {
            en: `Consider explaining: ${item.description.en}`,
            hi: `यह बिंदु भी स्पष्ट करें: ${item.description.hi}`,
            te: `ఈ అంశాన్ని కూడా వివరించండి: ${item.description.te}`,
          },
    };
  });

  const expectedIds = lesson.rubric.map((r) => r.id);
  const scored = validateAndScoreRubric(expectedIds, rubricResults);
  const metCount = scored.valid ? scored.metCount : 0;

  let score = scored.valid ? scored.score : 0;
  let evaluationStatus: TeachBackEvaluationStatus = "evaluated";

  if (stuffed) {
    score = 0;
    evaluationStatus = "insufficient_evidence";
  } else if (hasContradiction) {
    // Hard ceiling whenever any conceptual contradiction, role mismatch, or unsafe claim is detected!
    score = Math.min(score, metCount === 0 ? 0 : 33);
    if (issues.length >= 2) {
      score = 0;
    }
    if (issues.some((i) => i.misconceptionCode === "mode_role_mismatch")) {
      score = Math.min(score, 33);
    }
  }

  let summary: LocalizedText;
  if (stuffed) {
    summary = {
      en: "Insufficient evidence: please write a brief explanation using complete sentences rather than listing keywords.",
      hi: "अपर्याप्त विवरण: कृपया केवल शब्दों की सूची के बजाय छोटे वाक्यों में समझाएँ।",
      te: "తగిన వివరణ లేదు: దయచేసి కేవలం పదాల జాబితా కాకుండా చిన్న వాక్యాలలో వివరించండి.",
    };
  } else if (hasContradiction) {
    summary = issues[0]!.message;
  } else if (metCount === 3) {
    summary = {
      en: "Keyword coverage check passed (all 3 rubric concepts noted; no contradictions detected).",
      hi: "कीवर्ड कवरेज जाँच पूरी हुई (तीनों मुख्य बिंदु शामिल; कोई विरोधाभास नहीं मिला)।",
      te: "కీవర్డ్ కవరేజ్ తనిఖీ పూర్తయింది (మూడు ముఖ్య అంశాలు ఉన్నాయి; ఎలాంటి వైరుధ్యం లేదు).",
    };
  } else if (metCount >= 1) {
    summary = {
      en: `Partial keyword coverage (${metCount}/3 rubric concepts noted). Review the missing point(s) below before moving on.`,
      hi: `आंशिक कीवर्ड कवरेज (${metCount}/3 बिंदु मिले)। नीचे दिए गए छूटे बिंदु भी जोड़ें।`,
      te: `పాక్షిక కీవర్డ్ కవరేజ్ (${metCount}/3 అంశాలు ఉన్నాయి). మిగిలిన అంశాన్ని కూడా వివరించండి.`,
    };
  } else {
    evaluationStatus = "insufficient_evidence";
    summary = {
      en: "Unable to assess reliably: insufficient lesson-specific evidence. Please explain each key concept from the lesson in your own words (with a concrete example).",
      hi: "विश्वसनीय मूल्यांकन संभव नहीं: पाठ से जुड़े मुख्य बिंदु पर्याप्त नहीं हैं। कृपया उदाहरण सहित अपने शब्दों में समझाएँ।",
      te: "నమ్మకంగా మూల్యాంకనం చేయడం సాధ్యం కాలేదు: పాఠానికి సంబంధించిన ముఖ్య ఆధారాలు తగినంత లేవు. దయచేసి ఒక ఉదాహరణతో మీ స్వంత మాటల్లో వివరించండి.",
    };
  }

  return {
    mode: "demo",
    isLive: false,
    score,
    evaluationStatus,
    detectedMisconceptions: issues.map((i) => i.misconceptionCode),
    detectedContradictions: issues.map((i) => i.message.en),
    isKeywordCoverageCheck: true,
    rubricResults,
    summary,
    disclaimer: {
      en: "Offline keyword coverage check only (not live Sarvam AI semantic evaluation).",
      hi: "केवल ऑफ़लाइन कीवर्ड कवरेज जाँच (लाइव Sarvam AI मूल्यांकन नहीं है)।",
      te: "కేవలం ఆఫ్‌లైన్ కీవర్డ్ కవరేజ్ తనిఖీ మాత్రమే (లైవ్ Sarvam AI మూల్యాంకనం కాదు).",
    },
  };
}
