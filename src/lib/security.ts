/**
 * GitHub Pages cannot send custom response headers, so the Content-Security-Policy is set with
 * a <meta> tag (contracts/hosting-and-gates.md). frame-ancestors is not allowed in a meta CSP.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "img-src 'self' data: https://i.ytimg.com",
  'frame-src https://www.youtube-nocookie.com',
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ');
