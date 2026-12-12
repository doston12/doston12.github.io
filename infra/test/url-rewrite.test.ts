/** Unit tests for the CloudFront Function (contracts/hosting-and-gates.md, HTTP behaviour). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Req = { uri: string; headers: Record<string, { value: string }>; querystring: Record<string, { value: string }> };
const code = readFileSync(join(import.meta.dirname, '../functions/url-rewrite.js'), 'utf8');
const handler = new Function(`${code}; return handler;`)() as (e: { request: Req }) => Req | { statusCode: number; headers: { location: { value: string } } };

const run = (uri: string, host = 'example.dev', querystring: Req['querystring'] = {}) =>
  handler({ request: { uri, headers: { host: { value: host } }, querystring } });

describe('url-rewrite', () => {
  it('maps directory URLs to index.html', () => {
    expect(run('/')).toMatchObject({ uri: '/index.html' });
    expect(run('/blog/post/')).toMatchObject({ uri: '/blog/post/index.html' });
  });

  it('redirects URLs without a trailing slash, keeping the query', () => {
    expect(run('/blog/post')).toMatchObject({ statusCode: 301, headers: { location: { value: '/blog/post/' } } });
    expect(run('/blog', 'example.dev', { utm_source: { value: 'li' } })).toMatchObject({
      headers: { location: { value: '/blog/?utm_source=li' } },
    });
  });

  it('leaves files alone', () => {
    for (const uri of ['/rss.xml', '/_astro/app.abc123.js', '/favicon.svg', '/404.html']) {
      expect(run(uri)).toMatchObject({ uri });
    }
  });

  it('redirects www to the apex domain', () => {
    expect(run('/blog/', 'www.example.dev')).toMatchObject({
      statusCode: 301,
      headers: { location: { value: 'https://example.dev/blog/' } },
    });
  });
});
