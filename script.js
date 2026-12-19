(function(){
  var root = document.documentElement;
  var intro = document.getElementById('intro');
  var skip = document.getElementById('intro-skip');
  var timers = [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clear(){ timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }

  function hide(){
    clear();
    if (!intro) return;
    intro.classList.remove('is-active','is-open');
    root.classList.remove('intro-pending');
    document.body.style.overflow = '';
  }
  function start(){
    intro.classList.remove('is-open');
    intro.classList.add('is-active');
    root.classList.add('intro-pending');
    document.body.style.overflow = 'hidden';
    void intro.offsetWidth;
    later(function(){ intro.classList.add('is-open'); }, 650);
    later(hide, 2100);
  }
  function replay(){
    if (!intro) return;
    clear();
    var mnav = document.getElementById('mobile-nav');
    var toggle = document.querySelector('.menu-toggle');
    if (menuOpen()) setMenu(false);
    window.scrollTo(0, 0);
    if (reduce){ hide(); return; }
    start();
  }

  if (intro){
    if (reduce){ hide(); }
    else { start(); }
    skip.addEventListener('click', hide);
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && intro.classList.contains('is-active')) hide(); });
    document.querySelectorAll('[data-replay]').forEach(function(b){ b.addEventListener('click', replay); });
  }

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var mnav = document.getElementById('mobile-nav');
  var backdrop = document.getElementById('nav-backdrop');
  var header = document.querySelector('.site-header');
  function setHeaderH(){ if (header) document.documentElement.style.setProperty('--hh', Math.round(header.getBoundingClientRect().height) + 'px'); }
  function menuOpen(){ return !!(mnav && mnav.classList.contains('is-open')); }
  function setMenu(open){
    if (!toggle || !mnav) return;
    setHeaderH();
    mnav.hidden = !open;
    mnav.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
  }
  setHeaderH();
  window.addEventListener('resize', function(){ setHeaderH(); if (window.innerWidth > 1100 && menuOpen()) setMenu(false); });
  window.addEventListener('load', setHeaderH);
  if (toggle && mnav){
    setMenu(false);
    toggle.addEventListener('click', function(e){ e.stopPropagation(); setMenu(!menuOpen()); });
    mnav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
    if (backdrop) backdrop.addEventListener('click', function(){ setMenu(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && menuOpen()){ setMenu(false); toggle.focus(); } });
  }

  // Tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function select(tab){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ select(t); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n){ e.preventDefault(); select(n); n.focus(); }
    });
  });

  // Demo form
  var form = document.getElementById('upit-forma');
  var ok = document.getElementById('form-ok');
  if (form && ok){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var tip = form.elements.tip, model = form.elements.model, ime = form.elements.ime, tel = form.elements.telefon, duz = form.elements.duzina;
      var missing = [];
      [tip, model, ime, tel].forEach(function(f){
        var bad = !String(f.value).trim();
        f.classList.toggle('invalid', bad);
        if (bad) missing.push(f);
      });
      ok.hidden = false;
      if (missing.length){
        ok.classList.add('err');
        ok.textContent = 'Molimo popunite tip, model, ime i telefon.';
        missing[0].focus();
        return;
      }
      ok.classList.remove('err');
      var d = String(duz.value).trim();
      var opis = tip.value + ', model ' + model.value + (d ? ', okvirna dužina ' + d.replace('.', ',') + ' m' : '');
      ok.textContent = '';
      var s = document.createElement('strong');
      s.textContent = 'Hvala, ' + ime.value.trim() + '! ';
      ok.appendChild(s);
      ok.appendChild(document.createTextNode('Vaš upit je zabeležen: ' + opis + '. Javićemo vam se uskoro. (Demo forma — podaci nisu poslati.)'));
    });
  }
})();
