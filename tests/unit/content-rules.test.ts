import { describe, expect, it } from 'vitest';
import { findNumericClaim, findSkillLevel, isValidPeriod, unsourcedClaims } from '../../src/lib/content-rules';

describe('findNumericClaim (constitution Principle I)', () => {
  it.each([
    ['Reduced bugs by 40%', '40%'],
    ['Achieved 100 % requirement coverage', '100 %'],
    ['Made the suite 3x faster', '3x'],
    ['Tests run 10 times faster now', '10 times faster'],
  ])('flags %j', (text, expected) => {
    expect(findNumericClaim(text)).toBe(expected);
  });

  it.each([
    'Built the Python API test framework used by the whole team.',
    'Tested web shops for a dozen clients.',
    'Upgraded the suite to Python 3.12 and Playwright 1.50.',
    'Wrote ISO 25010 based quality model',
  ])('does not flag %j', (text) => {
    expect(findNumericClaim(text)).toBeNull();
  });
});

describe('unsourcedClaims', () => {
  it('reports numeric claims when no evidence is given', () => {
    const problems = unsourcedClaims(['Cut flaky tests by 80%', 'Introduced code review'], undefined);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('outcomes[0]');
    expect(problems[0]).toContain('80%');
  });

  it('accepts numeric claims when evidence is linked', () => {
    expect(unsourcedClaims(['Cut flaky tests by 80%'], ['https://example.com/report'])).toEqual([]);
  });
});

describe('isValidPeriod', () => {
  it.each([
    ['2020-01', '2020-01', true],
    ['2020-01', '2021-12', true],
    ['2020-01', 'present', true],
    ['2021-01', '2020-12', false],
  ])('%s → %s is %s', (start, end, valid) => {
    expect(isValidPeriod(start, end)).toBe(valid);
  });
});

describe('findSkillLevel (FR-007)', () => {
  it.each(['Python 90%', 'Java (8/10)', 'SQL ★★★'])('flags %j', (skill) => {
    expect(findSkillLevel(skill)).not.toBeNull();
  });
  it.each(['Python', 'ISO 9001', 'Web 2.0', 'OAuth2'])('accepts %j', (skill) => {
    expect(findSkillLevel(skill)).toBeNull();
  });
});
