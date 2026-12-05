gsap.registerPlugin(ScrollTrigger);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============ STORYTELLING SCROLL - texto em movimento ============ */

/* 1) Word-by-word reveal (hero h1 + manifesto blockquote) */
function wrapWords(node){
  Array.from(node.childNodes).forEach(child=>{
    if(child.nodeType === 3){
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part=>{
        if(part.trim()===""){ frag.appendChild(document.createTextNode(part)); }
        else{
          const span = document.createElement("span");
          span.className = "word";
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      child.replaceWith(frag);
    } else if(child.nodeType === 1){
      wrapWords(child);
    }
  });
}

(function heroWordReveal(){
  const el = document.getElementById("heroTitle");
  if(!el || reduceMotion) return;
  wrapWords(el);
  const words = el.querySelectorAll(".word");
  gsap.set(words, {opacity:0, y:"0.7em", rotateZ:2});
  gsap.to(words, {
    opacity:1, y:0, rotateZ:0, duration:.7, stagger:.028, ease:"power3.out", delay:.15
  });
})();

(function manifestoWordReveal(){
  const el = document.querySelector(".manifesto blockquote");
  if(!el || reduceMotion) return;
  wrapWords(el);
  const words = el.querySelectorAll(".word");
  gsap.set(words, {opacity:.12, y:8});
  gsap.to(words, {
    opacity:1, y:0, duration:.5, stagger:.018, ease:"power2.out",
    scrollTrigger:{ trigger:el, start:"top 82%", end:"bottom 55%", scrub:.6 }
  });
})();

/* 2) Reveal genérico (fade + sobe) para blocos de texto e cards ao entrar na tela */
const revealSelectors = [
  ".section-head", ".manifesto p.sub", ".stat-block", ".service-card",
  ".process-head", ".process-row", ".case-item", ".skill-chip",
  ".contact-panel > .eyebrow", ".contact-panel h2", ".contact-panel p.contact-sub",
  ".contact-panel .contact-actions", ".contact-form-wrap",
  ".footer-brand-block", ".footer-contact-block"
];
revealSelectors.forEach(sel=>{
  if(reduceMotion) return;
  gsap.utils.toArray(sel).forEach((el, i)=>{
    gsap.set(el, {opacity:0, y:34});
    gsap.to(el, {
      opacity:1, y:0, duration:.8, ease:"power3.out",
      delay: sel === ".skill-chip" ? (i % 12) * 0.035 : 0,
      scrollTrigger:{ trigger:el, start:"top 88%", toggleActions:"play none none reverse" }
    });
  });
});

/* 3) Números de impacto - dígitos em rolagem (referência Lend.tech) */
function buildStatReels(){
  document.querySelectorAll(".stat-num[data-digits]").forEach(el=>{
    const prefix = el.dataset.prefix || "";
    const digits = el.dataset.digits || "";
    const suffix = el.dataset.suffix || "";
    el.innerHTML = "";
    if(prefix){
      const p = document.createElement("span"); p.className = "prefix"; p.textContent = prefix;
      el.appendChild(p);
    }
    const reels = [];
    digits.split("").forEach(ch=>{
      const reel = document.createElement("span"); reel.className = "digit-reel";
      const track = document.createElement("span"); track.className = "digit-track";
      for(let n=0;n<=9;n++){
        const cell = document.createElement("span"); cell.className = "digit-cell"; cell.textContent = n;
        track.appendChild(cell);
      }
      reel.appendChild(track);
      el.appendChild(reel);
      reels.push({ track, target: parseInt(ch,10) });
    });
    if(suffix){
      const s = document.createElement("span"); s.className = "suffix"; s.textContent = suffix;
      el.appendChild(s);
    }
    el._reels = reels;
  });
}
buildStatReels();

if (reduceMotion) {
  requestAnimationFrame(()=>{
    document.querySelectorAll(".stat-num[data-digits]").forEach(el=>{
      const cellH = el.querySelector(".digit-cell")?.getBoundingClientRect().height || 0;
      (el._reels||[]).forEach(r=>{ r.track.style.transform = `translateY(-${r.target * cellH}px)`; });
    });
  });
} else {
  gsap.utils.toArray(".stat-num[data-digits]").forEach(el=>{
    ScrollTrigger.create({
      trigger: el, start:"top 88%", once:true,
      onEnter:()=>{
        const cellH = el.querySelector(".digit-cell")?.getBoundingClientRect().height || 0;
        (el._reels||[]).forEach((r,i)=>{
          gsap.to(r.track, {
            y: -(r.target * cellH), duration: 1.15 + i*0.12, ease:"power3.out", delay: i*0.06
          });
        });
      }
    });
  });
}

/* Burst ray effect (light manifesto block) with time-of-day theme menu */
(function(){
  const wrap = document.getElementById("burstVisual");
  const canvas = document.getElementById("burstCanvas");
  const ctx = canvas.getContext("2d");
  const toggle = document.getElementById("themeToggle");
  const menu = document.getElementById("themeMenu");

  const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
  const themes = [
    { key:"amanhecer", label:isEnglish ? "Before dawn" : "Antes do amanhecer", bg:"linear-gradient(180deg,var(--light-bg) 0%,#d6d9f7 22%,#c9b7de 68%,#8f7bc9 100%)", ray:["#4f4a8f","#7b6cd9"], icon:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M4 12H2M20 12h2"/>' },
    { key:"nascer", label:isEnglish ? "Sunrise" : "Nascer do sol", bg:"linear-gradient(180deg,var(--light-bg) 0%,#ffe3d1 22%,#ffc6d9 68%,#e79be0 100%)", ray:["#f2874c","#e05aa0"], icon:'<circle cx="12" cy="16" r="4"/><path d="M3 16h18M6 12l1.5-1.5M18 12l-1.5-1.5"/>' },
    { key:"dia", label:isEnglish ? "Daylight" : "Dia", bg:"linear-gradient(180deg,var(--light-bg) 0%,#dcebff 22%,#cfe0ff 68%,#a9c6f5 100%)", ray:["#2f6fd6","#5b9df2"], icon:'<circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>' },
    { key:"tarde", label:isEnglish ? "Late afternoon" : "Final da tarde", bg:"linear-gradient(180deg,var(--light-bg) 0%,#ffdcb0 22%,#f7b06a 68%,#e2794f 100%)", ray:["#e2793f","#c74d4d"], icon:'<circle cx="12" cy="14" r="4"/><path d="M4 18h16M7 14l-2-2M17 14l2-2"/>' },
    { key:"por", label:isEnglish ? "Sunset" : "Pôr do sol", bg:"linear-gradient(180deg,var(--light-bg) 0%,#ece6ff 22%,#f8d9c8 68%,#f3b8de 100%)", ray:["#5b4cf2","#f2874c"], icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' }
  ];
  let current = themes[4];

  let dpr = Math.min(window.devicePixelRatio||1, 2);
  let W=0, H=0, EXTRA=0;
  function resize(){
    const r = wrap.getBoundingClientRect();
    W = r.width;
    EXTRA = Math.min(r.height*0.75, 260);
    H = r.height + EXTRA;
    canvas.width = W*dpr; canvas.height = H*dpr;
    canvas.style.width = W+"px"; canvas.style.height = H+"px";
    canvas.style.top = (-EXTRA)+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener("resize", resize);

  let targetMx = 0.5;
  const RAYS = window.innerWidth < 760 ? 48 : 96;
  const rayData = Array.from({length:RAYS}, ()=>{
    const wRoll = Math.random();
    const w = wRoll<0.08 ? 2.2+Math.random()*0.6 : wRoll<0.35 ? 1.1+Math.random()*0.6 : 0.4+Math.random()*0.4;
    return {
      a: Math.PI + (Math.random()*Math.PI),
      len: 0.55 + Math.random()*0.5,
      w, speed: 0.4+Math.random()*0.8,
      followSpeed: 0.015 + Math.random()*0.05,
      mx: 0.5, hover: 0
    };
  });

  let mouseX=-9999, mouseY=-9999;
  const HOVER_RADIUS = 26;
  const TOUCH_RADIUS = 54;
  let interactionRadius = HOVER_RADIUS;
  function distToSegment(px,py,x1,y1,x2,y2){
    const dx=x2-x1, dy=y2-y1;
    const lenSq=dx*dx+dy*dy;
    let t = lenSq>0 ? ((px-x1)*dx+(py-y1)*dy)/lenSq : 0;
    t = Math.max(0, Math.min(1, t));
    const cx=x1+t*dx, cy=y1+t*dy;
    return Math.hypot(px-cx, py-cy);
  }

  function draw(t){
    ctx.clearRect(0,0,W,H);
    const maxLen = Math.max(W,H)*0.62;
    const [c1,c2] = current.ray;
    rayData.forEach((r,i)=>{
      r.mx += (targetMx - r.mx) * r.followSpeed;
      const originX = W*0.5 + (r.mx-0.5)*W*0.32;
      const originY = H*1.02;
      const wobble = Math.sin(t*0.00025*r.speed + i)*0.02;
      const ang = r.a + wobble + (r.mx-0.5)*0.18;
      const L = maxLen*r.len;
      let x2 = originX + Math.cos(ang)*L;
      let y2 = originY + Math.sin(ang)*L;
      const dist = distToSegment(mouseX, mouseY, originX, originY, x2, y2);
      const targetHover = dist < interactionRadius ? (1 - dist/interactionRadius) : 0;
      r.hover += (targetHover - r.hover) * 0.15;
      if (r.hover > 0.01){
        const jump = r.hover*18;
        const dxm = mouseX-x2, dym = mouseY-y2;
        const md = Math.hypot(dxm,dym) || 1;
        x2 += (dxm/md)*jump; y2 += (dym/md)*jump;
      }
      const grad = ctx.createLinearGradient(originX, originY, x2, y2);
      grad.addColorStop(0, c1); grad.addColorStop(1, c2);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.5 + r.hover*0.4;
      ctx.lineWidth = r.w + r.hover*2.4;
      ctx.beginPath(); ctx.moveTo(originX, originY); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = 0.85 + r.hover*0.15;
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(x2, y2, (r.w*1.1)+r.hover*1.6, 0, Math.PI*2); ctx.fill();
    });
  }
  let canvasActive = !document.hidden;
  function animationLoop(t){
    if(canvasActive) draw(t);
    requestAnimationFrame(animationLoop);
  }
  if(reduceMotion){
    draw(0);
  } else {
    const canvasObserver = new IntersectionObserver(([entry])=>{ canvasActive = entry.isIntersecting && !document.hidden; }, {rootMargin:"120px"});
    canvasObserver.observe(wrap);
    document.addEventListener("visibilitychange", ()=>{ canvasActive = !document.hidden && wrap.getBoundingClientRect().bottom > 0 && wrap.getBoundingClientRect().top < innerHeight; });
    requestAnimationFrame(animationLoop);
  }
  function updateInteraction(clientX, clientY, isTouch=false){
    const r = wrap.getBoundingClientRect();
    targetMx = Math.max(0, Math.min(1, (clientX - r.left)/r.width));
    mouseX = clientX - r.left;
    mouseY = (clientY - r.top) + EXTRA;
    interactionRadius = isTouch ? TOUCH_RADIUS : HOVER_RADIUS;
  }

  wrap.addEventListener("mousemove", (e)=>{
    updateInteraction(e.clientX, e.clientY, false);
  });
  wrap.addEventListener("mouseleave", ()=>{
    mouseX=-9999;
    mouseY=-9999;
    interactionRadius=HOVER_RADIUS;
  });

  function handleTouch(e){
    const touch = e.touches[0];
    if(!touch) return;
    updateInteraction(touch.clientX, touch.clientY, true);
  }
  wrap.addEventListener("touchstart", handleTouch, {passive:true});
  wrap.addEventListener("touchmove", handleTouch, {passive:true});
  wrap.addEventListener("touchend", ()=>{
    window.setTimeout(()=>{
      mouseX=-9999;
      mouseY=-9999;
      interactionRadius=HOVER_RADIUS;
    }, 140);
  }, {passive:true});
  wrap.addEventListener("touchcancel", ()=>{
    mouseX=-9999;
    mouseY=-9999;
    interactionRadius=HOVER_RADIUS;
  }, {passive:true});

  function applyTheme(theme){
    current = theme;
    wrap.style.background = theme.bg;
    document.querySelectorAll(".theme-opt").forEach(el=>{
      el.classList.toggle("active", el.dataset.key===theme.key);
    });
  }
  themes.forEach(theme=>{
    const btn = document.createElement("button");
    btn.className = "theme-opt";
    btn.dataset.key = theme.key;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">${theme.icon}</svg>${theme.label}`;
    btn.addEventListener("click", ()=>{ applyTheme(theme); menu.classList.remove("open"); });
    menu.appendChild(btn);
  });
  applyTheme(current);
  toggle.addEventListener("click", (e)=>{ e.stopPropagation(); const open = menu.classList.toggle("open"); toggle.setAttribute("aria-expanded", String(open)); });
  document.addEventListener("click", ()=>{ menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); });
})();

/* Quick contact form -> Google Apps Script backend */
const qcForm = document.getElementById("quickContactForm");
if (qcForm) {
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
  const statusEl = document.getElementById("quickContactStatus");
  const submitButton = qcForm.querySelector('button[type="submit"]');
  const pageInput = qcForm.querySelector('input[name="page"]');
  const endpoint = "https://script.google.com/macros/s/AKfycbzqtGiA6zc5qaX9K4xQcK2R_eNDpnz_nJRg3VglyBav57X3olem24oTTqAesw8L3nO0Ig/exec";
  const endpointReady = true;
  const copy = isEnglish ? {
    sending: "Sending...",
    success: "Message sent. I will get back to you shortly.",
    error: "I could not send your message. Please try again or use WhatsApp.",
    setup: "The form is still being configured. Please use WhatsApp or email for now.",
    wait: "Please wait a few seconds before sending another message."
  } : {
    sending: "Enviando...",
    success: "Mensagem enviada. Em breve entro em contato.",
    error: "Não foi possível enviar. Tente novamente ou fale pelo WhatsApp.",
    setup: "O formulário ainda está sendo configurado. Por enquanto, use o WhatsApp ou o e-mail.",
    wait: "Aguarde alguns segundos antes de enviar outra mensagem."
  };

  function setFormStatus(message, type="") {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = "form-status" + (type ? ` is-${type}` : "");
  }

  const submitCooldownMs = 15000;
  let lastSuccessfulSubmit = 0;

  qcForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (Date.now() - lastSuccessfulSubmit < submitCooldownMs) {
      setFormStatus(copy.wait, "error");
      return;
    }
    if (!qcForm.reportValidity()) return;
    if (!endpointReady) {
      setFormStatus(copy.setup, "error");
      return;
    }

    const honeypot = qcForm.querySelector('input[name="website"]');
    if (honeypot?.value) {
      qcForm.reset();
      setFormStatus(copy.success, "success");
      return;
    }

    if (pageInput) pageInput.value = window.location.href;
    const originalText = submitButton.dataset.idleText || submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = copy.sending;
    qcForm.setAttribute("aria-busy", "true");
    setFormStatus("");

    try {
      const payload = new FormData(qcForm);
      payload.set("submittedAt", new Date().toISOString());
      await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        body: payload
      });
      lastSuccessfulSubmit = Date.now();
      qcForm.reset();
      setFormStatus(copy.success, "success");
    } catch (error) {
      console.error("Contact form error", error);
      setFormStatus(copy.error, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
      qcForm.removeAttribute("aria-busy");
    }
  });
}

/* Interactive background: dot grid + spotlight following cursor */
const bgSpot = document.getElementById("bgSpot");
if(!reduceMotion) window.addEventListener("mousemove",(e)=>{
  bgSpot.style.setProperty("--x", e.clientX+"px");
  bgSpot.style.setProperty("--y", e.clientY+"px");
});

/* Case sliders: native, lightweight swipe on mobile and edge controls on desktop */
document.querySelectorAll(".case-slider[data-slider]").forEach((slider)=>{
  const track = slider.querySelector(".case-track");
  const viewport = slider.querySelector(".case-track-wrap");
  const slides = Array.from(slider.querySelectorAll(".case-slide"));
  const dotsWrap = slider.querySelector(".case-dots");
  const prevZone = slider.querySelector("[data-prev]");
  const nextZone = slider.querySelector("[data-next]");
  const mobileQuery = window.matchMedia("(max-width: 860px)");
  let idx = 0;
  let scrollFrame = null;

  if(!track || !viewport || slides.length < 2) return;

  slides.forEach((_, i)=>{
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "case-dot" + (i===0 ? " active" : "");
    dot.setAttribute("aria-label", document.documentElement.lang.toLowerCase().startsWith("en") ? `Show image ${i+1} of ${slides.length}` : `Mostrar imagem ${i+1} de ${slides.length}`);
    dot.setAttribute("aria-current", i===0 ? "true" : "false");
    dot.addEventListener("click", ()=>{
      idx = i;
      update(true);
    });
    dotsWrap.appendChild(dot);
  });

  function updateDots(){
    dotsWrap.querySelectorAll(".case-dot").forEach((dot, i)=>{
      dot.classList.toggle("active", i===idx);
      dot.setAttribute("aria-current", i===idx ? "true" : "false");
    });
  }

  function update(animate = true){
    if(mobileQuery.matches){
      track.style.transform = "none";
      viewport.scrollTo({
        left: idx * viewport.clientWidth,
        behavior: animate ? "smooth" : "auto"
      });
    } else {
      viewport.scrollLeft = 0;
      track.style.transform = `translate3d(-${idx*100}%,0,0)`;
    }
    updateDots();
  }

  if(prevZone) prevZone.addEventListener("click", ()=>{
    idx = (idx - 1 + slides.length) % slides.length;
    update();
  });

  if(nextZone) nextZone.addEventListener("click", ()=>{
    idx = (idx + 1) % slides.length;
    update();
  });

  viewport.addEventListener("scroll", ()=>{
    if(!mobileQuery.matches || scrollFrame) return;
    scrollFrame = requestAnimationFrame(()=>{
      scrollFrame = null;
      const width = viewport.clientWidth || 1;
      const nextIdx = Math.max(0, Math.min(slides.length - 1, Math.round(viewport.scrollLeft / width)));
      if(nextIdx !== idx){
        idx = nextIdx;
        updateDots();
      }
    });
  }, { passive:true });

  function syncMode(){
    slider.classList.toggle("is-mobile-slider", mobileQuery.matches);
    update(false);
  }

  if(typeof mobileQuery.addEventListener === "function"){
    mobileQuery.addEventListener("change", syncMode);
  } else {
    mobileQuery.addListener(syncMode);
  }

  window.addEventListener("resize", ()=>{
    if(mobileQuery.matches) update(false);
  }, { passive:true });

  viewport.querySelectorAll("img").forEach((image)=>{
    image.setAttribute("draggable", "false");
  });

  syncMode();
});

/* Trajetoria scrollytelling */
const items = gsap.utils.toArray(".traj-item");
const railItems = gsap.utils.toArray(".rail-item");
const railFill = document.getElementById("railFill");
items.forEach((item, i)=>{
  ScrollTrigger.create({
    trigger:item, start:"top 55%", end:"bottom 55%",
    onToggle:(self)=>{
      if(self.isActive){
        items.forEach(it=>it.classList.remove("active"));
        railItems.forEach(r=>r.classList.remove("active"));
        item.classList.add("active");
        railItems[i].classList.add("active");
        railFill.style.height = ((i+1)/items.length*100)+"%";
      }
    }
  });
});

/* Side nav scrollspy */
const sideDots = document.querySelectorAll(".side-dot");
const spySections = Array.from(sideDots).map(d => document.getElementById(d.dataset.target)).filter(Boolean);
const spyObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const id = entry.target.id;
      sideDots.forEach(d=>{ const active = d.dataset.target===id; d.classList.toggle("active", active); if(active) d.setAttribute("aria-current","page"); else d.removeAttribute("aria-current"); });
    }
  });
},{ rootMargin:"-45% 0px -45% 0px", threshold:0 });
spySections.forEach(s=>spyObserver.observe(s));
