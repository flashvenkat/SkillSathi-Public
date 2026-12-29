/**
 * Maps internal misconception / diagnostic codes to clear, learner-facing explanations.
 * Never leak raw snake_case identifiers like "mode_role_mismatch" into visible UI copy.
 */
const MISCONCEPTION_LABELS: Record<string, string> = {
  mode_role_mismatch: "your chmod 640 owner/group swap",
  "mode role mismatch": "your chmod 640 owner/group swap",
  chmod_777_overprivilege: "giving everyone full access (chmod 777)",
  "chmod 777 overprivilege": "giving everyone full access (chmod 777)",
  rwx_reversed: "mixing up read (4), write (2), and execute (1) values",
  "rwx reversed": "mixing up read (4), write (2), and execute (1) values",
  eval_unsafe: "using eval() on untrusted user input",
  "eval unsafe": "using eval() on untrusted user input",
  https_means_safe: "assuming HTTPS means a site is automatically safe",
  "https means safe": "assuming HTTPS means a site is automatically safe",
  others_granted_access: "giving 'others' access when they should have none",
  "others granted access": "giving 'others' access when they should have none",
  contradictory_claim: "a contradiction between two permission claims",
  "contradictory claim": "a contradiction between two permission claims",
};

export function formatMisconceptionLabel(raw: string): string {
  const normalized = raw.trim().toLowerCase();
  if (MISCONCEPTION_LABELS[normalized]) {
    return MISCONCEPTION_LABELS[normalized];
  }
  const spaced = normalized.replace(/_/g, " ");
  if (MISCONCEPTION_LABELS[spaced]) {
    return MISCONCEPTION_LABELS[spaced];
  }
  return spaced;
}
