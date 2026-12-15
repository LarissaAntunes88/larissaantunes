(() => {
  const modal = document.querySelector('dialog');
  const viewer = modal.querySelector('.viewer');
  const title = modal.querySelector('.bar span');
  const close = () => modal.close();

  for (const demo of document.querySelectorAll('[data-switch]')) {
    const choices = Array.from(demo.querySelectorAll('[data-choice]'));
    const states = demo.querySelectorAll('[data-for]');
    function select(button) {
      for (const option of choices) option.setAttribute('aria-pressed', String(option === button));
      for (const state of states) state.hidden = state.dataset.for !== button.dataset.choice;
    }
    for (const [i, button] of choices.entries()) {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', event => {
        const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:choices.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const choice = choices[(next + choices.length) % choices.length];
        select(choice);
        choice.focus();
      });
    }
  }

  document.addEventListener('click', event => {
    const entry = event.target.closest('[data-full],[data-film]');
    if (!entry) return;
    const video = entry.hasAttribute('data-film');
    const media = document.createElement(video ? 'video' : 'img');
    if (video) {
      media.playsInline = true;
      media.controls = true;
      media.muted = true;
      media.src = entry.dataset.film;
      media.setAttribute('aria-label', entry.textContent.trim());
      title.textContent = entry.textContent.trim();
    } else {
      media.src = entry.dataset.full;
      media.alt = title.textContent = entry.querySelector('img').alt;
    }
    viewer.replaceChildren(media);
    modal.showModal();
    if (video) media.play().catch(() => {});
  });
  modal.querySelector('.dismiss').addEventListener('click', close);
  viewer.addEventListener('click', event => { if(event.target === viewer) close(); });
  modal.addEventListener('close', () => {
    const video = viewer.querySelector('video');
    if (video) video.pause();
    viewer.replaceChildren();
  });
})();