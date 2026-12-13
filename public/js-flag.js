/* Runs before first paint (render-blocking on purpose, a few bytes): lets CSS hide JS-only UI without a layout shift. */
document.documentElement.classList.add('js');
