/**
 * Proves the build blocks bad content (US6 scenario 2, FR-007, FR-024, Principle I).
 * Copies the site into a temp dir, adds one bad file, runs `astro sync`, expects failure
 * that names the file and the field.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '../..');
let work: string;

beforeAll(() => {
  work = mkdtempSync(join(tmpdir(), 'site-schema-'));
  for (const item of ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
    cpSync(join(ROOT, item), join(work, item), { recursive: true });
  }
  symlinkSync(join(ROOT, 'node_modules'), join(work, 'node_modules'));
});

afterAll(() => rmSync(work, { recursive: true, force: true }));

function syncWith(file: string, content: string): string {
  const path = join(work, 'src/content', file);
  writeFileSync(path, content);
  try {
    execFileSync('npx', ['astro', 'sync'], { cwd: work, stdio: 'pipe', encoding: 'utf8' });
    return 'PASSED';
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string };
    return `${e.stdout ?? ''}${e.stderr ?? ''}`;
  } finally {
    rmSync(path);
  }
}

describe('build rejects bad content', () => {
  it('book without author', () => {
    const out = syncWith('books/bad-book.md', '---\ntitle: X\nfinished: 2026-01-01\ntakeaway: Y\n---\nReview');
    expect(out).toContain('bad-book');
    expect(out).toContain('author');
  });

  it('book with a star rating (FR-024)', () => {
    const out = syncWith('books/rated.md', '---\ntitle: X\nauthor: A\nfinished: 2026-01-01\ntakeaway: Y\nrating: 5\n---\nReview');
    expect(out).toContain('rated');
    expect(out).toContain('rating');
  });

  it('skill with a level (FR-007)', () => {
    const out = syncWith('skills/99-bad.yaml', 'area: Bad\norder: 99\nskills: ["Python 90%"]\n');
    expect(out).toContain('99-bad');
    expect(out).toMatch(/levels are not allowed/);
  });

  it('experience with an unsourced percentage (Principle I)', () => {
    const out = syncWith(
      'experience/bad.yaml',
      'role: QA\norganisation: X\nlocation: Remote\nstart: 2020-01\nend: 2020-12\nengagement: contract\noutcomes: ["Reduced bugs by 40%", "Wrote tests"]\n',
    );
    expect(out).toContain('bad');
    expect(out).toContain('40%');
  });

  it('a valid extra book passes', () => {
    expect(syncWith('books/good.md', '---\ntitle: X\nauthor: A\nfinished: 2026-01-01\ntakeaway: Y\n---\nReview')).toBe('PASSED');
  });
});
