/* Each strip has native touch scrolling and direct navigation on small screens. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.travel-photos').forEach(track => {
    const steps = document.createElement('div');
    steps.className = 'travel-steps';
    const links = Array.from(track.querySelectorAll('.photo'));
    const buttons = links.map((link, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', link.dataset.caption);
      button.setAttribute('aria-controls', track.id);
      button.addEventListener('click', () => {
        track.scrollTo({
          left: index * (track.scrollWidth - track.clientWidth) / (links.length - 1),
          behavior: reduced.matches ? 'instant' : 'smooth'
        });
      });
      steps.append(button);
      return button;
    });
    let active = -1;
    function sync() {
      const distance = track.scrollWidth - track.clientWidth;
      const index = distance > 0 ? Math.round(track.scrollLeft / distance * (links.length - 1)) : 0;
      if (index === active || !buttons[index]) return;
      if (active >= 0) buttons[active].removeAttribute('aria-current');
      buttons[index].setAttribute('aria-current', 'true');
      active = index;
    }
    track.after(steps);
    track.addEventListener('scroll', sync, {passive:true});
    window.addEventListener('resize', sync);
    sync();
  });

  /* Direct image links remain usable without the dialog. */
  const dialog = document.querySelector('dialog');
  if (!dialog || !dialog.showModal) return;
  const preview = dialog.querySelector('.preview');
  let shots, current = 0;
  function show(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    const img = shot.querySelector('img');
    preview.width = Number(img.getAttribute('width'));
    preview.height = Number(img.getAttribute('height'));
    preview.alt = img.alt;
    preview.src = shot.href;
    dialog.querySelector('#viewer-title').textContent = shot.dataset.caption;
    dialog.querySelector('.count').textContent = (current + 1) + ' / ' + shots.length;
  }
  for (const selector of ['.shot', '.photo']) {
    const group = Array.from(document.querySelectorAll(selector));
    group.forEach((shot, index) => shot.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      shots = group;
      dialog.classList.toggle('photos', selector === '.photo');
      show(index);
      dialog.showModal();
    }));
  }
  const openSeries = document.querySelector('.view-series');
  const cover = document.querySelector('.heading .photo');
  if (openSeries && cover) {
    openSeries.hidden = false;
    openSeries.addEventListener('click', () => cover.click());
  }

  // Horizontal swipes advance the photo viewer. Leave pinch zoom to the browser.
  let start;
  preview.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && dialog.classList.contains('photos') ? event.touches[0] : null;
  }, {passive:true});
  preview.addEventListener('touchcancel', () => { start = null; });
  preview.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (window.visualViewport && window.visualViewport.scale > 1) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, {passive:true});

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
