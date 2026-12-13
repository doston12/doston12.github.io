/** Adds a "Copy" button to every code block (FR-015). */
for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  if (!navigator.clipboard) break;
  const wrapper = document.createElement('div');
  wrapper.className = 'code-block';
  pre.replaceWith(wrapper);
  wrapper.append(pre);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'code-copy';
  button.textContent = 'Copy';
  button.setAttribute('data-testid', 'code-copy');
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText);
    button.textContent = 'Copied';
    setTimeout(() => (button.textContent = 'Copy'), 2000);
  });
  wrapper.append(button);
}
