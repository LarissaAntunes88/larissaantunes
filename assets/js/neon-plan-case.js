(() => {
  // Demo amounts in cents. No account connection or persistent state.
  const cards = [
    { bill:13980, limit:500000, due:'07/12' },
    { bill:70000, limit:950000, due:'07/12' },
    { bill:22000, limit:800000, due:'07/12' },
    { bill:23650, limit:1000000, due:'09/12' }
  ];
  const english = document.documentElement.lang.startsWith('en');
  const brl = new Intl.NumberFormat('pt-BR', {minimumFractionDigits:2,maximumFractionDigits:2});
  const formatBRL = amount => brl.format(amount/100);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  for (const host of document.querySelectorAll('[data-np-wallet]')) {
    const bank = Array.from(host.querySelectorAll('.npw-card'));
    const names = bank.map(node => node.querySelector('b').textContent);
    const stack = host.querySelector('.npw-stack');
    const details = host.querySelector('.npw-details');
    const output = Object.fromEntries(Array.from(host.querySelectorAll('[data-field]'), n => [n.dataset.field, n]));
    let current = 0;
    if (english) {
      stack.lang = 'en';
      stack.setAttribute('aria-label','Choose a card. Use the arrow keys to switch cards.');
      details.lang = 'en';
    }
    const update = index => {
      const { bill, limit, due } = cards[index];
      const used = 100 * bill / limit;
      const values = {bank:names[index],count:'cartão '+(index+1)+' de 4',due,
        limit:'de R$ '+formatBRL(limit),used:Math.round(used)+'% do limite em uso'};
      for (const [field, amount] of [['bill',bill],['free',limit-bill]]) {
        const [units,cents] = formatBRL(amount).split(',');
        values[field]=units;
        values[field+'Cent']=','+cents;
      }
      for (const [key,value] of Object.entries(values)) output[key].textContent=value;
      details.style.setProperty('--used',used+'%');
      if (english) details.setAttribute('aria-label',names[index]+'. December bill R$ '+formatBRL(bill)+', due December '+parseInt(due,10)+'. Available credit R$ '+formatBRL(limit-bill)+'.');
    };
    function select(index, focus=false) {
      if (!Number.isInteger(index) || index<0 || index>=bank.length) return;
      if (current !== index) {
        current=index;
        // Other cards retain their reverse display order. Only the chosen one comes forward.
        const order=bank.filter((_,i)=>i!==index).reverse().concat(bank[index]);
        order.forEach((el,i)=>{
          const chosen=el===bank[index];
          el.style.setProperty('--slot',i);
          el.setAttribute('aria-pressed',String(chosen));
          el.tabIndex=chosen ? 0 : -1;
        });
        update(index);
        if (motion.matches && details.animate) {
          details.getAnimations().forEach(a=>a.cancel());
          details.animate([{opacity:.6,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],
            {duration:300,easing:'cubic-bezier(.22,.75,.18,1)'});
        }
        host.dispatchEvent(new CustomEvent('walletchange',{bubbles:true,detail:{index,name:names[index]}}));
      }
      if (focus) bank[index].focus({preventScroll:true});
    }
    bank.forEach((el,i)=>{
      el.setAttribute('aria-label',names[i]+(english?', personal card':', pessoa física'));
      el.addEventListener('click',()=>select(i,true));
      el.addEventListener('keydown',e=>{
        const next={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:bank.length-1}[e.key];
        if (next===undefined) return;
        e.preventDefault();
        select((next+bank.length)%bank.length,true);
      });
    });
    update(0);
    host.selectCard=select;
  }
})();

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
    const plan = document.querySelector('.pot-preview');
    const url = plan.dataset.full.replace(/viagem-[0-9]+/, 'viagem-'+value);
    if(url !== plan.dataset.full) {
      plan.dataset.full = url;
      plan.querySelector('img').src = url;
      const first = document.querySelector('.s6 button[data-choice="0"]');
      if(first.getAttribute('aria-pressed')!=='true') first.click();
    }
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
    const wallet = demo.querySelector('[data-np-wallet]');
    const deck = demo.querySelector('.final-set');
    if(wallet)wallet.addEventListener('walletchange',ev=>{
      const choice = choices[ev.detail.index];
      if(choice.getAttribute('aria-pressed')!=='true')select(choice);
    });
    function select(button) {
      for (const option of choices) option.setAttribute('aria-pressed', String(option === button));
      for (const state of states) {
        state.hidden = state.dataset.for !== button.dataset.choice;
        if (!state.hidden) for (const img of state.querySelectorAll('img')) img.loading = 'eager';
      }
      if(wallet) wallet.selectCard(Number(button.dataset.choice));
      if(deck) {
        for (const panel of deck.querySelectorAll('[data-panel]')) {
          const active = panel.dataset.panel===button.dataset.choice;
          panel.tabIndex = active ? 0 : -1;
          panel.setAttribute('aria-hidden', String(!active));
          if(active) {
            const trigger=deck.querySelector('.zoom-symbol');
            trigger.dataset.full = panel.dataset.full;
            trigger.setAttribute('aria-label',panel.getAttribute('aria-label'));
          }
        }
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
    title.textContent = pic.alt = btn.querySelector('img')?.alt || btn.textContent.trim() || btn.getAttribute('aria-label') || '';
    pic.onload = () => {
      const nativeWidth = pic.naturalWidth;
      const limit = Math.min(nativeWidth, pic.naturalHeight > nativeWidth * 1.7 ? (nativeWidth < 960 ? 450 : 590) : nativeWidth >= 1400 ? 1400 : 780);
      pic.style.width = 'min(100%,' + limit + 'px)';
      const canZoom = viewer.clientWidth < limit+60 || limit < nativeWidth || limit < 730;
      pic.style.cursor = canZoom ? 'zoom-in' : 'default';
      if(canZoom) pic.onclick = e => {
        const x = e.offsetX/pic.offsetWidth, y = e.offsetY/pic.offsetHeight;
        const enlarged = pic.classList.toggle('large-image');
        pic.style.width = enlarged ? Math.min(1920,Math.max(nativeWidth,770)) + 'px' : 'min(100%,' + limit + 'px)';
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