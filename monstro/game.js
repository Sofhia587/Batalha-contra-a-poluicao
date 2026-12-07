'use strict';
/* O Monstro da Poluição: sprites em img/, textos e perguntas em data.js */
const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d'),W=800,H=450;
const rnd=(a,b)=>a+Math.random()*(b-a),shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),cl=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- Imagens ---------- */
const IMG={},NOMES=('bg_menu bg_cidade bg_rio bg_floresta bg_arena bg_final bg_cidade_ok bg_rio_ok bg_floresta_ok h0_0 h0_1 h0_2 h0_3 h0_4 h0_5 h0_6 h0_7 h0_8 h0_9 h1_8 '+
 'm0 m1 m3 m4 m5 m6 m7 g4 g7 garrafa garrafa2 lata sacola caixa pneu saco muda1 arv1 arv2 arv3 folha explosao saco1 saco2 gosma gota recicla bin_azul bin_verm bin_amar').split(' ');
let pronto=0;$('#bPlay').disabled=true;
NOMES.forEach(n=>{const i=new Image();i.onload=i.onerror=()=>{if(++pronto===NOMES.length)$('#bPlay').disabled=false};i.src='img/'+n+(n.slice(0,3)==='bg_'?'.jpg':'.png');IMG[n]=i});
function spr(n,x,y,h,f=1,a=1,r=0){const i=IMG[n];if(!i||!i.naturalWidth)return;const w=i.naturalWidth*h/i.naturalHeight;
  g.save();g.globalAlpha=a;g.translate(x,y);if(r)g.rotate(r);g.scale(f,1);g.drawImage(i,-w/2,-h/2,w,h);g.restore()}
function bgd(n,a,sx){const i=IMG['bg_'+n];if(!i||!i.naturalWidth)return;const bw=i.naturalWidth*H/i.naturalHeight,ox=(W-bw)/2+sx;
  g.save();g.globalAlpha=a;g.drawImage(i,ox,0,bw,H);
  for(const d of[-1,1]){g.save();g.translate(d<0?ox:ox+2*bw,0);g.scale(-1,1);g.drawImage(i,0,0,bw,H);g.restore()}g.restore()}
const shade=(x,y,r)=>{g.fillStyle='rgba(0,0,0,.26)';g.beginPath();g.ellipse(x,y,r,r*.3,0,0,7);g.fill()};
const txt=(s,x,y,sz,c)=>{g.save();g.font='bold '+sz+'px "Trebuchet MS",sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#0d3a1c';g.fillStyle=c;g.strokeText(s,x,y);g.fillText(s,x,y);g.restore()};

/* ---------- Dados do jogo ---------- */
const WP=[{n:'recicla',d:4,cd:220,v:9,h:28},{n:'gota',d:3,cd:480,v:8,h:26,s:1},{n:'muda1',d:14,cd:1000,v:6,h:38}],BT=['garrafa','lata','sacola','saco','pneu'];
const STUMPS=[[130,335],[290,395],[440,305],[590,385],[700,310]],FP=[[735,345],[735,262],[730,305]];
const BINS=[{k:'a',n:'bin_azul',x:235,y:352,t:'PAPEL',sh:0,wc:0},{k:'p',n:'bin_verm',x:400,y:352,t:'PLÁSTICO',sh:0,wc:0},{k:'m',n:'bin_amar',x:565,y:352,t:'METAL',sh:0,wc:0}];
const TIPO={garrafa:'p',garrafa2:'p',sacola:'p',lata:'m',caixa:'a'},NOME={garrafa:'garrafa plástica',garrafa2:'garrafa plástica',sacola:'sacola plástica',lata:'lata de metal',caixa:'caixa de papelão'};

/* ---------- Estado ---------- */
let S={ph:0,pts:0,lives:3,items:[],en:[],fish:[],sh:[],mp:[],st:[],rq:[],run:0,boss:0,fin:0,cl:0,tgt:0,x:60,y:330,face:1,dir:'e',mv:0,inv:0,sk:0,car:null,hk:null,hn:0,wc:0,dc:0,grow:0,
  kills:0,spn:0,wi:0,ar:0,cd:0,ax:1,ay:0,hp:100,cx:560,cy:300},F={x:735,y:305,b:1e15},M={x:640,y:290,v:1,nt:0,atk:0,hit:0,dead:0},base=0,ET=0,tt=0,fx=[],fire=0,mf=0,ta=0,fk=0;
const smk=Array.from({length:12},()=>({x:rnd(0,W),y:rnd(50,250),s:rnd(.6,1.3)})),lv=Array.from({length:9},(_,i)=>({x:rnd(0,W),y:rnd(0,H),s:rnd(.6,1.2),p:i}));

/* ---------- Telas e caixas ---------- */
function show(id){if(id)$('#toast').classList.remove('on');document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id===id))}
function toast(t){$('#tt').textContent=t;const e=$('#toast');e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
function box(title,t,btns,pic,cls='btn'){
  $('#bt').textContent=title;$('#bp').textContent=t;$('#bf').textContent='';
  $('#pic').hidden=!pic;if(pic)$('#pic').src='img/'+pic+'.png';
  const o=$('#bo');o.innerHTML='';
  btns.forEach(([l,f])=>{const b=document.createElement('button');b.className=cls;b.textContent=l;b.onclick=()=>f(b);o.appendChild(b)});
  show('box');
}
function ask(title,a,o,pic){
  const bs=[];
  box(title,a[0],shuf(a.slice(1)).map(t=>[t,b=>{
    if(t===a[1]){sfx('ok');bs.forEach(x=>x.disabled=true);b.classList.add('ok');$('#bf').textContent='✔ Correto!';setTimeout(o.ok,1000)}
    else{sfx('no');bs.forEach(x=>x.disabled=true);b.classList.add('no');$('#bf').textContent='✖ A resposta certa era: '+a[1];setTimeout(o.bad,2000)}
  }]),pic,'btn alt');
  bs.push(...$('#bo').children);
}
function hud(){
  const P=PH[S.ph],u='img/'+P.ic+'.png';
  $('#hf').textContent=S.boss?'Fase final · Arena do Monstro':'Fase '+(S.ph+1)+' · '+P.t;
  $('#hp').textContent=S.pts;$('#hl').textContent='×'+S.lives;
  $('#hrw').hidden=!!S.boss;if($('#hri').getAttribute('src')!==u)$('#hri').src=u;
  $('#hr').textContent=P.goal-S.kills;
  $('#bar').hidden=!S.boss;$('#barf').style.width=Math.max(0,S.hp)+'%';
  document.querySelectorAll('.wb').forEach((b,i)=>{b.hidden=i>=S.ar;b.classList.toggle('sel',i===S.wi)});
}

/* ---------- Fluxo do jogo ---------- */
function clear(){clearTimeout(ET);Object.assign(S,{grow:0,run:0,mv:0,inv:0,sk:0,kills:0,spn:0,cd:0,tgt:0,cl:0,car:null,hk:null,items:[],en:[],fish:[],sh:[],mp:[],st:[],rq:[]});fx=[];F.b=1e15;BINS.forEach(b=>{b.sh=0;b.wc=0})}
function menu(){clear();scene('menu');Object.assign(S,{boss:0,fin:0,ph:0,ar:0});$('#hud').hidden=true;show('menu')}
function play(){S.pts=0;base=0;startPhase(0)}
function startPhase(i){
  const P=PH[i];clear();
  Object.assign(S,{ph:i,boss:0,fin:0,x:60,y:i===1?360:Math.max(P.y0+40,330),face:1,dir:'e',pts:base,lives:3,ar:i,wi:0,ax:1,ay:0,hn:0,wc:0});
  F.x=FP[i][0];F.y=FP[i][1];scene(['city','river','forest'][i]);$('#fire').textContent=i===1?'🎣':'◉';
  if(i<2){
    const av=i?[[S.x,S.y,100]]:[[S.x,S.y,70],[F.x,F.y,70],...BINS.map(b=>[b.x,b.y+14,55])];
    for(let k=0;k<P.goal;k++){
      let x,y,t=0;
      do{x=rnd(60,720);y=rnd(P.y0+(i?25:15),H-(i?45:40));t++}while(t<150&&(av.some(a=>Math.hypot(a[0]-x,a[1]-y)<a[2])||S.items.some(o=>Math.hypot(o.x-x,o.y-y)<(i?55:48))));
      S.items.push({x,y,e:i?['garrafa','lata','sacola','saco','pneu'][k%5]:P.it[k%P.it.length]});
    }
  }
  if(i===1){
    for(let k=0;k<6;k++)S.fish.push({x:rnd(60,740),y:rnd(352,405),v:(k%2?1:-1)*rnd(.3,.5),p:rnd(0,6)});
  }
  if(i===2){S.st=STUMPS.map(([x,y])=>({x,y,pg:0,done:0,tt:0}));const n=performance.now();S.rq=[n+1500,n+5000]}
  $('#hud').hidden=false;hud();
  box('🌿 Guardião da Natureza',P.intro,[['Vamos lá!',()=>{show('');S.run=1;appear()}]],'g4');
}
function appear(){F.b=performance.now();sfx('magic');fx.push({k:'x',x:F.x,y:F.y,b:F.b})}   // a fada surge no cenário
function hit(){
  S.lives--;S.inv=100;S.sk=14;sfx('hit');if(!S.boss){S.x=60;S.y=S.ph===1?360:Math.max(PH[S.ph].y0+40,330)}hud();
  if(S.lives<=0)over();else toast('Ops! Cuidado!');
}
function over(){
  S.run=0;S.mv=0;scene(null);sfx('over');
  box('💔 Acabaram as vidas','Não desanime! Cada tentativa ensina algo novo.',[['Tentar de novo',()=>S.boss?boss():startPhase(S.ph)],['Menu',menu]],'h1_8');
}
function end(){   // o cenário só muda aqui, quando a fase termina; depois aparece a mensagem da fada
  S.run=0;S.mv=0;S.tgt=1;S.grow=1;S.en=[];S.sh=[];S.mp=[];S.hk=null;S.ar=Math.max(S.ar,S.ph+1);hud();sfx('grow');
  S.st.forEach((s,i)=>s.tt=-i*.25);
  ET=setTimeout(()=>{sfx('win');box('🌿 Guardião da Natureza',PH[S.ph].end,[['Continuar',()=>{if(S.ph<2){base=S.pts;startPhase(S.ph+1)}else boss()}]],'g7')},2600);
}
function boss(){
  clear();scene('boss');Object.assign(S,{boss:1,ph:2,lives:3,hp:100,ar:3,wi:0,x:140,y:330,face:1,dir:'e',ax:1,ay:0,hn:0,cx:560,cy:300});
  Object.assign(M,{y:290,v:1,atk:0,hit:0,dead:0,nt:performance.now()+3000});F.x=62;F.y=300;$('#fire').textContent='◉';
  $('#hud').hidden=false;hud();
  box('👹 Arena do Monstro','O Monstro da Poluição está furioso! Mire com o mouse (ou toque na tela) e atire com ESPAÇO (ou ◉). Troque de arma com 1, 2 e 3. Atire também no lixo que ele joga para destruí-lo no ar!',[['Enfrentar o monstro',()=>{show('');S.run=1;appear()}]],'m0');
}
function win(){
  clear();scene('win');sfx('fanfare');S.boss=0;S.fin=1;$('#hud').hidden=true;
  box('🏆 PARABÉNS!','Você derrotou o Monstro da Poluição! O planeta agradece. Você salvou o planeta: pequenas atitudes podem fazer uma grande diferença.',[['Fazer o quiz final',quiz]],'g7');
}
function quiz(){
  scene('quiz');let i=0,ok=0;const N=['Cidade poluída','Rio contaminado','Floresta degradada'];
  (function n(){
    if(i>=FQ.length)return box('📝 Resultado do quiz','Você acertou '+ok+' de '+FQ.length+'! '+(ok===FQ.length?'Incrível! Você é um verdadeiro guardião da natureza.':ok>=4?'Muito bem! Você aprendeu bastante.':'Continue aprendendo: pequenas atitudes fazem a diferença!'),[['Ver créditos',()=>{scene('credits');show('credits')}]],'g7');
    ask('📝 Quiz · '+N[i>>1]+' ('+(i+1)+'/'+FQ.length+')',FQ[i],{ok:()=>{ok++;i++;n()},bad:()=>{i++;n()}},'g4');
  })();
}

/* ---------- Controles ---------- */
const K={};let jx=0,jy=0;
addEventListener('keydown',e=>{K[e.key.toLowerCase()]=1;if(e.key===' '||e.key.toLowerCase()==='f')fk=1;const n=+e.key;if(n>=1&&n<=3&&n<=S.ar){S.wi=n-1;hud()}
  if(e.key.startsWith('Arrow')||(e.key===' '&&S.run))e.preventDefault()});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0});
const J=$('#joy'),kn=$('#knob'),fb=$('#fire');let jid=null;
function jm(e){
  const r=J.getBoundingClientRect(),R=r.width/2,L=R*.55;
  let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const m=Math.hypot(dx,dy);
  if(m>L){dx*=L/m;dy*=L/m}
  kn.style.transform='translate('+dx+'px,'+dy+'px)';jx=dx/L;jy=dy/L;
}
J.onpointerdown=e=>{jid=e.pointerId;try{J.setPointerCapture(jid)}catch(_){}jm(e)};
J.onpointermove=e=>{if(e.pointerId===jid)jm(e)};
const ju=e=>{if(e.pointerId===jid){jid=null;jx=jy=0;kn.style.transform=''}};
J.onpointerup=ju;J.onpointercancel=ju;
fb.onpointerdown=e=>{fire=1;fk=1;try{fb.setPointerCapture(e.pointerId)}catch(_){}};fb.onpointerup=fb.onpointercancel=()=>{fire=0};
// mira: mouse ou toque na tela
function aim(e){const r=cv.getBoundingClientRect();S.cx=cl((e.clientX-r.left)/r.width*W,0,W);S.cy=cl((e.clientY-r.top)/r.height*H,60,H);ta=performance.now()}
cv.onpointermove=aim;cv.onpointerdown=e=>{aim(e);if(e.pointerType==='mouse')mf=1};
cv.onpointerup=cv.onpointercancel=cv.onpointerleave=()=>{mf=0};
document.querySelectorAll('.wb').forEach((b,i)=>b.onclick=()=>{S.wi=i;hud()});
if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)document.body.classList.add('touch');
$('#bPlay').onclick=play;$('#bAgain').onclick=play;$('#hm').onclick=menu;
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>b.dataset.go==='menu'?menu():show(b.dataset.go));

/* ---------- Atualização ---------- */
function heroMove(d,x0,x1,y0,y1){
  let dx=(K.arrowright||K.d?1:0)-(K.arrowleft||K.a?1:0)+jx,dy=(K.arrowdown||K.s?1:0)-(K.arrowup||K.w?1:0)+jy;
  const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
  S.mv=m>.12;
  if(S.mv){S.ax=dx/m;S.ay=dy/m;if(Math.abs(dy)>Math.abs(dx)*1.3)S.dir=dy<0?'n':'s';else{S.dir='e';S.face=dx>0?1:-1}}
  S.x=cl(S.x+dx*3.4*d,x0,x1);S.y=cl(S.y+dy*3.4*d,y0,y1);
  if(S.inv>0)S.inv-=d;
}
function dica(t){   // a fada fica parada na fase e dá uma dica quando o herói chega perto
  if(t>F.b+900&&t>S.hn&&Math.hypot(F.x-S.x,F.y-S.y)<120){S.hn=t+9000;sfx('pop');toast(PH[S.ph].tip)}
}
function shoot(t){
  if(t<S.cd||!S.ar)return;const w=WP[S.wi],a=S.boss?(Math.hypot(S.cx-S.x,S.cy-S.y)>25?Math.atan2(S.cy-(S.y-6),S.cx-S.x):0):Math.atan2(S.ay,S.ax);S.cd=t+w.cd;sfx(['laser','water','seed'][S.wi]);
  (w.s?[-.22,0,.22]:[0]).forEach(o=>S.sh.push({x:S.x+Math.cos(a)*22,y:S.y-6+Math.sin(a)*22,vx:Math.cos(a+o)*w.v,vy:Math.sin(a+o)*w.v,w:S.wi}));
}
function mira(t){const sp=1+S.kills*.12;return[cl(S.x+Math.sin(t/(520/sp))*175,40,760),cl(S.y+8+Math.sin(t/(760/sp))*38,342,408)]}   // a mira varre a água e acelera a cada lixo pescado
function pescar(t){   // lança o anzol onde a mira está naquele instante
  if(S.hk||t<S.cd)return;S.cd=t+300;sfx('cast');const m=mira(t);S.hk={t0:t,tx:m[0],ty:m[1],ev:0,o:null,hx:S.x+40,hy:S.y-56};
}
function hits(list,rad,fn){for(const s of S.sh){if(s.dead)continue;for(const e of list)if(Math.hypot(e.x-s.x,e.y-s.y)<rad){s.dead=1;fx.push({k:'x',x:s.x,y:s.y,b:performance.now()});sfx('bhit');fn(e,s);break}}}
function moveShots(d){for(const s of S.sh){s.x+=s.vx*d;s.y+=s.vy*d}S.sh=S.sh.filter(s=>!s.dead&&s.x>-20&&s.x<W+20&&s.y>40&&s.y<H+20)}
function chase(e,sp,d){const dx=S.x-e.x,dy=S.y-e.y,m=Math.hypot(dx,dy)||1;e.x+=dx/m*sp*d;e.y+=dy/m*sp*d;if(e.h>0)e.h-=d;return m}
function upd(d,t){
  const P=PH[S.ph],rio=S.ph===1;
  heroMove(d,rio?45:25,rio?755:W-25,P.y0,H-(rio?40:45));dica(t);
  if(K[' ']||K.f||fire||mf||fk)rio?pescar(t):shoot(t);fk=0;
  if(S.ph===0){
    if(!S.car){const i=S.items.findIndex(o=>Math.hypot(o.x-S.x,o.y-S.y)<40);
      if(i>=0){S.car=S.items.splice(i,1)[0];sfx('pick');S.dc=t+700;toast('Pegou: '+NOME[S.car.e]+'. Leve até a lixeira certa!')}}
    else for(const b of BINS)if(t>b.wc&&t>S.dc&&Math.abs(b.x-S.x)<26&&S.y>b.y+24&&S.y<b.y+52){
      if(TIPO[S.car.e]===b.k){S.car=null;S.kills++;S.pts+=20;sfx('ok');fx.push({k:'x',x:b.x,y:b.y,b:performance.now()},{k:'t',x:b.x,y:b.y-30,b:performance.now(),s:'+20'});hud();
        toast('Isso mesmo! Descartar corretamente ajuda o planeta.');if(S.kills>=P.goal)return end()}
      else{b.wc=t+1300;b.sh=14;sfx('no');toast('✖ Essa lixeira é de '+b.t.toLowerCase()+'. Tente outra!')}
      break}
    for(const b of BINS)if(b.sh>0)b.sh--;
  }else if(rio){
    for(const f of S.fish){f.x+=f.v*d*(.6+.9*S.cl);if(f.x<25||f.x>W-25)f.v*=-1}
    const k=S.hk;if(k){
      const p=(t-k.t0)/900,rx=S.x+40,ry=S.y-56;
      if(p>=.39&&!k.ev){k.ev=1;   // o anzol chegou à mira: pegou lixo, peixe ou só água?
        k.o=S.items.filter(o=>Math.hypot(o.x-k.tx,o.y-k.ty)<34).sort((a,b)=>Math.hypot(a.x-k.tx,a.y-k.ty)-Math.hypot(b.x-k.tx,b.y-k.ty))[0]||null;
        fx.push({k:'r',x:k.tx,y:k.ty,b:performance.now()});sfx('splash');
        if(!k.o){if(S.fish.some(f=>Math.hypot(f.x-k.tx,f.y-k.ty)<26)){S.lives--;S.sk=10;sfx('hurt');hud();if(S.lives<=0){S.hk=null;return over()}toast('Ops! Não machuque os peixes!')}
          else toast('Errou! Espere a mira passar sobre o lixo.')}}
      const u=p<.39?p/.39:1-(p-.39)/.61;k.hx=rx+(k.tx-rx)*u;k.hy=ry+(k.ty-ry)*u;if(k.o){k.o.x=k.hx;k.o.y=k.hy}
      if(p>=1){S.hk=null;if(k.o){S.items=S.items.filter(o=>o!==k.o);S.kills++;S.pts+=10;sfx('ok');
        fx.push({k:'t',x:S.x,y:S.y-30,b:performance.now(),s:'+10'});hud();toast('Muito bem! Descartar corretamente ajuda o planeta.');if(S.kills>=P.goal)return end()}}}
  }else{
    while(S.rq.length&&t>S.rq[0]){S.rq.shift();S.en.push({x:Math.random()<.5?-20:W+20,y:rnd(P.y0,H-60),hp:8,p:0,h:0})}
    for(const e of S.en)if(chase(e,1,d)<34&&S.inv<=0){hit();if(!S.run)return}
    hits(S.en,32,(e,s)=>{e.hp-=WP[s.w].d;e.h=6});
    S.en=S.en.filter(e=>{if(e.hp>0)return true;sfx('boom');S.pts+=10;S.rq.push(t+3500);return false});
    for(const s of S.st){if(s.done)continue;
      if(Math.hypot(s.x-S.x,s.y-S.y)<34)s.pg+=d*.0125;else s.pg=Math.max(0,s.pg-d*.01);
      if(s.pg>=1){s.done=1;S.kills++;S.pts+=30;sfx('plant');fx.push({k:'t',x:s.x,y:s.y,b:performance.now(),s:'+30'});hud();toast('🌱 Muda plantada! Plante todas para a floresta renascer.');if(S.kills>=P.goal)return end()}}
  }
  moveShots(d);
}
function updBoss(d,t){
  heroMove(d,35,400,240,H-45);dica(t);
  if(K[' ']||K.f||fire||mf||fk)shoot(t);fk=0;
  if(document.body.classList.contains('touch')&&t-ta>2500){S.cx=M.x-30;S.cy=M.y}   // no celular, a mira acompanha o monstro
  const low=100-S.hp;
  M.y+=M.v*(.6+low*.006)*d;if(M.y>340||M.y<250)M.v*=-1;if(M.hit>0)M.hit-=d;
  if(t>M.nt){M.nt=t+2500-low*9;M.atk=t+450;sfx('throw');const n=S.hp<50?2:1;
    for(let i=0;i<n;i++){const a=Math.atan2(S.y-M.y,S.x-600)+(n>1?(i?.16:-.16):0),v=2.7+low*.012;S.mp.push({x:600,y:M.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,n:BT[(Math.random()*5)|0],r:0})}}
  for(const p of S.mp){p.x+=p.vx*d;p.y+=p.vy*d;p.r+=.08*d;if(S.inv<=0&&Math.hypot(p.x-S.x,p.y-S.y)<28){p.dead=1;hit();if(!S.run)return}}
  hits(S.mp,26,e=>{e.dead=1});
  hits([M],85,(e,s)=>{S.hp-=WP[s.w].d;S.pts+=WP[s.w].d;M.hit=8;hud();
    if(S.hp<=0){S.hp=0;S.run=0;S.mv=0;M.dead=1;S.tgt=1;[0,300,650].forEach(d=>setTimeout(()=>sfx('boom'),d));S.sh=[];S.mp=[];hud();
      for(let i=0;i<5;i++)fx.push({k:'x',x:M.x+rnd(-60,60),y:M.y+rnd(-70,50),b:performance.now()+i*150});setTimeout(win,1700)}});
  S.mp=S.mp.filter(p=>!p.dead&&p.x>-40&&p.y>30&&p.y<H+30);moveShots(d);
}

/* ---------- Desenho (só há movimento quando os personagens andam) ---------- */
function heroName(t){
  if(S.inv>70)return 'h1_8';
  if(S.fin)return 'h0_9';
  if(!S.mv)return S.dir==='n'?'h0_2':'h0_0';
  if(S.dir==='n')return (t/150|0)%2?'h0_3':'h0_2';
  if(S.dir==='s')return (t/150|0)%2?'h0_1':'h0_0';
  return 'h0_'+[4,5,6,7,8,7,6,5][(t/95|0)%8];   // ciclo de corrida
}
const alfa=()=>S.inv>0&&S.inv<=70&&(S.inv/6|0)%2?.4:1;
const dHero=(t,x,y,f)=>{shade(x,y+38,20);spr(heroName(t),x,y+(S.mv?Math.sin(t/75)*1.8:0),78,f,alfa())};
const dFada=t=>{const a=cl((t-F.b)/900,0,1);if(a>0){g.save();g.globalAlpha=a;shade(F.x,F.y+44,16);g.restore();spr('g4',F.x,F.y,92,1,a)}};
function dCanoe(t){
  const x=S.x,y=S.y,m=S.mv;
  if(m)for(let k=0;k<2;k++){const f=(t/900+k/2)%1;g.strokeStyle='rgba(255,255,255,'+(.6*(1-f))+')';g.lineWidth=2;g.beginPath();g.ellipse(x,y+16,50+f*22,(50+f*22)*.2,0,0,7);g.stroke()}
  g.save();g.globalAlpha=alfa();g.translate(x,y);g.rotate(m?Math.sin(t/120)*.04:0);
  spr(S.inv>70?'h1_8':'h0_0',0,-30,76);
  g.strokeStyle='#5a3a1a';g.lineWidth=3;g.beginPath();g.moveTo(14,-14);g.lineTo(40,-56);g.stroke();   // vara de pescar
  g.save();g.translate(-20,-8);g.rotate(m?Math.sin(t/130)*.5:.25);g.strokeStyle='#8a5a2b';g.fillStyle='#8a5a2b';g.lineWidth=4;   // remo
  g.beginPath();g.moveTo(0,-18);g.lineTo(0,28);g.stroke();g.fillRect(-6,22,12,14);g.restore();
  g.beginPath();g.moveTo(-56,-6);g.quadraticCurveTo(0,8,56,-6);g.quadraticCurveTo(46,22,0,22);g.quadraticCurveTo(-46,22,-56,-6);g.closePath();
  const gr=g.createLinearGradient(0,-6,0,22);gr.addColorStop(0,'#c98a4a');gr.addColorStop(1,'#7a4a1e');g.fillStyle=gr;g.fill();g.strokeStyle='#4a2a0f';g.lineWidth=3;g.stroke();
  g.restore();
}
function dFish(f,t){   // peixe doente (verde, olho em X, boca triste) fica saudável conforme o rio é limpo
  const h=S.cl,mx=(a,b)=>Math.round(a+(b-a)*h);
  g.save();g.translate(f.x,f.y+Math.sin(t/300+f.p)*2*(.4+h));g.scale(f.v>0?1:-1,1);g.rotate(-(1-h)*.5);
  g.fillStyle='rgb('+mx(130,255)+','+mx(170,150)+','+mx(90,40)+')';g.strokeStyle='#5a2d0c';g.lineWidth=1.5;
  g.beginPath();g.ellipse(0,0,16,9,0,0,7);g.fill();g.stroke();
  g.beginPath();g.moveTo(-14,0);g.lineTo(-25,-8);g.lineTo(-25,8);g.closePath();g.fill();g.stroke();
  if(h<.5){g.beginPath();g.moveTo(5,-5);g.lineTo(10,0);g.moveTo(10,-5);g.lineTo(5,0);g.stroke()}
  else{g.fillStyle='#fff';g.beginPath();g.arc(8,-2,3,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(9,-2,1.4,0,7);g.fill()}
  g.beginPath();g.arc(13,h<.5?6:1,3,h<.5?Math.PI:0,h<.5?2*Math.PI:Math.PI);g.stroke();
  g.restore();
}
function smoke(){for(const p of smk){if(S.mv){p.y-=.3*p.s;p.x+=.25*p.s;if(p.y<40){p.y=250;p.x=rnd(0,W)}if(p.x>W+40)p.x=-40}
  g.fillStyle='rgba(70,72,78,'+(.13*(1-S.cl)*(p.y-40)/210)+')';g.beginPath();g.arc(p.x,p.y,16*p.s+(250-p.y)*.12,0,7);g.fill()}}
function leaves(t){if(S.cl<.02)return;for(const p of lv){if(S.mv){p.y+=.5*p.s;p.x+=Math.sin(t/700+p.p)*.5;if(p.y>H+10){p.y=-10;p.x=rnd(0,W)}}spr('folha',p.x,p.y,16,1,S.cl*.9,p.p+p.y/40)}}
const growth=u=>{u-=1;return 1+2.7*u*u*u+1.7*u*u};
function drawGame(t){
  const P=PH[S.ph],sx=(400-S.x)*.035;
  bgd(P.bg,1,sx);if(S.cl>.01)bgd(['cidade_ok','rio_ok','floresta_ok'][S.ph],S.cl,sx);   // ao fim da fase, o cenário daquela fase fica restaurado
  smoke();leaves(t);
  const L=[[F.y+40,()=>dFada(t)]];
  if(S.ph===0){
    for(const b of BINS)L.push([b.y,()=>{const o=b.sh>0?Math.sin(b.sh*2)*4:0;shade(b.x,b.y+28,22);spr(b.n,b.x+o,b.y,58);txt(b.t,b.x,b.y-38,12,'#fff')}]);
    for(const o of S.items)L.push([o.y,()=>{shade(o.x,o.y+22,13);spr(o.e,o.x,o.y,42)}]);
    L.push([S.y,()=>{dHero(t,S.x,S.y,S.face);if(S.car)spr(S.car.e,S.x+S.face*20,S.y+5+(S.mv?Math.sin(t/75)*1.8:0),26,1,1,.25*S.face)}]);
  }else if(S.ph===1){
    for(const o of S.items)L.push([o.y,()=>{g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.beginPath();g.ellipse(o.x,o.y+16,22,7,0,0,7);g.stroke();spr(o.e,o.x,o.y,42)}]);
    for(const f of S.fish)L.push([f.y-60,()=>dFish(f,t)]);
    L.push([S.y,()=>dCanoe(t)]);
  }else{
    L.push([S.y,()=>dHero(t,S.x,S.y,S.face)]);
    for(const s of S.st)L.push([s.y,()=>{
      if(s.done&&S.grow){s.tt=Math.min(1,s.tt+.025);spr('arv'+(1+(s.x|0)%3),s.x,s.y-12,84*growth(Math.max(0,s.tt)));return}
      g.fillStyle='rgba(70,45,20,.6)';g.beginPath();g.ellipse(s.x,s.y+16,26,9,0,0,7);g.fill();spr('muda1',s.x,s.y,38);
      if(s.done){g.fillStyle='#2fb457';g.beginPath();g.arc(s.x+18,s.y-24,10,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(s.x+13,s.y-24);g.lineTo(s.x+17,s.y-20);g.lineTo(s.x+24,s.y-29);g.stroke()}
      else if(s.pg>0){g.strokeStyle='#8dff5a';g.lineWidth=4;g.beginPath();g.arc(s.x,s.y,28,-1.57,-1.57+s.pg*6.28);g.stroke()}}]);
    for(const e of S.en)L.push([e.y,()=>{shade(e.x,e.y+22,16);spr((t/160|0)%2?'saco1':'saco2',e.x,e.y,54,S.x<e.x?1:-1,e.h>0?.55:1)}]);
  }
  L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
  const k=S.hk;if(k){g.strokeStyle='#eee';g.lineWidth=1.5;g.beginPath();g.moveTo(S.x+40,S.y-56);g.lineTo(k.hx,k.hy);g.stroke();g.fillStyle='#bbb';g.beginPath();g.arc(k.hx,k.hy,4,0,7);g.fill();g.stroke()}
  if(S.ph===1&&S.run){const m=S.hk?[S.hk.tx,S.hk.ty]:mira(t);reticle(m[0],m[1])}
  shots(t);
}
function reticle(x,y){g.save();g.strokeStyle='#ff3b30';g.lineWidth=3;g.shadowColor='#fff';g.shadowBlur=4;g.beginPath();g.arc(x,y,15,0,7);
  g.moveTo(x-24,y);g.lineTo(x-8,y);g.moveTo(x+8,y);g.lineTo(x+24,y);g.moveTo(x,y-24);g.lineTo(x,y-8);g.moveTo(x,y+8);g.lineTo(x,y+24);g.stroke();g.restore()}
function shots(t){for(const s of S.sh){const w=WP[s.w];spr(w.n,s.x,s.y,w.h,1,1,s.w===0?t/110:0)}}
function drawFim(){bgd('final',1,0);S.mv=0;S.x=300;S.y=320;dHero(0,300,320,1);spr('g7',480,300,190)}
function drawBoss(t){
  const e=S.hp/100;
  bgd('arena',1,0);if(S.cl>.01)bgd('final',S.cl,0);   // só muda quando o monstro é derrotado
  const k=(t/300|0)%2,n=M.dead?'m7':t<M.atk?'m3':e>.6?['m0','m1'][k]:e>.3?['m4','m5'][k]:'m6';
  shade(M.x,M.y+85,70);
  spr(n,M.x,M.y-10,M.dead?250:190,1,M.hit>0&&(M.hit|0)%2?.6:1);
  [[F.y+40,()=>dFada(t)],[S.y,()=>dHero(t,S.x,S.y,1)]].sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
  for(const p of S.mp)spr(p.n,p.x,p.y,34,1,1,p.r);
  shots(t);
  if(S.run){   // mira
    g.save();g.strokeStyle='#ff3b30';g.lineWidth=3;g.shadowColor='#fff';g.shadowBlur=4;g.beginPath();g.arc(S.cx,S.cy,15,0,7);
    g.moveTo(S.cx-24,S.cy);g.lineTo(S.cx-8,S.cy);g.moveTo(S.cx+8,S.cy);g.lineTo(S.cx+24,S.cy);g.moveTo(S.cx,S.cy-24);g.lineTo(S.cx,S.cy-8);g.moveTo(S.cx,S.cy+8);g.lineTo(S.cx,S.cy+24);g.stroke();g.restore()}
}
function fxs(t){
  fx=fx.filter(f=>t-f.b<750);
  for(const f of fx){const a=t-f.b;if(a<0)continue;
    if(f.k==='x')spr('explosao',f.x,f.y,30+a*.12,1,1-a/750);
    else if(f.k==='r'){g.save();g.globalAlpha=1-a/750;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.ellipse(f.x,f.y,10+a*.06,(10+a*.06)*.35,0,0,7);g.stroke();g.restore()}
    else{g.save();g.globalAlpha=1-a/750;txt(f.s,f.x,f.y-24-a*.05,20,'#ffd23f');g.restore()}}
}
function draw(t){
  g.save();if(S.sk>0)g.translate(rnd(-1,1)*S.sk*.5,rnd(-1,1)*S.sk*.5);
  S.boss?drawBoss(t):S.fin?drawFim():drawGame(t);
  fxs(t);g.restore();
}
let last=0,pl=false,pa=false,pc=false;
function loop(t){
  const d=Math.min(3,(t-last)/16.67||1);last=t;
  if(S.run)S.boss?updBoss(d,t):upd(d,t);
  S.cl+=(S.tgt-S.cl)*Math.min(1,d*.04);
  if(S.sk>0)S.sk-=d;
  if(pl!==!!S.run){pl=!!S.run;document.body.classList.toggle('play',pl)}
  const a=S.ar>0&&S.ph!==1;if(pa!==a){pa=a;document.body.classList.toggle('arm',a)}
  const c=S.ph>=1;if(pc!==c){pc=c;document.body.classList.toggle('act',c)}
  draw(t);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
