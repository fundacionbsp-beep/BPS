(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Año del footer */
  var y = $('#anio'); if (y) y.textContent = new Date().getFullYear();

  /* Menú móvil */
  var burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('abierto');
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? '✕' : '☰';
  });
  $$('a', menu).forEach(function (a) {
    a.addEventListener('click', function () {
      menu.classList.remove('abierto');
      burger.setAttribute('aria-expanded', 'false');
      burger.textContent = '☰';
    });
  });

  /* Pestañas Misión / Visión */
  var tabs = $$('.tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) {
        var on = o === t;
        o.setAttribute('aria-selected', on);
        o.tabIndex = on ? 0 : -1;
        var p = document.getElementById(o.getAttribute('aria-controls'));
        p.hidden = !on;
        p.classList.toggle('on', on);
      });
    });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var i = tabs.indexOf(t), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); n.click();
      }
    });
  });

  /* Galería: filtros */
  var cards = $$('.tarjeta'), filtros = $$('.filtro');
  filtros.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f;
      filtros.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      cards.forEach(function (c) { c.hidden = !(f === 'todos' || c.dataset.cat === f); });
    });
  });

  /* Lightbox */
  var lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), idx = 0, lista = [], opener = null;
  function visibles() { return cards.filter(function (c) { return !c.hidden; }); }
  function mostrar(i) {
    idx = (i + lista.length) % lista.length;
    var c = lista[idx];
    lbImg.src = c.dataset.src;
    lbImg.alt = c.dataset.cap;
    lbCap.textContent = c.dataset.cap + '  (' + (idx + 1) + '/' + lista.length + ')';
  }
  function abrir(c) {
    lista = visibles(); opener = c;
    mostrar(lista.indexOf(c));
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    $('#lb-x').focus();
  }
  function cerrar() {
    lb.classList.remove('on');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  cards.forEach(function (c) { c.addEventListener('click', function () { abrir(c); }); });
  $('#lb-x').addEventListener('click', cerrar);
  $('#lb-p').addEventListener('click', function () { mostrar(idx - 1); });
  $('#lb-n').addEventListener('click', function () { mostrar(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) cerrar(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowLeft') mostrar(idx - 1);
    if (e.key === 'ArrowRight') mostrar(idx + 1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 50) mostrar(idx + (d < 0 ? 1 : -1));
    tx = null;
  });

  /* Devocional */
  var textos = {
    esperanza: ['Esperanza', 'Cada día es una nueva oportunidad para sembrar algo bueno. Aun en medio de la dificultad, la esperanza se hace real cuando alguien decide acompañar a otro.'],
    servicio: ['Servicio al Prójimo', 'Servir no es dar lo que nos sobra, es darnos a nosotros mismos. Un gesto sencillo, una comida compartida o una palabra a tiempo pueden cambiar el día de una familia.'],
    comunidad: ['Comunidad y Fe', 'Nadie camina solo. La fe se fortalece en comunidad, cuando nos escuchamos, nos cuidamos y respetamos la dignidad y la libertad de cada persona.'],
    fortaleza: ['Fortaleza', 'La fortaleza no es no caer: es levantarse con otros. Cuando buscamos Su Presencia, encontramos calma para seguir y valentía para servir.']
  };
  var temas = $$('.tema');
  temas.forEach(function (b) {
    b.addEventListener('click', function () {
      temas.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var t = textos[b.dataset.t];
      $('#r-t').textContent = t[0];
      $('#r-p').textContent = t[1];
    });
  });

  /* Formulario → WhatsApp */
  $('#form-wa').addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = $('#f-nombre').value.trim();
    if (!nombre) { $('#f-nombre').focus(); $('#f-nombre').style.borderColor = '#E85D2A'; return; }
    var tipo = $('#f-tipo').value, msg = $('#f-msg').value.trim();
    var texto = 'Hola, soy ' + nombre + '. Me comunico con la Fundación Buscando Su Presencia (BSP) para: ' + tipo + '.' + (msg ? '\n\n' + msg : '');
    window.open('https://wa.me/573238085179?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });


  /* Copiar número de cuenta */
  var bc = $('#copiar-cuenta');
  if (bc) bc.addEventListener('click', function () {
    var num = '236000773390', t = $('#copiar-txt');
    function ok() { t.textContent = '¡Número copiado!'; setTimeout(function () { t.textContent = 'Copiar número'; }, 2200); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(num).then(ok, function () { t.textContent = 'Selecciona el número y cópialo'; });
    } else {
      var r = document.createRange(); r.selectNodeContents($('#cuenta-num'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      t.textContent = 'Número seleccionado, cópialo';
    }
  });


  /* ======== Campaña de juguetes 2026 ======== */
  var FIN = new Date('2026-12-24T23:59:59-05:00').getTime();   // hora de Colombia
  var camp = $('#campana');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function ponerNum(id, val) {
    var el = $(id); if (!el) return;
    if (el.textContent !== val) { el.textContent = val; el.classList.remove('tic'); void el.offsetWidth; el.classList.add('tic'); }
  }
  function tictac() {
    var ms = FIN - Date.now();
    if (ms <= 0) {
      camp.classList.add('terminada');
      var g = $('#camp-gracias'); if (g) g.hidden = false;
      var av = $('#aviso'); if (av) av.style.display = 'none';
      var nc = $('.nav-camp'); if (nc) nc.style.display = 'none';
      var gt = $('#cd-d'); if (gt) { ['#cd-d', '#cd-h', '#cd-m', '#cd-s'].forEach(function (i) { $(i).textContent = '00'; }); }
      return false;
    }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    ponerNum('#cd-d', pad(d)); ponerNum('#cd-h', pad(hh)); ponerNum('#cd-m', pad(mm)); ponerNum('#cd-s', pad(ss));
    var n = $('#aviso-n');
    if (n) n.textContent = d > 1 ? 'Faltan ' + d + ' días para donar' : (d === 1 ? 'Falta 1 día para donar' : '¡Último día para donar!');
    return true;
  }
  if (camp && tictac()) {
    var timer = setInterval(function () { if (!tictac()) clearInterval(timer); }, 1000);
  }

  /* Luces navideñas */
  var luces = $('#luces');
  if (luces) {
    var cols = ['#FFD54A', '#E85D2A', '#1B9E4B', '#27A7E0', '#ffffff'], html = '';
    for (var i = 0; i < 24; i++) html += '<span class="luz" style="--c:' + cols[i % cols.length] + ';animation-delay:' + ((i * 0.37) % 1.8).toFixed(2) + 's"></span>';
    luces.innerHTML = html;
  }

  /* Campanitas (sonido generado en el navegador; solo suena si la persona lo activa) */
  var actx = null, sonido = false, snd = $('#snd');
  function ctx() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function ding(freq, t0, vol) {
    var c = actx; if (!c) return;
    [[1, 1], [2.76, .45], [5.4, .22], [8.93, .08]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol * p[1], t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5 / p[0] + 0.5);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + 2.2);
    });
  }
  function jingle() {
    if (!ctx()) return;
    var E = 1318.5, G = 1568, C = 1046.5, D = 1174.7, t = actx.currentTime + 0.05;
    [[E,.26],[E,.26],[E,.52],[E,.26],[E,.26],[E,.52],[E,.26],[G,.26],[C,.39],[D,.13],[E,.8]].forEach(function (n) { ding(n[0], t, .16); t += n[1]; });
  }
  function campanita() { if (sonido && ctx()) { ding(1568, actx.currentTime, .22); ding(2093, actx.currentTime + .12, .14); } }
  if (snd) snd.addEventListener('click', function () {
    sonido = !sonido;
    snd.setAttribute('aria-pressed', sonido);
    snd.textContent = sonido ? '🔕 Silenciar campanitas' : '🔔 Activar campanitas';
    if (sonido) jingle();
  });
  $$('[data-ding]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!sonido) { sonido = true; if (snd) { snd.setAttribute('aria-pressed', 'true'); snd.textContent = '🔕 Silenciar campanitas'; } }
      ctx(); campanita();
    });
  });

  /* Copiar números de cuenta / Nequi */
  $$('[data-copiar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var span = b.querySelector('span'), orig = 'Copiar número', num = b.dataset.copiar;
      function ok(m) { span.textContent = m; setTimeout(function () { span.textContent = orig; }, 2200); }
      campanita();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(num).then(function () { ok('¡Número copiado!'); }, function () { ok('Cópialo a mano'); });
      } else { ok('Cópialo a mano'); }
    });
  });

  /* Compartir campaña */
  var cb = $('#compartir');
  if (cb) cb.addEventListener('click', function () {
    var url = location.href.split('#')[0] + '#campana';
    var txt = '🎁 Campaña Juguetes 2026 · Fundación Buscando Su Presencia. Ayúdanos a llevar alegría, amor y esperanza a los niños esta Navidad. Puedes donar hasta el 24 de diciembre:';
    if (navigator.share) { navigator.share({ title: 'Campaña Juguetes 2026', text: txt, url: url }).catch(function () {}); }
    else { window.open('https://wa.me/?text=' + encodeURIComponent(txt + ' ' + url), '_blank', 'noopener'); }
  });

  /* Nieve (solo se anima mientras la sección está a la vista) */
  var cv = $('#nieve');
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cv && !quieto && cv.getContext) {
    var g2 = cv.getContext('2d'), W = 0, H = 0, flakes = [], run = false, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function medir() {
      W = camp.clientWidth; H = camp.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 600 ? 45 : 90; flakes = [];
      for (var k = 0; k < n; k++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 3, v: .4 + Math.random() * 1.1, p: Math.random() * 6.28 });
    }
    function paso() {
      if (!run) return;
      g2.clearRect(0, 0, W, H);
      g2.fillStyle = 'rgba(255,255,255,.85)';
      for (var k = 0; k < flakes.length; k++) {
        var f = flakes[k]; f.y += f.v; f.p += .015; f.x += Math.sin(f.p) * .5;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        g2.beginPath(); g2.arc(f.x, f.y, f.r, 0, 6.2832); g2.fill();
      }
      requestAnimationFrame(paso);
    }
    medir();
    window.addEventListener('resize', medir);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var v = es[0].isIntersecting;
        if (v && !run) { run = true; requestAnimationFrame(paso); } else if (!v) { run = false; }
      }, { threshold: 0 }).observe(camp);
    } else { run = true; requestAnimationFrame(paso); }
  }

  /* Animación al entrar */
  var revs = $$('.rev');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); } });
    }, { threshold: .12 });
    revs.forEach(function (r) { io.observe(r); });
  } else { revs.forEach(function (r) { r.classList.add('vis'); }); }
})();
