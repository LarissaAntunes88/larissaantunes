(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var root = document.documentElement;
  function $(s, c){ return (c || document).querySelector(s); }
  function $$(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* rolagem suave */
  var lenis = null;
  if(!reduce && window.Lenis){
    lenis = new window.Lenis({lerp:0.1, smoothWheel:true});
    if(window.ScrollTrigger) lenis.on("scroll", window.ScrollTrigger.update);
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function lock(on){ document.body.classList.toggle("lock", on); if(lenis){ on ? lenis.stop() : lenis.start(); } }
  function scrollToEl(el){ if(lenis) lenis.scrollTo(el, {offset:-80}); else el.scrollIntoView({behavior: reduce ? "auto" : "smooth"}); }

  /* entrada */
  var hero = $(".hero");
  $$(".hero-sub, .intro-k, .intro-grid, .rec, .strip").forEach(function(el){ el.classList.add("fade-up"); });
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(hero) hero.classList.add("is-in"); }); });

  /* títulos e blocos que entram ao rolar */
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add(e.target.classList.contains("rv") ? "in" : "is-in"); io.unobserve(e.target); } });
  }, {rootMargin:"0px 0px -10% 0px"});
  $$(".reveal-h").forEach(function(el){ io.observe(el); });
  if(!reduce) $$(".w-row, .how-list li, .exp li").forEach(function(el){ el.classList.add("rv"); io.observe(el); });

  /* topo: some ao descer, volta ao subir */
  var top = $("#top"), lastY = window.scrollY;
  function onScroll(){
    var y = window.scrollY;
    if(top){
      top.classList.toggle("solid", y > 40);
      top.classList.toggle("hide", y > 200 && y > lastY && !document.body.classList.contains("lock"));
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  var navLinks = $$(".top-nav a");
  var navObs = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) navLinks.forEach(function(a){ a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); }); });
  }, {rootMargin:"-45% 0px -50% 0px"});
  navLinks.forEach(function(a){ var s = $(a.getAttribute("href")); if(s) navObs.observe(s); });

  /* relógio de São Paulo */
  var clock = $("#clock");
  function tick(){
    if(!clock) return;
    var h = new Date().toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit", timeZone:"America/Sao_Paulo"});
    clock.textContent = clock.dataset.city + " " + h;
  }
  tick(); setInterval(tick, 30000);

  /* menu em tela cheia com prévia de imagem */
  var menu = $("#menu"), menuBtn = $("#menuBtn"), pv = $("#menuPv");
  var menuLabel = menuBtn ? menuBtn.querySelectorAll(".roll > span") : [];
  var openTxt = menuLabel.length ? menuLabel[0].textContent : "Menu";
  var closeTxt = document.documentElement.lang === "en" ? "Close" : "Fechar";
  function setMenu(open){
    if(!menu) return;
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuLabel.forEach(function(s){ s.textContent = open ? closeTxt : openTxt; });
    if(top) top.classList.remove("hide");
    lock(open);
    if(open){ var f = menu.querySelector("a"); if(f) setTimeout(function(){ f.focus({preventScroll:true}); }, 400); }
  }
  if(menuBtn) menuBtn.addEventListener("click", function(){ setMenu(!menu.classList.contains("open")); });
  if(menu){
    $$(".menu-list a", menu).forEach(function(a){

    });
    $$("[data-menu-link]", menu).forEach(function(a){
      a.addEventListener("click", function(e){ e.preventDefault(); setMenu(false); var t = $(a.getAttribute("href")); if(t) setTimeout(function(){ scrollToEl(t); }, 350); });
    });
  }

  /* faixa de trabalhos: acelera e inclina com a velocidade do scroll */
  var track = $(".strip-track");
  if(track && !reduce){
    var x = 0, vel = 0, prevY = window.scrollY, half = 0, hover = false, items = $$(".s-item", track);
    function measure(){ half = items[items.length / 2].offsetLeft - items[0].offsetLeft; }
    measure(); window.addEventListener("resize", measure);
    if(!fine){
      // On a touch screen, reveal each image as it passes the centre of the viewport.
      var focusItem = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){ entry.target.classList.toggle("in-view", entry.isIntersecting); });
      }, {rootMargin:"0px -43% 0px -43%"});
      items.forEach(function(item){ focusItem.observe(item); });
    }
    track.addEventListener("mouseenter", function(){ hover = true; });
    track.addEventListener("mouseleave", function(){ hover = false; });
    (function loop(){
      var y = window.scrollY, d = y - prevY; prevY = y;
      vel += (d - vel) * 0.1;
      var speed = (hover ? 0.15 : 0.6) + Math.abs(vel) * 0.35;
      x -= speed; if(half && -x >= half) x += half;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      var sk = Math.max(-8, Math.min(8, vel * 0.25));
      items.forEach(function(it){ it.style.setProperty("--skew", sk.toFixed(2) + "deg"); });
      requestAnimationFrame(loop);
    })();
  }

  /* imagens dos projetos com leve paralaxe */
  var medias = $$(".w-media img");
  if(medias.length && !reduce){
    (function par(){
      var vh = window.innerHeight;
      medias.forEach(function(img){
        var r = img.parentNode.getBoundingClientRect();
        if(r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty("--py", (p * -28).toFixed(1) + "px");
      });
      requestAnimationFrame(par);
    })();
  }

  /* botões magnéticos */
  if(fine && !reduce){
    $$(".magnetic").forEach(function(b){
      b.addEventListener("pointermove", function(e){
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function(){ b.style.transform = ""; });
    });
  }

  /* rótulo que segue o cursor sobre as imagens */
  if(fine && !reduce){
    var pill = document.createElement("div"); pill.className = "cursor-pill"; pill.setAttribute("aria-hidden", "true");
    var cta = $(".w-cta .roll > span"); pill.textContent = cta ? cta.textContent : "";
    document.body.appendChild(pill);
    $$(".w-media").forEach(function(m){
      m.addEventListener("pointerenter", function(){ pill.classList.add("on"); });
      m.addEventListener("pointerleave", function(){ pill.classList.remove("on"); });
      m.addEventListener("pointermove", function(e){ pill.style.left = e.clientX + "px"; pill.style.top = e.clientY + "px"; });
    });
  }

  /* filtro */
  var chips = $$(".chip"), rows = $$(".w-row");
  chips.forEach(function(c){
    c.addEventListener("click", function(){
      var f = c.dataset.filter;
      chips.forEach(function(x){ var on = x === c; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      rows.forEach(function(r, i){
        var show = f === "all" || r.dataset.cats.split(" ").indexOf(f) > -1;
        r.classList.toggle("is-hidden", !show);
        if(show && !reduce){ r.classList.remove("in"); r.classList.add("rv"); setTimeout(function(){ r.classList.add("in"); }, 40 + i * 50); }
      });
    });
  });

  /* página de case: rota pelo endereço e imagem que expande */
  var panel = $("#cases"), scroller = $("#casesScroll"), pos = $("#casePos");
  var arts = $$(".case"), current = -1, lastFocus = null, figObs = null, pendingFrom = null;
  // Standalone cases share the order of the project list with the inline cases.
  var projects = $$(".w-list .w-link");
  function projectIndex(i){
    return projects.findIndex(function(link){ return link.hash === "#" + arts[i].id; });
  }
  function stepProject(delta){
    var index = (projectIndex(current) + delta + projects.length) % projects.length;
    location.href = projects[index].href;
  }
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function flip(fromImg, toFig){
    if(!fromImg || !toFig || reduce) return;
    var a = fromImg.getBoundingClientRect(), b = toFig.getBoundingClientRect();
    if(!a.width || !b.width) return;
    var c = document.createElement("img");
    c.src = fromImg.currentSrc || fromImg.src; c.alt = ""; c.className = "flip";
    c.style.left = a.left + "px"; c.style.top = a.top + "px"; c.style.width = a.width + "px"; c.style.height = a.height + "px";
    document.body.appendChild(c);
    toFig.style.visibility = "hidden";
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      c.style.left = b.left + "px"; c.style.top = b.top + "px"; c.style.width = b.width + "px"; c.style.height = b.height + "px";
    }); });
    setTimeout(function(){ toFig.style.visibility = ""; c.style.opacity = "0"; setTimeout(function(){ c.remove(); }, 300); }, 820);
  }
  function show(id){
    var i = arts.findIndex(function(a){ return a.id === "case-" + id; });
    if(i < 0) return close(true);
    if(current < 0) lastFocus = document.activeElement;
    if(menu && menu.classList.contains("open")) setMenu(false);
    arts.forEach(function(a, k){ a.hidden = k !== i; });
    current = i;
    pos.textContent = pad(projectIndex(i) + 1) + " / " + pad(projects.length);
    panel.hidden = false; lock(true);
    scroller.scrollTop = 0;
    requestAnimationFrame(function(){
      panel.classList.add("open");
      if(pendingFrom){ flip(pendingFrom, arts[i].querySelector(".c-cover")); pendingFrom = null; }
    });
    if(figObs) figObs.disconnect();
    figObs = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); figObs.unobserve(e.target); } }); }, {root:scroller, rootMargin:"0px 0px -8% 0px"});
    $$(".c-fig", arts[i]).forEach(function(f){ if(reduce) f.classList.add("in"); else { f.classList.remove("in"); figObs.observe(f); } });
    panel.querySelector(".cb-close").focus({preventScroll:true});
  }
  function close(silent){
    if(current < 0 && panel.hidden) return;
    panel.classList.remove("open"); lock(false);
    var was = current; current = -1;
    setTimeout(function(){ if(current < 0) panel.hidden = true; }, reduce ? 0 : 450);
    if(!silent && location.hash.indexOf("#case-") === 0) history.pushState(null, "", "#trabalhos");
    var back = was > -1 ? $('.w-link[data-case="' + arts[was].id.slice(5) + '"]') : null;
    var f = back || lastFocus; if(f && f.focus) f.focus({preventScroll:true});
  }
  function route(){
    var h = location.hash;
    var oldBmpRoute = {
      "#case-bmp": "bmp/",
      "#c-bmp-0": "bmp/#home",
      "#c-bmp-1": "bmp/#home",
      "#c-bmp-2": "bmp/#assistente",
      "#c-bmp-3": "bmp/#biometria",
      "#c-bmp-4": "bmp/#sistema"
    }[h];
    if(oldBmpRoute){ location.replace(oldBmpRoute); return; }
    if(h.indexOf("#case-") === 0) show(h.slice(6));
    else if(current > -1) close(true);
  }
  window.addEventListener("hashchange", route);
  document.addEventListener("click", function(e){
    var t = e.target.closest("[data-close]"); if(t){ e.preventDefault(); close(); return; }
    var s = e.target.closest("[data-step]");
    if(s && current > -1){ e.preventDefault(); stepProject(Number(s.dataset.step)); return; }
    var toc = e.target.closest(".c-toc a");
    if(toc){ e.preventDefault(); var tg = $(toc.getAttribute("href")); if(tg) tg.scrollIntoView({behavior: reduce ? "auto" : "smooth", block:"start"}); return; }
    var w = e.target.closest(".w-link");
    if(w){ pendingFrom = w.querySelector(".w-media img"); }
    var nav = e.target.closest('.top-nav a, .brand, .intro-cta');
    if(nav && lenis){ var tgt = $(nav.getAttribute("href")); if(tgt){ e.preventDefault(); scrollToEl(tgt); } }
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && menu && menu.classList.contains("open")){ setMenu(false); menuBtn.focus(); return; }
    if(current < 0) return;
    if(e.key === "Escape") close();
    else if(e.key === "ArrowRight") stepProject(1);
    else if(e.key === "ArrowLeft") stepProject(-1);
  });
  route();
})();

/* v6 · refinamentos */
(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* asterisco grande do topo gira com a rolagem */
  var ha = document.querySelector(".hero-ast");
  function onScroll(){
    var y = window.scrollY;
    if(ha && !reduce) ha.style.transform = "rotate(" + (y * 0.25).toFixed(1) + "deg)";
  }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

  /* passos de "Como eu trabalho" acendem no centro da tela */
  var rows = document.querySelectorAll(".how-row");
  if(rows.length){
    var lit = new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle("lit", e.isIntersecting); }); }, {rootMargin:"-35% 0px -35% 0px"});
    rows.forEach(function(r){ lit.observe(r); });
  }

  /* formulário: assunto entra na mensagem e confirmação animada */
  var form = document.getElementById("quickContactForm");
  if(form){
    document.addEventListener("submit", function(e){
      if(e.target !== form) return;
      var t = form.querySelector('input[name="topic"]:checked'), m = form.querySelector("#qcMsg");
      if(t && m && m.value.indexOf("[") !== 0) m.value = "[" + t.value + "] " + m.value;
    }, true);
    var wrap = form.closest(".ct-form"), status = document.getElementById("quickContactStatus");
    if(status && wrap){
      new MutationObserver(function(){
        if(status.classList.contains("is-success")){
          wrap.classList.add("is-sent");
          setTimeout(function(){ wrap.classList.remove("is-sent"); status.textContent = ""; status.className = "form-status"; }, 6000);
        }
      }).observe(status, {attributes:true, attributeFilter:["class"]});
    }
  }
})();

/* peso da fonte: onda automática; o cursor assume quando chega perto */
(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.querySelectorAll("[data-prox]").forEach(function(el, idx){
    var txt = el.textContent, min = +el.dataset.min, max = +el.dataset.max, rad = +el.dataset.prox;
    el.setAttribute("aria-label", txt); el.textContent = "";
    var chars = txt.split("").map(function(c){
      var s = document.createElement("span"); s.className = c === " " ? "ch name-gap" : "ch"; s.setAttribute("aria-hidden", "true");
      s.textContent = c === " " ? "\u00a0" : c; el.appendChild(s); return s;
    });
    var compact = window.matchMedia("(max-width:760px)");
    var isName = !!el.closest(".intro-name");
    if(reduce){ chars.forEach(function(s){ s.style.setProperty("--w", Math.round((min + max) / 2)); }); return; }
    var zone = el.closest(".foot") || el.closest(".hero") || el;
    var mx = 0, my = 0, on = false, px = null, py = 0, visible = true, t0 = performance.now() - idx * 2600;
    if(fine){
      zone.addEventListener("pointermove", function(e){ if(e.pointerType !== "touch"){ mx = e.clientX; my = e.clientY; on = true; } });
      zone.addEventListener("pointerleave", function(){ on = false; });
    }
    // The portrait is a larger touch target for the lettering. Keep native scrolling and pinch zoom.
    var lastTouch = -Infinity, touching = false;
    function follow(e){
      if(!compact.matches || e.touches.length !== 1){ touching = false; return; }
      if(!touching && !e.target.closest(".intro-photo, .intro-name, .intro-k, .foot-name")) return;
      var finger = e.touches[0];
      mx = finger.clientX; my = finger.clientY; touching = true;
    }
    function release(){
      if(touching) lastTouch = performance.now();
      touching = false;
    }
    zone.addEventListener("touchstart", follow, {passive:true});
    zone.addEventListener("touchmove", follow, {passive:true});
    zone.addEventListener("touchend", release, {passive:true});
    zone.addEventListener("touchcancel", release, {passive:true});
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(el);
    (function loop(now){
      requestAnimationFrame(loop);
      if(!visible) return;
      var box = el.getBoundingClientRect(), tx, ty;
      var mobile = compact.matches, touch = mobile && (touching || now - lastTouch < 360);
      var radius = mobile ? Math.min(rad, Math.max(88, box.width * (isName ? .52 : .38))) : rad;
      if(touch){
        tx = Math.max(box.left, Math.min(box.right, mx));
        ty = Math.max(box.top + box.height * .22, Math.min(box.bottom - box.height * .22, my));
      } else if(on){ tx = mx; ty = my; }
      else {
        var phase = (now - t0) / 5200 * Math.PI * 2;
        var ph = 0.5 - 0.5 * Math.cos(phase);
        tx = box.left - radius * 0.3 + (box.width + radius * 0.6) * ph;
        ty = box.top + box.height * (mobile && isName ? .5 - .17 * Math.sin(phase) : .5);
      }
      if(px === null){ px = tx; py = ty; }
      var ease = touch ? .28 : .08;
      px += (tx - px) * ease; py += (ty - py) * ease;
      var rs = chars.map(function(s){ return s.getBoundingClientRect(); });
      chars.forEach(function(s, i){
        var r = rs[i], d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        var k = Math.max(0, 1 - d / radius); k = k * k * (3 - 2 * k);
        s.style.setProperty("--w", Math.round(min + (max - min) * k));
      });
    })(performance.now());
  });

  /* faixa do menu entra e sai pela direção do mouse */
  document.querySelectorAll(".menu-list a").forEach(function(a){
    var mq = a.querySelector(".mq"); if(!mq) return;
    function side(e){ var r = a.getBoundingClientRect(); return (e.clientY - r.top) < r.height / 2 ? "-101%" : "101%"; }
    a.addEventListener("mouseenter", function(e){
      mq.style.transition = "none"; mq.style.transform = "translateY(" + side(e) + ")";
      void mq.offsetWidth; mq.style.transition = ""; mq.style.transform = "translateY(0)";
    });
    a.addEventListener("mouseleave", function(e){ mq.style.transform = "translateY(" + side(e) + ")"; });
  });
})();
/* altura da demonstração embutida acompanha o conteúdo */
window.addEventListener("message", function(e){
  var h = e.data && e.data.dagatDemoH; if(!h) return;
  document.querySelectorAll(".c-demo iframe").forEach(function(f){ if(f.contentWindow === e.source) f.style.height = h + "px"; });
});
