/* SCM — «Відновлення» v3: інтро хедера, поява заголовків, горизонтальна стрічка (Anthem),
   кадри бізнесів (Suffolk), липка картка Justice з «шторкою» фото (CoMinVi). Без бібліотек. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body, hdr = document.querySelector('.hdr');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var U = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || innerWidth / 1440; };
  function unit() { var d = document.createElement('div'); d.style.width = 'calc(100 * var(--u))'; d.style.position = 'absolute'; body.appendChild(d); var w = d.getBoundingClientRect().width / 100; d.remove(); return w; }
  var u = unit();
  var mobile = function () { return innerWidth <= 900; };

  /* ---------- плавний скрол (Lenis, assets/lenis.min.js): колесо й тачпад докручуються м'яко, без ривків ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function go(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.4, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- 0. Інтро хедера, як на scm.global ---------- */
  if (reduce) { hdr.classList.remove('anim-state'); body.classList.remove('is-intro'); }
  else {
    setTimeout(function () { hdr.classList.remove('anim-state'); }, 350);
    setTimeout(function () { body.classList.remove('is-intro'); }, 850);
  }

  /* ---------- 1. Заголовки й заяви: розбити на слова ---------- */
  function splitWords(el, step) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = part;
            s.style.transitionDelay = (i * step) + 'ms'; w.style.transitionDelay = (i * step) + 'ms';
            w.appendChild(s); frag.appendChild(w); i++;
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  $$('.split').forEach(function (el) { splitWords(el, 70); });
  $$('.split-lines').forEach(function (el) { splitWords(el, 28); });
  $$('.reb__stats .stat').forEach(function (el, i) { el.style.transitionDelay = (i * 140) + 'ms'; });
  $$('.kf__grid > div').forEach(function (el, i) { $$('.draw, .fade', el).forEach(function (d) { d.style.transitionDelay = (i * 200 + (d.classList.contains('fade') ? 900 : 0)) + 'ms'; }); });

  /* ---------- 2. Поява при скролі ---------- */
  var targets = $$('.split, .split-lines, .up-text, .kf__top, .kf__grid, .quote, .stat, .pic-up, .hz__card');
  var mark = function (t) { t.classList.add('is-in'); $$('.draw, .fade', t).forEach(function (d) { d.classList.add('is-in'); }); };
  if (reduce || !('IntersectionObserver' in window)) targets.forEach(mark);
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mark(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px -8% -12% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- 3. Якорі ---------- */
  $$('.anc').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.querySelector(a.getAttribute('href')); if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + scrollY - (t.id === 'stiikist' ? 0 : 20);
      go(y);
    });
  });

  /* ---------- 4. Горизонтальна стрічка «Стійкість» ---------- */
  var hz = document.querySelector('.hz') || document.createElement('div'), hasHz = !!hz.parentNode, track = hz.querySelector('.hz__track'), slot = hz.querySelector('.hz__slot'),
      fin = hz.querySelector('.hz__final'), pin = hz.querySelector('.hz__pin'), hzPhotos = $$('.hz__photo img', hz);
  var D = 0, E = 0;
  function layoutHz() {
    if (!hasHz) return;
    if (mobile()) { hz.style.height = ''; return; }
    track.style.transform = 'none';
    var vw = pin.clientWidth, vh = innerHeight;
    var bo = Math.max(0, (vw - 1440 * u) / 2);              // ширше 1920: стрічка стоїть по сітці контейнера, як решта сторінки
    track.style.paddingLeft = (bo + 30 * u) + 'px';
    slot.style.flexBasis = (Math.min(vw, 1440 * u) - 60 * u) + 'px';   // останнє фото — на ширину сітки мінус поля по 30
    D = Math.max(0, slot.offsetLeft + slot.offsetWidth - (vw - bo - 30 * u));
    E = vh * 0.9;
    hz.style.height = (vh + D + E) + 'px';
  }
  function updHz() {
    if (!hasHz || mobile()) return;
    var r = hz.getBoundingClientRect(), p = clamp(-r.top, 0, D + E), x = Math.min(p, D);
    track.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
    var vw = pin.clientWidth;
    hzPhotos.forEach(function (img) {
      var b = img.parentNode.getBoundingClientRect(); var c = clamp((b.left + b.width / 2) / vw - .5, -.6, .6);
      img.style.transform = 'translate3d(' + (c * -6) + '%,0,0)';   // запас фото 8% з кожного боку — краї не відкриваються
    });
    var pr = pin.getBoundingClientRect(), s = slot.getBoundingClientRect();
    var t = p <= D ? 0 : ease(clamp((p - D) / E, 0, 1));
    var L = s.left - pr.left, T = s.top - pr.top, W = s.width, H = s.height;
    /* режим «список» (варіанти 2, реф. suffolk.com «How we build»): фото їде вниз і стискається в квадрат блоку бізнесів */
    var tL = listMode ? bX : 0, tT = listMode ? bY : 0, tW = listMode ? bS : pr.width, tH = listMode ? bS : pr.height;
    fin.style.left = (L + (tL - L) * t) + 'px';
    fin.style.top = (T + (tT - T) * t) + 'px';
    fin.style.width = (W + (tW - W) * t) + 'px';
    fin.style.height = (H + (tH - H) * t) + 'px';
    fin.style.borderRadius = (10 * u * (listMode ? 1 : 1 - t)) + 'px';
    fin.style.setProperty('--shade', listMode ? 0 : t);
    if (listMode) {
      track.style.opacity = (1 - clamp(t * 1.6, 0, 1)).toFixed(3);
      pin.style.backgroundColor = 'rgba(215,215,222,' + (1 - clamp((t - .35) / .65, 0, 1)).toFixed(3) + ')';
    }
    pin.style.visibility = (p >= D + E - 1 && r.top < 0) ? 'hidden' : '';
  }

  /* ---------- 5. Кадри бізнесів ---------- */
  var biz = document.querySelector('.biz') || document.createElement('div'), hasBiz = !!biz.parentNode, slides = $$('.biz__slide', biz), dotsBox = biz.querySelector('.biz__dots');
  var seg = 0, hold = 0, pre = 0, listMode = biz.classList.contains('biz--list'), bX = 0, bY = 0, bS = 0, listBox = null, bars = [];
  if (listMode) { listBox = document.createElement('nav'); listBox.className = 'biz__list'; listBox.setAttribute('aria-label', dotsBox.getAttribute('aria-label') || ''); biz.querySelector('.biz__pin').appendChild(listBox); }
  function jump(i) {
    var top = biz.getBoundingClientRect().top + scrollY;
    go(top + pre + hold + (i === 0 ? 0 : (i - 1) * seg + seg * 0.8));
  }
  slides.forEach(function (sl, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', sl.querySelector('.biz__name').textContent);
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () { jump(i); });
    dotsBox.appendChild(b);
    if (listMode) {
      var li = document.createElement('button'); li.type = 'button'; li.className = 'biz__li';
      li.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      li.innerHTML = '<span class="biz__li-t"></span><i class="biz__bar"><i></i></i>';
      li.firstChild.textContent = sl.querySelector('.biz__name').innerHTML.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      li.addEventListener('click', function () { jump(i); });
      listBox.appendChild(li); bars.push(li);
    }
  });
  var dots = $$('button', dotsBox), activeBiz = -1;
  function layoutBiz() {
    if (!hasBiz) return;
    if (mobile()) { biz.style.height = ''; biz.style.marginTop = ''; pre = 0; return; }
    var vh = innerHeight; hold = vh * 0.35; seg = vh * 1.05;
    if (listMode) {
      var pinEl = biz.querySelector('.biz__pin');
      hold = vh * 0.25; seg = vh * 0.9; pre = hasHz ? E : 0;
      var bO = Math.max(0, Math.round((pinEl.clientWidth - 1440 * u) / 2));   /* ширше 1920: макет 1440u стоїть по центру, як решта сторінки */
      pinEl.style.setProperty('--bo', bO + 'px');
      bS = Math.round(Math.min(540 * u, vh - 105 * u - 80 * u)); bX = bO + Math.round(410 * u); bY = Math.round(105 * u + (vh - 105 * u - bS) / 2);
      pinEl.style.setProperty('--bx', bX + 'px'); pinEl.style.setProperty('--by', bY + 'px'); pinEl.style.setProperty('--bs', bS + 'px');
      pinEl.style.setProperty('--bb', (vh - bY - bS) + 'px');
      biz.style.marginTop = hasHz ? -(vh + E) + 'px' : '';
    }
    biz.style.height = (vh + pre + hold + (slides.length - 1) * seg + vh * 0.3) + 'px';
  }
  function updBiz() {
    if (!hasBiz) return;
    if (mobile()) { slides.forEach(function (s) { s.classList.add('is-on'); }); return; }
    var r = biz.getBoundingClientRect(), q = (-r.top - pre - hold) / seg;
    var f = slides.map(function (s, i) { return i === 0 ? 1 : ease(clamp((q - (i - 1)) / 0.8, 0, 1)); });
    var act = 0;
    slides.forEach(function (s, i) {
      var img = s.querySelector('.biz__img img');
      if (listMode) {
        if (i > 0) s.querySelector('.biz__img').style.clipPath = 'inset(' + ((1 - f[i]) * 100).toFixed(3) + '% 0 0 0 round ' + (10 * u) + 'px)';
        img.style.transform = 'translate3d(0,' + ((1 - f[i]) * 10).toFixed(3) + '%,0) scale(' + (1 + (1 - f[i]) * .12).toFixed(4) + ')';
        var st = i === 0 ? -(pre + hold) / seg * .35 : i - .6, en = i + .4;
        bars[i].style.setProperty('--p', clamp((q - st) / (en - st), 0, 1).toFixed(4));
      } else {
        if (i > 0) s.style.clipPath = 'inset(' + ((1 - f[i]) * 100).toFixed(3) + '% 0 0 0)';
        var out = i + 1 < f.length ? f[i + 1] : 0;
        img.style.transform = 'translate3d(0,' + ((1 - f[i]) * 14 - out * 9).toFixed(3) + '%,0) scale(' + (1 + (1 - f[i]) * .08).toFixed(4) + ')';
      }
      if (f[i] > .5) act = i;
    });
    if (listMode ? -r.top < pre * .7 : r.top > 1) act = -1;
    if (act !== activeBiz) {
      activeBiz = act;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === act); });
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === Math.max(act, 0) ? 'true' : 'false'); });
      bars.forEach(function (d, i) { d.setAttribute('aria-selected', i === Math.max(act, 0) ? 'true' : 'false'); });
    }
  }

  /* ---------- 6. Justice: липка картка + липкий кадр, фото відкриваються «шторкою» ----------
     Кадр із фото липне, як і картка (CSS sticky), тож фото не рухаються від скролу і не стрибають.
     JS лише відсуває край «шторки» (clip-path) наступного фото і перемикає 01/02/03. */
  var jus = document.querySelector('.jus') || document.createElement('div'), hasJus = !!jus.parentNode, jCol = jus.querySelector('.jus__photos'), phs = $$('.jus__ph', jus), jItems = $$('.jus__item', jus),
      jBtns = $$('.jus__toggle button', jus), jInd = jus.querySelector('.jus__ind'), activeJ = -1;
  function stickTop() { return parseFloat(getComputedStyle(jus.querySelector('.jus__card')).top) || 105 * u; }
  function frameH() { return jus.querySelector('.jus__frame').getBoundingClientRect().height; }
  function updJus() {
    if (!hasJus || mobile()) return;
    var st = stickTop(), H = frameH(), top = jCol.getBoundingClientRect().top, idx = 0;
    phs.forEach(function (ph, i) {
      if (i === 0) return;
      var edge = clamp(top + i * H - st, 0, H);                // де зараз верх «віртуального» i-го кадру
      ph.style.clipPath = 'inset(' + edge.toFixed(1) + 'px 0 0 0)';
      if (edge <= H * 0.5) idx = i;
    });
    setJ(idx);
  }
  function setJ(i) {
    if (!hasJus || i === activeJ) return; activeJ = i;
    jItems.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
    jBtns.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); });
    var bw = jBtns[0].getBoundingClientRect().width + 4 * u;
    jInd.style.transform = 'translateX(' + (i * bw) + 'px)';
  }
  jBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (mobile()) { setJ(i); return; }
      var y = jCol.getBoundingClientRect().top + scrollY + i * frameH() - stickTop() + 2;
      go(y);
    });
  });

  /* ---------- 7. Панель «Докладніше» для кадрів (сторінка «Людський капітал») ---------- */
  var drawer = document.querySelector('.drawer');
  if (drawer) {
    var dLabel = drawer.querySelector('.drawer__label'), dTitle = drawer.querySelector('.drawer__title'),
        dBody = drawer.querySelector('.drawer__body'), dClose = drawer.querySelector('.drawer__close'), lastBtn = null;
    var openD = function (btn) {
      var sl = btn.closest('.biz__slide'), tpl = sl.querySelector('.biz__full');
      var head = document.querySelector('.biz__head .label');
      dLabel.textContent = head ? head.textContent : '';
      dTitle.textContent = sl.querySelector('.biz__name').textContent;
      dBody.innerHTML = '';
      $$('p', sl.querySelector('.biz__txt')).concat($$('p', tpl.content)).forEach(function (p) { dBody.appendChild(p.cloneNode(true)); });
      lastBtn = btn; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); body.classList.add('no-scroll'); if (lenis) lenis.stop(); dClose.focus();
    };
    var closeD = function () {
      drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); body.classList.remove('no-scroll'); if (lenis) lenis.start(); if (lastBtn) lastBtn.focus();
    };
    $$('.biz__more').forEach(function (b) { b.addEventListener('click', function () { openD(b); }); });
    dClose.addEventListener('click', closeD);
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeD(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeD(); });
  }

  /* ---------- цикл ---------- */
  var ticking = false;
  function frame() { ticking = false; updHz(); updBiz(); updJus(); }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function layout() { u = unit(); layoutHz(); layoutBiz(); activeJ = -1; frame(); }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layout);
  addEventListener('load', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
})();
