/**
 * Scans the real content files for rules the schemas cannot see (markdown body structure)
 * and for claims in free text outside the experience entries (Principle I, SC-008).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { findNumericClaim } from '../../src/lib/content-rules';

const CONTENT = join(import.meta.dirname, '../../src/content');

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(join(CONTENT, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => ext.test(f))
    .map((f) => join(CONTENT, dir, f));
}

function splitMarkdown(path: string): { data: Record<string, unknown>; body: string } {
  const text = readFileSync(path, 'utf8');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`${path} has no frontmatter`);
  return { data: parse(match[1]) ?? {}, body: match[2] };
}

describe('profile free text has no unsourced numeric claims', () => {
  for (const path of files('profile', /\.ya?ml$/)) {
    it(path.replace(CONTENT, 'src/content'), () => {
      const profile = parse(readFileSync(path, 'utf8'));
      const texts: string[] = [profile.headline, profile.summary, ...(profile.intro ?? []), ...(profile.services ?? []).flatMap((s: { title: string; description: string }) => [s.title, s.description])];
      const claims = texts.map(findNumericClaim).filter(Boolean);
      expect(claims, 'Move quantified claims into an experience entry with an evidence link').toEqual([]);
    });
  }
});

describe('project pages explain what, why and how (FR-018)', () => {
  for (const path of files('projects', /\.mdx?$/)) {
    it(path.replace(CONTENT, 'src/content'), () => {
      const { body } = splitMarkdown(path);
      const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim().toLowerCase());
      for (const required of ['overview', 'problem', 'how to use']) {
        expect(headings, `missing "## ${required}" heading`).toContain(required);
      }
    });
  }
});

describe('lessons have unique order within a course', () => {
  it('no duplicate (course, order) pairs', () => {
    const seen = new Map<string, string>();
    for (const path of files('lessons', /\.mdx?$/)) {
      const { data } = splitMarkdown(path);
      const key = `${data.course}#${data.order}`;
      expect(seen.has(key), `${path} duplicates order with ${seen.get(key)}`).toBe(false);
      seen.set(key, path);
    }
  });
});
