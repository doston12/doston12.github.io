/**
 * Progressive enhancement for every page. The site works without it (Principle VI):
 * theme toggle, mobile menu, section highlighting, reveal-on-scroll, carousels,
 * email assembly + click-to-copy, and print buttons.
 */
const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T & Element>(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T & Element>(s)] as T[];

/* ---------- reveal on scroll: elements already on screen are shown at once, no flash ---------- */
const reveal = $$('.rv');
for (const el of reveal) if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
root.classList.add('reveal');
const revealer = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); } }),
  { rootMargin: '0px 0px -8% 0px' },
);
reveal.filter((el) => !el.classList.contains('in')).forEach((el) => revealer.observe(el));

/* ---------- theme: light by default unless the system prefers dark; the button overrides ---------- */
const themeButton = $<HTMLButtonElement>('#theme');
const dark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme || (dark.matches ? 'dark' : 'light')) === 'dark';
const labelTheme = () => { if (themeButton) themeButton.textContent = isDark() ? 'Light' : 'Dark'; };
if (themeButton) {
  themeButton.hidden = false;
  themeButton.addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; labelTheme(); });
  dark.addEventListener('change', labelTheme);
  labelTheme();
}

/* ---------- mobile menu ---------- */
const side = $('#side');
const menu = $<HTMLButtonElement>('#menu');
const setMenu = (open: boolean) => {
  if (!side || !menu) return;
  side.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (menu.lastChild) menu.lastChild.textContent = open ? 'CLOSE' : 'MENU';
};
menu?.addEventListener('click', () => setMenu(!side?.classList.contains('open')));
$$('#sidebody a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ---------- highlight the current section in the sidebar ---------- */
const tocLinks = $$<HTMLAnchorElement>('.toc a');
const sections = tocLinks.map((a) => document.getElementById(a.hash.slice(1))).filter((s): s is HTMLElement => Boolean(s));
if (sections.length) {
  const mark = (id: string) => tocLinks.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: '-35% 0px -60% 0px' });
  sections.forEach((s) => spy.observe(s));
  addEventListener('scroll', () => {
    if (innerHeight + scrollY >= root.scrollHeight - 4) mark(sections[sections.length - 1].id);
  }, { passive: true });
}

/* ---------- carousels: arrows, "x–y of N" counter, hidden when everything fits ---------- */
for (const nav of $$('.car-nav[data-track]')) {
  const track = document.getElementById(nav.dataset.track ?? '');
  if (!track) continue;
  const [prev, next] = [...nav.querySelectorAll<HTMLButtonElement>('.car-btn')];
  const count = nav.querySelector('.car-count');
  const view = () => {
    const cards = [...track.children] as HTMLElement[];
    const base = cards[0]?.offsetLeft ?? 0;
    const x = track.scrollLeft;
    const max = track.scrollWidth - track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const lefts = cards.map((c) => c.offsetLeft - base);
    const step = (lefts[1] ?? track.clientWidth) || 1;
    const shown = Math.max(1, Math.floor((track.clientWidth + gap) / step));
    const atEnd = x >= max - 2;
    const first = atEnd
      ? Math.max(1, cards.length - shown + 1)
      : lefts.reduce((best, l, i) => (Math.abs(l - x) < Math.abs(lefts[best] - x) ? i : best), 0) + 1;
    return { cards, lefts, max, x, first, last: atEnd ? cards.length : Math.min(cards.length, first + shown - 1) };
  };
  const update = () => {
    const v = view();
    nav.hidden = v.max <= 2;
    prev.disabled = v.x <= 2;
    next.disabled = v.x >= v.max - 2;
    if (count) count.textContent = v.first === v.last ? `${v.first} of ${v.cards.length}` : `${v.first}–${v.last} of ${v.cards.length}`;
  };
  nav.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('.car-btn');
    if (!button) return;
    const v = view();
    const i = Math.min(v.cards.length - 1, Math.max(0, v.first - 1 + Number(button.dataset.dir)));
    track.scrollTo({ left: Math.min(v.lefts[i], v.max) });
  });
  // A mostly vertical wheel/trackpad gesture over a carousel scrolls the page, never gets stuck on it.
  track.addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), behavior: 'instant' });
  }, { passive: false });
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------- email: assemble the obfuscated address (FR-012), click copies it and shows a toast ---------- */
function decode(encoded: string): string {
  return new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))).split('').reverse().join('');
}
let email = '';
for (const link of $$<HTMLAnchorElement>('a[data-email]')) {
  email = decode(link.dataset.email ?? '');
  link.href = `mailto:${email}`;
}
if (email) $$('[data-email-text]').forEach((el) => (el.textContent = email));

const toast = $('#toast');
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const notify = (message: string, ok: boolean) => {
  if (!toast) return;
  toast.replaceChildren();
  if (ok) { const tick = document.createElement('b'); tick.textContent = '✓'; toast.append(tick, ' '); }
  toast.append(message);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
};
const fallbackCopy = (text: string) => {
  const area = Object.assign(document.createElement('textarea'), { value: text });
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.append(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('copy failed');
};
for (const link of $$<HTMLAnchorElement>('a[data-email]')) {
  link.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(email).catch(() => fallbackCopy(email));
      else fallbackCopy(email);
      notify(`Email copied to clipboard: ${email}`, true);
    } catch {
      notify('Could not copy. Opening your mail app…', false);
      location.href = link.href;
    }
  });
}

/* ---------- print / save as PDF ---------- */
for (const button of $$<HTMLButtonElement>('[data-print]')) {
  button.hidden = false;
  button.addEventListener('click', () => window.print());
}
