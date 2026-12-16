/* Aras Grill – Knopf-Effekte. Gehört zu /js/effekte.css.
   Alles ohne Bibliothek. Wer am Handy "Bewegung reduzieren" eingestellt hat, bekommt die ruhige Variante. */
(function () {
  var ruhig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vibrieren(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function neuStarten(el, klasse) { el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse); }
  function wartenMs(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* 4 · Wackeln bei Fehler: Element wackelt, Feld wird rot bis zur nächsten Eingabe */
  function wackeln(el) {
    if (!el) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
      el.classList.add('eff-feld-fehler');
      el.addEventListener('input', function weg() { el.classList.remove('eff-feld-fehler'); el.removeEventListener('input', weg); });
    }
    neuStarten(el, 'eff-wackeln');
    el.addEventListener('animationend', function () { el.classList.remove('eff-wackeln'); }, { once: true });
    vibrieren([30, 40, 30]);
  }

  /* 1 · Ladekreis → Haken. laden(knopf) gibt { fertig(), zurueck() } zurück. */
  var RING = '<svg class="eff-ring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>';
  function laden(knopf) {
    var alt = knopf.innerHTML, breite = knopf.offsetWidth;
    knopf.classList.add('eff-lade-knopf');
    knopf.style.minWidth = breite + 'px';
    knopf.disabled = true; knopf.setAttribute('aria-busy', 'true');
    knopf.innerHTML = RING + '<span class="eff-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Bitte warten</span>';
    function zurueck() {
      knopf.classList.remove('eff-ok'); knopf.innerHTML = alt; knopf.disabled = false;
      knopf.removeAttribute('aria-busy'); knopf.style.minWidth = '';
    }
    return {
      fertig: function () {
        knopf.classList.add('eff-ok'); vibrieren(25);
        return wartenMs(ruhig ? 250 : 750).then(zurueck);
      },
      zurueck: zurueck
    };
  }

  /* 2 · Halten zum Füllen: erst wenn der Knopf voll ist, passiert etwas */
  function halten(knopf, ms, fertig) {
    knopf.classList.add('eff-halten');
    knopf.style.setProperty('--eff-dauer', ms + 'ms');
    if (!knopf.querySelector('.eff-fuell')) knopf.insertAdjacentHTML('afterbegin', '<span class="eff-fuell" aria-hidden="true"></span>');
    var t = null;
    function start(e) {
      if (t || knopf.disabled) return;
      if (e && e.type === 'pointerdown' && e.button !== 0) return;
      knopf.classList.add('eff-haelt'); vibrieren(10);
      t = setTimeout(function () {
        t = null; knopf.classList.remove('eff-haelt'); knopf.classList.add('eff-voll'); vibrieren([20, 30, 60]);
        setTimeout(function () { knopf.classList.remove('eff-voll'); fertig(); }, ruhig ? 50 : 220);
      }, ms);
    }
    function stopp() { if (!t) return; clearTimeout(t); t = null; knopf.classList.remove('eff-haelt'); }
    knopf.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { knopf.addEventListener(n, stopp); });
    knopf.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    knopf.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    knopf.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stopp(); });
    knopf.addEventListener('click', function (e) { e.preventDefault(); });
  }

  /* 3 · Wischen: Zeile nach links ziehen → entfernen. container bekommt Zeilen mit .eff-wisch > .eff-wisch-innen */
  function wischen(container, weg) {
    var z = null;
    container.addEventListener('pointerdown', function (e) {
      var zeile = e.target.closest('.eff-wisch'); if (!zeile || e.button !== 0) return;
      if (e.target.closest('input, textarea')) return;
      z = { zeile: zeile, innen: zeile.querySelector('.eff-wisch-innen'), x: e.clientX, y: e.clientY, dx: 0, aktiv: false, id: e.pointerId };
    });
    container.addEventListener('pointermove', function (e) {
      if (!z || e.pointerId !== z.id) return;
      var dx = e.clientX - z.x, dy = e.clientY - z.y;
      if (!z.aktiv) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { z = null; return; }
        if (Math.abs(dx) < 10) return;
        z.aktiv = true; z.innen.classList.remove('eff-zurueck');
        try { z.zeile.setPointerCapture(e.pointerId); } catch (x) {}
      }
      z.dx = Math.min(0, dx);
      if (z.dx < 0 && dx > 0) z.dx = 0;
      var breite = z.zeile.offsetWidth, genug = -z.dx > breite * 0.35;
      if (genug !== z.zeile.classList.contains('eff-genug')) { z.zeile.classList.toggle('eff-genug', genug); if (genug) vibrieren(15); }
      z.innen.style.transform = 'translateX(' + z.dx + 'px)';
    });
    function los(e) {
      if (!z || e.pointerId !== z.id) return;
      var s = z; z = null;
      if (!s.aktiv) return;
      // Klick nach dem Wischen nicht als Knopfdruck zählen
      container.addEventListener('click', function (c) { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true });
      setTimeout(function () { s.zeile.classList.remove('eff-genug'); }, 400);
      if (-s.dx > s.zeile.offsetWidth * 0.35) {
        s.innen.classList.add('eff-zurueck');
        s.innen.style.transform = 'translateX(-110%)';
        setTimeout(function () {
          s.zeile.style.height = s.zeile.offsetHeight + 'px'; void s.zeile.offsetWidth;
          s.zeile.classList.add('eff-raus'); s.zeile.style.height = '0px'; s.zeile.style.opacity = '0';
          setTimeout(function () { weg(s.zeile); }, ruhig ? 0 : 300);
        }, ruhig ? 0 : 180);
      } else {
        s.innen.classList.add('eff-zurueck');
        s.innen.style.transform = '';
      }
    }
    container.addEventListener('pointerup', los);
    container.addEventListener('pointercancel', los);
  }

  /* 5 · Herz-Pop */
  var HERZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.5 3.6 4 7.1 4c2 0 3.6 1.1 4.9 2.9C13.3 5.1 14.9 4 16.9 4c3.5 0 5.7 3.5 4.4 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" stroke-linejoin="round"/></svg>';
  function herzPop(knopf) { neuStarten(knopf, 'eff-pop'); vibrieren(18); setTimeout(function () { knopf.classList.remove('eff-pop'); }, 650); }
  function huepf(el) { if (!el) return; neuStarten(el, 'eff-huepf'); el.addEventListener('animationend', function () { el.classList.remove('eff-huepf'); }, { once: true }); }

  /* 7 · „Kopiert" */
  var BLATT = '<svg class="eff-blatt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></svg>';
  var HAKEN = '<svg class="eff-haken" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function inZwischenablage(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, nein) {
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : nein(); } catch (e) { nein(e); } document.body.removeChild(t);
    });
  }
  function kopierKnoepfe(wurzel) {
    (wurzel || document).querySelectorAll('[data-kopieren]').forEach(function (k) {
      if (k.dataset.effFertig) return; k.dataset.effFertig = '1';
      var label = k.textContent.trim() || 'Kopieren';
      k.classList.add('eff-kopier');
      k.innerHTML = '<span class="eff-ico" aria-hidden="true">' + BLATT + HAKEN + '</span><span class="eff-txt"><span>' + label + '</span><span>Kopiert!</span></span><span class="eff-sr" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></span>';
      var t;
      k.addEventListener('click', function () {
        inZwischenablage(k.dataset.kopieren).then(function () {
          k.classList.add('eff-kopiert'); vibrieren(20);
          k.querySelector('.eff-sr').textContent = 'Kopiert';
          clearTimeout(t); t = setTimeout(function () { k.classList.remove('eff-kopiert'); k.querySelector('.eff-sr').textContent = ''; }, 1800);
        }).catch(function () { wackeln(k); });
      });
    });
  }

  /* 8 · Sagt, warum grau: knopf bleibt antippbar; grund() liefert Text oder '' */
  function warumGrau(knopf, grund, beiGrund) {
    var ort = document.createElement('div'); ort.className = 'eff-warum-ort';
    knopf.parentNode.insertBefore(ort, knopf); ort.appendChild(knopf);
    var blase = document.createElement('div'); blase.className = 'eff-warum'; blase.setAttribute('role', 'status'); ort.appendChild(blase);
    var t;
    function pruefen() {
      var g = grund();
      knopf.classList.toggle('eff-grau', !!g);
      knopf.setAttribute('aria-disabled', g ? 'true' : 'false');
      if (!g) blase.classList.remove('eff-zeigen');
      return g;
    }
    knopf.addEventListener('click', function (e) {
      var g = pruefen(); if (!g) return;
      e.stopImmediatePropagation(); e.preventDefault();
      blase.textContent = g; blase.classList.add('eff-zeigen');
      wackeln(knopf);
      clearTimeout(t); t = setTimeout(function () { blase.classList.remove('eff-zeigen'); }, 3200);
      if (beiGrund) beiGrund(g);
    }, true);
    pruefen();
    return pruefen;
  }

  /* 9 · Plus-Menü */
  function plusMenue(el) {
    var knopf = el.querySelector('.eff-plus-knopf'), liste = el.querySelector('.eff-plus-liste');
    var schleier = document.createElement('div'); schleier.className = 'eff-plus-schleier'; el.parentNode.insertBefore(schleier, el);
    var lis = liste.querySelectorAll('li');
    function nummerieren() {
      var sichtbar = [].filter.call(lis, function (li) { return !li.hidden; });
      sichtbar.forEach(function (li, i) { li.style.setProperty('--i', sichtbar.length - 1 - i); });
      liste.style.setProperty('--n', sichtbar.length);
    }
    function auf(an) {
      nummerieren();
      el.classList.toggle('eff-offen', an); schleier.classList.toggle('eff-offen', an);
      knopf.setAttribute('aria-expanded', an ? 'true' : 'false');
      liste.querySelectorAll('a,button').forEach(function (a) { a.tabIndex = an ? 0 : -1; });
      if (an) vibrieren(12);
    }
    auf(false);
    knopf.addEventListener('click', function () { auf(!el.classList.contains('eff-offen')); });
    schleier.addEventListener('click', function () { auf(false); });
    liste.addEventListener('click', function (e) { if (e.target.closest('a')) auf(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el.classList.contains('eff-offen')) { auf(false); knopf.focus(); } });
    return { zu: function () { auf(false); }, nummerieren: nummerieren };
  }

  /* 10 · Federnder Schalter: nur Optik + Zustand; der Klick bleibt bei der Seite */
  function schalter(knopf, an) { knopf.setAttribute('role', 'switch'); knopf.setAttribute('aria-checked', an ? 'true' : 'false'); }

  /* 6 · Wächst zum Screen: Foto wächst aus dem kleinen Kreisbild auf und schrumpft wieder zurück */
  function fotoGross(d) {
    if (!d || !d.showModal) return;
    var im = d.querySelector('img'), t = d.querySelector('span'), quelle = null, laeuft = false;
    function startForm() {
      var r = quelle.getBoundingClientRect(), dr = d.getBoundingClientRect(), ir = im.getBoundingClientRect();
      if (!r.width || !ir.width) return null;
      var seite = Math.min(ir.width, ir.height), s = r.width / seite;
      var mx = ir.left - dr.left + ir.width / 2, my = ir.top - dr.top + ir.height / 2; // Bildmitte im Dialog
      var dx = (r.left + r.width / 2) - (dr.left + mx * s), dy = (r.top + r.height / 2) - (dr.top + my * s);
      var gross = Math.hypot(Math.max(mx, dr.width - mx), Math.max(my, dr.height - my));
      return {
        von: { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', clipPath: 'circle(' + (seite / 2) + 'px at ' + mx + 'px ' + my + 'px)', borderRadius: '0px' },
        bis: { transform: 'none', clipPath: 'circle(' + gross + 'px at ' + mx + 'px ' + my + 'px)', borderRadius: getComputedStyle(d).borderRadius }
      };
    }
    function oeffnen(b) {
      quelle = b.querySelector('img') || b;
      im.src = b.dataset.gross; im.alt = b.dataset.alt || ''; t.textContent = b.dataset.alt || '';
      var bereit = im.decode ? Promise.race([im.decode().catch(function () {}), wartenMs(700)]) : Promise.resolve();
      bereit.then(function () {
        d.style.transformOrigin = '0 0';
        d.classList.remove('eff-schrumpfen'); d.classList.add('eff-wachsen');
        d.showModal();
        if (ruhig || !d.animate) return;
        var f = startForm(); if (!f) return;
        laeuft = true; quelle.style.visibility = 'hidden';
        var a = d.animate([f.von, f.bis], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' });
        a.onfinish = a.oncancel = function () { laeuft = false; if (quelle) quelle.style.visibility = ''; };
      });
    }
    function schliessen() {
      if (!d.open || laeuft) return;
      if (ruhig || !d.animate || !quelle) { d.close(); return; }
      var f = startForm(); if (!f) { d.close(); return; }
      laeuft = true; quelle.style.visibility = 'hidden';
      d.classList.remove('eff-wachsen'); d.classList.add('eff-schrumpfen');
      var a = d.animate([f.bis, f.von], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' });
      a.onfinish = function () { laeuft = false; d.close(); d.classList.remove('eff-schrumpfen'); quelle.style.visibility = ''; };
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.mini'); if (b && b.dataset.gross) { oeffnen(b); return; }
      if (e.target === d || e.target.closest('dialog.foto-gross button')) schliessen();
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); schliessen(); });
  }

  window.Effekt = {
    ruhig: ruhig, vibrieren: vibrieren, wackeln: wackeln, laden: laden, halten: halten, wischen: wischen,
    HERZ: HERZ, herzPop: herzPop, huepf: huepf, kopierKnoepfe: kopierKnoepfe, warumGrau: warumGrau,
    plusMenue: plusMenue, schalter: schalter, fotoGross: fotoGross
  };
})();
