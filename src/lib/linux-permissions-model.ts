export type PermissionRole = "owner" | "group" | "others";
export type PermissionBit = "r" | "w" | "x";
export type RoleBits = Record<PermissionBit, boolean>;
export type PermissionMatrix = Record<PermissionRole, RoleBits>;

export const PERMISSION_ROLES: readonly PermissionRole[] = [
  "owner",
  "group",
  "others",
] as const;

export const PERMISSION_BITS: readonly PermissionBit[] = ["r", "w", "x"] as const;

export const BIT_WEIGHT: Record<PermissionBit, number> = {
  r: 4,
  w: 2,
  x: 1,
};

export function parseOctalDigit(digit: number): RoleBits {
  return {
    r: (digit & 4) !== 0,
    w: (digit & 2) !== 0,
    x: (digit & 1) !== 0,
  };
}

/**
 * Parses a strict 3-digit Linux octal mode (e.g. "640", "650", "777")
 * into its exact mathematical role/bit permission matrix.
 * Returns null for invalid or non-octal strings.
 */
export function parseOctalMode(mode: string): PermissionMatrix | null {
  const cleaned = mode.trim();
  if (!/^[0-7]{3}$/.test(cleaned)) return null;
  return {
    owner: parseOctalDigit(Number(cleaned[0])),
    group: parseOctalDigit(Number(cleaned[1])),
    others: parseOctalDigit(Number(cleaned[2])),
  };
}

export function calcOctalDigit(bits: RoleBits): number {
  return (bits.r ? 4 : 0) + (bits.w ? 2 : 0) + (bits.x ? 1 : 0);
}

export function calcSymbolicTriplet(bits: RoleBits): string {
  return `${bits.r ? "r" : "-"}${bits.w ? "w" : "-"}${bits.x ? "x" : "-"}`;
}

export function matrixToOctal(matrix: PermissionMatrix): string {
  return `${calcOctalDigit(matrix.owner)}${calcOctalDigit(matrix.group)}${calcOctalDigit(matrix.others)}`;
}

export function matrixToSymbolic(matrix: PermissionMatrix): string {
  return `-${calcSymbolicTriplet(matrix.owner)}${calcSymbolicTriplet(matrix.group)}${calcSymbolicTriplet(matrix.others)}`;
}

export function parseSymbolicTriplet(triplet: string): RoleBits | null {
  const s = triplet.trim().toLowerCase();
  if (!/^[r-][w-][x-]$/.test(s)) return null;
  return {
    r: s[0] === "r",
    w: s[1] === "w",
    x: s[2] === "x",
  };
}

export function describeRoleBits(bits: RoleBits): string {
  const names: string[] = [];
  if (bits.r) names.push("read");
  if (bits.w) names.push("write");
  if (bits.x) names.push("execute");
  if (names.length === 0) return "no permissions";
  if (names.length === 1) return `${names[0]} only`;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return "read, write, and execute";
}

export interface PermissionCellDiff {
  role: PermissionRole;
  bit: PermissionBit;
  actual: boolean;
  expected: boolean;
  consequence: string;
}

const ROLE_WHO: Record<PermissionRole, string> = {
  owner: "The file owner",
  group: "Members of the team group",
  others: "Anyone outside the team",
};

const BIT_VERB: Record<PermissionBit, string> = {
  r: "read",
  w: "edit",
  x: "execute",
};

/**
 * Computes exact cell-by-cell differences between a learner's selected matrix
 * and the required target matrix, with a single concrete consequence sentence per diff.
 */
export function diffPermissionMatrices(
  actual: PermissionMatrix,
  expected: PermissionMatrix
): PermissionCellDiff[] {
  const diffs: PermissionCellDiff[] = [];
  for (const role of PERMISSION_ROLES) {
    for (const bit of PERMISSION_BITS) {
      if (actual[role][bit] !== expected[role][bit]) {
        const grantedExtra = actual[role][bit] && !expected[role][bit];
        const verb = BIT_VERB[bit];
        const who = ROLE_WHO[role];
        diffs.push({
          role,
          bit,
          actual: actual[role][bit],
          expected: expected[role][bit],
          consequence: grantedExtra
            ? `${who} can unexpectedly ${verb} this file.`
            : `${who} cannot ${verb} this file as required.`,
        });
      }
    }
  }
  return diffs;
}
