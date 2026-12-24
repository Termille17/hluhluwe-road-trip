// ---------- Trip data ----------
// The three routes, with their stops, tolls and road lines, live in routes.js.
// km = distance from home along the route. mins = drive time from the stop before it.
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var RID = store.get('rt-route', 'a'); if (!window.ROUTES[RID]) RID = 'a';
var RT = window.ROUTES[RID], STOPS = RT.stops, TOLLS = RT.tolls;

var DEFAULT_CHECK = ['Driver\u2019s licences and IDs', 'Hotel booking details', 'Phone chargers and car charger',
  'Snacks and water', 'Sunscreen and hats', 'Swimming costumes', 'Insect repellent', 'Cash or card for tolls',
  'Spare tyre, jack and triangle checked', 'Download music and offline shows'];
var KIND = { fuel: ['Fuel', 'Garage'], food: ['Eat', 'Food'], coffee: ['Cafe', 'Coffee'], stay: ['Stay', 'Hotel'] };
// -------------------------------------------------------------------

var TOTAL = STOPS[STOPS.length - 1].km;
var TOLL_TOTAL = TOLLS.reduce(function (a, t) { return a + t.price; }, 0);
var DONE_KEY = 'rt-done-' + RID;
var done = store.get(DONE_KEY, {});
var checklist = store.get('rt-check', null) || DEFAULT_CHECK.map(function (t) { return { t: t, on: false }; });
var here = null;      // { lat, lng, km } once GPS is known
var meMarker = null;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function wazeUrl(p) { return 'https://waze.com/ul?ll=' + p.lat + '%2C' + p.lng + '&navigate=yes'; }
function hm(mins) { var h = Math.floor(mins / 60), m = Math.round(mins % 60); return (h ? h + ' h ' : '') + m + ' min'; }
function rand(v) { return 'R' + v.toFixed(2); }
function distKm(a, b, c, d) {
  var R = 6371, p = Math.PI / 180, x = (d - b) * p * Math.cos((a + c) * p / 2), y = (c - a) * p;
  return R * Math.sqrt(x * x + y * y);
}

// Distance along the route for each route point, scaled so the end matches TOTAL.
var pts = RT.line, cum = [0];
for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + distKm(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
var scale = TOTAL / cum[cum.length - 1];
cum = cum.map(function (v) { return v * scale; });

// ---------- Map ----------
var map = L.map('map', { zoomControl: false, attributionControl: false, scrollWheelZoom: false });
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
var line = L.polyline(pts, { color: '#1f5c4a', weight: 5, opacity: .85 }).addTo(map);
var doneLine = L.polyline([], { color: '#9aa8a2', weight: 6 }).addTo(map);
var bounds = line.getBounds();
function fit() { map.fitBounds(bounds, { padding: [24, 24] }); }
fit();

var markers = {};
function pinIcon(label, cls) {
  return L.divIcon({ className: '', html: '<div class="pin ' + cls + '"><span>' + label + '</span></div>', iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] });
}
STOPS.forEach(function (s, n) {
  markers[s.id] = L.marker([s.lat, s.lng], { icon: pinIcon(n + 1, done[s.id] ? 'done' : '') }).addTo(map)
    .bindPopup('<b>' + esc(s.name) + '</b><br>' + s.km + ' km from home');
});
TOLLS.forEach(function (t) {
  L.marker([t.lat, t.lng], { icon: L.divIcon({ className: '', html: '<div class="tollpin">R</div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map)
    .bindPopup('<b>' + esc(t.name) + ' toll plaza</b><br>' + rand(t.price) + ' for a car');
});
var placeMarker = null;

// ---------- Screen ----------
function nextStop() {
  for (var i = 0; i < STOPS.length; i++) {
    var s = STOPS[i];
    if (done[s.id]) continue;
    if (here && here.km > s.km + 3) continue; // already driven past it
    if (s.id === 'home' && here && here.km > 3) continue;
    return s;
  }
  return null;
}
function kmDoneNow() {
  if (here) return here.km;
  var k = 0; STOPS.forEach(function (s) { if (done[s.id]) k = Math.max(k, s.km); }); return k;
}

// The parts that change as we drive: next stop card and progress bar.
function render() {
  var n = nextStop(), html, kmDone = kmDoneNow();
  if (!n) {
    html = '<small>Trip complete</small><h3>We made it!</h3><p>Enjoy Hluhluwe.</p>';
  } else {
    var away = here ? (n.km - here.km < 2 ? 'We are here' : Math.round(n.km - here.km) + ' km to go') : (n.km ? n.km + ' km from home' : 'Starting point');
    var toll = TOLLS.filter(function (t) { return t.km > kmDone + 0.5 && t.km <= n.km; })[0];
    html = '<small>Next stop</small><h3>' + esc(n.name) + '</h3><div class="away">' + away + '</div><p>' + esc(n.note) + '</p>' +
      (toll ? '<div class="tollhint">Next toll: <b>' + esc(toll.name) + ', ' + rand(toll.price) + '</b>' + (here ? ' in ' + Math.max(1, Math.round(toll.km - here.km)) + ' km' : '') + '</div>' : '') +
      (n.id === 'home' ? '' : '<a class="btn waze big" href="' + wazeUrl(n) + '">Navigate with Waze</a>');
  }
  $('next').innerHTML = '<div class="board">' + html + '</div>';
  $('car').style.left = Math.min(100, kmDone / TOTAL * 100) + '%';
  $('barfill').style.width = Math.min(100, kmDone / TOTAL * 100) + '%';
  $('kmdone').textContent = Math.round(kmDone) + ' km done';
  $('kmleft').textContent = Math.max(0, Math.round(TOTAL - kmDone)) + ' km to go';
}

function placeHtml(p, sid, i) {
  var k = KIND[p.kind] || ['Spot', 'Place'];
  return '<li class="place"><span class="badge ' + p.kind + '">' + k[0] + '</span><div class="ptext"><b>' + esc(p.name) + '</b>' +
    '<span>' + k[1] + (p.info ? '. ' + esc(p.info) : '') + '</span></div>' +
    '<button class="mini" data-place="' + sid + ':' + i + '" aria-label="Show ' + esc(p.name) + ' on map">Map</button>' +
    '<a class="mini waze" href="' + wazeUrl(p) + '" aria-label="Navigate to ' + esc(p.name) + ' with Waze">Go</a></li>';
}

// The stops list. Only redrawn when a stop is ticked, so open cards stay open.
// Clock times: leaving time is set in the app (05:00 to start with), 45 min at the first stop, 20 min at each later one.
function clock(m) { m = Math.round(m / 5) * 5; var h = Math.floor(m / 60) % 24, n = m % 60; return (h < 10 ? '0' : '') + h + ':' + (n < 10 ? '0' : '') + n; }
var TIMES = {};
function leaveAt() { var v = store.get('rt-leave', '05:00'); return /^\d\d:\d\d$/.test(v) ? v : '05:00'; }
// Minutes spent at a stop: set per stop in the app, 45 for the first stop and 20 for later ones to start with.
var STAY_KEY = 'rt-stay-' + RID;
function stayFor(s, i) { var v = store.get(STAY_KEY, {})[s.id]; return typeof v === 'number' && v >= 0 && v <= 600 ? v : (i === 1 ? 45 : 20); }
function stayHtml(s) {
  var i = STOPS.indexOf(s);
  if (i < 1 || i === STOPS.length - 1) return '';
  return '<p><label>Stop for <input type="number" inputmode="numeric" data-stay="' + s.id + '" min="0" max="600" step="5" value="' + stayFor(s, i) + '" style="font:inherit;font-weight:700;width:4.5em;padding:4px 6px;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit"> minutes</label></p>';
}
function calcTimes() {
  var v = leaveAt(), t = +v.slice(0, 2) * 60 + +v.slice(3);
  STOPS.forEach(function (s, i) {
    if (!i) { TIMES[s.id] = '<label>Leave at <input type="time" id="leavetime" value="' + v + '" style="font:inherit;font-weight:700;padding:4px 6px;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit"></label>'; return; }
    t += s.mins;
    if (i === STOPS.length - 1) { TIMES[s.id] = 'Arrive at about ' + clock(t); return; }
    var arrive = clock(t);
    t += stayFor(s, i);
    TIMES[s.id] = 'Arrive at about ' + arrive + ', leave by ' + clock(t);
  });
}
document.addEventListener('change', function (e) {
  if (e.target.dataset && e.target.dataset.stay) {
    var n = Math.round(+e.target.value);
    if (e.target.value === '' || !(n >= 0 && n <= 600)) return;
    var stays = store.get(STAY_KEY, {}); stays[e.target.dataset.stay] = n; store.set(STAY_KEY, stays);
  } else {
    if (e.target.id !== 'leavetime' || !/^\d\d:\d\d$/.test(e.target.value)) return;
    store.set('rt-leave', e.target.value);
  }
  calcTimes();
  Array.prototype.forEach.call(document.querySelectorAll('#stops b[data-when]'), function (b) {
    if (b.dataset.when !== STOPS[0].id) b.textContent = TIMES[b.dataset.when];
  });
});

function renderStops() {
  calcTimes();
  var open = {};
  Array.prototype.forEach.call(document.querySelectorAll('#stops details[open]'), function (d) { open[d.dataset.id] = true; });

  $('stops').innerHTML = STOPS.map(function (s, i) {
    var before = '';
    if (i) {
      var prev = STOPS[i - 1];
      before = '<div class="leg">' + (s.km - prev.km) + ' km, about ' + hm(s.mins) + '</div>' +
        TOLLS.filter(function (t) { return t.km > prev.km && t.km <= s.km; }).map(function (t) {
          return '<div class="toll"><span><b>' + esc(t.name) + '</b> toll plaza, ' + t.km + ' km</span><b>' + rand(t.price) + '</b></div>';
        }).join('');
    }
    var more = '';
    if (s.places) {
      more = '<details data-id="' + s.id + '"' + (open[s.id] ? ' open' : '') + '><summary>Garages, food and more <span>(' + s.places.length + ')</span></summary>' +
        (s.photo ? '<figure><img loading="lazy" src="' + s.photo.src + '" alt="' + esc(s.photo.alt) + '" onerror="this.parentNode.style.display=\'none\'"><figcaption>' + esc(s.photo.credit) + '</figcaption></figure>' : '') +
        '<p class="about">' + esc(s.about) + '</p><ul class="places">' + s.places.map(function (p, j) { return placeHtml(p, s.id, j); }).join('') + '</ul></details>';
    }
    return before + '<div class="card stop' + (done[s.id] ? ' done' : '') + '">' +
      '<div class="plaque"><button class="tick" data-tick="' + s.id + '" aria-label="Mark ' + esc(s.name) + ' as done">\u2713</button><div>' +
      '<h3>' + esc(s.name) + '</h3><div class="meta">' + s.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + s.km + ' km</div></div></div>' +
      '<div class="body"><p><b data-when="' + s.id + '">' + TIMES[s.id] + '</b></p>' + stayHtml(s) + '<p>' + esc(s.note) + '</p><div class="row">' +
      '<a class="btn waze" href="' + wazeUrl(s) + '">Navigate with Waze</a>' +
      '<button class="btn plain" data-show="' + s.id + '">Show on map</button></div>' + more + '</div></div>';
  }).join('');

  $('tolltotal').innerHTML = '<div class="tollsum"><span>' + TOLLS.length + ' toll plazas on the ' + esc(RT.name) + ' route</span><b>' + rand(TOLL_TOTAL) + '</b></div>' +
    '<ul class="tolllist">' + TOLLS.map(function (t) { return '<li><span>' + esc(t.name) + '</span><b>' + rand(t.price) + '</b></li>'; }).join('') + '</ul>' +
    '<p class="note">One way, for a normal car (Class 1), at prices from 1 March 2026. Double it for the trip home.</p>';

  $('routes').innerHTML = Object.keys(window.ROUTES).map(function (id) {
    var r = window.ROUTES[id], on = id === RID, tolls = r.tolls.reduce(function (a, t) { return a + t.price; }, 0);
    return '<div class="card routecard' + (on ? ' on' : '') + '"><div class="rhead"><h3>' + esc(r.name) + '</h3><span class="rtag">' + esc(r.tag) + '</span></div>' +
      '<div class="rnums"><b>' + r.total + ' km</b><b>' + hm(r.mins) + '</b><b>' + rand(tolls) + ' tolls</b></div>' +
      '<p class="rroads">' + esc(r.roads) + '. ' + (r.stops.length - 2) + ' stops planned.</p>' +
      '<p><b>Good:</b> ' + esc(r.good) + '</p><p><b>Watch out:</b> ' + esc(r.watch) + '</p>' +
      (on ? '<div class="using">You are on this route</div>' : '<button class="btn plain big" data-route="' + id + '">Use this route</button>') + '</div>';
  }).join('');
  $('routename').textContent = RT.name;

  STOPS.forEach(function (s, n) { markers[s.id].setIcon(pinIcon(n + 1, done[s.id] ? 'done' : '')); });
}

function renderCheck() {
  $('check').innerHTML = checklist.map(function (c, i) {
    return '<li class="' + (c.on ? 'on' : '') + '"><input type="checkbox" id="c' + i + '" data-check="' + i + '"' + (c.on ? ' checked' : '') + '>' +
      '<label for="c' + i + '">' + esc(c.t) + '</label><button data-del="' + i + '" aria-label="Remove">\u00d7</button></li>';
  }).join('');
}

function toMap() { showTab('trip'); }

// ---------- Tabs ----------
function showTab(name) {
  ['trip', 'stops', 'games', 'pack'].forEach(function (t) { $(t + 'view').hidden = t !== name; });
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === name); });
  $('views').scrollTop = 0;
  if (name === 'trip') map.invalidateSize();
  if (name === 'games' && window.renderGames) renderGames();
}
document.querySelector('.tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });

// Sign posts on the header road, one per stop.
(function () {
  var h = '';
  STOPS.forEach(function (s) { if (s.km && s.km < TOTAL) h += '<i class="post" style="left:' + (s.km / TOTAL * 100) + '%"></i>'; });
  $('barfill').insertAdjacentHTML('afterend', h);
})();

document.addEventListener('click', function (e) {
  var t = e.target, d = t.dataset || {};
  if (d.tick) { done[d.tick] = !done[d.tick]; store.set(DONE_KEY, done); renderStops(); render(); if (window.onStopTicked) onStopTicked(d.tick); }
  if (d.show) { var m = markers[d.show]; map.setView(m.getLatLng(), 12); m.openPopup(); toMap(); }
  if (d.place) {
    var bits = d.place.split(':'), s = STOPS.filter(function (x) { return x.id === bits[0]; })[0], p = s.places[+bits[1]];
    if (placeMarker) map.removeLayer(placeMarker);
    placeMarker = L.marker([p.lat, p.lng], { icon: pinIcon((KIND[p.kind] || ['P'])[0].charAt(0), 'place'), zIndexOffset: 500 }).addTo(map)
      .bindPopup('<b>' + esc(p.name) + '</b>' + (p.info ? '<br>' + esc(p.info) : ''));
    map.setView([p.lat, p.lng], 16); placeMarker.openPopup(); toMap();
  }
  if (d.route) { store.set('rt-route', d.route); location.reload(); }
  if (d.del) { checklist.splice(+d.del, 1); store.set('rt-check', checklist); renderCheck(); }
});
document.addEventListener('change', function (e) {
  var d = e.target.dataset || {};
  if (d.check) { checklist[+d.check].on = e.target.checked; store.set('rt-check', checklist); renderCheck(); }
});
$('addform').addEventListener('submit', function (e) {
  e.preventDefault();
  var v = $('additem').value.trim();
  if (v) { checklist.push({ t: v, on: false }); store.set('rt-check', checklist); renderCheck(); $('additem').value = ''; }
});
$('fit').addEventListener('click', fit);

// ---------- GPS ----------
function onPos(pos) {
  var la = pos.coords.latitude, ln = pos.coords.longitude, best = 0, bestD = Infinity;
  for (var i = 0; i < pts.length; i++) {
    var d = distKm(la, ln, pts[i][0], pts[i][1]);
    if (d < bestD) { bestD = d; best = i; }
  }
  if (!meMarker) meMarker = L.marker([la, ln], { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), zIndexOffset: 1000 }).addTo(map);
  meMarker.setLatLng([la, ln]);
  if (bestD <= 15) {
    here = { lat: la, lng: ln, km: cum[best] };
    doneLine.setLatLngs(pts.slice(0, best + 1));
    $('gps').textContent = 'On the route, ' + Math.round(here.km) + ' km from home.';
  } else {
    here = null;
    doneLine.setLatLngs([]);
    $('gps').textContent = 'You are about ' + Math.round(bestD) + ' km off the route, so progress is taken from the stops you tick off.';
  }
  render();
}
function onPosErr() { $('gps').textContent = 'Location is off. Allow location for this app to see live progress.'; }
function startGps(centre) {
  if (!navigator.geolocation) { onPosErr(); return; }
  navigator.geolocation.watchPosition(onPos, onPosErr, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  if (centre) navigator.geolocation.getCurrentPosition(function (p) { onPos(p); map.setView([p.coords.latitude, p.coords.longitude], 12); }, onPosErr);
}
$('locate').addEventListener('click', function () { startGps(true); });
if (navigator.permissions && navigator.permissions.query) {
  navigator.permissions.query({ name: 'geolocation' }).then(function (r) {
    if (r.state === 'granted') startGps(false);
    else $('gps').textContent = 'Tap "Where are we?" to show live progress on the map.';
  }).catch(function () {});
} else { $('gps').textContent = 'Tap "Where are we?" to show live progress on the map.'; }

// ---------- Keep screen on ----------
var lock = null;
$('awake').addEventListener('click', function () {
  var b = $('awake');
  if (!('wakeLock' in navigator)) { b.textContent = 'Not supported on this phone'; return; }
  if (lock) { lock.release(); lock = null; b.textContent = 'Keep screen on'; return; }
  navigator.wakeLock.request('screen').then(function (l) {
    lock = l; b.textContent = 'Screen stays on \u2713';
    l.addEventListener('release', function () { lock = null; b.textContent = 'Keep screen on'; });
  }).catch(function () { b.textContent = 'Could not keep screen on'; });
});

renderStops();
render();
renderCheck();
window.addEventListener('load', function () { map.invalidateSize(); fit(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
