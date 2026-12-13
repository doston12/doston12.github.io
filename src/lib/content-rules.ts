/**
 * Content rules from the constitution, as pure functions so they can be used both in the
 * content schemas (build fails) and in unit tests.
 *
 * Principle I: no unsourced numeric impact claims ("reduced bugs by 40%", "3x faster").
 */

/** Patterns that look like a quantified impact claim. */
const NUMERIC_CLAIM_PATTERNS: RegExp[] = [
  /\d+(?:[.,]\d+)?\s?%/, // 40%, 99.9 %
  /\b\d+(?:[.,]\d+)?\s?x\b/i, // 3x, 10 X
  /\b\d+(?:[.,]\d+)?\s?(?:times)\s+(?:faster|quicker|fewer|less|more|better)\b/i,
];

/** Returns the first fragment that looks like a quantified impact claim, or null. */
export function findNumericClaim(text: string): string | null {
  for (const pattern of NUMERIC_CLAIM_PATTERNS) {
    const match = text.match(pattern);
    if (match) return match[0];
  }
  return null;
}

/**
 * Returns a message for every outcome that contains a numeric claim when no evidence link
 * is given. Empty array means the entry is fine.
 */
export function unsourcedClaims(outcomes: string[], evidence: string[] | undefined): string[] {
  if (evidence && evidence.length > 0) return [];
  const problems: string[] = [];
  outcomes.forEach((outcome, index) => {
    const claim = findNumericClaim(outcome);
    if (claim) {
      problems.push(
        `outcomes[${index}] contains the numeric claim "${claim}" but the entry has no "evidence" link. ` +
          'Either describe the result qualitatively or add an evidence URL (constitution Principle I).',
      );
    }
  });
  return problems;
}

/** "YYYY-MM", "YYYY" or "present" → comparable number (present = +∞; a bare year counts as January). */
export function monthValue(value: string): number {
  if (value === 'present') return Number.POSITIVE_INFINITY;
  const [year, month = 1] = value.split('-').map(Number);
  return year * 12 + (month - 1);
}

/** True when the period is valid (end is not before start). */
export function isValidPeriod(start: string, end: string): boolean {
  return monthValue(end) >= monthValue(start);
}

/** Skill strings must not carry a proficiency level such as "Python 90%" or "Java (8/10)". */
export function findSkillLevel(skill: string): string | null {
  const match = skill.match(/\d+\s?%|\b\d+\s?\/\s?(?:5|10|100)\b|★|⭐/);
  return match ? match[0] : null;
}
