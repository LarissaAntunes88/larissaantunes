(() => {
  const en = document.documentElement.lang === 'en';
  const phone = matchMedia('(max-width:760px)');
  const dialog = document.querySelector('dialog');
  const viewer = dialog.querySelector('.viewer');
  const title = dialog.querySelector('.bar span');
  const periods = document.getElementById('amount');
  const amount = document.getElementById('value');
  const arrival = document.getElementById('arrival');
  const estimate = document.getElementById('estimate');
  const date = new Intl.DateTimeFormat(en ? 'en' : 'pt-BR', {month:'long',year:'numeric'});
  function calculate() {
    const value = Number(periods.value);
    const count = Math.ceil((8000 - 3200) / value);
    const last = 4800 - value * (count - 1);
    const goal = date.format(new Date(2026,10+count-1,1));
    arrival.textContent = goal[0].toUpperCase() + goal.slice(1);
    const money = 'R$ ' + value;
    amount.textContent = money;
    periods.setAttribute('aria-valuetext',money);
    periods.style.setProperty('--amount', (value-300)/5 + '%');
    const partial = last !== value;
    estimate.textContent = en
      ? count + ' deposits starting in November 2026.' + (partial ? ' The last deposit is R$ ' + last + '.' : '')
      : count + ' aportes a partir de novembro de 2026.' + (partial ? ' O último é de R$ ' + last + '.' : '');
  }
  periods.addEventListener('input',calculate);
  calculate();

  for (const demo of document.querySelectorAll('[data-switch]')) {
    const choices = Array.from(demo.querySelectorAll('[data-choice]'));
    const states = demo.querySelectorAll('[data-for]');
    function select(button) {
      for (const option of choices) option.setAttribute('aria-pressed', String(option === button));
      for (const state of states) {
        state.hidden = state.dataset.for !== button.dataset.choice;
        if (!state.hidden) for (const img of state.querySelectorAll('img')) img.loading = 'eager';
      }
      const rail = demo.querySelector('.triptych:not([hidden]) .rail');
      if (rail) rail.scrollLeft = 0;
    }
    for (const [i, button] of choices.entries()) {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', event => {
        const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:choices.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const choice = choices[(next+choices.length) % choices.length];
        select(choice);
        choice.focus();
      });
    }
  }
  function restoreLink(){
    if (location.hash === '#wireframe') document.querySelector('#wireframe [data-choice="0"]').click();
    if (['#fluxo','#flow'].includes(location.hash)) document.querySelector('.map').open=true;
  }
  window.addEventListener('hashchange',restoreLink);
  restoreLink();
  for (const rail of document.querySelectorAll('.rail')) {
    const pager = rail.nextElementSibling;
    const slides = Array.from(rail.children);
    const prev = pager.querySelector('.prev');
    const next = pager.querySelector('.forward');
    const index = () => Math.round(rail.scrollLeft / Math.max(1,rail.scrollWidth - rail.clientWidth) * (slides.length-1));
    function sync(){
      const k = index();
      prev.disabled = k === 0;
      next.disabled = k === slides.length-1;
      pager.querySelector('span').textContent = (k+1) + ' / ' + slides.length;
    }
    function move(delta) {
      const k = Math.max(0,Math.min(slides.length-1,index() + delta));
      rail.scrollTo({left:k * (rail.scrollWidth-rail.clientWidth)/(slides.length-1),
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant':'smooth'});
    }
    rail.addEventListener('scroll',sync,{passive:true});
    next.addEventListener('click',() => move(1));
    prev.addEventListener('click',() => move(-1));
    new ResizeObserver(sync).observe(rail);
  }
  viewer.tabIndex=0;
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-full]');
    if (!btn) return;
    const pic = new Image();
    title.textContent = pic.alt = btn.querySelector('img')?.alt || btn.textContent.trim();
    pic.onload = () => {
      const nativeWidth = pic.naturalWidth;
      const limit = nativeWidth >= 1000 ? Math.min(1300,nativeWidth) : Math.min(820,nativeWidth);
      pic.style.width = 'min(100%,' + limit + 'px)';
      const canZoom = viewer.clientWidth < limit+60 || limit < 730;
      pic.style.cursor = canZoom ? 'zoom-in' : 'default';
      if(canZoom) pic.onclick = e => {
        const x = e.offsetX/pic.offsetWidth, y = e.offsetY/pic.offsetHeight;
        const enlarged = pic.classList.toggle('large-image');
        pic.style.width = enlarged ? Math.max(nativeWidth,770) + 'px' : 'min(100%,' + limit + 'px)';
        pic.style.cursor = enlarged ? 'zoom-out' : 'zoom-in';
        viewer.scrollLeft = x * pic.offsetWidth - viewer.clientWidth / 2;
        viewer.scrollTop = y * pic.offsetHeight - viewer.clientHeight / 2;
      }
    };
    pic.src = (phone.matches && btn.dataset.phone) || btn.dataset.full;
    const holder = document.createElement('div');
    holder.append(pic);
    viewer.replaceChildren(holder);
    dialog.showModal();
    viewer.scrollTo(0,0);
  });
  dialog.querySelector('.dismiss').addEventListener('click',() => dialog.close());
  viewer.addEventListener('click',e => {if(e.target.tagName !== 'IMG') dialog.close()});
  dialog.addEventListener('close',() => viewer.replaceChildren());
})();