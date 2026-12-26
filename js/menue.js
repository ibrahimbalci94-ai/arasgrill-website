/* Aras Grill – Hauptmenü für alle Seiten. Gehört zu /js/menue.css.
   Einbinden:  <link rel="stylesheet" href="/js/menue.css">  und  <script src="/js/menue.js" defer></script>
   Der Knopf "Menü" landet im Element mit data-menue (z. B. in der Kopfzeile), bei data-menue="vorne" ganz vorne.
   Gibt es keins, schwebt der Knopf oben rechts.
   Links der eigenen Seite (z. B. Abschnitte) kommen mit data-menue-abschnitte an ein <nav>, dann zeigt das Menü sie oben.
   Neue Unterseite? Einfach unten in SEITEN eintragen – dann ist sie überall im Menü. */
(function () {
  'use strict';
  if (window.__arasMenue) return; window.__arasMenue = true;

  var TEL = '+492306965404', TEL_TEXT = '02306 96 54 04';

  var I = {
    start: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    karte: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5z"/><path d="M8 7h7M8 11h7"/>',
    liefern: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    firma: '<path d="M3 21V8l6-3v4l6-3v4l6-3v14z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
    treue: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
    konto: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    app: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    ort: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    tresen: '<path d="M3 11h18M5 11v9M19 11v9M3 20h18M8 7h8l1 4H7z"/>',
    stempel: '<path d="M9 3h6v6l3 3v3H6v-3l3-3z"/><path d="M5 21h14"/>',
    regler: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    burger: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    zu: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function svg(n, breite) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (breite || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';
  }

  var SEITEN = [
    { href: '/', icon: 'start', titel: 'Startseite', text: 'Öffnungszeiten, Beliebtes' },
    { href: '/speisekarte/', icon: 'karte', titel: 'Speisekarte', text: 'Alle Gerichte mit Preisen' },
    { href: '/bestellen/', icon: 'liefern', titel: 'Lieferservice', text: 'Online bestellen, per WhatsApp', liefer: true },
    { href: '/sammel/', icon: 'firma', titel: 'Lieferung für Fabriken', text: 'Gemeinsam bestellen, zur Pause geliefert', fabrik: true },
    { href: '/kunden/', icon: 'treue', titel: 'Treuekarte', text: 'Stempel sammeln, Döner gratis' },
    { href: '/kunden/karte/', icon: 'konto', titel: 'Mein Kundenkonto', text: 'Anmelden, Stempel ansehen' },
    { href: '/app/', icon: 'app', titel: 'App fürs Handy', text: 'Aras Grill auf den Startbildschirm' },
    { href: '/#kontakt', icon: 'ort', titel: 'Kontakt & Anfahrt', text: 'Münsterstraße 60, Lünen' }
  ];
  var TEAM = [
    { href: '/kunden/tresen/', icon: 'tresen', titel: 'Tresen' },
    { href: '/kunden/stempel/', icon: 'stempel', titel: 'Stempeln (einfach)' },
    { href: '/kunden/lieferservice/', icon: 'regler', titel: 'Lieferservice verwalten' }
  ];

  function pfad(href) { return href.split('#')[0]; }
  var hier = location.pathname.replace(/index\.html$/, '');
  if (hier.slice(-1) !== '/') hier += '/';
  function aktuell(s) {
    if (s.href.indexOf('#') > -1) return false;
    return pfad(s.href) === hier;
  }
  function eintrag(s, klein) {
    return '<li' + (s.liefer ? ' data-am-liefer style="display:none"' : s.fabrik ? ' data-am-fabrik style="display:none"' : '') + '><a href="' + s.href + '"' + (aktuell(s) ? ' aria-current="page"' : '') + '>' +
      '<span class="am-ic">' + svg(s.icon) + '</span>' +
      '<span class="am-txt"><b>' + s.titel + '</b>' + (!klein && s.text ? '<small>' + s.text + '</small>' : '') + '</span></a></li>';
  }

  function baue() {
    var abschnitte = document.querySelector('[data-menue-abschnitte]');
    var seite = '';
    if (abschnitte) {
      var as = abschnitte.querySelectorAll('a[href^="#"]'), li = '';
      for (var i = 0; i < as.length; i++) li += '<li><a href="' + as[i].getAttribute('href') + '">' + as[i].textContent.trim() + '</a></li>';
      if (li) seite = '<p class="am-titel">Auf dieser Seite</p><ul class="am-liste am-seite">' + li + '</ul>';
    }
    var html = '<div class="am-kopf"><b><i></i>Aras Grill</b><button type="button" class="am-zu" aria-label="Menü schließen">' + svg('zu', 2.4) + '</button></div>' +
      '<p class="am-titel">Alles von Aras Grill</p><ul class="am-liste">' + SEITEN.map(function (s) { return eintrag(s); }).join('') + '</ul>' +
      seite +
      '<a class="am-anruf" href="tel:' + TEL + '">' + svg('tel') + 'Anrufen · ' + TEL_TEXT + '</a>' +
      '<p class="am-zeiten">Mo – Sa 12:00 – 21:00 Uhr · Sonntag Ruhetag</p>' +
      '<details class="am-team"><summary>Für das Team</summary><ul class="am-liste">' + TEAM.map(function (s) { return eintrag(s, true); }).join('') + '</ul></details>' +
      '<p class="am-recht"><a href="/#impressum">Impressum</a> · <a href="/datenschutz/">Datenschutz</a> · <a href="/kunden/teilnahmebedingungen/">Teilnahmebedingungen</a></p>';

    var schleier = document.createElement('div');
    schleier.className = 'am-schleier'; schleier.hidden = true;
    var tafel = document.createElement('div');
    tafel.className = 'am-tafel'; tafel.id = 'am-tafel'; tafel.hidden = true;
    tafel.setAttribute('role', 'dialog'); tafel.setAttribute('aria-modal', 'true'); tafel.setAttribute('aria-label', 'Hauptmenü');
    tafel.innerHTML = html;
    document.body.appendChild(schleier); document.body.appendChild(tafel);

    var knopf = document.createElement('button');
    knopf.type = 'button'; knopf.className = 'am-knopf';
    knopf.setAttribute('aria-controls', 'am-tafel'); knopf.setAttribute('aria-expanded', 'false');
    knopf.innerHTML = svg('burger', 2.4) + '<span>Menü</span>';
    var platz = document.querySelector('[data-menue]');
    if (platz && platz.getAttribute('data-menue') === 'vorne') { knopf.classList.add('am-vorne'); platz.insertBefore(knopf, platz.firstChild); }
    else if (platz) platz.appendChild(knopf);
    else { knopf.classList.add('am-schwebend'); document.body.appendChild(knopf); }

    var offen = false, lieferGeprueft = false;
    function auf() {
      if (offen) return; offen = true;
      schleier.hidden = false; tafel.hidden = false;
      void tafel.offsetWidth;
      schleier.classList.add('am-offen'); tafel.classList.add('am-offen');
      document.documentElement.classList.add('am-gesperrt');
      knopf.setAttribute('aria-expanded', 'true');
      tafel.querySelector('.am-zu').focus();
      if (!lieferGeprueft) { lieferGeprueft = true; lieferPruefen(); }
    }
    function zu(fokus) {
      if (!offen) return; offen = false;
      schleier.classList.remove('am-offen'); tafel.classList.remove('am-offen');
      document.documentElement.classList.remove('am-gesperrt');
      knopf.setAttribute('aria-expanded', 'false');
      var ruhig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () { if (!offen) { schleier.hidden = true; tafel.hidden = true; } }, ruhig ? 0 : 300);
      if (fokus !== false) knopf.focus();
    }
    knopf.addEventListener('click', auf);
    schleier.addEventListener('click', function () { zu(); });
    tafel.querySelector('.am-zu').addEventListener('click', function () { zu(); });
    tafel.addEventListener('click', function (e) { if (e.target.closest('a')) zu(false); });
    document.addEventListener('keydown', function (e) {
      if (!offen) return;
      if (e.key === 'Escape') { zu(); return; }
      if (e.key === 'Tab') {
        var f = tafel.querySelectorAll('a, button, summary'), sichtbar = [];
        for (var i = 0; i < f.length; i++) if (f[i].offsetParent !== null) sichtbar.push(f[i]);
        var erst = sichtbar[0], letzt = sichtbar[sichtbar.length - 1];
        if (e.shiftKey && document.activeElement === erst) { e.preventDefault(); letzt.focus(); }
        else if (!e.shiftKey && document.activeElement === letzt) { e.preventDefault(); erst.focus(); }
      }
    });
  }

  /* Lieferservice nur zeigen, wenn er läuft; Fabriken nur, wenn mindestens eine eingeschaltet ist. */
  function lieferPruefen() {
    function rpc(name, dann) {
      fetch(window.ARAS_SUPABASE_URL + '/rest/v1/rpc/' + name, {
        method: 'POST', headers: { apikey: window.ARAS_SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{"p_laden":"aras-grill"}'
      }).then(function (r) { return r.ok ? r.json() : null; }).then(dann).catch(function () {});
    }
    function zeigen(welche) {
      var as = document.querySelectorAll('[' + welche + ']');
      for (var k = 0; k < as.length; k++) as[k].style.display = '';
    }
    function frag() {
      if (!window.ARAS_SUPABASE_URL || !window.ARAS_SUPABASE_KEY || !window.fetch) return;
      if (!window.ARAS_LIEFERUNG_AUS) rpc('lieferservice_info', function (i) { if (i && i.aktiv) zeigen('data-am-liefer'); });
      rpc('fabriken_liste', function (l) { if (l && l.length) zeigen('data-am-fabrik'); });
    }
    if (window.ARAS_SUPABASE_URL) { frag(); return; }
    var s = document.createElement('script');
    s.src = '/kunden/js/config.js'; s.onload = frag;
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baue); else baue();
})();
