/** Pure helpers (no Astro imports) so they can be unit-tested with Vitest. */
import { monthValue } from './content-rules';

const WORDS_PER_MINUTE = 220;

/** Estimated reading time in whole minutes (minimum 1). */
export function readingTime(markdown: string | undefined): number {
  if (!markdown) return 1;
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ') // code blocks are skimmed, not read
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()!-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Newest first by a Date field. */
export function byDateDesc<T>(get: (item: T) => Date) {
  return (a: T, b: T) => get(b).getTime() - get(a).getTime();
}

/** Experience: current roles first, then by end, then by start, newest first. */
export function experienceOrder(a: { start: string; end: string }, b: { start: string; end: string }): number {
  return monthValue(b.end) - monthValue(a.end) || monthValue(b.start) - monthValue(a.start);
}

/** Previous and next item around index `i` of an ordered list. */
export function neighbours<T>(items: T[], i: number): { prev?: T; next?: T } {
  return { prev: i > 0 ? items[i - 1] : undefined, next: i < items.length - 1 ? items[i + 1] : undefined };
}

/** Items that are not drafts. */
export function published<T extends { data: { draft?: boolean } }>(items: T[]): T[] {
  return items.filter((item) => !item.data.draft);
}

/** "2024-03" → "Mar 2024"; "present" → "Present". */
export function formatYearMonth(value: string): string {
  if (value === 'present') return 'Present';
  const [y, m] = value.split('-').map(Number);
  if (!m) return String(y);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const MONTH = (value: string) => {
  const m = Number(value.split('-')[1]);
  return m ? new Date(Date.UTC(2000, m - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) : '';
};

/**
 * Experience period as the design shows it: a main line ("2022 — 2025", "2025 — now", "2021")
 * and a small line (duration, "present", or "Mar — Jul" for a role inside one year).
 */
export function periodLabel(start: string, end: string): { main: string; sub: string } {
  const startYear = Number(start.slice(0, 4));
  if (end === 'present') return { main: `${startYear} — now`, sub: 'present' };
  const endYear = Number(end.slice(0, 4));
  if (startYear === endYear) {
    const months = [MONTH(start), MONTH(end)].filter(Boolean);
    return { main: String(startYear), sub: months.length === 2 ? `${months[0]} — ${months[1]}` : '' };
  }
  const years = endYear - startYear;
  return { main: `${startYear} — ${endYear}`, sub: `${years} ${years === 1 ? 'year' : 'years'}` };
}

/** Date → "12 Dec 2026". */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Lesson id inside a course: "intro-to-api-testing/01-why" → "01-why". */
export function lessonSlug(id: string): string {
  return id.split('/').pop() ?? id;
}

/** Encode an email for the page so naive harvesters cannot read it (FR-012). */
export function encodeEmail(email: string): string {
  return Buffer.from(email.split('').reverse().join(''), 'utf8').toString('base64');
}
