import { describe, expect, it } from 'vitest';
import { byDateDesc, encodeEmail, experienceOrder, formatYearMonth, lessonSlug, neighbours, periodLabel, published, readingTime } from '../../src/lib/content';
import { isValidPeriod, monthValue } from '../../src/lib/content-rules';

describe('readingTime', () => {
  it('is at least one minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime(undefined)).toBe(1);
  });
  it('uses ~220 words per minute and ignores code blocks', () => {
    const words = Array.from({ length: 440 }, () => 'word').join(' ');
    const code = '```\n' + Array.from({ length: 1000 }, () => 'code').join(' ') + '\n```';
    expect(readingTime(words)).toBe(2);
    expect(readingTime(`${words}\n${code}`)).toBe(2);
  });
});

describe('ordering', () => {
  it('sorts dates newest first', () => {
    const items = [{ d: new Date('2024-01-01') }, { d: new Date('2026-01-01') }, { d: new Date('2025-01-01') }];
    expect(items.sort(byDateDesc((i) => i.d)).map((i) => i.d.getUTCFullYear())).toEqual([2026, 2025, 2024]);
  });
  it('puts current roles first, then most recent', () => {
    const roles = [
      { start: '2017-01', end: '2018-12' },
      { start: '2022-01', end: 'present' },
      { start: '2019-01', end: '2021-12' },
    ];
    expect(roles.sort(experienceOrder).map((r) => r.start)).toEqual(['2022-01', '2019-01', '2017-01']);
  });
});

describe('neighbours', () => {
  const list = ['a', 'b', 'c'];
  it('has no prev at the start and no next at the end', () => {
    expect(neighbours(list, 0)).toEqual({ prev: undefined, next: 'b' });
    expect(neighbours(list, 1)).toEqual({ prev: 'a', next: 'c' });
    expect(neighbours(list, 2)).toEqual({ prev: 'b', next: undefined });
  });
});

describe('published', () => {
  it('drops drafts', () => {
    const items = [{ data: { draft: true } }, { data: { draft: false } }, { data: {} }];
    expect(published(items)).toHaveLength(2);
  });
});

describe('formatting', () => {
  it('formats year-month, a bare year and present', () => {
    expect(formatYearMonth('2024-03')).toBe('Mar 2024');
    expect(formatYearMonth('2024')).toBe('2024');
    expect(formatYearMonth('present')).toBe('Present');
  });
  it('takes the last path segment as lesson slug', () => {
    expect(lessonSlug('course-a/01-intro')).toBe('01-intro');
  });
});

describe('encodeEmail (FR-012)', () => {
  it('does not contain the plain address and round-trips', () => {
    const encoded = encodeEmail('sam@example.com');
    expect(encoded).not.toContain('sam@example.com');
    expect(encoded).not.toContain('@');
    expect(Buffer.from(encoded, 'base64').toString('utf8').split('').reverse().join('')).toBe('sam@example.com');
  });
});

describe('year-only periods', () => {
  it('orders a bare year like January of that year', () => {
    expect(monthValue('2022')).toBe(monthValue('2022-01'));
    expect(isValidPeriod('2022', '2025')).toBe(true);
    expect(isValidPeriod('2025', '2022')).toBe(false);
  });
  it('sorts mixed year and year-month roles newest first', () => {
    const roles = [{ start: '2019-08', end: '2020-09' }, { start: '2025', end: 'present' }, { start: '2022', end: '2025' }];
    expect(roles.sort(experienceOrder).map((r) => r.start)).toEqual(['2025', '2022', '2019-08']);
  });
});

describe('periodLabel (experience timeline)', () => {
  it('current role', () => expect(periodLabel('2025', 'present')).toEqual({ main: '2025 — now', sub: 'present' }));
  it('multi-year role shows the duration', () => {
    expect(periodLabel('2022', '2025')).toEqual({ main: '2022 — 2025', sub: '3 years' });
    expect(periodLabel('2019-08', '2020-09')).toEqual({ main: '2019 — 2020', sub: '1 year' });
  });
  it('role inside one year shows the months', () => expect(periodLabel('2021-03', '2021-07')).toEqual({ main: '2021', sub: 'Mar — Jul' }));
});
