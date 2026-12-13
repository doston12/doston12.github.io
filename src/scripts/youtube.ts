/** Replace the facade with a youtube-nocookie iframe on click. Without JS the link opens YouTube. */
for (const figure of document.querySelectorAll<HTMLElement>('[data-youtube-id]')) {
  const link = figure.querySelector<HTMLAnchorElement>('a');
  link?.addEventListener('click', (event) => {
    event.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${figure.dataset.youtubeId}?autoplay=1`;
    iframe.title = figure.dataset.youtubeTitle ?? 'Video';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    figure.replaceChildren(iframe);
  });
}
