/* Keep the full list readable without JavaScript, including deep links from a CV. */
(() => {
  const panel = document.getElementById('habilidades');
  const opener = document.getElementById('skills-open');
  if (!panel || !opener) return;
  const closeButtons = panel.querySelectorAll('.skills-close');
  const targetFor = hash => {
    const el = document.getElementById(hash.slice(1));
    return el && panel.contains(el) ? el : null;
  };
  function expand(open) {
    if (open) panel.removeAttribute('hidden');
    else panel.setAttribute('hidden', 'onbeforematch' in panel ? 'until-found' : '');
    opener.setAttribute('aria-expanded', String(open));
  }
  function reveal(target) {
    expand(true);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
  panel.addEventListener('beforematch', () => expand(true));
  expand(Boolean(targetFor(location.hash)));
  closeButtons.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      expand(false);
      if (targetFor(location.hash)) history.replaceState(null, '', location.pathname + location.search);
      opener.focus({preventScroll:true});
      opener.scrollIntoView({block:'center'});
    });
  });
  // Reveal first so the site's menu and smooth scrolling can measure the target.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const target = targetFor(link.hash);
    if (target) reveal(target);
  }, true);
  window.addEventListener('hashchange', () => {
    const target = targetFor(location.hash);
    if (target && panel.hasAttribute('hidden')) {
      reveal(target);
      target.scrollIntoView();
    }
  });
})();
