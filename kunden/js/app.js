/* Gemeinsame Hilfen für Kundenkarte und Tresen */
(function () {
  var MARK = '<svg viewBox="-58.85 -97.98 156.85 195.97" aria-hidden="true"><path fill="currentColor" d="M1.75 -97.984A98 98 0 0 1 1.75 97.984L1.75 90.983A91 91 0 0 0 1.75 -90.983ZM1.75 -4.225L1.75 -87.482A87.5 87.5 0 0 1 60.622 -63.097ZM4.225 -1.75L63.097 -60.622A87.5 87.5 0 0 1 87.482 -1.75ZM4.225 1.75L87.482 1.75A87.5 87.5 0 0 1 63.097 60.622ZM1.75 4.225L60.622 63.097A87.5 87.5 0 0 1 1.75 87.482ZM-1.75 -97.984A98 98 0 0 0 -55.198 -80.976Q-59.455 -77.905 -58.559 -72.732L-49.407 -19.885L-1.75 -31.767ZM-1.75 -28.16L-48.808 -16.427L-40.127 33.701L-1.75 24.133ZM-1.75 27.74L-39.528 37.159L-30.691 88.188Q-29.795 93.361 -24.753 94.822A98 98 0 0 0 -1.75 97.984Z"/></svg>';

  function api(daten) {
    if (!window.ARAS_API) return Promise.resolve({ ok: false, fehler: 'Die Treuekarte ist noch nicht eingerichtet.' });
    return fetch(window.ARAS_API, { method: 'POST', body: JSON.stringify(daten) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, fehler: 'Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.' }; });
  }

  function stempelBauen(el, n, ziel, neuAb) {
    el.innerHTML = '';
    for (var i = 0; i < ziel; i++) {
      var s = document.createElement('div');
      var letzter = i === ziel - 1;
      s.className = 'stamp' + (letzter ? ' gift' : '') + (i < n ? ' on' : '') + (neuAb !== undefined && i >= neuAb && i < n ? ' neu' : '');
      s.innerHTML = letzter && n < ziel ? '🎁' : MARK;
      el.appendChild(s);
    }
  }

  function codeSchoen(c) { c = String(c || ''); return c.slice(0, 2) + ' ' + c.slice(2, 6) + ' ' + c.slice(6); }
  function codeSauber(c) {
    c = String(c || '').toUpperCase();
    var m = c.match(/(?:K=|ARAS:)([A-Z0-9]+)/);
    if (m) c = m[1];
    return c.replace(/[^A-Z0-9]/g, '');
  }

  var toastTimer;
  function toast(text) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add('zeigen');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('zeigen'); }, 3200);
  }

  function konfetti() {
    var c = ['#E4251E', '#141414', '#ffffff', '#f5b301'];
    for (var i = 0; i < 80; i++) {
      var p = document.createElement('i');
      p.className = 'confetti';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = c[i % 4];
      p.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
      p.style.animationDelay = Math.random() * 0.4 + 's';
      p.style.borderRadius = i % 3 ? '2px' : '50%';
      document.body.appendChild(p);
      (function (x) { setTimeout(function () { x.remove(); }, 4200); })(p);
    }
  }

  function speicher(key, wert) {
    try {
      if (wert === undefined) return localStorage.getItem(key);
      if (wert === null) localStorage.removeItem(key); else localStorage.setItem(key, wert);
    } catch (e) { return null; }
  }

  window.Aras = { MARK: MARK, api: api, stempelBauen: stempelBauen, codeSchoen: codeSchoen, codeSauber: codeSauber, toast: toast, konfetti: konfetti, speicher: speicher };
})();
