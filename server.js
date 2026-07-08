// Party Pack Live — real-time multiplayer party games
// Architecture: server-authoritative state machines. The server owns all game
// state and pushes tailored "view" objects to the host screen and to each
// player's phone. Clients are dumb renderers that send actions back.
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

/* ================= CONTENT (all original) ================= */
const QUIP_PROMPTS = [
"The worst thing to say during a job interview","A rejected flavor of Gatorade",
"The real reason the dinosaurs went extinct","Something you should never Google on a work computer",
"The most useless superpower imaginable","A terrible name for a cruise ship",
"The most disappointing thing to find in a treasure chest","The first thing your cat would say if it could talk",
"The worst pizza topping ever invented","A bad slogan for a hospital",
"The first thing aliens would say after landing on Earth","A rejected Olympic sport",
"The worst thing to hear from your barber mid-haircut","Something you should NOT put on your college application",
"A terrible theme for a wedding","The worst possible app idea",
"What's actually hidden inside Area 51","A bad name for a law firm",
"The worst thing to yell in a crowded library","A rejected title for a superhero movie",
"The grossest smoothie ingredient","Something a GPS should never say",
"The worst prize to win on a game show","A terrible icebreaker on a first date",
"What your professor is really thinking during office hours","The worst thing to find in your dorm room on move-in day",
"A rejected name for a new energy drink","The most cursed vending machine item",
"Something you'd hate to hear your pilot say","The worst possible group chat name",
"A bad excuse for missing a final exam","The secret ingredient in dining hall food",
"A rejected feature for the next iPhone","What robots dream about",
"The worst mascot for a college","A terrible name for a barbershop",
"The real reason your Wi-Fi is slow","A rejected motivational poster caption",
"The worst thing to bring to a potluck","A horrible name for a roller coaster",
"The worst way to start a graduation speech","A rejected crayon color name",
"The most suspicious item to buy in bulk","What lifeguards are actually thinking"
];
const TRIVIA = [
{q:"What is the largest planet in our solar system?",o:["Jupiter","Saturn","Neptune","Earth"],c:0},
{q:"How many bones are in the adult human body?",o:["206","187","224","301"],c:0},
{q:"Which element has the chemical symbol 'Au'?",o:["Gold","Silver","Aluminum","Argon"],c:0},
{q:"What is the capital of Australia?",o:["Canberra","Sydney","Melbourne","Perth"],c:0},
{q:"Which ocean is the deepest?",o:["Pacific","Atlantic","Indian","Arctic"],c:0},
{q:"How many hearts does an octopus have?",o:["3","1","2","8"],c:0},
{q:"What year did the Titanic sink?",o:["1912","1905","1920","1898"],c:0},
{q:"Which planet is known as the Red Planet?",o:["Mars","Venus","Mercury","Jupiter"],c:0},
{q:"What is the smallest prime number?",o:["2","1","3","0"],c:0},
{q:"Which country invented pizza?",o:["Italy","Greece","France","USA"],c:0},
{q:"What is the fastest land animal?",o:["Cheetah","Lion","Pronghorn","Greyhound"],c:0},
{q:"How many strings does a standard guitar have?",o:["6","5","7","4"],c:0},
{q:"What gas do plants absorb from the atmosphere?",o:["Carbon dioxide","Oxygen","Nitrogen","Hydrogen"],c:0},
{q:"Which artist painted the Mona Lisa?",o:["Leonardo da Vinci","Michelangelo","Raphael","Donatello"],c:0},
{q:"What is the longest river in the world?",o:["Nile","Amazon","Yangtze","Mississippi"],c:0},
{q:"How many sides does a hexagon have?",o:["6","5","7","8"],c:0},
{q:"Which country has the largest population?",o:["India","China","USA","Indonesia"],c:0},
{q:"What is the hardest natural substance on Earth?",o:["Diamond","Quartz","Titanium","Obsidian"],c:0},
{q:"In what year did humans first land on the Moon?",o:["1969","1971","1965","1959"],c:0},
{q:"What is the largest mammal on Earth?",o:["Blue whale","African elephant","Sperm whale","Giraffe"],c:0},
{q:"How many continents are there?",o:["7","6","5","8"],c:0},
{q:"Which language has the most native speakers?",o:["Mandarin Chinese","English","Spanish","Hindi"],c:0},
{q:"What does 'HTTP' stand for?",o:["HyperText Transfer Protocol","High Tech Transfer Process","HyperText Terminal Program","Home Tool Transfer Protocol"],c:0},
{q:"Which vitamin does sunlight help your body produce?",o:["Vitamin D","Vitamin C","Vitamin A","Vitamin B12"],c:0},
{q:"What is the currency of Japan?",o:["Yen","Won","Yuan","Ringgit"],c:0},
{q:"How many players are on a soccer team on the field?",o:["11","10","9","12"],c:0},
{q:"Which planet has the most moons?",o:["Saturn","Jupiter","Uranus","Neptune"],c:0},
{q:"What is the boiling point of water at sea level in Fahrenheit?",o:["212°F","100°F","180°F","250°F"],c:0},
{q:"Which US state is the largest by area?",o:["Alaska","Texas","California","Montana"],c:0},
{q:"How many keys are on a standard piano?",o:["88","76","96","72"],c:0},
{q:"What is the square root of 144?",o:["12","14","11","13"],c:0},
{q:"Which blood type is the universal donor?",o:["O negative","AB positive","A negative","B positive"],c:0},
{q:"What is the tallest mountain above sea level?",o:["Mount Everest","K2","Denali","Kilimanjaro"],c:0},
{q:"What animal is the national symbol of the United States?",o:["Bald eagle","Grizzly bear","Bison","Golden eagle"],c:0}
];
const FIB_FACTS = [
{f:"In Switzerland, it is illegal to own just one ___.",t:"guinea pig"},
{f:"The inventor of the Pringles can was buried in ___.",t:"a Pringles can"},
{f:"Oxford University is older than the ___ Empire.",t:"Aztec"},
{f:"A group of flamingos is called a ___.",t:"flamboyance"},
{f:"Scotland's national animal is the ___.",t:"unicorn"},
{f:"Bananas are technically classified as ___.",t:"berries"},
{f:"In space, astronauts cannot ___ because tears don't fall.",t:"cry"},
{f:"The shortest war in history lasted about 38 ___.",t:"minutes"},
{f:"Honey found in ancient Egyptian tombs was still ___.",t:"edible"},
{f:"Wombats are the only animal whose poop is shaped like ___.",t:"cubes"},
{f:"The Eiffel Tower grows about 6 inches taller in the ___.",t:"summer"},
{f:"Sea otters hold ___ while sleeping so they don't drift apart.",t:"hands"},
{f:"A single strand of spaghetti is called a ___.",t:"spaghetto"},
{f:"Cows have best friends and get stressed when ___.",t:"separated"}
];
const HERD_QS = [
{a:"Pineapple on pizza: elite",b:"Pineapple on pizza: crime"},{a:"Toilet paper over",b:"Toilet paper under"},
{a:"Beach vacation",b:"Mountain vacation"},{a:"Texting",b:"Calling"},
{a:"Morning shower",b:"Night shower"},{a:"Cats",b:"Dogs"},
{a:"Sweet snacks",b:"Salty snacks"},{a:"Time travel to the past",b:"Time travel to the future"},
{a:"Invisibility",b:"Flight"},{a:"Hot summer forever",b:"Freezing winter forever"},
{a:"Window seat",b:"Aisle seat"},{a:"Movie at home",b:"Movie in theater"},
{a:"Pancakes",b:"Waffles"},{a:"iPhone",b:"Android"},
{a:"Gym at 6 AM",b:"Gym at 9 PM"},{a:"Fold laundry immediately",b:"Live out of the basket"},
{a:"Always 10 min late",b:"Always 30 min early"},{a:"No music forever",b:"No movies forever"},
{a:"Unlimited free flights",b:"Free food forever"},{a:"Rewind button for your life",b:"Pause button for your life"},
{a:"Fight one horse-sized duck",b:"Fight 100 duck-sized horses"},{a:"Talk to animals",b:"Speak every human language"},
{a:"Live without Wi-Fi",b:"Live without AC"},{a:"Front of the roller coaster",b:"Back of the roller coaster"},
{a:"Ketchup on eggs: yes",b:"Ketchup on eggs: never"},{a:"Group chat: reply instantly",b:"Group chat: lurk for hours"}
];

/* ================= ROOMS & VIEW ENGINE ================= */
const rooms = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I/O (ambiguous)
function makeCode(){
  let c;
  do { c = Array.from({length:4},()=>CODE_CHARS[Math.floor(Math.random()*CODE_CHARS.length)]).join(''); }
  while (rooms.has(c));
  return c;
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function clip(s,n){s=String(s||'').replace(/\s+/g,' ').trim();return s.slice(0,n);}

function toHost(room, view){
  room.hostView = view;
  if (room.hostSid) io.to(room.hostSid).emit('view', view);
}
function toPlayer(room, pid, view){
  room.players[pid].view = view;
  const sid = room.players[pid].sid;
  if (sid) io.to(sid).emit('view', view);
}
function allPlayers(room, viewFn){
  room.players.forEach((_, i) => toPlayer(room, i, typeof viewFn === 'function' ? viewFn(i) : viewFn));
}
function names(room, pids){ return pids.map(i => room.players[i].name); }
function scoreRows(scores){
  const rows = Object.entries(scores).sort((a,b)=>b[1]-a[1]);
  const top = rows.length ? rows[0][1] : 0;
  return rows.map(([n,s])=>({name:n, pts:s, lead: s===top && s>0}));
}
function lobbyView(room){
  toHost(room, { screen:'lobby', code:room.code, players:room.players.map(p=>({name:p.name, on:!!p.sid})) });
  allPlayers(room, pid => ({ screen:'wait', msg:'You\u2019re in! Waiting for the host to pick a game\u2026', sub:'Room '+room.code }));
}
function touch(room){ room.at = Date.now(); }
// GC: sweep rooms idle > 3 hours
setInterval(()=>{ const now=Date.now(); for(const [c,r] of rooms) if(now-r.at > 3*3600e3) rooms.delete(c); }, 600e3);

/* ================= GENERIC COLLECT HELPERS ================= */
// A "collect" phase = waiting on a subset of players to submit something.
function collectHost(room, g, title, prompt){
  const done = g.expect.filter(pid => g.got.has(pid));
  const waiting = g.expect.filter(pid => !g.got.has(pid));
  toHost(room, { screen:'collect', game:g.type, title, prompt: prompt||null,
    done: names(room, done), waiting: names(room, waiting), force: true });
}
function startCollect(room, g, expectPids){ g.expect = expectPids; g.got = new Map(); }
function collectDone(g){ return g.expect.every(pid => g.got.has(pid)); }

/* ================= QUIP CLASH ================= */
function startQuip(room){
  const g = room.game = { type:'quip', round:1, deck:shuffle(QUIP_PROMPTS), scores:{} };
  room.players.forEach(p => g.scores[p.name] = 0);
  toHost(room, { screen:'info', game:'quip', title:'Quip Clash', lines:[
    'Answer two prompts on your phone. Be funny.',
    'Answers face off head-to-head — everyone else votes.',
    'Round 2 is double points. Sweep a matchup for a CLASH! bonus.',
    'Final Clash: one prompt, everyone answers, big points.'],
    btn:'Start Round 1' });
  allPlayers(room, { screen:'wait', msg:'Quip Clash is starting\u2026 read the big screen.' });
  g.onAdvance = () => quipRound(room);
}
function quipRound(room){
  const g = room.game, n = room.players.length;
  const order = shuffle(room.players.map((_,i)=>i));
  g.matchups = [];
  for (let k=0;k<n;k++) g.matchups.push({ prompt:g.deck.pop(), a:order[k], b:order[(k+1)%n], ansA:null, ansB:null, vA:[], vB:[] });
  g.phase = 'answer';
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, pid => {
    const mine = g.matchups.filter(m => m.a===pid || m.b===pid).map(m=>m.prompt);
    return { screen:'text2', title:'Round '+g.round+(g.round===2?' — DOUBLE POINTS':''), items:mine, max:90, placeholder:'Type something funny\u2026' };
  });
  collectHost(room, g, 'Round '+g.round+' — answers coming in', 'Everyone is answering two prompts on their phones.');
  g.onAdvance = null;
}
function quipAnswer(room, pid, answers){
  const g = room.game;
  if (g.phase !== 'answer' || g.got.has(pid)) return;
  const mine = g.matchups.filter(m => m.a===pid || m.b===pid);
  mine.forEach((m, k) => {
    const val = clip(answers && answers[k], 90) || '[chickened out]';
    if (m.a === pid) m.ansA = val; else m.ansB = val;
  });
  g.got.set(pid, true);
  toPlayer(room, pid, { screen:'wait', msg:'Answers locked in. Waiting on the slow typers\u2026' });
  collectHost(room, g, 'Round '+g.round+' — answers coming in', 'Everyone is answering two prompts on their phones.');
  if (collectDone(g)) quipVote(room, 0);
}
function quipForceAnswers(room){
  const g = room.game;
  g.expect.filter(pid=>!g.got.has(pid)).forEach(pid => quipAnswer(room, pid, []));
}
function quipVote(room, vi){
  const g = room.game;
  if (vi >= g.matchups.length) return quipRoundEnd(room);
  g.phase = 'vote'; g.vi = vi;
  const m = g.matchups[vi];
  const voters = room.players.map((_,i)=>i).filter(i => i!==m.a && i!==m.b);
  startCollect(room, g, voters);
  toPlayer(room, m.a, { screen:'wait', msg:'Your answer is on the ballot. Look casual.' });
  toPlayer(room, m.b, { screen:'wait', msg:'Your answer is on the ballot. Look casual.' });
  voters.forEach(pid => toPlayer(room, pid, { screen:'choice', title:'Vote for the funnier answer', prompt:m.prompt,
    options:[{id:'a', label:m.ansA, k:'A'},{id:'b', label:m.ansB, k:'B'}] }));
  toHost(room, { screen:'faceoff', game:'quip', n:vi+1, total:g.matchups.length, prompt:m.prompt, a:m.ansA, b:m.ansB, votesIn:0, votesTotal:voters.length });
}
function quipCastVote(room, pid, id){
  const g = room.game;
  if (g.phase !== 'vote' || g.got.has(pid)) return;
  const m = g.matchups[g.vi];
  if (id === 'a') m.vA.push(pid); else if (id === 'b') m.vB.push(pid); else return;
  g.got.set(pid, id);
  toPlayer(room, pid, { screen:'wait', msg:'Vote cast. Watch the big screen.' });
  toHost(room, { ...room.hostView, votesIn: g.got.size });
  if (collectDone(g)) quipRevealMatch(room);
}
function quipRevealMatch(room){
  const g = room.game, m = g.matchups[g.vi], mult = g.round;
  const total = m.vA.length + m.vB.length;
  const ptsA = m.vA.length*100*mult, ptsB = m.vB.length*100*mult;
  let bonusA = 0, bonusB = 0;
  if (total>1 && m.vB.length===0) bonusA = 250*mult;
  if (total>1 && m.vA.length===0) bonusB = 250*mult;
  g.scores[room.players[m.a].name] += ptsA+bonusA;
  g.scores[room.players[m.b].name] += ptsB+bonusB;
  g.phase = 'reveal';
  toHost(room, { screen:'reveal', game:'quip', title:'The votes are in', prompt:m.prompt, rows:[
    { tag:'A · '+room.players[m.a].name + (bonusA?' · CLASH! +'+bonusA:''), big:m.ansA, meta:m.vA.length+' vote'+(m.vA.length===1?'':'s')+' · +'+(ptsA+bonusA)+' pts', win: total>0 && ptsA+bonusA >= ptsB+bonusB },
    { tag:'B · '+room.players[m.b].name + (bonusB?' · CLASH! +'+bonusB:''), big:m.ansB, meta:m.vB.length+' vote'+(m.vB.length===1?'':'s')+' · +'+(ptsB+bonusB)+' pts', win: ptsB+bonusB > ptsA+bonusA }
  ], btn: g.vi+1 < g.matchups.length ? 'Next matchup' : 'Round results' });
  g.onAdvance = () => quipVote(room, g.vi+1);
}
function quipRoundEnd(room){
  const g = room.game;
  g.phase = 'scores';
  toHost(room, { screen:'reveal', game:'quip', title:'After Round '+g.round, rows:[], scores:scoreRows(g.scores),
    btn: g.round < 2 ? 'Round 2 — double points' : 'The Final Clash' });
  g.onAdvance = () => { if (g.round < 2){ g.round = 2; quipRound(room); } else quipFinal(room); };
}
function quipFinal(room){
  const g = room.game;
  g.phase = 'finalAnswer';
  g.finalPrompt = g.deck.pop();
  g.finalAnswers = {};
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, { screen:'text2', title:'THE FINAL CLASH', items:[g.finalPrompt], max:90, placeholder:'Your best material. Now.' });
  collectHost(room, g, 'The Final Clash', g.finalPrompt);
  g.onAdvance = null;
}
function quipFinalAnswer(room, pid, answers){
  const g = room.game;
  if (g.phase !== 'finalAnswer' || g.got.has(pid)) return;
  g.finalAnswers[pid] = clip(answers && answers[0], 90) || '[froze under pressure]';
  g.got.set(pid, true);
  toPlayer(room, pid, { screen:'wait', msg:'Locked in. This is for everything.' });
  collectHost(room, g, 'The Final Clash', g.finalPrompt);
  if (collectDone(g)) quipFinalVote(room);
}
function quipFinalVote(room){
  const g = room.game;
  g.phase = 'finalVote';
  startCollect(room, g, room.players.map((_,i)=>i));
  const order = shuffle(Object.keys(g.finalAnswers).map(Number));
  g.finalOrder = order;
  allPlayers(room, pid => ({ screen:'pick2', prompt:g.finalPrompt,
    options: order.filter(i=>i!==pid).map(i=>({id:i, label:g.finalAnswers[i]})) }));
  toHost(room, { screen:'faceoff', game:'quip', n:'FINAL', total:'', prompt:g.finalPrompt,
    list: order.map(i=>g.finalAnswers[i]), votesIn:0, votesTotal:room.players.length });
}
function quipFinalCast(room, pid, ids){
  const g = room.game;
  if (g.phase !== 'finalVote' || g.got.has(pid)) return;
  const picks = [...new Set((ids||[]).map(Number))].filter(i => i!==pid && g.finalAnswers[i]!==undefined).slice(0,2);
  if (picks.length !== 2 && room.players.length > 3) return; // need exactly 2 (with 3 players there are only 2 options anyway)
  picks.forEach(i => g.scores[room.players[i].name] += 300);
  g.got.set(pid, picks);
  toPlayer(room, pid, { screen:'wait', msg:'Votes in. Moment of truth\u2026' });
  toHost(room, { ...room.hostView, votesIn: g.got.size });
  if (collectDone(g)) quipEnd(room);
}
function quipEnd(room){
  const g = room.game;
  const rows = g.finalOrder.map(i => {
    const votes = [...g.got.values()].flat().filter(v=>v===i).length;
    return { tag: room.players[i].name, big: g.finalAnswers[i], meta: votes+' vote'+(votes===1?'':'s')+' · +'+(votes*300), win: false };
  }).sort((a,b)=>0);
  const winner = scoreRows(g.scores)[0].name;
  g.phase = 'final';
  toHost(room, { screen:'final', game:'quip', title:winner+' wins Quip Clash!', rows, scores:scoreRows(g.scores) });
  allPlayers(room, pid => ({ screen:'wait', msg: room.players[pid].name===winner ? '\uD83C\uDFC6 You won Quip Clash!' : winner+' takes it. Check the big screen.' }));
  g.onAdvance = null;
}

/* ================= TRIVIA DOOM MANOR ================= */
function freshTriviaDeck(){
  return shuffle(TRIVIA).map(t => { const idx = shuffle([0,1,2,3]); return { q:t.q, o:idx.map(i=>t.o[i]), c:idx.indexOf(t.c) }; });
}
function startDoom(room){
  const g = room.game = { type:'doom', deck:freshTriviaDeck(), qnum:0, maxQ:7, scores:{}, alive:new Set(room.players.map((_,i)=>i)) };
  room.players.forEach(p => g.scores[p.name] = 0);
  toHost(room, { screen:'info', game:'doom', title:'Trivia Doom Manor', lines:[
    'Answer trivia on your phone. Correct = +100 and safety.',
    'Wrong while alive? You\u2019re sent to the Killing Floor — a deadly minigame.',
    'Die and you become a ghost. Ghosts keep answering and scoring.',
    'Survive '+g.maxQ+' rooms, then race the Final Escape.'],
    btn:'Enter the manor' });
  allPlayers(room, { screen:'wait', msg:'The manor doors creak open\u2026' });
  g.onAdvance = () => doomQuestion(room);
}
function doomQuestion(room){
  const g = room.game;
  if (g.qnum >= g.maxQ || g.alive.size <= 1) return doomFinal(room);
  g.q = g.deck.pop(); g.qnum++;
  g.phase = 'trivia';
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, pid => ({ screen:'choice', title: g.alive.has(pid) ? 'Room '+g.qnum : '\uD83D\uDC7B Room '+g.qnum+' (ghost)',
    prompt:g.q.q, options:g.q.o.map((o,i)=>({id:i, label:o, k:'ABCD'[i]})) }));
  collectHost(room, g, 'Room '+g.qnum+' of '+g.maxQ+' · '+g.alive.size+' alive, '+(room.players.length-g.alive.size)+' haunting', g.q.q);
  g.onAdvance = null;
}
function doomAnswer(room, pid, id){
  const g = room.game;
  if (g.phase !== 'trivia' || g.got.has(pid)) return;
  g.got.set(pid, Number(id));
  toPlayer(room, pid, { screen:'wait', msg:'Answer locked. Pray.' });
  collectHost(room, g, 'Room '+g.qnum+' of '+g.maxQ+' · '+g.alive.size+' alive, '+(room.players.length-g.alive.size)+' haunting', g.q.q);
  if (collectDone(g)) doomReveal(room);
}
function doomReveal(room){
  const g = room.game;
  g.doomed = [];
  const rows = room.players.map((p,i) => {
    const right = g.got.get(i) === g.q.c;
    const ghost = !g.alive.has(i);
    if (right) g.scores[p.name] += 100;
    if (!right && !ghost) g.doomed.push(i);
    return { tag: p.name + (ghost?' \uD83D\uDC7B':''), big:'', meta: right ? '\u2705 +100' : (ghost ? '\u274C wrong' : '\uD83D\uDC80 to the Killing Floor'), win: right };
  });
  g.phase = 'reveal';
  toHost(room, { screen:'reveal', game:'doom', title:'\u2714 '+g.q.o[g.q.c], prompt:g.q.q, rows, scores:scoreRows(g.scores),
    btn: g.doomed.length ? 'To the Killing Floor ('+g.doomed.length+')' : 'Next room' });
  g.onAdvance = () => killFloor(room, 0);
}
const KF_GAMES = ['doors','wires','math'];
function killFloor(room, k){
  const g = room.game;
  if (k >= g.doomed.length) return doomQuestion(room);
  const pi = g.doomed[k];
  g.phase = 'kf'; g.kf = { k, pi, game: KF_GAMES[Math.floor(Math.random()*KF_GAMES.length)] };
  const name = room.players[pi].name;
  allPlayers(room, pid => pid===pi ? null : { screen:'wait', msg:'\uD83D\uDC80 '+name+' is on the Killing Floor\u2026' });
  if (g.kf.game === 'doors'){
    g.kf.deadly = Math.floor(Math.random()*4);
    toPlayer(room, pi, { screen:'choice', title:'\u2620\uFE0F The Four Doors', prompt:'Three doors lead back upstairs. One does not. Pick.',
      options:[0,1,2,3].map(i=>({id:i, label:'\uD83D\uDEAA Door '+(i+1)})) });
    toHost(room, { screen:'suspense', game:'doom', emoji:'\uD83D\uDEAA', title:name+' faces The Four Doors', sub:'One of them is very wrong. Choosing on their phone\u2026' });
  } else if (g.kf.game === 'wires'){
    g.kf.deadly = Math.floor(Math.random()*3);
    toPlayer(room, pi, { screen:'choice', title:'\u2620\uFE0F Cut the Wire', prompt:'Something is ticking. Two wires disarm it. One does not.',
      options:[{id:0,label:'\uD83D\uDD34 Red wire'},{id:1,label:'\uD83D\uDD35 Blue wire'},{id:2,label:'\uD83D\uDFE1 Yellow wire'}] });
    toHost(room, { screen:'suspense', game:'doom', emoji:'\uD83E\uDDE8', title:name+' must cut a wire', sub:'Tick. Tick. Tick.' });
  } else {
    const a=2+Math.floor(Math.random()*9), b=2+Math.floor(Math.random()*9), c=2+Math.floor(Math.random()*9);
    const ans = a+b*c;
    let opts = [...new Set([ans, ans+b, ans-c, ans+a+1])];
    while (opts.length<4) opts.push(ans+opts.length*3+1);
    g.kf.ans = ans;
    toPlayer(room, pi, { screen:'choice', title:'\u2620\uFE0F Math or Die', prompt:a+' + '+b+' \u00D7 '+c+' = ?', timer:10,
      options:shuffle(opts).map(v=>({id:v, label:String(v)})) });
    toHost(room, { screen:'suspense', game:'doom', emoji:'\u23F1\uFE0F', title:name+' — Math or Die', sub:'10 seconds. Order of operations. No pressure.' });
    g.kf.timer = setTimeout(()=>{ if (g.phase==='kf' && g.kf && g.kf.pi===pi && !g.kf.resolved) kfResolve(room, true, 'Time ran out. The manor does not wait.'); }, 12000);
  }
}
function doomKfPick(room, pid, id){
  const g = room.game;
  if (g.phase !== 'kf' || !g.kf || g.kf.pi !== pid || g.kf.resolved) return;
  let died, how;
  if (g.kf.game === 'doors'){ died = Number(id)===g.kf.deadly; how = died ? 'The door creaked open\u2026 wrong door.' : 'The door led back upstairs.'; }
  else if (g.kf.game === 'wires'){ died = Number(id)===g.kf.deadly; how = died ? 'Snip. Wrong wire.' : 'Snip. The ticking stops.'; }
  else { died = Number(id)!==g.kf.ans; how = died ? 'Wrong. PEMDAS claims another victim.' : 'Correct. PEMDAS saves lives.'; }
  kfResolve(room, died, how);
}
function kfResolve(room, died, how){
  const g = room.game;
  if (g.kf.timer) clearTimeout(g.kf.timer);
  g.kf.resolved = true;
  const pi = g.kf.pi, name = room.players[pi].name;
  if (died) g.alive.delete(pi);
  g.phase = 'kfReveal';
  toPlayer(room, pi, { screen:'wait', msg: died ? '\u2620\uFE0F You died. You now haunt the manor — keep answering for points.' : '\uD83D\uDE2E\u200D\uD83D\uDCA8 You survived. Back upstairs.' });
  toHost(room, { screen:'reveal', game:'doom', title: died ? name+' is dead' : name+' survives',
    rows:[{ tag: died ? '\u2620\uFE0F' : '\uD83D\uDE2E\u200D\uD83D\uDCA8', big: how, meta: died ? name+' now haunts the manor as a ghost.' : '', win: !died }],
    btn:'Continue' });
  g.onAdvance = () => killFloor(room, g.kf.k+1);
}
function doomFinal(room){
  const g = room.game;
  const alive = [...g.alive];
  if (alive.length === 0){
    const winner = scoreRows(g.scores)[0].name;
    g.phase = 'final';
    toHost(room, { screen:'final', game:'doom', title:'\uD83D\uDC7B '+winner+' rules the manor', sub:'No one escaped. The richest ghost claims the throne.', scores:scoreRows(g.scores) });
    allPlayers(room, { screen:'wait', msg:'Everyone died. '+winner+' is the new Ghost Monarch.' });
    return;
  }
  g.escape = {}; alive.forEach(i => g.escape[i] = 0);
  g.escQueue = alive; g.escIdx = 0; g.escQ = 0;
  toHost(room, { screen:'info', game:'doom', title:'The Final Escape', lines:[
    names(room, alive).join(', ') + ' made it to the front door.',
    'Each survivor faces 3 rapid questions on their phone.',
    'Most correct escapes with the win. Ties go to total score.'],
    btn:'Run for it' });
  g.onAdvance = () => doomEscapeQ(room);
}
function doomEscapeQ(room){
  const g = room.game;
  if (g.escIdx >= g.escQueue.length) return doomWinner(room);
  if (g.escQ >= 3){ g.escIdx++; g.escQ = 0; return doomEscapeQ(room); }
  if (g.deck.length === 0) g.deck = freshTriviaDeck();
  const pi = g.escQueue[g.escIdx], name = room.players[pi].name;
  g.phase = 'escape';
  g.q = g.deck.pop();
  allPlayers(room, pid => pid===pi ? null : { screen:'wait', msg:'\uD83C\uDFC3 '+name+' is escaping\u2026' });
  toPlayer(room, pi, { screen:'choice', title:'ESCAPE \u00B7 '+(g.escQ+1)+' of 3', prompt:g.q.q,
    options:g.q.o.map((o,i)=>({id:i, label:o, k:'ABCD'[i]})) });
  toHost(room, { screen:'suspense', game:'doom', emoji:'\uD83C\uDFC3', title:name+' is escaping', sub:'Question '+(g.escQ+1)+' of 3 \u00B7 '+g.escape[pi]+' correct so far' });
  g.onAdvance = null;
}
function doomEscapeAnswer(room, pid, id){
  const g = room.game;
  if (g.phase !== 'escape' || g.escQueue[g.escIdx] !== pid) return;
  if (Number(id) === g.q.c){ g.escape[pid]++; g.scores[room.players[pid].name] += 200; }
  g.escQ++;
  doomEscapeQ(room);
}
function doomWinner(room){
  const g = room.game;
  const ranked = [...g.escQueue].sort((a,b)=>(g.escape[b]-g.escape[a]) || (g.scores[room.players[b].name]-g.scores[room.players[a].name]));
  const w = room.players[ranked[0]].name;
  g.phase = 'final';
  toHost(room, { screen:'final', game:'doom', title:'\uD83C\uDF05 '+w+' escapes!', sub:g.escape[ranked[0]]+'/3 on the final sprint.', scores:scoreRows(g.scores) });
  allPlayers(room, pid => ({ screen:'wait', msg: room.players[pid].name===w ? '\uD83C\uDF05 You escaped the manor!' : w+' made it out. You\u2026 did not win.' }));
}

/* ================= FIB FINDER ================= */
function startFib(room){
  const g = room.game = { type:'fib', facts:shuffle(FIB_FACTS).slice(0,5), fIdx:0, scores:{} };
  room.players.forEach(p => g.scores[p.name] = 0);
  toHost(room, { screen:'info', game:'fib', title:'Fib Finder', lines:[
    'A bizarre TRUE fact appears with a blank.',
    'Everyone secretly writes a convincing fake answer on their phone.',
    'All the fakes get shuffled in with the truth. Pick what\u2019s real.',
    'Find the truth: +1000. Every friend fooled by your lie: +500.'],
    btn:'Start lying' });
  allPlayers(room, { screen:'wait', msg:'Fib Finder is starting. Warm up your poker face.' });
  g.onAdvance = () => fibFact(room);
}
function fibFact(room){
  const g = room.game;
  if (g.fIdx >= g.facts.length) return fibEnd(room);
  g.fact = g.facts[g.fIdx];
  g.lies = {};
  g.phase = 'lie';
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, { screen:'text2', title:'Fact '+(g.fIdx+1)+' of '+g.facts.length+' \u00B7 write a LIE', items:[g.fact.f], max:40, placeholder:'Fill the blank with a believable fake\u2026' });
  collectHost(room, g, 'Fact '+(g.fIdx+1)+' of '+g.facts.length+' \u00B7 lies being written', g.fact.f);
  g.onAdvance = null;
}
function fibLie(room, pid, answers){
  const g = room.game;
  if (g.phase !== 'lie' || g.got.has(pid)) return;
  const v = clip(answers && answers[0], 40);
  const lv = v.toLowerCase();
  const resend = warn => toPlayer(room, pid, { screen:'text2', title:'Write a LIE', items:[g.fact.f], max:40, warn, placeholder:'Try again\u2026' });
  if (!v) return resend('You need to write something.');
  if (lv === g.fact.t.toLowerCase()) return resend('Whoa — that IS the truth. Nice instinct. Now write a lie.');
  if (Object.values(g.lies).some(l => l.toLowerCase() === lv)) return resend('Someone already wrote that exact lie. Get more creative.');
  g.lies[pid] = v;
  g.got.set(pid, true);
  toPlayer(room, pid, { screen:'wait', msg:'Lie submitted. Look trustworthy.' });
  collectHost(room, g, 'Fact '+(g.fIdx+1)+' of '+g.facts.length+' \u00B7 lies being written', g.fact.f);
  if (collectDone(g)) fibPick(room);
}
function fibForceLies(room){
  const g = room.game;
  g.expect.filter(pid=>!g.got.has(pid)).forEach(pid => {
    let filler = 'mystery'; let n = 2;
    while (Object.values(g.lies).some(l=>l.toLowerCase()===filler) || filler===g.fact.t.toLowerCase()) filler = 'mystery '+(n++);
    g.lies[pid] = filler; g.got.set(pid, true);
    toPlayer(room, pid, { screen:'wait', msg:'Time\u2019s up — a lie was submitted for you.' });
  });
  if (collectDone(g)) fibPick(room);
}
function fibPick(room){
  const g = room.game;
  g.phase = 'pick';
  g.options = shuffle([ { text:g.fact.t, owner:-1 }, ...Object.entries(g.lies).map(([pid,text])=>({text, owner:Number(pid)})) ]);
  g.picks = {};
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, pid => ({ screen:'choice', title:'Find the TRUTH', prompt:g.fact.f,
    options: g.options.map((o,i)=>({id:i, label:o.text})).filter((_,i)=>g.options[i].owner!==pid) }));
  collectHost(room, g, 'Which one is real? Everyone is choosing\u2026', g.fact.f);
}
function fibCastPick(room, pid, id){
  const g = room.game;
  if (g.phase !== 'pick' || g.got.has(pid)) return;
  const i = Number(id);
  if (!g.options[i] || g.options[i].owner === pid) return;
  g.picks[pid] = i;
  g.got.set(pid, true);
  toPlayer(room, pid, { screen:'wait', msg:'Choice locked. Truth incoming\u2026' });
  collectHost(room, g, 'Which one is real? Everyone is choosing\u2026', g.fact.f);
  if (collectDone(g)) fibReveal(room);
}
function fibReveal(room){
  const g = room.game;
  const rows = g.options.map((o,i) => {
    const pickers = Object.entries(g.picks).filter(([,v])=>v===i).map(([k])=>Number(k));
    const isTruth = o.owner === -1;
    if (isTruth) pickers.forEach(p => g.scores[room.players[p].name] += 1000);
    else g.scores[room.players[o.owner].name] += pickers.length*500;
    return { tag: isTruth ? '\u2714 THE TRUTH' : 'Lie by '+room.players[o.owner].name+(pickers.length?' \u00B7 +'+pickers.length*500:''),
      big:o.text, meta: pickers.length ? 'Picked by '+names(room,pickers).join(', ')+(isTruth?' (+1000 each)':' \u2014 fooled!') : 'Nobody picked this', win:isTruth };
  });
  g.fIdx++;
  g.phase = 'reveal';
  toHost(room, { screen:'reveal', game:'fib', title:'The reveal', prompt:g.fact.f, rows, scores:scoreRows(g.scores),
    btn: g.fIdx < g.facts.length ? 'Next fact' : 'Final results' });
  allPlayers(room, { screen:'wait', msg:'Check the big screen for the damage.' });
  g.onAdvance = () => g.fIdx < g.facts.length ? fibFact(room) : fibEnd(room);
}
function fibEnd(room){
  const g = room.game;
  const winner = scoreRows(g.scores)[0].name;
  g.phase = 'final';
  toHost(room, { screen:'final', game:'fib', title:winner+' wins Fib Finder!', sub:'The most dangerous liar in the group.', scores:scoreRows(g.scores) });
  allPlayers(room, pid => ({ screen:'wait', msg: room.players[pid].name===winner ? '\uD83C\uDFC6 Certified liar. You win!' : winner+' out-lied everyone.' }));
}

/* ================= HERD INSTINCT ================= */
function startHerd(room){
  const g = room.game = { type:'herd', deck:shuffle(HERD_QS).slice(0,7), rIdx:0, scores:{} };
  room.players.forEach(p => g.scores[p.name] = 0);
  toHost(room, { screen:'info', game:'herd', title:'Herd Instinct', lines:[
    'Your opinion doesn\u2019t matter. Pick what MOST of the group will pick.',
    'Match the majority: +500. Whole herd together: +750 each.',
    'Even split: nobody scores.',
    'Final round is the BLACK SHEEP round — match the MINORITY for +1000.'],
    btn:'Join the herd' });
  allPlayers(room, { screen:'wait', msg:'Herd Instinct is starting. Think like the group.' });
  g.onAdvance = () => herdRound(room);
}
function herdRound(room){
  const g = room.game;
  if (g.rIdx >= g.deck.length) return herdEnd(room);
  g.q = g.deck[g.rIdx];
  g.black = g.rIdx === g.deck.length-1;
  g.phase = 'pick';
  startCollect(room, g, room.players.map((_,i)=>i));
  allPlayers(room, { screen:'choice', title: g.black ? '\uD83D\uDC11 BLACK SHEEP \u00B7 pick the MINORITY' : 'Round '+(g.rIdx+1)+' \u00B7 pick the MAJORITY',
    options:[{id:'a', label:g.q.a, k:'A'},{id:'b', label:g.q.b, k:'B'}] });
  collectHost(room, g, (g.black?'\uD83D\uDC11 BLACK SHEEP round \u00B7 match the minority':'Round '+(g.rIdx+1)+' of '+g.deck.length+' \u00B7 match the majority'), g.q.a+'  \u2014 or \u2014  '+g.q.b);
}
function herdPick(room, pid, id){
  const g = room.game;
  if (g.phase !== 'pick' || g.got.has(pid)) return;
  if (id !== 'a' && id !== 'b') return;
  g.got.set(pid, id);
  toPlayer(room, pid, { screen:'wait', msg:'Locked in. Are you with the herd?' });
  collectHost(room, g, (g.black?'\uD83D\uDC11 BLACK SHEEP round \u00B7 match the minority':'Round '+(g.rIdx+1)+' of '+g.deck.length+' \u00B7 match the majority'), g.q.a+'  \u2014 or \u2014  '+g.q.b);
  if (collectDone(g)) herdReveal(room);
}
function herdReveal(room){
  const g = room.game;
  const aP = [...g.got.entries()].filter(([,v])=>v==='a').map(([k])=>k);
  const bP = [...g.got.entries()].filter(([,v])=>v==='b').map(([k])=>k);
  const n = aP.length + bP.length;
  let verdict;
  if (aP.length === bP.length) verdict = 'THE HERD SPLIT \u2014 nobody scores';
  else {
    const majIsA = aP.length > bP.length;
    if (g.black){
      const sheep = majIsA ? bP : aP;
      sheep.forEach(i => g.scores[room.players[i].name] += 1000);
      verdict = sheep.length ? '\uD83D\uDC11 Black sheep: '+names(room,sheep).join(', ')+' broke from the herd (+1000)' : 'Nobody dared \u2014 no points';
    } else {
      const winners = majIsA ? aP : bP;
      const full = winners.length === room.players.length;
      const pts = full ? 750 : 500;
      winners.forEach(i => g.scores[room.players[i].name] += pts);
      verdict = full ? 'FULL HERD! Everyone together (+750 each)' : 'Majority: '+names(room,winners).join(', ')+' (+'+pts+' each)';
    }
  }
  g.rIdx++;
  g.phase = 'reveal';
  toHost(room, { screen:'reveal', game:'herd', title:'The herd has spoken', prompt:g.q.a+' vs '+g.q.b,
    split:{ a:aP.length, b:bP.length, aLabel:g.q.a, bLabel:g.q.b },
    rows:[
      { tag:'Team A \u00B7 '+g.q.a, big:'', meta: aP.length ? names(room,aP).join(', ') : 'nobody', win:false },
      { tag:'Team B \u00B7 '+g.q.b, big:'', meta: bP.length ? names(room,bP).join(', ') : 'nobody', win:false },
      { tag:'', big:verdict, meta:'', win:true }
    ], scores:scoreRows(g.scores),
    btn: g.rIdx < g.deck.length ? (g.rIdx === g.deck.length-1 ? '\uD83D\uDC11 Black Sheep round' : 'Next round') : 'Final results' });
  allPlayers(room, { screen:'wait', msg:'Check the big screen.' });
  g.onAdvance = () => herdRound(room);
}
function herdEnd(room){
  const g = room.game;
  const winner = scoreRows(g.scores)[0].name;
  g.phase = 'final';
  toHost(room, { screen:'final', game:'herd', title:winner+' wins Herd Instinct!', sub:'Certified mind-reader. They know exactly how predictable you all are.', scores:scoreRows(g.scores) });
  allPlayers(room, pid => ({ screen:'wait', msg: room.players[pid].name===winner ? '\uD83D\uDC11 You ARE the herd. Winner!' : winner+' read your mind. Repeatedly.' }));
}

/* ================= ROUTER: actions -> game handlers ================= */
const STARTERS = { quip:startQuip, doom:startDoom, fib:startFib, herd:startHerd };
function handlePlayerAction(room, pid, data){
  const g = room.game;
  if (!g || !data) return;
  const t = data.type;
  if (g.type === 'quip'){
    if (t === 'text2') g.phase === 'finalAnswer' ? quipFinalAnswer(room, pid, data.answers) : quipAnswer(room, pid, data.answers);
    else if (t === 'choice') quipCastVote(room, pid, data.id);
    else if (t === 'pick2') quipFinalCast(room, pid, data.ids);
  } else if (g.type === 'doom'){
    if (t === 'choice'){
      if (g.phase === 'trivia') doomAnswer(room, pid, data.id);
      else if (g.phase === 'kf') doomKfPick(room, pid, data.id);
      else if (g.phase === 'escape') doomEscapeAnswer(room, pid, data.id);
    }
  } else if (g.type === 'fib'){
    if (t === 'text2') fibLie(room, pid, data.answers);
    else if (t === 'choice') fibCastPick(room, pid, data.id);
  } else if (g.type === 'herd'){
    if (t === 'choice') herdPick(room, pid, data.id);
  }
}
function handleForce(room){
  const g = room.game;
  if (!g) return;
  if (g.type === 'quip'){
    if (g.phase === 'answer') quipForceAnswers(room);
    else if (g.phase === 'vote'){ g.expect.filter(p=>!g.got.has(p)).forEach(p=>g.got.set(p,'x')); quipRevealMatch(room); }
    else if (g.phase === 'finalAnswer') g.expect.filter(p=>!g.got.has(p)).forEach(p=>quipFinalAnswer(room,p,[]));
    else if (g.phase === 'finalVote'){ g.expect.filter(p=>!g.got.has(p)).forEach(p=>g.got.set(p,[])); quipEnd(room); }
  } else if (g.type === 'doom'){
    if (g.phase === 'trivia'){ g.expect.filter(p=>!g.got.has(p)).forEach(p=>g.got.set(p,-1)); doomReveal(room); }
    else if (g.phase === 'kf' && g.kf && !g.kf.resolved) kfResolve(room, true, 'They froze. The manor claimed them.');
    else if (g.phase === 'escape'){ g.escQ++; doomEscapeQ(room); }
  } else if (g.type === 'fib'){
    if (g.phase === 'lie') fibForceLies(room);
    else if (g.phase === 'pick'){ g.expect.filter(p=>!g.got.has(p)).forEach(p=>g.got.set(p,true)); fibReveal(room); }
  } else if (g.type === 'herd'){
    if (g.phase === 'pick'){ g.expect.filter(p=>!g.got.has(p)).forEach(p=>g.got.set(p,'x')); g.got=new Map([...g.got].filter(([,v])=>v==='a'||v==='b')); herdReveal(room); }
  }
}

/* ================= SOCKETS ================= */
io.on('connection', socket => {
  socket.data = {};

  socket.on('host:create', (_, cb) => {
    const code = makeCode();
    const room = { code, hostSid:socket.id, players:[], game:null, hostView:null, at:Date.now() };
    rooms.set(code, room);
    socket.data.role = 'host'; socket.data.code = code;
    lobbyView(room);
    if (cb) cb({ ok:true, code });
  });

  socket.on('host:reclaim', (data, cb) => {
    const room = rooms.get(String(data && data.code || '').toUpperCase());
    if (!room) return cb && cb({ ok:false, err:'Room not found (it may have expired).' });
    room.hostSid = socket.id; touch(room);
    socket.data.role = 'host'; socket.data.code = room.code;
    socket.emit('view', room.hostView);
    if (cb) cb({ ok:true, code:room.code });
  });

  socket.on('player:join', (data, cb) => {
    const code = String(data && data.code || '').toUpperCase().trim();
    const name = clip(data && data.name, 14);
    const room = rooms.get(code);
    if (!room) return cb && cb({ ok:false, err:'Room not found. Check the code on the big screen.' });
    if (!name) return cb && cb({ ok:false, err:'Enter a name.' });
    const existing = room.players.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
    if (existing >= 0){
      // Reconnect: reclaim the seat and resend their current view
      room.players[existing].sid = socket.id;
      socket.data.role = 'player'; socket.data.code = code; socket.data.pid = existing;
      touch(room);
      socket.emit('view', room.players[existing].view || { screen:'wait', msg:'Reconnected. Waiting\u2026' });
      if (!room.game) lobbyView(room);
      return cb && cb({ ok:true, name:room.players[existing].name, rejoined:true });
    }
    if (room.game) return cb && cb({ ok:false, err:'Game in progress — you can join when they\u2019re back in the lobby.' });
    if (room.players.length >= 8) return cb && cb({ ok:false, err:'Room is full (8 max).' });
    room.players.push({ name, sid:socket.id, view:null });
    socket.data.role = 'player'; socket.data.code = code; socket.data.pid = room.players.length-1;
    touch(room);
    lobbyView(room);
    if (cb) cb({ ok:true, name });
  });

  socket.on('host:action', data => {
    const room = rooms.get(socket.data.code);
    if (!room || room.hostSid !== socket.id || !data) return;
    touch(room);
    if (data.type === 'start' && STARTERS[data.game]){
      if (room.players.length < 3) return;
      if (room.game && room.game.kf && room.game.kf.timer) clearTimeout(room.game.kf.timer);
      STARTERS[data.game](room);
    } else if (data.type === 'advance'){
      const g = room.game;
      if (g && g.onAdvance){ const fn = g.onAdvance; g.onAdvance = null; fn(); }
    } else if (data.type === 'force'){
      handleForce(room);
    } else if (data.type === 'toLobby'){
      if (room.game && room.game.kf && room.game.kf.timer) clearTimeout(room.game.kf.timer);
      room.game = null;
      lobbyView(room);
    }
  });

  socket.on('player:action', data => {
    const room = rooms.get(socket.data.code);
    if (!room || socket.data.role !== 'player') return;
    const pid = socket.data.pid;
    if (room.players[pid] && room.players[pid].sid === socket.id){
      touch(room);
      handlePlayerAction(room, pid, data);
    }
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.data.code);
    if (!room) return;
    if (socket.data.role === 'host' && room.hostSid === socket.id) room.hostSid = null;
    if (socket.data.role === 'player'){
      const p = room.players[socket.data.pid];
      if (p && p.sid === socket.id){ p.sid = null; if (!room.game) lobbyView(room); }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => console.log('Party Pack Live on :' + PORT));
