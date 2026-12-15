/* Gallery links open the originals when the browser has no dialog support. */
(() => {
  const dialog = document.querySelector('dialog');
  if (!dialog || !dialog.showModal) return;
  const shots = Array.from(document.querySelectorAll('.shot'));
  const preview = dialog.querySelector('.preview');
  let current = 0;

  function show(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    preview.src = shot.href;
    preview.alt = shot.querySelector('img').alt;
    dialog.querySelector('#viewer-title').textContent = shot.dataset.caption;
    dialog.querySelector('.count').textContent = (current + 1) + ' / ' + shots.length;
  }
  shots.forEach((shot, index) => shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    const button = event.target.closest('[data-step]');
    if (button) show(current + Number(button.dataset.step));
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
})();
