const { spawn } = require('child_process');
const path = require('path');
const PORT = 3112;
const URL = 'http://localhost:' + PORT;
const srv = spawn('node', [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT }, stdio: ['ignore','pipe','pipe'] });
srv.stderr.on('data', d => console.error('[server-err]', d.toString()));
const io = require('socket.io-client');
function fail(m){ console.error('FAIL:', m); srv.kill(); process.exit(1); }
const killswitch = setTimeout(()=>fail('timeout'), 45000);
const results = [];

setTimeout(() => {
  const host = io(URL);
  host.on('connect', () => host.emit('host:create', {}, res => {
    const code = res.code;
    const players = [];
    let joined = 0;
    ['Umer','Daniel','Armand'].forEach((name) => {
      const p = io(URL); players.push({ sock:p, name, lastView:null });
      p.on('connect', () => p.emit('player:join', { code, name }, r => { if(!r.ok) fail('join '+name); if(++joined===3) begin(); }));
    });
    players.forEach(pl => pl.sock.on('view', v => { if (v) pl.lastView = v; }));

    let hostView = null;
    host.on('view', v => { if (v) hostView = v; });

    function begin(){
      setTimeout(() => {
        // Start Herd (choice-based, easy to freeze)
        host.emit('host:action', { type:'start', game:'herd' });
        setTimeout(() => {
          host.emit('host:action', { type:'advance' }); // past info
          setTimeout(step1, 400);
        }, 300);
      }, 300);
    }

    function step1(){
      // TEST 1: mid-game join is rejected
      const late = io(URL);
      late.on('connect', () => late.emit('player:join', { code, name:'Chase' }, r => {
        results.push(['mid-game join rejected', r.ok === false && /in progress/.test(r.err)]);
        late.close();
        step2();
      }));
    }

    function step2(){
      // TEST 2: two players answer, one goes silent -> host forces -> reveal happens
      players[0].sock.emit('player:action', { type:'choice', id:'a' });
      players[1].sock.emit('player:action', { type:'choice', id:'a' });
      setTimeout(() => {
        const waitingShown = hostView && hostView.screen==='collect' && hostView.waiting.length===1 && hostView.waiting[0]==='Armand';
        results.push(['host shows the one straggler', !!waitingShown]);
        host.emit('host:action', { type:'force' });
        setTimeout(() => {
          results.push(['force advances to reveal', hostView && hostView.screen==='reveal']);
          results.push(['majority scored despite straggler', hostView.scores.find(s=>s.name==='Umer').pts === 500]);
          step3();
        }, 300);
      }, 300);
    }

    function step3(){
      // TEST 3: reconnection mid-game — Daniel's phone "dies" and rejoins, gets current view back
      host.emit('host:action', { type:'advance' }); // next herd round -> everyone gets a choice view
      setTimeout(() => {
        const before = players[1].lastView;
        results.push(['round 2 choice view delivered', before && before.screen==='choice']);
        players[1].sock.close(); // phone dies
        setTimeout(() => {
          const p2 = io(URL);
          let got = null;
          p2.on('view', v => { if (v) got = v; });
          p2.on('connect', () => p2.emit('player:join', { code, name:'daniel' }, r => { // case-insensitive rejoin
            results.push(['rejoin accepted as reconnect', r.ok === true && r.rejoined === true && r.name === 'Daniel']);
            setTimeout(() => {
              results.push(['rejoined phone got current choice view back', got && got.screen==='choice' && got.options.length===2]);
              // rejoined socket can still act
              p2.emit('player:action', { type:'choice', id:'b' });
              players[0].sock.emit('player:action', { type:'choice', id:'a' });
              players[2].sock.emit('player:action', { type:'choice', id:'a' });
              setTimeout(() => {
                results.push(['reconnected player\u2019s vote counted', hostView.screen==='reveal' && hostView.split.b===1 && hostView.split.a===2]);
                finish();
              }, 300);
            }, 300);
          }));
        }, 200);
      }, 400);
    }

    function finish(){
      let pass = true;
      for (const [name, ok] of results){ console.log((ok?'✅':'❌'), name); if(!ok) pass=false; }
      clearTimeout(killswitch); srv.kill();
      console.log(pass ? 'ALL EDGE CASES PASS' : 'EDGE CASE FAILURES');
      process.exit(pass?0:1);
    }
  }));
}, 900);
