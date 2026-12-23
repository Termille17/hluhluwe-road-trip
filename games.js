// ---------- Games: one phone per car, compare totals at each stop ----------
// Uses STOPS, done, store, esc, $, nextStop and kmDoneNow from app.js.

var BINGO = ['Tractor', 'Cows by the road', 'Sugar cane truck', 'Timber truck', 'Monkey or baboon', 'Windmill',
  'Power station', 'Coal truck', 'Toll plaza', 'Eswatini number plate', 'Pineapple stall', 'Taxi with a trailer',
  'Caravan', 'Police car', 'Someone waving back', 'Goat'];
var PLATES = [['GP', 'Gauteng'], ['MP', 'Mpumalanga'], ['ZN', 'KwaZulu-Natal'], ['L', 'Limpopo'], ['NW', 'North West'],
  ['FS', 'Free State'], ['EC', 'Eastern Cape'], ['NC', 'Northern Cape'], ['WC', 'Western Cape']];
// a = index of the right answer. Each set unlocks on the drive towards that stop.
var TRIVIA = {
  ermelo: [
    { q: 'Which province is Ermelo in?', o: ['Gauteng', 'Mpumalanga', 'Limpopo'], a: 1 },
    { q: 'What does the name Mpumalanga mean?', o: ['The place where the sun rises', 'The land of gold', 'The big river'], a: 0 },
    { q: 'What is mined around here and burnt to make most of South Africa\u2019s electricity?', o: ['Gold', 'Diamonds', 'Coal'], a: 2 },
    { q: 'How many toll plazas do we pass on the N17?', o: ['3', '5', '7'], a: 1 }
  ],
  piet: [
    { q: 'What is the official new name of Piet Retief?', o: ['eMkhondo', 'eMalahleni', 'Mbombela'], a: 0 },
    { q: 'What are the tall trees planted in neat rows around here grown for?', o: ['Fruit', 'Shade for cattle', 'Timber and paper'], a: 2 },
    { q: 'Which country\u2019s border runs close to this road?', o: ['Lesotho', 'Eswatini', 'Botswana'], a: 1 }
  ],
  pongola: [
    { q: 'Which province do we cross into before Pongola?', o: ['KwaZulu-Natal', 'Free State', 'Eastern Cape'], a: 0 },
    { q: 'What grows in the big green fields around Pongola?', o: ['Mealies', 'Sugar cane', 'Tea'], a: 1 },
    { q: 'What was Eswatini called before 2018?', o: ['Basutoland', 'Rhodesia', 'Swaziland'], a: 2 }
  ],
  harrismith: [
    { q: 'Which province is Harrismith in?', o: ['KwaZulu-Natal', 'Free State', 'Mpumalanga'], a: 1 },
    { q: 'What is the flat-topped mountain above Harrismith called?', o: ['Table Mountain', 'Platberg', 'Majuba'], a: 1 },
    { q: 'Which mountain range do we cross on Van Reenen\u2019s Pass?', o: ['Drakensberg', 'Magaliesberg', 'Cederberg'], a: 0 }
  ],
  howick: [
    { q: 'What is Howick famous for?', o: ['A waterfall', 'A gold mine', 'A harbour'], a: 0 },
    { q: 'Which leader was captured near Howick in 1962?', o: ['Oliver Tambo', 'Nelson Mandela', 'Steve Biko'], a: 1 },
    { q: 'What is this green, hilly part of KZN called?', o: ['The Karoo', 'The Lowveld', 'The Midlands'], a: 2 }
  ],
  ballito: [
    { q: 'Which ocean can we see from Ballito?', o: ['Atlantic', 'Indian', 'Southern'], a: 1 },
    { q: 'Durban\u2019s airport is named after which Zulu king?', o: ['King Shaka', 'King Cetshwayo', 'King Dingane'], a: 0 },
    { q: 'What crop covers the hills along this coast?', o: ['Wheat', 'Sugar cane', 'Cotton'], a: 1 }
  ],
  mtuba: [
    { q: 'What is the biggest river we cross on the N2 north of Durban?', o: ['Orange', 'Limpopo', 'Tugela'], a: 2 },
    { q: 'Which World Heritage wetland park is next to Mtubatuba?', o: ['iSimangaliso', 'Kruger', 'Addo'], a: 0 },
    { q: 'What is Richards Bay best known for?', o: ['Its ski slopes', 'Its huge harbour', 'Its vineyards'], a: 1 }
  ],
  villiers: [
    { q: 'Which big river do we cross at Villiers?', o: ['Vaal', 'Tugela', 'Crocodile'], a: 0 },
    { q: 'Which province do we enter when we cross it?', o: ['Limpopo', 'North West', 'Free State'], a: 2 },
    { q: 'Which crop turns Free State fields bright yellow?', o: ['Sunflowers', 'Sugar cane', 'Pineapples'], a: 0 }
  ],
  newcastle: [
    { q: 'Which province is Newcastle in?', o: ['Free State', 'KwaZulu-Natal', 'Gauteng'], a: 1 },
    { q: 'Newcastle shares its name with a city in which country?', o: ['England', 'Brazil', 'India'], a: 0 },
    { q: 'Which hill near Newcastle was the site of a famous battle in 1881?', o: ['Spioenkop', 'Majuba', 'Isandlwana'], a: 1 }
  ],
  vryheid: [
    { q: 'What does the word Vryheid mean?', o: ['Friendship', 'Freedom', 'Fountain'], a: 1 },
    { q: 'Which kingdom has its heartland around here?', o: ['Zulu', 'Sotho', 'Venda'], a: 0 },
    { q: 'What was mined around Vryheid for many years?', o: ['Diamonds', 'Platinum', 'Coal'], a: 2 }
  ],
  hotel: [
    { q: 'Hluhluwe\u2013iMfolozi Park is famous for saving which animal?', o: ['White rhino', 'Cheetah', 'Wild dog'], a: 0 },
    { q: 'Which fruit is Hluhluwe known for farming?', o: ['Bananas', 'Oranges', 'Pineapples'], a: 2 },
    { q: 'Which of these is NOT one of the Big Five?', o: ['Buffalo', 'Giraffe', 'Leopard'], a: 1 },
    { q: 'Which ocean is off this coast?', o: ['Atlantic', 'Indian', 'Pacific'], a: 1 }
  ]
};
var DARES = {
  ermelo: 'Whole-car photo in front of a garage sign, everyone pulling their silliest face.',
  piet: 'Everyone in the car does 10 star jumps before getting back in.',
  pongola: 'Find a snack nobody in the car has tried before and share it.',
  harrismith: 'Whole-car photo with the mountain behind you, everyone pointing at it.',
  howick: 'Everyone names one thing they can smell right now. No repeats.',
  ballito: 'First one to touch something from the sea wins a cheer from the whole car.',
  mtuba: 'Sing one full chorus together before the doors close.',
  villiers: 'Whole-car photo, everyone pulling their silliest face.',
  newcastle: 'Everyone in the car does 10 star jumps before getting back in.',
  vryheid: 'Find a snack nobody in the car has tried before and share it.',
  hotel: 'Group photo at the hotel entrance. Arms in the air!'
};
// Word Trek: one five-letter word per leg, six tries, same word in every car.
var WORDS = {
  ermelo:  { w: 'TOLLS', clue: 'We pay five of these on the N17.' },
  piet:    { w: 'TREES', clue: 'They stand in rows on both sides of this road.' },
  pongola: { w: 'SUGAR', clue: 'It starts out as the tall green cane in these fields.' },
  harrismith: { w: 'PEAKS', clue: 'The Drakensberg has plenty of these.' },
  howick:  { w: 'FALLS', clue: 'Howick is famous for its water...' },
  ballito: { w: 'WAVES', clue: 'Surfers wait for them.' },
  mtuba:   { w: 'HIPPO', clue: 'It lives in the St Lucia estuary and yawns a lot.' },
  villiers: { w: 'RIVER', clue: 'The Vaal is one.' },
  newcastle: { w: 'STEEL', clue: 'The big factory in Newcastle makes it.' },
  vryheid: { w: 'SPEAR', clue: 'A Zulu warrior carries a shield and a...' },
  hotel:   { w: 'RHINO', clue: 'The park next door is famous for saving it.' }
};
// Herd Them: sort 16 words into four herds of four.
var HERDS = [
  { id: 'h1', after: 'home', groups: [
    { name: 'Big Five animals', words: ['Lion', 'Leopard', 'Buffalo', 'Rhino'] },
    { name: 'Garage brands', words: ['Engen', 'Shell', 'Sasol', 'Astron'] },
    { name: 'Towns in KwaZulu-Natal', words: ['Howick', 'Vryheid', 'Pongola', 'Ballito'] },
    { name: 'Found on the beach', words: ['Sand', 'Wave', 'Crab', 'Towel'] } ] },
  { id: 'h2', after: 'second', groups: [
    { name: 'Provinces', words: ['Gauteng', 'Limpopo', 'Free State', 'North West'] },
    { name: 'Padkos', words: ['Biltong', 'Naartjie', 'Chips', 'Droewors'] },
    { name: 'Parts of a car', words: ['Boot', 'Bonnet', 'Wiper', 'Indicator'] },
    { name: 'At a toll plaza', words: ['Boom', 'Booth', 'Tag', 'Ticket'] } ] }
];
var herdSel = {};
function herdAfter(h) { return h.after === 'home' ? 'home' : STOPS[2].id; } // puzzle 2 opens after the second stop
var PTS = { word: 70, herd: 15, herdClean: 20, spot: 10, line: 25, plate: 10, allPlates: 50, trivia: 10, dare: 20, guess: 30 };
var CAR = '_car';

var G = store.get('rt-games', null) || { team: '', players: [], bingo: {}, plates: {}, trivia: {}, dares: {}, guesses: {}, arrivals: {} };
G.words = G.words || {}; G.herds = G.herds || {};
function saveG() { store.set('rt-games', G); }
function gameStops() { return STOPS.filter(function (s) { return s.id !== 'home'; }); }

function bingoLines() {
  var n = 0, i, j, row, col, d1 = true, d2 = true;
  for (i = 0; i < 4; i++) {
    row = col = true;
    for (j = 0; j < 4; j++) { if (!G.bingo[i * 4 + j]) row = false; if (!G.bingo[j * 4 + i]) col = false; }
    n += (row ? 1 : 0) + (col ? 1 : 0);
    if (!G.bingo[i * 5]) d1 = false;
    if (!G.bingo[3 + i * 3]) d2 = false;
  }
  return n + (d1 ? 1 : 0) + (d2 ? 1 : 0);
}

function scores() {
  var s = {}, car = 0, k;
  G.players.forEach(function (p) { s[p] = 0; });
  function give(who, n) { if (who !== CAR && who in s) s[who] += n; else car += n; }
  for (k in G.bingo) give(G.bingo[k], PTS.spot);
  car += bingoLines() * PTS.line;
  for (k in G.plates) give(G.plates[k], PTS.plate);
  if (Object.keys(G.plates).length === PLATES.length) car += PTS.allPlates;
  for (k in G.trivia) if (G.trivia[k].ok) give(G.trivia[k].who, PTS.trivia);
  for (k in G.dares) car += PTS.dare;
  for (k in G.arrivals) if (G.arrivals[k].winner) give(G.arrivals[k].winner, PTS.guess);
  for (k in G.words) if (G.words[k].won) car += PTS.word - 10 * G.words[k].guesses.length;
  for (k in G.herds) { car += G.herds[k].found.length * PTS.herd; if (G.herds[k].found.length === 4 && !G.herds[k].miss) car += PTS.herdClean; }
  var total = car;
  G.players.forEach(function (p) { total += s[p]; });
  return { players: s, car: car, total: total };
}

// ---------- "Who gets the points?" sheet ----------
function choose(title, cb) {
  if (!G.players.length) { cb(CAR); return; }
  var sheet = $('sheet');
  sheet.innerHTML = '<div class="sheetbox"><h3>' + esc(title) + '</h3><div class="who">' +
    G.players.map(function (p, i) { return '<button class="btn plain" data-who="' + i + '">' + esc(p) + '</button>'; }).join('') +
    '<button class="btn plain" data-who="car">Whole car</button></div><button class="btn plain big" data-who="cancel">Cancel</button></div>';
  sheet.hidden = false;
  sheet.onclick = function (e) {
    var w = e.target.dataset && e.target.dataset.who;
    if (e.target === sheet) w = 'cancel';
    if (!w) return;
    sheet.hidden = true; sheet.innerHTML = '';
    if (w !== 'cancel') cb(w === 'car' ? CAR : G.players[+w]);
  };
}
function whoLabel(w) { return w === CAR ? 'Car' : w; }

// Marks each letter of a guess: hit (right spot), near (in the word), miss.
function markGuess(guess, word) {
  var res = [], left = {}, i;
  for (i = 0; i < 5; i++) { if (guess[i] === word[i]) res[i] = 'hit'; else left[word[i]] = (left[word[i]] || 0) + 1; }
  for (i = 0; i < 5; i++) { if (res[i]) continue; if (left[guess[i]]) { res[i] = 'near'; left[guess[i]]--; } else res[i] = 'miss'; }
  return res;
}
function isUnlocked(prevId) { var p = STOPS.filter(function (s) { return s.id === prevId; })[0]; return prevId === 'home' || done[prevId] || kmDoneNow() >= p.km - 1; }
// Fixed mixed-up order, the same in every car.
function herdOrder(h) {
  var all = []; h.groups.forEach(function (g, gi) { g.words.forEach(function (w, wi) { all.push({ w: w, g: gi, k: (wi * 7 + gi * 5 + w.length * 3) % 16 + wi / 10 }); }); });
  return all.sort(function (a, b) { return a.k - b.k || (a.w < b.w ? -1 : 1); });
}

// ---------- Screen ----------
function mins(t) { var b = t.split(':'); return +b[0] * 60 + +b[1]; }
function timeNow() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

function renderGames() {
  var v = $('gamesview'), open = {}, html, sc = scores();
  Array.prototype.forEach.call(v.querySelectorAll('details'), function (d) { open[d.dataset.id] = d.open; });
  function det(id, title, sub, body, first) {
    var isOpen = id in open ? open[id] : !!first;
    return '<details class="card game" data-id="' + id + '"' + (isOpen ? ' open' : '') + '><summary>' + title + ' <span>' + sub + '</span></summary>' + body + '</details>';
  }

  if (!G.players.length) G.editing = true; // stay on setup until "Start playing"
  if (G.editing) {
    v.innerHTML = '<div class="card"><h3 class="gh">Set up your car</h3><p class="about">One phone per car. Give your car a name and add everyone playing. The driver can be on the team, but someone else works the phone.</p>' +
      '<input id="teamname" class="field" placeholder="Car name, like The Cool Car" value="' + esc(G.team) + '" maxlength="24">' +
      '<ul class="check">' + G.players.map(function (p, i) { return '<li><label>' + esc(p) + '</label><button data-g="delplayer" data-i="' + i + '" aria-label="Remove">\u00d7</button></li>'; }).join('') + '</ul>' +
      '<form class="add" id="playerform"><input id="playername" placeholder="Player name" autocomplete="off" maxlength="16"><button class="btn plain" type="submit">Add</button></form>' +
      '<button class="btn waze big" data-g="start" style="margin-top:14px"' + (G.players.length ? '' : ' disabled') + '>Start playing</button></div>';
    return;
  }

  var top = G.players.slice().sort(function (a, b) { return sc.players[b] - sc.players[a]; });
  html = '<div class="card scorecard"><span class="plate">' + esc(G.team || 'Our car') + '</span><div class="bigscore">' + sc.total + '<span> points</span></div>' +
    '<div class="chips">' + top.map(function (p, i) { return '<span class="chip' + (i === 0 && sc.players[p] > 0 ? ' lead' : '') + '">' + esc(p) + ' <b>' + sc.players[p] + '</b></span>'; }).join('') +
    '<span class="chip">Car bonus <b>' + sc.car + '</b></span></div>' +
    '<div class="row"><button class="btn waze" data-g="showdown">Showdown</button><button class="btn plain" data-g="edit">Edit team</button></div></div>';

  // Bingo
  var spotted = Object.keys(G.bingo).length;
  html += det('bingo', 'Road bingo', spotted + ' of 16',
    '<p class="about">Tap what you spot and say who saw it first. ' + PTS.spot + ' points each, plus ' + PTS.line + ' for the car for every full line.</p><div class="bingo">' +
    BINGO.map(function (b, i) { var w = G.bingo[i]; return '<button data-g="bingo" data-i="' + i + '" class="' + (w ? 'on' : '') + '">' + esc(b) + (w ? '<i>' + esc(whoLabel(w)) + '</i>' : '') + '</button>'; }).join('') + '</div>', true);

  // Trivia
  var kd = kmDoneNow(), all = gameStops(), answered = Object.keys(G.trivia).length, totalQ = 0, tbody = '';
  all.forEach(function (s, si) {
    var prev = STOPS[STOPS.indexOf(s) - 1], unlocked = prev.id === 'home' || done[prev.id] || kd >= prev.km - 1;
    totalQ += TRIVIA[s.id].length;
    tbody += '<h4>On the way to ' + esc(s.name) + '</h4>';
    if (!unlocked) { tbody += '<p class="locked">Locked. Opens when you leave ' + esc(prev.name) + '.</p>'; return; }
    TRIVIA[s.id].forEach(function (t, qi) {
      var id = s.id + qi, ans = G.trivia[id];
      tbody += '<div class="q"><b>' + esc(t.q) + '</b>';
      if (ans) tbody += '<p class="' + (ans.ok ? 'right' : 'wrong') + '">' + (ans.ok ? '\u2713 ' + esc(t.o[t.a]) + '. ' + PTS.trivia + ' points to ' + esc(whoLabel(ans.who)) : '\u2717 It was ' + esc(t.o[t.a])) + '</p>';
      else tbody += '<div class="opts">' + t.o.map(function (o, oi) { return '<button class="btn plain" data-g="trivia" data-s="' + s.id + '" data-q="' + qi + '" data-o="' + oi + '">' + esc(o) + '</button>'; }).join('') + '</div>';
      tbody += '</div>';
    });
  });
  html += det('trivia', 'Trip trivia', answered + ' of ' + totalQ, '<p class="about">Read the question out loud. One try each. ' + PTS.trivia + ' points for a right answer.</p>' + tbody);

  // Guess the arrival
  var n = nextStop(), gbody = '<p class="about">Everyone guesses the time we arrive at the next stop. Lock guesses in early. When the stop is ticked off, the closest guess wins ' + PTS.guess + ' points.</p>';
  if (n && n.id === 'home') n = STOPS[1];
  if (n) {
    var g = G.guesses[n.id] || {};
    gbody += '<h4>Next stop: ' + esc(n.name) + '</h4>' + G.players.map(function (p, i) {
      return '<label class="guess"><span>' + esc(p) + '</span><input type="time" data-guess="' + n.id + '" data-i="' + i + '" value="' + (g[p] || '') + '"></label>';
    }).join('');
  }
  var results = all.filter(function (s) { return G.arrivals[s.id]; }).map(function (s) {
    var a = G.arrivals[s.id];
    return '<p class="right">' + esc(s.name) + ': arrived ' + a.time + '. ' + (a.winner ? esc(a.winner) + ' was closest with ' + a.guess : 'No guesses') + '</p>';
  }).join('');
  html += det('guess', 'Guess the arrival', n ? esc(n.name) : 'done', gbody + results);

  // Word Trek
  var wdone = 0, wbody = '<p class="about">Work out the five-letter word in six tries, as a car. Fewer tries means more points: 60 for the first try, down to 10 for the sixth.</p>' +
    '<p class="wkey">Green dot: right letter, right place. Orange ring: in the word, wrong place. Grey: not in the word.</p>';
  all.forEach(function (s) {
    var prev = STOPS[STOPS.indexOf(s) - 1], W = WORDS[s.id], st = G.words[s.id] || { guesses: [] };
    if (st.over) wdone++;
    wbody += '<h4>On the way to ' + esc(s.name) + '</h4>';
    if (!isUnlocked(prev.id)) { wbody += '<p class="locked">Locked. Opens when you leave ' + esc(prev.name) + '.</p>'; return; }
    wbody += '<p class="about">Clue: ' + esc(W.clue) + '</p>' + st.guesses.map(function (gs) {
      var m = markGuess(gs, W.w);
      return '<div class="wrow">' + gs.split('').map(function (c, i) { return '<span class="' + m[i] + '">' + c + '</span>'; }).join('') + '</div>';
    }).join('');
    if (st.over) wbody += '<p class="' + (st.won ? 'right' : 'wrong') + '">' + (st.won ? 'Got it in ' + st.guesses.length + '. ' + (PTS.word - 10 * st.guesses.length) + ' points for the car' : 'Out of tries. It was ' + W.w) + '</p>';
    else wbody += '<form class="wordform" data-word="' + s.id + '"><input maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Guess ' + (st.guesses.length + 1) + ' of 6" aria-label="Your guess"><button class="btn plain" type="submit">Guess</button></form>';
  });
  html += det('words', 'Word Trek', wdone + ' of ' + all.length, wbody);

  // Herd Them
  var hdone = 0, hbody = '<p class="about">Sixteen words, four herds of four. Tap four that belong together, then herd them. ' + PTS.herd + ' points a herd, plus ' + PTS.herdClean + ' for a clean run. Four wrong tries and it is over. Watch out for words that could fit two herds.</p>';
  HERDS.forEach(function (h, hi) {
    var st = G.herds[h.id] || { found: [], miss: 0 }, sel = herdSel[h.id] || [], over = st.found.length === 4 || st.miss >= 4;
    if (over) hdone++;
    hbody += '<h4>Puzzle ' + (hi + 1) + '</h4>';
    if (!isUnlocked(herdAfter(h))) { var ps = STOPS.filter(function (s) { return s.id === herdAfter(h); })[0]; hbody += '<p class="locked">Locked. Opens when you leave ' + esc(ps.name) + '.</p>'; return; }
    st.found.forEach(function (gi) { hbody += '<div class="found g' + gi + '"><b>' + esc(h.groups[gi].name) + '</b>' + esc(h.groups[gi].words.join(', ')) + '</div>'; });
    if (over) h.groups.forEach(function (g, gi) { if (st.found.indexOf(gi) < 0) hbody += '<div class="found lost g' + gi + '"><b>' + esc(g.name) + '</b>' + esc(g.words.join(', ')) + '</div>'; });
    if (!over) {
      hbody += '<div class="herd">' + herdOrder(h).filter(function (x) { return st.found.indexOf(x.g) < 0; }).map(function (x) {
        return '<button data-g="herdpick" data-h="' + h.id + '" data-w="' + esc(x.w) + '" class="' + (sel.indexOf(x.w) >= 0 ? 'sel' : '') + '">' + esc(x.w) + '</button>';
      }).join('') + '</div><div class="row"><button class="btn waze" data-g="herdgo" data-h="' + h.id + '"' + (sel.length === 4 ? '' : ' disabled') + '>Herd them</button>' +
        '<span class="locked" style="align-self:center">' + (herdSel[h.id + 'msg'] || (4 - st.miss) + ' wrong tries left') + '</span></div>';
    } else hbody += '<p class="' + (st.found.length === 4 ? 'right' : 'wrong') + '">' + (st.found.length === 4 ? 'All four herds found' + (st.miss ? '' : ', with a clean run') : 'Out of tries') + '. ' + (st.found.length * PTS.herd + (st.found.length === 4 && !st.miss ? PTS.herdClean : 0)) + ' points for the car</p>';
  });
  html += det('herds', 'Herd Them', hdone + ' of ' + HERDS.length, hbody);

  // Plates
  html += det('plates', 'Number plate hunt', Object.keys(G.plates).length + ' of 9',
    '<p class="about">Find a number plate from every province. ' + PTS.plate + ' points each, and ' + PTS.allPlates + ' for the car if you get all nine.</p><div class="plates">' +
    PLATES.map(function (p) { var w = G.plates[p[0]]; return '<button data-g="plate" data-c="' + p[0] + '" class="' + (w ? 'on' : '') + '"><b>' + p[0] + '</b>' + p[1] + (w ? '<i>' + esc(whoLabel(w)) + '</i>' : '') + '</button>'; }).join('') + '</div>');

  // Dares
  html += det('dares', 'Stop dares', Object.keys(G.dares).length + ' of ' + all.length,
    '<p class="about">One dare per stop, for the whole car. ' + PTS.dare + ' points each. Only do them once the car is parked.</p><ul class="check">' +
    all.map(function (s) {
      return '<li class="' + (G.dares[s.id] ? 'on' : '') + '"><input type="checkbox" id="d' + s.id + '" data-dare="' + s.id + '"' + (G.dares[s.id] ? ' checked' : '') + '><label for="d' + s.id + '"><b>' + esc(s.name) + ':</b> ' + esc(DARES[s.id]) + '</label></li>';
    }).join('') + '</ul>');

  html += '<p class="note">Passengers only. The driver keeps their eyes on the road.</p><button class="btn plain" data-g="reset">Reset all games</button>';
  v.innerHTML = html;
}

function showdown() {
  var sc = scores(), sheet = $('sheet');
  var top = G.players.slice().sort(function (a, b) { return sc.players[b] - sc.players[a]; });
  sheet.innerHTML = '<div class="showdown"><span class="plate">' + esc(G.team || 'Our car') + '</span><div class="huge">' + sc.total + '</div><p>points</p>' +
    '<ul>' + top.map(function (p, i) { return '<li>' + esc(p) + (i === 0 && sc.players[p] > 0 ? ' (in the lead)' : '') + '<b>' + sc.players[p] + '</b></li>'; }).join('') + '<li>Car bonus<b>' + sc.car + '</b></li></ul>' +
    '<p class="hint">Hold the phones side by side. Highest total wins this stop.</p><button class="btn plain big" data-who="cancel">Back</button></div>';
  sheet.hidden = false;
  sheet.onclick = function (e) { if (e.target.dataset && e.target.dataset.who) { sheet.hidden = true; sheet.innerHTML = ''; } };
}

// Called by app.js when a stop is ticked or unticked.
function onStopTicked(id) {
  if (id !== 'home') {
    if (done[id]) {
      var g = G.guesses[id] || {}, now = timeNow(), best = null, bestD = Infinity;
      G.players.forEach(function (p) {
        if (!g[p]) return;
        var d = Math.abs(mins(g[p]) - mins(now)); d = Math.min(d, 1440 - d);
        if (d < bestD) { bestD = d; best = p; }
      });
      G.arrivals[id] = { time: now, winner: best, guess: best ? g[best] : '' };
    } else { delete G.arrivals[id]; }
    saveG();
  }
  if (!$('gamesview').hidden) renderGames();
}

// ---------- Taps ----------
$('gamesview').addEventListener('click', function (e) {
  var t = e.target.closest('[data-g]'); if (!t) return;
  var d = t.dataset, act = d.g;
  if (act === 'start') { G.team = $('teamname').value.trim(); G.editing = false; saveG(); renderGames(); }
  if (act === 'edit') { G.editing = true; renderGames(); }
  if (act === 'delplayer') { G.team = $('teamname').value.trim(); G.players.splice(+d.i, 1); saveG(); renderGames(); }
  if (act === 'showdown') showdown();
  if (act === 'reset' && confirm('Clear all scores and start the games again? Your team stays.')) {
    G.bingo = {}; G.plates = {}; G.trivia = {}; G.dares = {}; G.guesses = {}; G.arrivals = {}; G.words = {}; G.herds = {}; herdSel = {}; saveG(); renderGames();
  }
  if (act === 'herdpick') {
    var sel = herdSel[d.h] = herdSel[d.h] || [], at = sel.indexOf(d.w);
    if (at >= 0) sel.splice(at, 1); else if (sel.length < 4) sel.push(d.w);
    herdSel[d.h + 'msg'] = ''; renderGames();
  }
  if (act === 'herdgo') {
    var H = HERDS.filter(function (x) { return x.id === d.h; })[0], st = G.herds[d.h] = G.herds[d.h] || { found: [], miss: 0 }, pick = herdSel[d.h] || [], bestN = 0, bestG = -1;
    H.groups.forEach(function (gr, gi) { var n = gr.words.filter(function (w) { return pick.indexOf(w) >= 0; }).length; if (n > bestN) { bestN = n; bestG = gi; } });
    if (bestN === 4) { st.found.push(bestG); herdSel[d.h + 'msg'] = ''; }
    else { st.miss++; herdSel[d.h + 'msg'] = (bestN === 3 ? 'One away! ' : 'Not a herd. ') + (4 - st.miss) + ' wrong tries left'; }
    herdSel[d.h] = []; saveG(); renderGames();
  }
  if (act === 'bingo') {
    if (G.bingo[d.i]) { delete G.bingo[d.i]; saveG(); renderGames(); }
    else choose('Who spotted: ' + BINGO[+d.i] + '?', function (w) { G.bingo[d.i] = w; saveG(); renderGames(); });
  }
  if (act === 'plate') {
    if (G.plates[d.c]) { delete G.plates[d.c]; saveG(); renderGames(); }
    else choose('Who spotted the ' + d.c + ' plate?', function (w) { G.plates[d.c] = w; saveG(); renderGames(); });
  }
  if (act === 'trivia') {
    var q = TRIVIA[d.s][+d.q], id = d.s + d.q;
    if (+d.o === q.a) choose('Correct! Who answered?', function (w) { G.trivia[id] = { ok: true, who: w }; saveG(); renderGames(); });
    else { G.trivia[id] = { ok: false }; saveG(); renderGames(); }
  }
});
$('gamesview').addEventListener('submit', function (e) {
  e.preventDefault();
  if (e.target.dataset.word) {
    var id = e.target.dataset.word, inp = e.target.querySelector('input'), gs = inp.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (gs.length !== 5) { inp.value = ''; inp.placeholder = 'Five letters, please'; return; }
    var st = G.words[id] = G.words[id] || { guesses: [] };
    st.guesses.push(gs);
    if (gs === WORDS[id].w) { st.won = true; st.over = true; } else if (st.guesses.length >= 6) st.over = true;
    saveG(); renderGames(); return;
  }
  var v = $('playername').value.trim();
  if (v && G.players.indexOf(v) < 0 && v !== CAR) { G.team = $('teamname').value.trim(); G.players.push(v); saveG(); renderGames(); $('playername').focus(); }
});
$('gamesview').addEventListener('change', function (e) {
  var d = e.target.dataset;
  if (d.dare) { if (e.target.checked) G.dares[d.dare] = true; else delete G.dares[d.dare]; saveG(); renderGames(); }
  if (d.guess) { (G.guesses[d.guess] = G.guesses[d.guess] || {})[G.players[+d.i]] = e.target.value; saveG(); }
});

