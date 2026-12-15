/* Both levels are native disclosures. Start with every topic collapsed. */
(() => {
  const panel = document.getElementById('habilidades');
  if (!panel) return;
  const areas = [...panel.querySelectorAll('.skill-area')];
  const targetFor = hash => hash === '#' + panel.id ? panel : areas.find(area => hash === '#' + area.id);
  const clearHash = () => history.replaceState(null, '', location.pathname + location.search);
  const closeOthers = active => {
    for (const area of areas) if (area !== active) area.open = false;
  };

  panel.addEventListener('toggle', () => {
    if (panel.open) return;
    closeOthers();
    if (targetFor(location.hash)) clearHash();
  });
  for (const area of areas) {
    area.addEventListener('toggle', () => {
      if (!area.open) {
        if (targetFor(location.hash) === area) clearHash();
        return;
      }
      closeOthers(area); // Also support browsers without details[name].
      // Closing a tall preceding topic can move the new heading off screen.
      const rect = area.getBoundingClientRect();
      if (rect.top < 76 || rect.top > innerHeight - 120) area.scrollIntoView({block:'start'});
    });
  }

  function reveal(target) {
    panel.open = true;
    closeOthers(target);
    if (target !== panel) target.open = true;
  }
  // Reveal before the main menu or an in-page link measures the destination.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const target = targetFor(link.hash);
    if (!target) return;
    reveal(target);
    target.querySelector('summary').focus({preventScroll:true});
    if (target === panel) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.scrollIntoView({block:'start'});
  }, true);

  function route() {
    const target = targetFor(location.hash);
    if (!target) return;
    reveal(target);
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', route);
  route();
})();
