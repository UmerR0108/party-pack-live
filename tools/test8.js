// End-to-end test: boots the real server, connects 1 host + 4 player sockets,
// and plays complete games of all four titles with bot logic.
const { spawn } = require('child_process');
const path = require('path');
const PORT = 3111;
const URL = 'http://localhost:' + PORT;

const srv = spawn('node', [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT }, stdio: ['ignore','pipe','pipe'] });
srv.stderr.on('data', d => console.error('[server-err]', d.toString()));

const io = require('socket.io-client');
const NAMES = ['Umer','Daniel','Armand','Hargun','Anthony','Chase','Brandon','Zayd'];
const GAMES = ['quip','doom','fib','herd'];
let gi = 0, finished = [];
let lieCounter = 0;

function fail(msg){ console.error('FAIL:', msg); srv.kill(); process.exit(1); }
const killswitch = setTimeout(()=>fail('test timed out after 90s'), 90000);

setTimeout(() => {
  const host = io(URL);
  let started = false;
  host.on('connect', () => {
    host.emit('host:create', {}, res => {
      if (!res.ok) return fail('host:create failed');
      const code = res.code;
      console.log('room created:', code);
      // connect players
      NAMES.forEach((name, i) => {
        const p = io(URL);
        p.on('connect', () => {
          p.emit('player:join', { code, name }, r => { if (!r.ok) fail('join failed for '+name+': '+r.err); });
        });
        p.on('view', v => {
          if (!v) return;
          setTimeout(() => botPlayer(p, i, v), 5 + Math.random()*20);
        });
      });
    });
  });
  host.on('view', v => {
    if (!v) return;
    setTimeout(() => botHost(host, v), 10);
  });

  function botHost(host, v){
    if (v.screen === 'lobby'){
      if (v.players.length === 8 && gi < GAMES.length && !started){
        started = true;
        console.log('--- starting', GAMES[gi], '---');
        host.emit('host:action', { type:'start', game:GAMES[gi] });
      }
    }
    else if (v.screen === 'info') host.emit('host:action', { type:'advance' });
    else if (v.screen === 'reveal' && v.btn) host.emit('host:action', { type:'advance' });
    else if (v.screen === 'final'){
      if (finished[gi] !== v.game){
        finished[gi] = v.game;
        console.log('COMPLETE:', v.game, '| winner line:', v.title, '| scores:', v.scores.map(s=>s.name+':'+s.pts).join(' '));
        gi++; started = false;
        host.emit('host:action', { type:'toLobby' });
      }
    }
    // collect / faceoff / suspense: players drive these
  }

  function botPlayer(p, i, v){
    if (v.screen === 'text2'){
      // For fib lies: must be unique and not the truth. name+counter is safe.
      const answers = v.items.map((_, k) => NAMES[i] + ' says ' + (++lieCounter) + (k? ' again':''));
      p.emit('player:action', { type:'text2', answers });
    }
    else if (v.screen === 'choice'){
      const opts = v.options;
      let pick;
      if (opts.length === 2 && opts[0].id === 'a'){
        // quip vote or herd: players 0-2 pick a, player 3 picks b (gives majority + a black-sheep candidate)
        pick = i === 3 ? 'b' : 'a';
      } else {
        pick = opts[Math.floor(Math.random()*opts.length)].id;
      }
      p.emit('player:action', { type:'choice', id: pick });
    }
    else if (v.screen === 'pick2'){
      const need = Math.min(2, v.options.length);
      p.emit('player:action', { type:'pick2', ids: v.options.slice(0, need).map(o=>o.id) });
    }
  }
}, 900);

// success check
const poll = setInterval(() => {
  if (gi >= GAMES.length){
    clearInterval(poll); clearTimeout(killswitch);
    console.log('ALL 4 GAMES COMPLETED END-TO-END OVER REAL SOCKETS ✅');
    srv.kill(); process.exit(0);
  }
}, 300);
