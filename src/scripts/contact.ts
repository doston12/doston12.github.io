/** Assemble obfuscated email links, enable copy + print buttons (progressive enhancement). */
function decode(encoded: string): string {
  return new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))).split('').reverse().join('');
}

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-email]')) {
  const email = decode(link.dataset.email ?? '');
  link.href = `mailto:${email}`;
  const text = link.querySelector('.contact-links__email-text');
  if (text) text.textContent = email;
  const copy = link.parentElement?.querySelector<HTMLButtonElement>('[data-copy-email]');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      await navigator.clipboard.writeText(email);
      copy.textContent = 'Copied';
      setTimeout(() => (copy.textContent = 'Copy email'), 2000);
    });
  }
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-print]')) {
  button.hidden = false;
  button.addEventListener('click', () => window.print());
}
