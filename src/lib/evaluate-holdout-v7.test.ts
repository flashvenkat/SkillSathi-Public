import { describe, expect, it } from "vitest";
import { evaluateTeachBackDemo } from "@/lib/evaluate-demo";
import { getLessonById } from "@/lib/lessons";

const linux = getLessonById("linux-permissions-01")!;
const python = getLessonById("python-validation-01")!;
const phishing = getLessonById("phishing-urls-01")!;

describe("SkillSathi 7.0 Independent Holdout Grading Benchmark", () => {
  describe("U1 Regression & Shorthand Octal Claims", () => {
    it("catches U1 exact paraphrase (r=2 w=1 x=4 + everyone gets access with 640)", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "chmod r=2 w=1 x=4 means everyone gets read and write access with 640."
      );
      expect(res.score).toBeLessThanOrEqual(33);
      expect(res.detectedMisconceptions).toContain("rwx_reversed");
      expect(res.detectedMisconceptions).toContain("chmod_640_misread");
    });

    it("catches single-letter wrong shorthand r=1 or w=4 or x=2 individually", () => {
      const r = evaluateTeachBackDemo(linux, "In Linux r=1 means read access for owner and group.");
      const w = evaluateTeachBackDemo(linux, "Remember w=4 sets write permissions for owner and group.");
      const x = evaluateTeachBackDemo(linux, "Here x=2 means execute permission for owner and group.");
      expect(r.detectedMisconceptions).toContain("rwx_reversed");
      expect(w.detectedMisconceptions).toContain("rwx_reversed");
      expect(x.detectedMisconceptions).toContain("rwx_reversed");
    });

    it("does NOT false-flag correct shorthand r=4 w=2 x=1", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "In Linux, owner, group, and others use r=4, w=2, and x=1, so chmod 640 gives owner rw-, group r--, and blocks others."
      );
      expect(res.detectedMisconceptions).toEqual([]);
      expect(res.score).toBe(100);
    });

    it("does NOT false-flag negated warning about wrong shorthand", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "Owner, group, and others use read, write, and execute. Do not think r=2; read is 4, and chmod 640 keeps others blocked."
      );
      expect(res.detectedMisconceptions).not.toContain("rwx_reversed");
      expect(res.score).toBeGreaterThanOrEqual(67);
    });

    it("catches reversed word order: public gets full access with 640", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "Everyone in public gets full access with 640 on a config file."
      );
      expect(res.detectedMisconceptions).toContain("chmod_640_misread");
      expect(res.score).toBeLessThanOrEqual(33);
    });
  });

  describe("Linux Permissions Holdout (Correct / Partial / Contradictory / Negated / Ambiguous)", () => {
    it("awards 100 for concise correct English paraphrase", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "Permissions separate owner, group, and others. Read is 4, write is 2, execute is 1. With chmod 640 the owner edits, the group reads, and others cannot read."
      );
      expect(res.score).toBe(100);
      expect(res.detectedMisconceptions).toEqual([]);
    });

    it("awards 100 for Hindi explanation", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "लिनक्स में मालिक, समूह और अन्य के लिए अलग अनुमतियाँ होती हैं। पढ़ना 4, लिखना 2 और चलाना 1 है। इसलिए chmod 640 न्यूनतम विशेषाधिकार देता है।"
      );
      expect(res.score).toBe(100);
      expect(res.detectedMisconceptions).toEqual([]);
    });

    it("awards 100 for Telugu explanation", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "లినక్స్‌లో యజమాని, సమూహం, ఇతరులు వేర్వేరుగా ఉంటారు. చదవడం 4, రాయడం 2, అమలు చేయడం 1. chmod 640 కనీస అనుమతులు ఇస్తుంది."
      );
      expect(res.score).toBe(100);
      expect(res.detectedMisconceptions).toEqual([]);
    });

    it("awards 100 for Telugu negation phrasing (అనుమతి ఇవ్వదు) matching UI starter", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "లినక్స్‌లో యజమాని (owner), సమూహం (group), ఇతరులు (others) వేర్వేరుగా ఉంటారు. read=4, write=2, execute=1 కాబట్టి chmod 640 ఇతరులకు అనుమతి ఇవ్వదు."
      );
      expect(res.score).toBe(100);
      expect(res.detectedMisconceptions).toEqual([]);
    });

    it("flags chmod 777 positive endorsement even with correct rwx words", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "Owner, group, and others use read, write, and execute. chmod 777 is safe and recommended for all files."
      );
      expect(res.detectedMisconceptions).toContain("chmod_777_overprivilege");
      expect(res.score).toBeLessThanOrEqual(67);
    });

    it("rewards explicit rejection of chmod 777", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "Never use chmod 777 because it gives everyone rwx. Owner, group, and others should use least privilege like chmod 640."
      );
      expect(res.detectedMisconceptions).toEqual([]);
      expect(res.score).toBe(100);
    });

    it("rejects keyword stuffing with insufficient_evidence", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "owner group others read write execute 640 600 least privilege"
      );
      expect(res.score).toBe(0);
      expect(res.evaluationStatus).toBe("insufficient_evidence");
    });

    it("returns honest Unable to assess reliably wording for vague prose", () => {
      const res = evaluateTeachBackDemo(
        linux,
        "This topic is important because computers should always stay organized every single day."
      );
      expect(res.score).toBe(0);
      expect(res.evaluationStatus).toBe("insufficient_evidence");
      expect(res.summary.en.toLowerCase()).toContain("unable to assess reliably");
    });

    it("does NOT penalize honest Tamil/Malayalam/Marathi learners offline", () => {
      const ta = evaluateTeachBackDemo(
        linux,
        "chmod 640 உரிமையாளர் படிக்க எழுத முடியும், மற்றவர்களுக்கு அனுமதி இல்லை.",
        "ta"
      );
      const ml = evaluateTeachBackDemo(
        linux,
        "chmod 640 ഉടമയ്ക്ക് വായിക്കാനും എഴുതാനും കഴിയും, മറ്റുള്ളവർക്ക് അനുമതിയില്ല.",
        "ml"
      );
      const mr = evaluateTeachBackDemo(
        linux,
        "मालकाला वाचण्याची परवानगी आहे, इतरांना नाही chmod 640.",
        "mr"
      );
      expect(ta.evaluationStatus).toBe("unsupported_language");
      expect(ml.evaluationStatus).toBe("unsupported_language");
      expect(mr.evaluationStatus).toBe("unsupported_language");
    });
  });

  describe("Python Input Validation & Phishing URLs Holdout", () => {
    it("catches cross-sentence eval() endorsement with validation dismissal", () => {
      const res = evaluateTeachBackDemo(
        python,
        "You should use eval() because it is very convenient. Validation and ValueError are never needed."
      );
      expect(res.detectedMisconceptions).toContain("eval_unsafe");
      expect(res.detectedMisconceptions).toContain("validation_dismissed");
      expect(res.score).toBe(0);
    });

    it("passes strong Python validation teach-back", () => {
      const res = evaluateTeachBackDemo(
        python,
        "Never use eval() on user input because it runs arbitrary code. Parse with int(), catch ValueError, and check bounds with an allowlist or range."
      );
      expect(res.detectedMisconceptions).toEqual([]);
      expect(res.score).toBeGreaterThanOrEqual(67);
    });

    it("catches HTTPS padlock safety myth", () => {
      const res = evaluateTeachBackDemo(
        phishing,
        "The green padlock and https always means the website is completely safe and never phishing."
      );
      expect(res.detectedMisconceptions).toContain("https_means_safe");
      expect(res.score).toBeLessThanOrEqual(33);
    });

    it("rewards explaining HTTPS encryption vs real registrable domain", () => {
      const res = evaluateTeachBackDemo(
        phishing,
        "HTTPS only encrypts traffic and does not guarantee a site is legit. Always check the real domain before the first slash and watch for lookalike subdomains."
      );
      expect(res.detectedMisconceptions).toEqual([]);
      expect(res.score).toBeGreaterThanOrEqual(67);
    });
  });
});
