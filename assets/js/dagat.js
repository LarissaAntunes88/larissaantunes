(() => {
  const mobile = matchMedia('(max-width:760px)');
  const english = document.documentElement.lang==='en';
  const dialog = document.querySelector('dialog');
  const viewer = dialog.querySelector('.viewer');
  const title = dialog.querySelector('.bar span');
  for (const box of document.querySelectorAll('[data-switch]')) {
    const choices = Array.from(box.querySelectorAll('button[data-choice]'));
    const views = box.querySelectorAll('[data-for]');
    const full = box.querySelector('[data-full-link]');
    function update(b) {
      const key=b.dataset.choice;
      for (const item of choices) item.setAttribute('aria-pressed',String(b===item));
      for (const el of views) {
        el.hidden=el.dataset.for!==key;
        if (!el.hidden && el.classList.contains('view')) {
          const img=el.querySelector('img');
          if(img)img.loading='eager';
          const k=el.querySelector('[data-full]');
          if (full && k) {
            full.dataset.full=k.dataset.small || k.dataset.full;
            full.setAttribute('aria-label',full.innerText.trim()+' · '+k.getAttribute('aria-label').split(' · ').slice(1).join(' · '));
          }
        }
      }
    }
    choices.forEach((b,i)=>{
      b.addEventListener('click',()=>update(b));
      b.addEventListener('keydown',event=>{
        const pos={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:choices.length-1}[event.key];
        if(pos===undefined)return;
        event.preventDefault();
        const next=choices[(pos+choices.length)%choices.length];
        update(next);
        next.focus({preventScroll:true});
      });
    });
  }
  for (const pin of document.querySelectorAll('a[data-yard]')) {
    pin.addEventListener('click',event=>{
      if(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
      const item=document.querySelector('#solucoes [data-choice="'+pin.dataset.yard+'"]');
      if(!item)return;
      item.click();
      requestAnimationFrame(()=>item.focus({preventScroll:true}));
    });
  }
  document.addEventListener('click',e=>{
    const src=e.target.closest('[data-full]');
    if(!src||dialog.open)return;
    const img=new Image();
    const holder=document.createElement('div');
    const name=src.getAttribute('aria-label')?.split(' · ').slice(1).join(' · ')||src.innerText.trim();
    img.alt=name;
    title.textContent=name;
    img.onload=()=>{
      if(!img.isConnected)return;
      const portrait=img.naturalHeight>img.naturalWidth*1.66;
      const w=Math.min(img.naturalWidth,portrait?480:1520);
      img.style.width='min(100%, '+w+'px)';
      if (viewer.clientWidth<w+78 || w<img.naturalWidth || portrait) {
        img.className='zoomable';
        img.onclick=ev=>{
          const rx=ev.offsetX/img.offsetWidth,ry=ev.offsetY/img.offsetHeight;
          const flag=img.classList.toggle('closer');
          img.style.width=flag?Math.max(708,Math.min(img.naturalWidth,2200))+'px':'min(100%, '+w+'px)';
          viewer.scrollLeft=img.offsetLeft+rx*img.offsetWidth-viewer.clientWidth/2;
          viewer.scrollTop=img.offsetTop+ry*img.offsetHeight-viewer.clientHeight/2;
        }
      }
    };
    img.onerror=()=>{holder.textContent=english?'The image could not be loaded.':'Não foi possível carregar a imagem.'};
    img.src=mobile.matches&&src.dataset.small?src.dataset.small:src.dataset.full;
    holder.appendChild(img);
    viewer.replaceChildren(holder);
    dialog.showModal();
    viewer.scrollTo(0,0);
  });
  dialog.querySelector('.dismiss').addEventListener('click',()=>dialog.close());
  viewer.addEventListener('click',e=>{if(e.target.tagName!=='IMG')dialog.close()});
  dialog.addEventListener('close',()=>viewer.replaceChildren());
})();

(() => {
  const en = document.documentElement.lang.startsWith('en');
  for (const lab of document.querySelectorAll('.dg-lab')) {
    const buttons = Array.from(lab.querySelectorAll('.dgl-switch button'));
    const status = lab.querySelector('.dgl-feedback span');
    const intro = en ? 'Try the buttons.' : 'Experimente os botões.';
    const gap = lab.querySelector('.dgl-gap span');
    const type = lab.querySelector('.dgl-type');
    if (en) {
      lab.querySelector('.dgl-switch').setAttribute('aria-label','Compare touch targets');
      buttons[0].querySelector('span').textContent = 'Handheld';
      lab.querySelector('.dgl-proposal').textContent = 'Proposed for field testing';
      gap.querySelector('b').textContent = ' gap';
      gap.lang = type.lang = 'en';
    }
    function choose(selected) {
      const size = selected.dataset.size;
      lab.dataset.target = size;
      buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === selected)));
      lab.querySelector('.dgl-h').textContent = size + ' px';
      const font = size === '64' ? 18 : 16;
      type.textContent = en ? font + ' px text' : 'Texto de ' + font + ' px';
      status.textContent = intro;
    }
    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => choose(btn));
      btn.addEventListener('keydown', ev => {
        const next = {ArrowRight:1-i,ArrowLeft:1-i,Home:0,End:1}[ev.key];
        if (next === undefined) return;
        ev.preventDefault();
        buttons[next].focus({preventScroll:true});
        choose(buttons[next]);
      });
    });
    choose(buttons[1]);
    lab.querySelector('.dgl-confirm').addEventListener('click', () => {
      status.textContent = en ? 'Scan confirmed.' : 'Leitura confirmada.';
    });
    lab.querySelector('.dgl-redo').addEventListener('click', () => {
      status.textContent = en ? 'Ready to scan again.' : 'Pronto para nova leitura.';
    });
  }
})();
