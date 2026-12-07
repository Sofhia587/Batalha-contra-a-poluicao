'use strict';
/* Trilha sonora e efeitos: tudo é sintetizado pelo navegador (Web Audio), sem arquivos de áudio */
(()=>{
const AU={c:null,on:true,want:'menu',cur:null,tr:null,tick:0,bird:0,amb:[]};
try{AU.on=localStorage.getItem('mudo')!=='1'}catch(_){}
const mf=m=>440*Math.pow(2,(m-69)/12),L=s=>[...s].map(c=>c==='.'?null:parseInt(c,36));
// cada faixa: b = andamento, r = nota base, ch = acordes [deslocamento, 1 se menor], l = melodia (32 passos)
const TR={
 menu:{b:92,r:60,ch:[[0,0],[9,1],[5,0],[7,0]],l:L('c.g.j.g.l.j.g.e.h.g.e.c.e.g.j.o.'),arp:1,bass:1,lw:'triangle'},
 city:{b:84,r:57,ch:[[0,1],[8,0],[5,1],[7,0]],l:L('c.....f.h...f.c.a.....c.j...h.f.'),bass:1,bw:'sawtooth',lw:'sawtooth',dr:1},
 river:{b:76,r:62,ch:[[0,0],[7,0],[9,1],[5,0]],l:L('g.j.l.j.j.l.o.l.l.j.g.e.c.e.g.e.'),arp:1,lw:'sine'},
 forest:{b:84,r:65,ch:[[0,0],[5,0],[7,0],[9,1]],l:L('c.e.g.e.h.g.e.c.j.g.e.g.l.j.g.e.'),arp:1,bass:1,lw:'triangle',dr:2},
 boss:{b:132,r:52,ch:[[0,1],[0,1],[8,0],[7,0]],l:L('c.f.h.j.m.j.h.f.c.f.h.f.j.m.o.m.'),bass:2,bw:'sawtooth',lw:'sawtooth',dr:3},
 win:{b:112,r:60,ch:[[0,0],[5,0],[7,0],[0,0]],l:L('g.j.o.j.l.j.g.e.h.l.o.l.j.o.q.o.'),arp:1,bass:1,lw:'square'},
 quiz:{b:100,r:67,ch:[[0,0],[5,0],[0,0],[7,0]],l:L('g.j.l.j.o.l.j.g.g.j.l.o.l.j.g.e.'),arp:1,bass:1,lw:'triangle'}};
function note(m,t,d,type,v,a=.01){const c=AU.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=mf(m);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AU.mg);o.start(t);o.stop(t+d+.05)}
function tone(f0,f1,d,type,v,dl=0,dest){const c=AU.c,t=c.currentTime+dl,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||AU.sg);o.start(t);o.stop(t+d+.05)}
function nz(d,f0,f1,v,dl=0,dest,type='bandpass'){const c=AU.c,t=c.currentTime+dl,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.nb;fl.type=type;fl.Q.value=1;
  fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(fl);fl.connect(g);g.connect(dest||AU.sg);s.start(t);s.stop(t+d+.05)}
function sched(T,i,t){
  const dl=Math.max(0,t-AU.c.currentTime),st=60/T.b/2,s=i&7,[ro,q]=T.ch[(i>>3)%4],tri=q?[0,3,7]:[0,4,7],R=T.r+ro;
  if(s===0)tri.forEach(o=>note(R+o+12,t,st*7.6,'sine',.05,.25));                              // pad
  if(T.bass===1&&s%4===0)note(R-12+(s?7:0),t,st*3.6,T.bw||'triangle',.16);                     // baixo
  if(T.bass===2)note(R-12+(s===6?7:0),t,st*.9,T.bw,.13);
  if(T.arp)note(R+tri[s%3]+(s>3?24:12),t,st*1.5,'triangle',.06,.005);                        // arpejo
  const m=T.l[i%T.l.length];if(m!=null)note(T.r+m,t,st*1.7,T.lw||'square',T.lw==='sawtooth'?.045:.06,.015);   // melodia
  if(T.dr===3){if(s%4===0||s===6)tone(150,45,.16,'sine',.6,dl,AU.mg);if(s===2||s===6)nz(.12,1800,900,.3,dl,AU.mg);nz(.04,8000,7000,.08,dl,AU.mg,'highpass')}
  else if(T.dr){if(T.dr===1&&s%4===0)tone(120,45,.14,'sine',.35,dl,AU.mg);if(s%2)nz(.04,8000,7000,.06,dl,AU.mg,'highpass')}
}
function pump(){const r=AU.tr;if(!r)return;const st=60/r.T.b/2;while(r.t<AU.c.currentTime+.2){sched(r.T,r.i,r.t);r.t+=st;r.i++}}
function chirp(){if(!AU.c||AU.c.state!=='running')return;const f=2300+Math.random()*1500;for(let k=0;k<2+(Math.random()*2|0);k++)tone(f,f*(1.1+Math.random()*.3),.09,'sine',.05,k*.13)}
function amb(n){   // sons ambiente: rio, vento e pássaros, rumor da cidade
  const c=AU.c,add=(f,type,q,v,lfo)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.nb;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=v;
    s.connect(fl);fl.connect(g);g.connect(AU.ag);s.start();let o=null;
    if(lfo){o=c.createOscillator();const og=c.createGain();o.frequency.value=lfo;og.gain.value=v*.6;o.connect(og);og.connect(g.gain);o.start()}
    AU.amb.push(()=>{g.gain.setTargetAtTime(0,c.currentTime,.2);setTimeout(()=>{try{s.stop();o&&o.stop()}catch(_){}},900)})};
  if(n==='river'){add(650,'bandpass',.7,.10,.35);add(240,'lowpass',.5,.12,.2)}
  if(n==='forest'){add(420,'lowpass',.5,.05,.12);AU.bird=setInterval(chirp,2200)}
  if(n==='city'){add(150,'lowpass',.5,.10,.08);add(1800,'bandpass',1,.015,.15)}
}
function stop(){clearInterval(AU.tick);clearInterval(AU.bird);AU.tr=null;AU.amb.forEach(f=>f());AU.amb=[]}
function play(n){
  if(AU.cur===n&&AU.tr)return;stop();AU.cur=n;if(!n||!AU.c)return;
  const T=TR[n==='credits'?'menu':n];if(T){AU.tr={T,i:0,t:AU.c.currentTime+.15};AU.tick=setInterval(pump,40)}
  amb(n);
}
// efeitos sonoros
const SX={
 click:()=>tone(660,880,.07,'square',.07),
 pop:()=>tone(800,1000,.06,'sine',.1),
 pick:()=>tone(520,900,.12,'triangle',.2),
 ok:()=>{tone(660,660,.1,'triangle',.22);tone(880,880,.1,'triangle',.22,.09);tone(1320,1320,.22,'triangle',.22,.18)},
 no:()=>{tone(200,150,.25,'sawtooth',.18);tone(190,140,.25,'square',.1,.02)},
 cast:()=>nz(.3,400,2400,.2),
 splash:()=>{nz(.35,2000,300,.3);tone(300,120,.2,'sine',.16)},
 hurt:()=>{tone(300,90,.3,'sawtooth',.22);nz(.2,1200,200,.2)},
 hit:()=>{tone(260,70,.35,'sawtooth',.25);nz(.25,1500,150,.25)},
 plant:()=>{tone(300,500,.1,'sine',.22);tone(500,800,.12,'triangle',.22,.08);tone(800,1200,.16,'triangle',.22,.16)},
 grow:()=>[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,f,.45,'triangle',.14,i*.12)),
 magic:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,f*1.01,.25,'sine',.09,i*.06)),
 laser:()=>tone(1200,300,.12,'square',.08),
 water:()=>{nz(.15,3000,900,.16);tone(700,1400,.1,'sine',.08)},
 seed:()=>{tone(180,90,.18,'triangle',.3);tone(500,300,.1,'sine',.1)},
 boom:()=>{nz(.45,1500,80,.35);tone(120,40,.4,'sine',.3)},
 bhit:()=>{nz(.12,2500,500,.2);tone(220,110,.15,'square',.09)},
 throw:()=>nz(.25,900,300,.14),
 win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.25,'triangle',.18,i*.11));[523,659,784].forEach(f=>tone(f,f,.7,'sine',.1,.5))},
 fanfare:()=>[[523,0],[523,.15],[523,.3],[659,.45],[784,.7],[659,.95],[784,1.15],[1047,1.4]].forEach(([f,d])=>{tone(f,f,.28,'square',.1,d);tone(f/2,f/2,.28,'triangle',.12,d)}),
 over:()=>[392,349,311,262].forEach((f,i)=>tone(f,f*.97,.42,'sawtooth',.14,i*.28))};
window.sfx=n=>{if(AU.c&&AU.c.state==='running'&&SX[n])SX[n]()};
window.scene=n=>{AU.want=n;if(AU.c&&AU.c.state==='running')play(n)};
window.audioInfo=()=>{let r=0;if(AU.an){const d=new Float32Array(AU.an.fftSize);AU.an.getFloatTimeDomainData(d);r=Math.sqrt(d.reduce((a,x)=>a+x*x,0)/d.length)}return{st:AU.c&&AU.c.state,cur:AU.cur,tr:!!AU.tr,amb:AU.amb.length,rms:r,on:AU.on}};
function unlock(){   // navegadores só liberam o som depois de um toque/clique
  if(!AU.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const c=AU.c=new C(),o=AU.out=c.createGain(),f=c.createBiquadFilter(),k=c.createDynamicsCompressor();
    AU.mg=c.createGain();AU.sg=c.createGain();AU.ag=c.createGain();AU.mg.gain.value=.55;AU.sg.gain.value=.9;AU.ag.gain.value=.7;o.gain.value=AU.on?.8:0;f.type='lowpass';f.frequency.value=3400;
    AU.mg.connect(f);f.connect(o);AU.sg.connect(o);AU.ag.connect(o);o.connect(k);k.connect(c.destination);AU.an=c.createAnalyser();k.connect(AU.an);
    const n=c.sampleRate*2,b=AU.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  if(AU.c.state!=='running')AU.c.resume().then(()=>play(AU.want)).catch(()=>{});else if(!AU.tr&&AU.cur!==AU.want)play(AU.want);
}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,unlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(AU.c)document.hidden?AU.c.suspend():AU.c.resume()});
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#fire'))window.sfx('click')});
const mb=document.getElementById('mute');
function mute(v){AU.on=v;mb.textContent=v?'🔊':'🔇';mb.setAttribute('aria-pressed',String(!v));if(AU.c)AU.out.gain.setTargetAtTime(v?.8:0,AU.c.currentTime,.05);try{localStorage.setItem('mudo',v?'0':'1')}catch(_){}}
mb.onclick=()=>mute(!AU.on);mute(AU.on);
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m')mute(!AU.on)});
})();
