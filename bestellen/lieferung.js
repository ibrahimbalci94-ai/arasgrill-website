/* Lieferservice: gemeinsame Hilfen für Bestellseite und Chef-Bereich.
   Alles pro Laden (LADEN = Kennung in der Datenbank), damit es später für weitere Läden läuft. */
(function () {
  var URL_ = window.ARAS_SUPABASE_URL, KEY = window.ARAS_SUPABASE_KEY;

  /* Öffentliche Datenbank-Funktion aufrufen (ohne Anmeldung) */
  function rpc(name, args) {
    if (!URL_ || !KEY) return Promise.reject(new Error('nicht eingerichtet'));
    return fetch(URL_ + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {}),
      keepalive: name === 'lieferklick_melden'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.status === 204 ? null : r.json();
    });
  }

  /* Adresse -> Koordinaten (OpenStreetMap Nominatim, max. 1 Anfrage pro Klick, Ergebnis wird gemerkt) */
  var CACHE = 'aras-geo-v1';
  function geoCache() { try { return JSON.parse(localStorage.getItem(CACHE) || '{}'); } catch (e) { return {}; } }
  function suchen(params) {
    var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=de&accept-language=de&' + q)
      .then(function (r) { if (!r.ok) throw new Error('geo ' + r.status); return r.json(); })
      .then(function (a) { return a && a[0] ? { lat: +a[0].lat, lng: +a[0].lon, text: a[0].display_name } : null; });
  }
  function geocode(strasse, plz, ort) {
    var key = [strasse, plz, ort].join('|').toLowerCase().replace(/\s+/g, ' ').trim();
    var c = geoCache();
    if (c[key]) return Promise.resolve(c[key]);
    return suchen({ street: strasse, postalcode: plz, city: ort || '' }).then(function (g) {
      return g || suchen({ q: strasse + ', ' + plz + ' ' + (ort || '') });
    }).then(function (g) {
      if (g) { c[key] = g; try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) {} }
      return g;
    });
  }

  /* Luftlinie in km */
  function km(a, b) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* Prüft eine Adresse gegen das Liefergebiet.
     Ergebnis: { ok, grund: 'plz' | 'radius' | 'nicht_gefunden' | 'fehler', km } */
  function gebietPruefen(info, strasse, plz, ort) {
    var art = info.gebiet_art;
    if (art !== 'radius' && (info.plz_liste || []).indexOf(plz) < 0) return Promise.resolve({ ok: false, grund: 'plz' });
    if (art === 'plz') return Promise.resolve({ ok: true });
    if (info.lat == null || info.lng == null) return Promise.resolve({ ok: false, grund: 'fehler' });
    return geocode(strasse, plz, ort).then(function (g) {
      if (!g) return { ok: false, grund: 'nicht_gefunden' };
      var d = km({ lat: info.lat, lng: info.lng }, g);
      return { ok: d <= Number(info.radius_km), grund: d <= Number(info.radius_km) ? null : 'radius', km: d };
    }, function () { return { ok: false, grund: 'fehler' }; });
  }

  /* Uhrzeit in Lünen (Europe/Berlin) */
  function berlinJetzt(d) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { tag: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), zeit: p.hour + ':' + p.minute };
  }
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  /* Ist gerade Bestellzeit? Sonst: wann wieder? */
  function bestellzeit(zeiten, d) {
    var j = berlinJetzt(d), z = zeiten || {};
    var heute = String(z[j.tag] || '');
    if (heute) {
      var vb = heute.split('-');
      if (j.zeit >= vb[0] && j.zeit < vb[1]) return { offen: true, bis: vb[1] };
      if (j.zeit < vb[0]) return { offen: false, wieder: 'heute ab ' + vb[0] + ' Uhr' };
    }
    for (var i = 1; i <= 7; i++) {
      var t = (j.tag + i) % 7, s = String(z[t] || '');
      if (s) return { offen: false, wieder: (i === 1 ? 'morgen' : TAGE[t]) + ' ab ' + s.split('-')[0] + ' Uhr' };
    }
    return { offen: false, wieder: null };
  }

  function euro(c) { return (c / 100).toFixed(2).replace('.', ',') + ' €'; }

  window.Liefer = { rpc: rpc, geocode: geocode, km: km, gebietPruefen: gebietPruefen, bestellzeit: bestellzeit, berlinJetzt: berlinJetzt, TAGE: TAGE, euro: euro };
})();
