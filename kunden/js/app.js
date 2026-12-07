/* Gemeinsame Hilfen für Kundenkonto und Tresen */
(function () {
  var MARK = '<svg viewBox="-58.85 -97.98 156.85 195.97" aria-hidden="true"><path fill="currentColor" d="M1.75 -97.984A98 98 0 0 1 1.75 97.984L1.75 90.983A91 91 0 0 0 1.75 -90.983ZM1.75 -4.225L1.75 -87.482A87.5 87.5 0 0 1 60.622 -63.097ZM4.225 -1.75L63.097 -60.622A87.5 87.5 0 0 1 87.482 -1.75ZM4.225 1.75L87.482 1.75A87.5 87.5 0 0 1 63.097 60.622ZM1.75 4.225L60.622 63.097A87.5 87.5 0 0 1 1.75 87.482ZM-1.75 -97.984A98 98 0 0 0 -55.198 -80.976Q-59.455 -77.905 -58.559 -72.732L-49.407 -19.885L-1.75 -31.767ZM-1.75 -28.16L-48.808 -16.427L-40.127 33.701L-1.75 24.133ZM-1.75 27.74L-39.528 37.159L-30.691 88.188Q-29.795 93.361 -24.753 94.822A98 98 0 0 0 -1.75 97.984Z"/></svg>';

  /* Version der Teilnahmebedingungen. Bei Änderung der Bedingungen hier erhöhen. */
  var BEDINGUNGEN_VERSION = '2026-12-07';

  var client = null;
  function sb() {
    if (client) return client;
    if (!window.ARAS_SUPABASE_URL || !window.ARAS_SUPABASE_KEY || !window.supabase) return null;
    client = window.supabase.createClient(window.ARAS_SUPABASE_URL, window.ARAS_SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit', storageKey: 'aras-treuekarte' }
    });
    return client;
  }

  /* Fehlermeldungen verständlich auf Deutsch */
  function fehlerText(err) {
    var m = String((err && (err.message || err.error_description)) || err || '');
    var c = String((err && err.code) || '');
    if (/Invalid login credentials/i.test(m) || c === 'invalid_credentials') return 'E-Mail oder Passwort ist falsch.';
    if (/Email not confirmed/i.test(m) || c === 'email_not_confirmed') return 'Bitte bestätige zuerst deine E-Mail-Adresse. Schau in dein Postfach (auch im Spam-Ordner).';
    if (/already registered|already been registered|user_already_exists/i.test(m + c)) return 'Mit dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.';
    if (/at least \d+ characters|weak_password|Password should/i.test(m + c)) return 'Das Passwort ist zu schwach. Bitte mindestens 10 Zeichen mit Buchstaben und Zahlen.';
    if (/rate limit|only request this after|over_email_send_rate_limit|too many/i.test(m + c)) return 'Zu viele Versuche. Bitte warte ein paar Minuten und versuch es dann nochmal.';
    if (/Unable to validate email|invalid format|email_address_invalid/i.test(m + c)) return 'Bitte eine gültige E-Mail-Adresse eingeben.';
    if (/same_password|should be different/i.test(m + c)) return 'Das neue Passwort muss sich vom alten unterscheiden.';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.';
    if (/JWT|session|not authenticated|Auth session missing/i.test(m)) return 'Du bist nicht mehr angemeldet. Bitte melde dich neu an.';
    return m || 'Da ist etwas schiefgelaufen. Bitte nochmal versuchen.';
  }

  async function rpc(name, args) {
    var c = sb();
    if (!c) return { fehler: 'Die Treuekarte ist noch nicht eingerichtet.' };
    try {
      var r = await c.rpc(name, args || {});
      if (r.error) return { fehler: fehlerText(r.error) };
      return { daten: r.data };
    } catch (e) { return { fehler: fehlerText(e) }; }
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

  function meldung(el, text, art) {
    el.innerHTML = '';
    if (!text) return;
    var d = document.createElement('div');
    d.className = 'meldung ' + art;
    d.setAttribute('role', art === 'fehler' ? 'alert' : 'status');
    d.textContent = text;
    el.appendChild(d);
  }

  async function laedt(knopf, fn) {
    var alt = knopf.innerHTML;
    knopf.disabled = true;
    knopf.innerHTML = '<span class="lade"></span>';
    try { return await fn(); } finally { knopf.disabled = false; knopf.innerHTML = alt; }
  }

  window.Aras = { MARK: MARK, BEDINGUNGEN_VERSION: BEDINGUNGEN_VERSION, sb: sb, rpc: rpc, fehlerText: fehlerText,
    stempelBauen: stempelBauen, codeSchoen: codeSchoen, codeSauber: codeSauber, toast: toast, konfetti: konfetti,
    meldung: meldung, laedt: laedt };
})();
