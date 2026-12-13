import { describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY } from '../../src/lib/security';

describe('Content-Security-Policy', () => {
  it('only allows scripts from the site itself', () => {
    expect(CONTENT_SECURITY_POLICY).toContain("script-src 'self'");
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/script-src[^;]*(unsafe-inline|unsafe-eval)/);
  });
  it('only allows YouTube (nocookie) frames and thumbnails', () => {
    expect(CONTENT_SECURITY_POLICY).toContain('frame-src https://www.youtube-nocookie.com');
    expect(CONTENT_SECURITY_POLICY).toContain('https://i.ytimg.com');
  });
});
