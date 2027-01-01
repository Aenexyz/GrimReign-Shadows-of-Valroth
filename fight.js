"use strict";
// ===================== INPUT =====================
const joy={x:0,y:0,id:null},keys={};let hitting=false;
const paused=()=>!$('pan').hidden&&!trip||!$('talk').hidden;
const boxOpen=()=>!$('pan').hidden||!$('talk').hidden||!$('sum').hidden||!$('died').hidden;
function stick(e){let[x,y]=pt(e);x-=joy.cx;y-=joy.cy;const l=Math.hypot(x,y),m=44;if(l>m){x*=m/l;y*=m/l}$('knob').style.transform=`translate(${x}px,${y}px)`;const k=Math.min(1,l/m);joy.x=k<.18?0:x/m;joy.y=k<.18?0:y/m}
const stopStick=()=>{joy.id=null;joy.x=joy.y=0;$('knob').style.transform=''},release=()=>{hitting=false;$('hit').classList.remove('on')};
$('game').addEventListener('pointerdown',e=>{const[x,y]=pt(e);if(!running||trip||joy.id!==null||(OPT.left?x<W*.4:x>W*.6))return;const c=$('stick'),X=c.offsetLeft+62,Y=c.offsetTop+62,near=Math.hypot(x-X,y-Y)<90;joy.id=e.pointerId;joy.cx=near?X:x;joy.cy=near?Y:y;stick(e)});
addEventListener('pointermove',e=>{if(e.pointerId===joy.id)stick(e)});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===joy.id)stopStick();if(e.pointerId===hitting)release()});
$('hit').addEventListener('pointerdown',e=>{hitting=e.pointerId;$('hit').classList.add('on');press()});
$('hit').addEventListener('keydown',e=>{if(e.key=='Enter')press()});
// on touch, not on click: phones send no click for a second finger while the first is still down
for(const[i,w]of[['pot','h'],['potm','m']]){$(i).addEventListener('pointerdown',e=>{e.preventDefault();drink(w)});$(i).addEventListener('keydown',e=>{if(e.key=='Enter')drink(w)})}
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(!$('died').hidden){if((k=='enter'||k==' ')&&!$('rise').disabled){e.preventDefault();fallen()}return}if(!$('sum').hidden){if(k=='escape'){e.preventDefault();sumEnd()}return}if(k=='escape'){if(!$('talk').hidden)bye();else if(!$('pan').hidden)closePanel();else if(running&&!over)panel('menu');return}if(!running)return;if(k=='i'||k=='b'){$('pan').hidden?panel('gear'):closePanel();return}if(boxOpen())return;keys[k]=1;if(k==' '||k.startsWith('arrow'))e.preventDefault();if(k==' '&&!e.repeat)press();if(k=='q'&&!e.repeat)drink('h');if(k=='e'&&!e.repeat)drink('m');if(k>='1'&&k<='4'&&!e.repeat)cast(barK(k-1))});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;stopStick();release()});

// ===================== THE HERO FIGHTS =====================
const live=f=>f.a!='die';
function drink(w='h'){if(pv||over||!running||trip&&!carries(w))return false;const g=potUse(w),H=w=='h',cd=H?'pcd':'mcd';if(!g||hero[cd]>0||(H?hero.hp>=S.maxhp:hero.mp>=S.maxmp-.5))return false;P.pot[w][g]--;hero[cd]=5;if(H){const v=Math.round(S.maxhp*POTV[g]*(1+S.hrec));hero.hp=Math.min(S.maxhp,hero.hp+v);float(hero,'+'+v,'#8fce7c')}else{const v=Math.round(S.maxmp*POTV[g]);hero.mp=Math.min(S.maxmp,hero.mp+v);float(hero,'+'+v+' mana','#8ab4ff')}snd('potion');hud();return true}
const near=(p,m,see=1)=>foes.filter(f=>live(f)&&!f.hid&&dist(f,p)<m+(f.sc-1)*.3&&(!see||sees(p,f))).sort((a,b)=>dist(a,p)-dist(b,p));
// Bram's anvil opens the forge directly; whichever is closer, he or the anvil, answers the button
const atBoard=()=>{if(fl)return false;const d=Math.hypot(BOARD.x-hero.x,BOARD.y-hero.y);return d<1.75&&d<Math.hypot(BANK.x-hero.x,BANK.y-hero.y)&&!NPCS.some(n=>Math.hypot(n.wx-hero.x,n.wy-hero.y)<d)};
const atBank=()=>!fl&&!atBoard()&&Math.hypot(BANK.x-hero.x,BANK.y-hero.y)<1.9;
const ANVIL={x:11.5,y:23.5},atAnvil=()=>{if(fl)return false;const d=Math.hypot(ANVIL.x-hero.x,ANVIL.y-hero.y);return d<1.9&&!NPCS.some(n=>Math.hypot(n.wx-hero.x,n.wy-hero.y)<d)};
const chat=()=>fl?null:NPCS.find(n=>Math.hypot(n.wx-hero.x,n.wy-hero.y)<1.9);
const atMarket=()=>{if(fl)return false;const y=Math.max(STALL.y-2.6,Math.min(STALL.y,hero.y));return hero.x>STALL.x-.3&&Math.hypot(hero.x-STALL.x,hero.y-y)<1.7}; // anywhere along the counter
// the market itself needs the server, so only the online version of the game opens it
let arena=null;const atDuel=()=>!fl&&Math.hypot(DUEL.x-hero.x,DUEL.y-hero.y)<DUEL.r+.25,goArena=()=>{snd('metal',.5);if(arena)arena();else say('The arena opens in the online game',3000)};
let market=null;const goMarket=()=>{snd('coins',.5);if(market)market();else say('The market opens in the online game',3000)};
// the floating buttons of the arena, the market and the dungeon appear once the hero has been to the real place
const PLACES=[['duel','Arena',()=>Math.hypot(DUEL.x-hero.x,DUEL.y-hero.y)<2.2],['mkt','Market',()=>atMarket()||Math.hypot(STALL.sx-hero.x,STALL.sy-hero.y)<2.2],['dun','Dungeon',()=>exit&&Math.hypot(exit.x-hero.x,exit.y-hero.y)<2.8]];
function visits(){for(const[k,n,f]of PLACES)if(!P.seen[k]&&f()){P.seen[k]=1;say(n+' found',2200,'#ffd34a');snd('level',.35);hud();save()}}
function press(){if(!running||over||trip||boxOpen())return;if(pv&&pvBagNear()){pvOpenBag();release();return}if(atMarket()){goMarket();release();return}if(atDuel()){goArena();release();return}if(atBoard()){snd('page',.8);panel('board');release();return}if(atAnvil()){snd('metal',.5);panel('forge');release();return}if(atBank()){snd('chest',.6);panel('bank');release();return}const c=chat();if(c){talk(c);release();return}if(!fl&&exit&&Math.hypot(exit.x-hero.x,exit.y-hero.y)<2.2){panel('gate');release();return}if(!fl&&Math.hypot(WILDS.x-hero.x,WILDS.y-hero.y)<2.4){panel('exped');release();return}swing()}
function swing(){if(hero.night||hero.tc||hero.wb||pv&&!pvFree())return;if(hero.home||hero.cd>0||hero.dash>0)return;hero.idle=0;uSwing();const w=wep().rng,L=near(hero,w?9.5:(wep().reach||1.85)+.85),b=S.omen&&L.find(f=>f.om&&dist(f,hero)<1.8+(f.sc-1)*.3)||L[0];if(b)hero.d=face(b.x-hero.x,b.y-hero.y);hero.aim=b;const as=S.as*(1+buff('as'));
 hero.a=w?w.a:'swing';hero.t=0;hero.rate=Math.max(1,as);hero.cd=(w?.6:.46)/as;hero.struck=false;snd(w?w.s:'swing',.45)}
const fwd=()=>{const a=(hero.d-4)*Math.PI/4;let dx=Math.cos(a)/2+Math.sin(a),dy=Math.sin(a)-Math.cos(a)/2;const l=Math.hypot(dx,dy);return[dx/l,dy/l]};
// topaz: one roll for each attack or damaging skill, one enemy struck
// ---------- gems: what a basic attack does besides its damage. Once for every swing or shot that lands ----------
// bosses and mini bosses resist the burn, poison and slow of gems: 30% on floor 10 and before, up to 90% on floor 100. This is the part that is left
const bossRes=f=>f.b?1-(.3+.6*Math.max(0,Math.min(1,(f.th-10)/90))):1;
function gemStack(f,k,d,top=1e9){d*=bossRes(f);const q=f[k];f[k]={t:GEMX.dotT,d:Math.max(d,q?q.d:0),n:Math.min(top,(q?q.n:0)+1),a:q?q.a:0}}
function gemHit(f,o){if(S.gsl){const q=f.gsl;f.gsl={t:GEMX.slowT,n:(q?q.n:0)+1,v:Math.min(GEMX.slowX,(q?q.v:0)+S.gsl*bossRes(f))};if(f.pv==1)pvQ(['g',Math.round(f.gsl.v*1e4)/1e4])}if(o.proc.g)return;o.proc.g=1;
 if(S.glf)steal(dmgNow()*S.glf);if(S.gms){hero.mp=Math.min(S.maxmp,hero.mp+S.gms);if(f.pv==1)pvQ(['m',pvNum(S.gms)])}if(!live(f))return;if(R1()<S.gbn){gemStack(f,'gbn',f.mhp*GEMX.burn/(f.pv?pvScale():1),GEMX.burnN);snd('fireball',.25)}if(R1()<S.gpo){gemStack(f,'gpo',dmgNow()*GEMX.dot);snd('potion',.25)}if(R1()<S.gli)hero.gz=f}
function gemZap(){const f0=hero.gz;if(!f0)return;hero.gz=null;if(over||!foes.includes(f0))return;const L=[f0],P0=[[hero.x,hero.y,70],[f0.x,f0.y,50]];while(L.length<=GEMX.jumps){const c=near(L[L.length-1],4.5,0).find(f=>!L.includes(f));if(!c)break;L.push(c);P0.push([c.x,c.y,50])}snd('shock',.6);waves.push({k:'zap',p:P0,t:0,l:.34});for(const f of L){burst('fx_spark_blue',f.x,f.y,1,20);if(live(f))hurt(f,dmgNow()*GEMX.zap,0,0,{skill:1,ally:1,clone:1})}}
// Diamond: five attacks, then faster for a while
function gemSwing(){if(!S.gas)return;hero.gn=(hero.gn||0)+1;if(hero.gn<GEMX.asN||hero.gcd>0)return;hero.gn=0;hero.gcd=GEMX.asCd;hero.buffs.push({k:'gemas',t:GEMX.asT,as:S.gas});snd('level',.25)}
// Mirage Dance: five ordinary attacks, then for three seconds he is three flickering mirages. With every attack another one of them is the one that shoots
let flickT=0;const flickOn=(h=hero)=>h&&h.buffs.find(b=>b.k=='flick'&&b.t>0),FLOFF=[[-60,6],[60,6],[0,-32]];
function flickHit(){const b=flickOn();if(b){b.i=(b.i+1)%3;b.f=.16;if(S.mclone&&R1()<RA.mcC(S.mclone))echoMir(hero);return}if(!S.flick||flickT>0||over)return;hero.flN=(hero.flN||0)+1;if(hero.flN<RA.flN)return;hero.flN=0;flickT=RA.flC(S.flick);hero.buffs.push({k:'flick',t:RA.flT,T:RA.flT,as:RA.flS(S.flick),dodge:RA.flD,i:0,f:.16});snd('level',.35);snd('shadow',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:2.2,t:0,l:.5,c:'140,215,255'});float(hero,'Mirage Dance','#a8e4ff')}
const flickArm=m=>{const b=flickOn();if(!b)return m;const o=FLOFF[b.i],p=m||[0,-62];return[p[0]+o[0],p[1]+o[1]]};
// Windrun: every ordinary attack makes him a little faster on his feet
function windHit(){if(!S.windrun||over)return;(hero.wr=hero.wr||[]).push(RA.wrT);windSet()}
// every stack runs out by itself
function windSet(){const L=hero.wr;hero.buffs=hero.buffs.filter(b=>b.k!='windrun');if(L.length)hero.buffs.push({k:'windrun',n:L.length,t:L[L.length-1],T:RA.wrT,spd:L.length*RA.wrS(S.windrun)})}
function windTick(dt){const L=hero.wr;if(!L||!L.length)return;for(let i=0;i<L.length;i++)L[i]-=dt;const n=L.length;while(L.length&&L[0]<=0)L.shift();if(L.length!=n)windSet()}
// Spectral Daggers: they float over the Assassin's head and point where she looks until she attacks, then fly off one by one. The wait for new ones starts when the last has struck
let gdT=0,omT=0;
const gdAim=()=>hero.aim&&live(hero.aim)&&foes.includes(hero.aim)&&!hero.aim.hid&&dist(hero.aim,hero)<9?hero.aim:near(hero,6)[0]||null,
 // they hang in an arc over her head. Each bobs up and down at its own pace, every second one the other way round
 gdAt=(G,d)=>{const n=G.L.length,a=(hero.d-4)*Math.PI/4;if(G.vw==null)G.vw=Math.atan2(Math.sin(a)*.62,Math.cos(a));const h=(n-1)/2,m=d.i-h,i=d.i,q=G.t*(2+(i*37%10)*.16)+i*2.3+(i%2?Math.PI:0);return[m*(n>5?15:19),-146-20*(1-(m/(h+.6))**2)-6.5*Math.sin(q)-2.5*Math.sin(G.t*1.3+i*4.1),G.vw]};
function gdGo(){const G=hero.gd;if(G&&!G.go&&G.t>.35&&gdAim()){G.go=1;G.k=0;G.f=gdAim()}}
function ghostTick(dt){const G=hero.gd;if(!S.gdag||over||!fl){if(G)hero.gd=null;return}
 if(!G){if(gdT>0){gdT-=dt;return}hero.gd={t:0,go:0,k:0,L:Array.from({length:AS.gdN(S.gdag)},(_,i)=>({i,s:0,t:0,x:0,y:0,h:0,w:0}))};snd('shadow',.35);return}
 G.t+=dt;{const a=(hero.d-4)*Math.PI/4,w=Math.atan2(Math.sin(a)*.62,Math.cos(a));if(G.vw==null)G.vw=w;G.vw+=Math.atan2(Math.sin(w-G.vw),Math.cos(w-G.vw))*Math.min(1,dt*14)}if(G.go&&(G.k-=dt)<=0){const d=G.L.find(d=>!d.s);if(d){const f=G.f&&live(G.f)&&foes.includes(G.f)&&!G.f.hid?G.f:G.f=gdAim();if(f){const[X,Y]=gdAt(G,d);d.s=1;d.t=0;d.f=f;d.x=hero.x+X/192;d.y=hero.y-X/192;d.h=-Y;G.k=.15;snd('swing',.4)}else if(!G.L.some(d=>d.s==1))G.go=0}}
 for(const d of G.L){if(d.s!=1)continue;d.t+=dt;if(!live(d.f)||!foes.includes(d.f)){d.f=near(d,7,0)[0]||null;if(!d.f){d.s=2;continue}}
  const f=d.f,l=dist(f,d)||.01,v=(9+d.t*30)*dt,q=46*(f.sc||1);d.w=Math.atan2(sY(f.x,f.y)-q-sY(d.x,d.y)+d.h,sX(f.x,f.y)-sX(d.x,d.y));if(l<=.3+v){d.s=2;d.f=null;snd('hit',.3);waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.3,c:['#6a2cff','#b48aff','#fff']});hurt(f,dmgNow()*AS.gdM,0,0,{skill:1,ally:1,clone:1})}else{d.x+=(f.x-d.x)/l*v;d.y+=(f.y-d.y)/l*v;d.h+=(q-d.h)*Math.min(1,v/l)}}
 if(G.L.every(d=>d.s==2)){hero.gd=null;gdT=AS.gdC(S.gdag)}}
// Shadow Daggers. s of the ring: 0 they fly out, 1 they stick in the ground, 2 they come back to her. one enemy is cut by 3 of them at most on the way out and by 8 on the way back
function sdagBack(k){const G=hero&&hero.sdg;if(!G||G.k!=k||G.s==2||!running||over||hero.home||!fl)return false;if(G.s)sdagPull(G);else G.go=1;return true}
function sdagPull(G){G.s=2;G.t=0;G.hit=new Map();for(const d of G.L){d.s=2;d.t=-(d.i%5)*.02}snd('shadow',.7);snd('swing',.7)}
function sdagCut(G,d,x,y,max,m){const dx=d.x-x,dy=d.y-y,l=dx*dx+dy*dy;for(const f of[...foes]){if(!live(f)||(d.c||(d.c=new Set())).has(f)||(G.hit.get(f)||0)>=max)continue;const u=l?Math.max(0,Math.min(1,((f.x-x)*dx+(f.y-y)*dy)/l)):0;if(Math.hypot(f.x-x-dx*u,f.y-y-dy*u)>.5+(f.sc-1)*.35)continue;d.c.add(f);G.hit.set(f,(G.hit.get(f)||0)+1);snd('hit',.3);waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.28,c:['#6a2cff','#b48aff','#fff']});hurt(f,G.D*m,0,0,{skill:1})}}
function sdagTick(dt){const G=hero.sdg;if(!G)return;if(over||!fl){hero.sdg=null;return}G.t+=dt;if(!G.hit)G.hit=new Map();
 if(!G.s){for(const d of G.L){if(d.s)continue;d.t+=dt;if(d.t<0)continue;const u=Math.min(1,d.t/.32),x=d.x,y=d.y;d.x=G.x+(d.X-G.x)*u;d.y=G.y+(d.Y-G.y)*u;d.h=50*(1-u)+70*u*(1-u);sdagCut(G,d,x,y,3,1);if(u>=1){d.s=1;d.t=0;d.h=0;d.c=null}}
  if(G.L.every(d=>d.s)){G.s=1;G.t=0;snd('metal',.45);shake=Math.max(shake,2);waves.push({k:'ring',x:G.x,y:G.y,r:AS.sdR,t:0,l:.5,c:'150,95,255'});if(G.go)sdagPull(G)}else for(const d of G.L)if(d.s)d.t+=dt;return}
 if(G.s==1){for(const d of G.L)d.t+=dt;if(G.t>=AS.sdT)sdagPull(G);return}
 let n=0;for(const d of G.L){if(d.s==3)continue;d.t+=dt;if(d.t<0){n++;continue}const x=d.x,y=d.y,l=dist(hero,d),v=(9+d.t*45)*dt;d.h+=(46-d.h)*Math.min(1,dt*9);if(l<=v+.1){d.x=hero.x;d.y=hero.y;d.s=3}else{d.x+=(hero.x-d.x)/l*v;d.y+=(hero.y-d.y)/l*v;n++}sdagCut(G,d,x,y,8,AS.sdB)}
 if(!n){hero.sdg=null;snd('metal',.3);waves.push({k:'ring',x:hero.x,y:hero.y,r:.9,t:0,l:.3,c:'150,95,255'})}}
// Raven's Omen: now and then one enemy near her is marked, and her next hit on it is critical
function omenTick(dt){if(!S.omen||over||!fl)return;if(omT>0){omT-=dt;return}const L=near(hero,8);if(!L.length)return;for(const f of foes)f.om=0;const f=any(L);f.om=now;omT=AS.omC(S.omen);snd('shadow',.4)}
// Belzebub: every so many blows a mouth leaps out of the blade. the count waits for somebody to eat
function egoHit(){const n=S.ego||0;if(!n)return;hero.egn=(hero.egn||0)+1;if(hero.egn<EGO.hits(n))return;const f=near(hero,3)[0];if(!f)return;hero.egn=0;const h=(hero.d%8)/8*Math.PI*2;waves.push({k:'maw',x0:hero.x,y0:hero.y,x:f.x,y:f.y,e:f,sc:Math.min(1.7,Math.max(.9,f.sc||1)),t:0,l:.82,m:EGO.bite(n)});snd('roar',.5)}
function mawTick(dt){for(const w of waves)if(w.k=='maw'){if(live(w.e)){w.x=w.e.x;w.y=w.e.y}if(!w.hit&&w.t+dt>=.4){w.hit=1;if(live(w.e)&&!over){const n=hurt(w.e,dmgNow()*w.m,0,0,{skill:1,ally:1,clone:1});heal(n*EGO.eat,1);shake=Math.max(shake,6);snd('herodie',.35)}}}}
// what dies while it is worn feeds it. an expedition feeds it as little as it feeds the hero
function egoFeed(){const it=worn().find(isEgo);if(!it||R1()>=rate())return;const a=EGO.lv(it);it.ek=Math.min(1e6,(it.ek||0)+1);const b=EGO.lv(it);if(b>a){calc();say(b==1?'Belzebub wakes up':'Belzebub is now level '+b,2600,'#ff5a4a');if(!over)float(hero,b==1?'Belzebub wakes':'Belzebub '+b,'#ff5a4a');snd('level',.7)}}
function strike(){gdGo();flickHit();windHit();egoHit();ascHit();if(hero.veil&&hero.veil.mir)unveil();gemSwing();const w=wep().rng,D=dmgNow(),PR={};
 if(w){const b=hero.aim;if(w.fx=='arrows'&&snakeGo())return;const E=w.fx=='arrows'&&embN>0?(embN--,{emb:1,gl:'ember'}):{};let[dx,dy]=fwd();if(b&&live(b)){const l=dist(b,hero)||1;dx=(b.x-hero.x)/l;dy=(b.y-hero.y)/l}
  if(w.fx=='arrows'&&hero.buffs.some(q=>q.k=='rapid')){const L=near(hero,9.5);if(L.length){const from=flickArm(muzzle());for(const f of L){const l=dist(f,hero)||1;shoot(hero.x,hero.y,(f.x-hero.x)/l,(f.y-hero.y)/l,'arrows',17,D,0,{proc:PR,k:w.k||1,gl:flickOn()?'mirage':'pale',...E,seek:f,from,to:f})}return}}
  shoot(hero.x,hero.y,dx,dy,w.fx,w.sp,D,0,{aoe:w.aoe,pierce:w.pierce,proc:PR,k:w.k||1,from:flickArm(muzzle()),...(flickOn()&&w.fx=='arrows'?{gl:'mirage'}:0),...E,to:b&&live(b)?b:0});if(R1()<S.multi){const a=Math.atan2(dy,dx)+(R1()<.5?-.12:.12);shoot(hero.x,hero.y,Math.cos(a),Math.sin(a),w.fx,w.sp,D,0,{aoe:w.aoe,pierce:w.pierce,proc:PR,k:w.k||1,from:flickArm(muzzle()),...(flickOn()&&w.fx=='arrows'?{gl:'mirage'}:0),...E,to:b&&live(b)?b:0})}return}
 // a blow lands on one enemy: the one she aims at, or else the nearest in front. only the greatswords cleave (clv), a part of the blow for everybody else in front
 const W=wep(),cut=q=>{const cl=buff('cleave'),got=[],front=near(hero,W.reach||1.85).filter(f=>Math.abs(((face(f.x-hero.x,f.y-hero.y)-hero.d+12)&7)-4)<=(W.reach?2:1)||dist(f,hero)<=.7),one=front.includes(hero.aim)?hero.aim:front[0];if(one){const d=dist(one,hero),kb=L2.length?0:1/(d||1);hurt(one,D*q,(one.x-hero.x)*kb,(one.y-hero.y)*kb,{proc:PR});hitN++;got.push(one)}
  const rest=W.clv?front.filter(f=>f!==one&&live(f)&&!(cl&&one&&dist(f,one)<1.9)):[];for(const f of rest){const d=dist(f,hero)||1;waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc*.8,t:0,l:.24,c:['#b8702a','#ffd9a0','#fff']});hurt(f,D*q*W.clv,(f.x-hero.x)/d*.4,(f.y-hero.y)/d*.4,{})}
  // Blood Rage: half of the blow also reaches whoever stands next to the one that was struck
  if(cl)for(const f of [...got])for(const e of near(f,1.9))if(!got.includes(e)){got.push(e);const d=dist(e,f)||1;waves.push({k:'slit',x:e.x,y:e.y,sc:e.sc,t:0,l:.3,c:BLOODC});hurt(e,D*q*cl,(e.x-f.x)/d,(e.y-f.y)/d,{})}};let hitN=0;
 const L2=bladesOn();if(L2.length>1){const[p,q]=L2.map(power),m=(p+q)/2;cut(.55*p/m);hero.second=.11;hero.cut2=()=>cut(.55*q/m)}else cut(1);if(hitN)manaHit();
 if(hero.veil&&!hero.veil.mir){hero.veil=null;poof(hero.x,hero.y)}
 if(S.echo){hero.ec=(hero.ec||0)+1;if(hero.ec>=4){hero.ec=0;const[x,y]=fwd();snd('fireball',.25);auraCone(Math.atan2(y,x),3.3,D*KN.echo(S.echo),0,1)}}}
// amethyst: once per swing or shot that lands
const manaHit=()=>{if(S.mhit)hero.mp=Math.min(S.maxmp,hero.mp+S.maxmp*S.mhit)};
// where the tip of the weapon in hand is on screen, measured from the hero's feet
function muzzle(){const n=looks.main,A=n&&atlas[n],T=A&&A.tip&&A.tip[hero.a];if(T&&looks.wp&&!looks.wp.bow){const W=looks.wp,V=heldPose(looks,hero.a,hero.t*(hero.rate||1),hero.d);if(V){const l=Math.hypot(V[2],V[3])||1,q=Math.max(52,l)/l*W.len*(.94-W.g);return[V[0]+V[2]*q,V[1]+V[3]*q]}}return T?T[Math.min(3,frameOf(A[hero.a],hero.t*(hero.rate||1)))][hero.d]:0}
// a shot moves over the floor from x,y; what you see starts at `from` (weapon tip) and flies in a straight line to the body of `to`
function shoot(x,y,dx,dy,fx,sp,dmg,foe,o={}){const j=(col[y+dy*.5|0]||[])[x+dx*.5|0]===1?.1:.5,s={x:x+dx*j,y:y+dy*j,dx,dy,fx,sp,dmg,foe,t:0,hit:new Set(),k:1,...o},to=o.to,m=o.from||[0,-62*(o.fs||1)];
 s.D=Math.max(.7,(to?Math.hypot(to.x-x,to.y-y):6)-j);const gx=sX(dx,dy),gy=sY(dx,dy),h=to?to===hero?58:48*(to.sc||1):55;let ax=m[0]-gx*j,ay=m[1]-gy*j;
 let vx=gx-ax/s.D,vy=gy+(-h-ay)/s.D;if(vx*gx+vy*gy<.25*(gx*gx+gy*gy)){vx=gx;vy=gy}const w=Math.atan2(vy,vx),f=fx=='plasmaball'||fx=='shadow'||fx=='knife'||fx=='icelance'?null:atlas['fx_'+fx].power.f[0];
 // pick the nearest of the 8 drawn angles, then turn the picture the rest of the way
 const d=(Math.round((Math.atan2(2*Math.sin(w),Math.cos(w))-Math.PI)/(Math.PI/4))+16)&7,q=Math.PI+d*Math.PI/4,c=f&&f[d],L=c?Math.hypot(c[2]*Math.cos(w),c[3]*Math.sin(w))*.32*s.k*(s.big?1.6:1):12;
 s.d=c?d:0;s.rot=c?w-Math.atan2(.5*Math.sin(q),Math.cos(q)):0;s.ax=ax+Math.cos(w)*L;s.ay=ay+Math.sin(w)*L;s.h=h;s.vw=w;shots.push(s)}
// screen position of a shot in flight
const shotAt=s=>{const p=Math.min(1,s.t*s.sp/s.D);return[sX(s.x,s.y)+s.ax*(1-p),sY(s.x,s.y)+s.ay*(1-p)-s.h*p]};
// painted boss effects: four frames in a strip, standing on the floor. r is the reach in metres
function paint(p,x,y,r,life=.75,o=1){load('bfx_'+p);bursts.push({p,x,y,r,o,t:0,life})}
function burst(n,x,y,k,oy,d=0,life){bursts.push({n,x,y,k,oy,d,t:0,life:life||atlas[n].power.d/1000})}
function boltAt(x,y){burst('fx_thunderstrike',x,y,.85,0,0,.34)}
const heal=(v,show)=>{if(over||v<=0)return;if(pv)v*=.5;v*=1+S.hrec;hero.hp=Math.min(S.maxhp,hero.hp+v);if(show)float(hero,'+'+Math.round(v),'#8fce7c')};
function stun(f,s,ice){s*=f.b?.35:1;f.st=Math.max(f.st||0,s);if(ice)f.fz=Math.max(f.fz||0,s)}
// ---------- skills, all driven by the act{} entries in data.js ----------
// skill shots leave when the weapon points forward, a moment after the button
function release1(){const f=hero.rel;hero.rel=null;if(f&&!over)f()}
// corpses the Gravecaller can still use, nearest first
const bodies=r=>foes.filter(f=>f.a=='die'&&!f.used&&f.t>.5&&dist(f,hero)<r).sort((a,b)=>dist(a,hero)-dist(b,hero));
const corpseT=()=>P.cls=='gravecaller'?16:8;
// Shield Smash: he crouches, jumps and drives the shield into the ground. SMT: seconds until it lands. A stun in the air ends it
const SMT=.46;
// what a block does besides stopping the blow: with Steel Resolve it adds a layer of shield. fortT: seconds until Iron Fortress is ready again
let fortT=0,retT=0;
// Retribution: the life he loses is stored and comes back as a shockwave, when it is enough, the wave is ready and somebody stands close. 1 meter from his armor is 1.7 from his middle
const RETR=1.7;
function retribution(){const n=S.retri,v=hero.ret||0;if(!n||over||retT>0||v<KN.ret[n])return;const L=near(hero,RETR);if(!L.length)return;hero.ret=0;retT=KN.rett(n);const D=Math.round(v*KN.retk(n));snd('metal',.8);snd('gravehit',.8);shake=Math.max(shake,9);paint('steel',hero.x,hero.y,RETR*.85,.7);waves.push({k:'ring',x:hero.x,y:hero.y,r:RETR+.3,t:0,l:.45,c:'255,190,110',crack:R1(6)});float(hero,'Retribution '+GOLDF(D),'#ffca70');for(const f of L){const l=dist(f,hero)||1;hurt(f,D,(f.x-hero.x)/l,(f.y-hero.y)/l,{ally:1,exact:1})}}
function blocked(){if(!S.steel||over)return;const one=Math.max(1,Math.round(S.maxhp*KN.ward)),w=hero.ward||(hero.ward={hp:0,t:0,flash:0});w.mhp=one*KN.wards;w.hp=Math.min(w.mhp,w.hp+one);w.one=one;w.t=KN.wardT;float(hero,'+'+GOLDF(one)+' shield','#ffe08a')}
function smashing(dt){const j=hero.sma;j.t+=dt;hero.a='swing';hero.struck=true;hero.t=j.t<.12?.05:j.t<SMT*.68?.15:j.t<SMT?.25:.35;hero.rate=1;if(!hero.rel&&j.t<SMT-.06||j.t>SMT+.2){hero.sma=null;hero.a='stance';hero.t=0}}
function cast(k){if(pv&&!pvFree()||hero&&hero.stn>0)return false;if(pv&&pv.sil>0&&!(hero.chg&&hero.chg.k==k)){if(!auto&&sksOf()[k])float(hero,'Silenced','#d9d4e6');return false}if(recall(k))return true;if(hero&&hero.lan&&hero.lan.k==k&&running&&!over){if(hero.lan.t>.3)lanceStop();return true}if(hero&&hero.chg&&running&&!over&&!(boxOpen()&&!(auto&&fl))){if(hero.chg.k!=k)return false;if(hero.chg.t>.25)loose();return true}if(!running||over||hero.home||!k||!P.sk[k]||boxOpen()&&!(auto&&fl)||cool[k]>0||hero.dash>0||hero.wh||hero.jump||hero.hop||hero.sma||hero.night||hero.tc||hero.wb||!fl)return false;const K=sksOf()[k],n=P.sk[k],A=K.act,M=A.m?up(A.m,n):0;let D=skillDmg()*M*(A.sh?1+S.shadow:1);
 const c3=S.circle&&hero.cir>=2;let paid=0;if(hero.mp<K.mp&&!c3&&S.price&&hero.hp>S.maxhp*(.13-.01*S.price)+1)paid=Math.round(S.maxhp*(.13-.01*S.price));if(hero.mp<K.mp&&!c3&&!paid){if(!auto)float(hero,'No mana','#8fb4ff');return false}if((A.t=='heal'||A.t=='wind')&&hero.hp>=S.maxhp){if(!auto)float(hero,'Full life','#8fce7c');return false}
 const solo=pv&&(A.one||SOLO.has(A.t)),tg=(solo?prey(9):near(hero,9))[0];if((A.t=='strike'||A.t=='blast'||A.t=='rain'||A.t=='bounce'||A.t=='clones'||A.t=='bomb'||['serp','meteor','wheart','tomb','chain','seye','drain','skulls'].includes(A.t)||A.t=='ult'&&A.u!='fury'&&A.u!='rapid'&&A.u!='asc'&&A.u!='dis')&&!tg||A.u=='wb'&&!near(hero,3.6)[0]||A.u=='br'&&!near(hero,UL.brR(n)+2)[0]||(A.t=='execute'||A.one&&A.t!='fan')&&!(solo?prey(A.r):near(hero,A.r)).length){if(!auto)float(hero,solo&&!OPT.aim&&near(hero,A.r||9)[0]?'No enemy in front':'No enemies near','#8fb4ff');return false}
 if(A.t=='frenzy'&&!allies.some(a=>a.pet&&live(a))){if(!auto)float(hero,'No bear','#cfcadb');return false}
 if(A.corpse&&!bodies(A.corpse).length){if(!auto)float(hero,'No corpse nearby','#cfcadb');return false}
 if(hero.lan)lanceStop();release1();if(A.t!='charge')hero.idle=0;const was=[hero.a,hero.t,hero.rate,hero.struck,hero.cd];if(paid){hero.hp-=paid;D*=1+GR.price(S.price);float(hero,'-'+paid,'#ff5a5a');bloodSplash(hero.x,hero.y,1)}else if(!c3)hero.mp-=K.mp;if(A.m&&T0skill(A)&&S.souls&&hero.souls>=GR.souls){hero.souls=0;D*=1+GR.soul(S.souls);float(hero,'Souls spent','#cbb0ff')}if(S.circle)hero.cir=c3?0:(hero.cir||0)+1;if(S.cond){const q=hero.con;D*=1+S.cond*(q?q.n:0);hero.con={n:Math.min(3,(q?q.n:0)+1),t:6}}if(A.m&&hero.nxt){D*=1+hero.nxt.v;hero.nxt=null}if(A.m&&S.fury&&hero.rage>=100){D*=1+WA.fury(S.fury);hero.rage=0;float(hero,'Rage!','#ff7a3a');snd('roar',.4)}cool[k]=cdOf(K,n)*(1-S.cdr)*(c3?1-S.circle:1);if(S.u)uCast();if(uq('a0')&&R1()<uq('a0')/100){cool[k]=.4;float(hero,'Ready again','#8fb4ff');snd('level',.3)}hero.t=0;hero.rate=1;hero.struck=true;hero.cd=.35;hero.a=A.fx=='arrows'&&wep().rng&&wep().rng.off?'shoot':'cast';
 let[dx,dy]=fwd();const fwd0=[dx,dy];was.push(hero.d);if(tg&&A.t!='dash'&&!(A.t=='sspin'&&(!auto||dist(tg,hero)>6))){const l=dist(tg,hero)||1;dx=(tg.x-hero.x)/l;dy=(tg.y-hero.y)/l;hero.d=face(dx,dy)}
 if(hero.veil&&hero.veil.blur&&A.m&&T0skill(A))unveil();
 if(hero.veil&&hero.veil.mir&&A.m&&A.t!='summon'&&A.t!='decoy'&&A.t!='mirage')unveil();
 const hitAll=(L,o={})=>{let sum=0;for(const f of L){const d=dist(f,hero)||1;sum+=hurt(f,D,(f.x-hero.x)/d,(f.y-hero.y)/d,{skill:1});if(A.stun)stun(f,A.stun);if(A.fz)stun(f,A.fz+(A.fzr||.25)*(n-1),1);if(S.haunt&&(k=='curse'||k=='dread'))f.hn=4;if(A.curse){f.cu=8;f.cuv=A.curse+A.curser*(n-1)}}if(A.heal)heal(sum*A.heal,1)};
 const T=A.t;
 if(T=='nova'){if(A.fx=='cleave'){hero.a='swing';hero.spin=.4;hero.d0=hero.d;snd('swing',.7);for(const d of[0,2,4,6])burst('fx_cleave',hero.x,hero.y,1.25*A.r/2.6,-34,d)}
  else if(A.fx=='smash'){load('aurashield');hero.a='swing';hero.sma={t:0};hero.cd=SMT+.22;hero.relT=SMT;snd('cloth',.7);snd('swing',.4);hero.rel=()=>{snd('metal',.9);snd('gravehit',1);shake=Math.max(shake,14);waves.push({k:'ring',x:hero.x,y:hero.y,r:A.r,t:0,l:.5,crack:R1(6)});dust(A.r);dust(1.2);hitAll(near(hero,A.r))}}
  else if(A.fx=='freeze'){snd('ice',.8);for(let i=0;i<14;i++){const w=i*Math.PI/7;burst('fx_freeze',hero.x+Math.cos(w)*A.r*.7,hero.y+Math.sin(w)*A.r*.7,.7,-24)}}
  else if(A.fx=='quake'){snd('roar',.5);snd('fireball',.7);shake=12;for(let i=0;i<10;i++){const w=i*Math.PI/5;burst('fx_blast',hero.x+Math.cos(w)*A.r*.6,hero.y+Math.sin(w)*A.r*.6,.4,-16)}}
  else{snd('shock',.8);for(let i=0;i<12;i++){const w=i*Math.PI/6;burst('fx_spark_blue',hero.x+Math.cos(w)*A.r*.7,hero.y+Math.sin(w)*A.r*.7,1.1,0)}}
  if(A.fx!='smash'){shake=Math.max(shake,5);hitAll(near(hero,A.r))}}
 else if(T=='drain'){graveArt();hero.drn={k,n,A,D,t:0,nx:.1,c:2+(n>2)+(n>4),L:near(hero,A.r+1).slice(0,2+(n>2)+(n>4)),lost:0};snd('potion',.9);snd('zgroan',.4)}
 else if(T=='bnova'){graveArt();hero.bnv={t:0,T:.55,D,A};snd('potion',.8);snd('roar',.35)}
 else if(T=='skulls'){graveArt();snd('shadow',.9);const N=Math.round(A.c+A.cr*(n-1));hero.skl={D,t:0,L:Array.from({length:N},(_,i)=>({i,w:hero.d,a:i*2.4,x:hero.x,y:hero.y,z:90,t:-.45/N*i-.05*(i/5|0),vx:0,vy:0,tr:[]}))}}
 else if(T=='scream'){graveArt();snd('shadow',1);snd('roar',.8);shake=Math.max(shake,10);waves.push({k:'scream',x:hero.x,y:hero.y,r:A.r,t:0,l:1.25});for(const f of near(hero,A.r)){const l=dist(f,hero)||1;hurt(f,D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1,shade:1});if(live(f)){stun(f,A.stun);f.cu=8;f.cuv=A.curse+A.curser*(n-1)}}}
 else if(T=='whirl'){hero.wh={t:0,n:0,D,r:A.r,turns:A.turns,d0:hero.d};hero.cd=A.turns*WHT+.1}
 else if(T=='cone'){const w=Math.atan2(dy,dx);hero.a='swing';hero.relT=.16;hero.rel=()=>{snd('swing',.9);snd('fireball',.5);shake=Math.max(shake,8);auraCone(w,A.r,D,A.kb)}}
 else if(A.one&&T!='fan'){const f=aimed(A.r,only(A.r)),l=dist(f,hero)||1,ux=(f.x-hero.x)/l,uy=(f.y-hero.y)/l,low=f.hp<f.mhp*.3,held=f.st>0||f.fz>0;hero.d=face(ux,uy);hero.aim=f;
  {hero.a='swing';hero.relT=.17;hero.rel=()=>{if(!live(f))return;const cut=(c,big)=>waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc*(big||1),t:0,l:.4,c});snd('swing',1);snd('gravehit',.8);shake=Math.max(shake,9);
   if(T=='rupture'){const q=hero.hp<S.maxhp*.4?1.5:1;cut(BLOODC);gore(f,16);hurt(f,D*q,ux,uy,{skill:1});if(live(f))f.bleed={t:A.dur,d:Math.max(f.bleed?f.bleed.d:0,skillDmg()*up(A.dot,n)*q),a:0}}
   else if(T=='skull'){snd('metal',.7);waves.push({k:'ring',x:f.x,y:f.y,r:1.5*f.sc,t:0,l:.45,crack:R1(6)});hurt(f,held?D*1.4:D,ux,uy,{skill:1});if(live(f)){f.a='stance';f.t=0;f.vol=0;f.rush=0;stun(f,A.stun);float(f,'Staggered','#ffcf6a')}}
   else{cut(BLOODC,1.35);hurt(f,low?D*2:D,ux,uy,{skill:1});if(!live(f)){gore(f,26);heal(S.maxhp*.15,1);snd('heal',.6)}}}}}
 else if(T=='cry'){hero.buffs=hero.buffs.filter(o=>o.k!=k).concat({k,t:A.dur,dmg:A.dmg+A.dmgr*(n-1),as:A.as+A.asr*(n-1)});for(const f of near(hero,A.r,0)){f.wk=A.dur;f.wkv=WA.weak(n);f.awake=true}hero.nxt={t:A.dur,v:WA.next(n)};snd('roar',1);shake=Math.max(shake,11);for(const[r,l]of[[A.r,.75],[5.4,.62],[2.9,.5]])waves.push({k:'ring',x:hero.x,y:hero.y,r,t:0,l,c:'255,96,48'});float(hero,K.n,'#ff9a5a')}
 else if(T=='brage'){hero.buffs=hero.buffs.filter(o=>o.k!=k).concat({k,cleave:A.cleave,t:A.dur+A.durr*(n-1),dmg:A.dmg+A.dmgr*(n-1),as:A.as+A.asr*(n-1)});gore(hero,24);snd('roar',.7);snd('gravehit',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.9,t:0,l:.45,c:'255,40,40'});float(hero,K.n,'#ff5a4a')}
 else if(T=='wind'){heal(S.maxhp*WA.wind(n),1);hero.wind={t:A.dur,k:1,p:WA.windr(n)};burst('fx_heal',hero.x,hero.y,1.2,0);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.9,t:0,l:.5,c:'120,220,140'});snd('heal')}
 else if(T=='cata'){hero.a='swing';hero.jump={t:0,D,r:A.r,kb:A.kb};hero.cd=JUMPT+.25;hero.inv=JUMPT+.35;snd('roar',.6);snd('swing',.7)}
 else if(T=='fball'){hero.relT=.2;hero.rel=()=>{snd('fireball',.8);shoot(hero.x,hero.y,dx,dy,'fireball',12,D,0,{skill:1,k:1.35,from:muzzle(),to:tg&&live(tg)?tg:0,far:9,end:(x,y)=>{snd('fireball',.9);shake=Math.max(shake,8);burst('fx_blast',x,y,.85,-20);waves.push({k:'ring',x,y,r:A.r,t:0,l:.45,c:'255,130,40'});for(const e of near({x,y},A.r,0)){const l=dist(e,{x,y})||1;hurt(e,D,(e.x-x)/l,(e.y-y)/l,{skill:1});ignite(e,skillDmg()*up(A.dot,n),5)}}})}}
 else if(T=='serp'){hero.serp={x:hero.x,y:hero.y,tg,n:6,t:0,D,dot:skillDmg()*.2,tr:[],w:0};snd('fireball',.8);snd('wyvernhit',.4)}
 else if(T=='meteor'){if(!img.campfire)load('campfire');const f=crowd(A.r);(hero.stars=hero.stars||[]).push({x:f.x,y:f.y,r:A.r,t:0,T:.85,D,dot:skillDmg()*up(A.dot,n)});snd('roar',.4)}
 else if(T=='wheart'){if(!img.icemagic)load('icemagic');const f=crowd(A.r);hero.wheart={x:f.x,y:f.y,r:A.r,t:A.dur,T:A.dur,k:.25,D};snd('ice',.8)}
 else if(T=='tomb'){if(!img.icemagic)load('icemagic');const f=crowd(A.r);snd('ice',1);snd('gravehit',.6);shake=Math.max(shake,10);waves.push({k:'ring',x:f.x,y:f.y,r:A.r,t:0,l:.5,c:'140,215,255'},{k:'gtomb',x:f.x,y:f.y,r:A.r,t:0,l:2.7,w:R1(6)});for(const e of near(f,A.r,0)){const l=dist(e,f)||1;hurt(e,D,(e.x-f.x)/l,(e.y-f.y)/l,{skill:1});if(live(e)){chill(e,5);stun(e,2.5+.25*(n-1),1)}}}
 else if(T=='chain'){const L=[tg],P0=[[hero.x,hero.y,70],[tg.x,tg.y,50]];while(L.length<3+n){const c=near(L[L.length-1],4.5,0).find(f=>!L.includes(f));if(!c)break;L.push(c);P0.push([c.x,c.y,50])}snd('shock',1);shake=Math.max(shake,6);waves.push({k:'zap',p:P0,t:0,l:.38});for(const f of L){burst('fx_spark_blue',f.x,f.y,1.3,20);hurt(f,D,0,0,{skill:1})}}
 else if(T=='tstep'){const x0=hero.x,y0=hero.y,strike1=(x,y)=>{boltAt(x,y);waves.push({k:'ring',x,y,r:A.r,t:0,l:.42,c:'130,180,255'});for(const f of near({x,y},A.r,0)){const l=dist(f,{x,y})||1;hurt(f,D,(f.x-x)/l,(f.y-y)/l,{skill:1})}};snd('shock',1);shake=Math.max(shake,8);strike1(x0,y0);if(!trip){const[a,b]=fwd0;let q=0;while(q<A.reach&&free(x0+a*(q+.2),y0+b*(q+.2)))q+=.2;hero.x=x0+a*q;hero.y=y0+b*q;hero.d=was[5];hero.inv=.5;if(q>1){waves.push({k:'zap',p:[[x0,y0,45],[hero.x,hero.y,45]],t:0,l:.35});strike1(hero.x,hero.y)}}}
 else if(T=='seye'){if(!img.smokebomb)load('smokebomb');const f=crowd(A.r);hero.seye={x:f.x,y:f.y,r:A.r,t:0,k:.5,n:10,D};snd('roar',.5);snd('shock',.5)}
 else if(T=='ult'){const U=m=>skillDmg()*ug(m,n);shake=Math.max(shake,8);snd('level',.8);say(K.n,1800,TREEC[P.cls]);
  if(A.u=='yard')nightfall(n,U);
  else if(A.u=='dawn'){const f=crowd(5);hero.dawn={x:f.x,y:f.y,t:0,T:.6,D:U(8),p:U(.6),k:1}}
  else if(A.u=='night'){const S5=[];for(let i=0;i<5;i++){const a=-Math.PI*.75+i*Math.PI*.4;let q=2.4+.1*n;while(q>.2&&!(free(hero.x+Math.cos(a)*q,hero.y+Math.sin(a)*q)&&sees(hero,{x:hero.x+Math.cos(a)*q,y:hero.y+Math.sin(a)*q})))q-=.25;const x=hero.x+Math.cos(a)*q,y=hero.y+Math.sin(a)*q;S5.push({x,y,d:face(hero.x-x,hero.y-y),on:0});poof(x,y)}
   hero.night={t:0,wait:.45,n:4+n,D:skillDmg()*1.5,S:S5,at:-1,x:hero.x,y:hero.y,px:hero.x,py:hero.y,d:hero.d,go:null};hero.inv=1;hero.cd=1;snd('page',.8);snd('swing',.5)}
  else if(A.u=='fury'){const d=5+.334*(n-1);hero.buffs=hero.buffs.filter(b=>b.k!='bfury').concat({k:'bfury',t:d,T:d,as:.8});snd('roar',1);snd('gravehit',.5);gore(hero,18);waves.push({k:'ring',x:hero.x,y:hero.y,r:3.2,t:0,l:.6,crack:R1(6),c:'255,60,30'},{k:'ring',x:hero.x,y:hero.y,r:1.8,t:0,l:.45,c:'255,170,60'});hero.a='stance'}
  else if(A.u=='rapid'){const d=RA.rapT(n);hero.buffs=hero.buffs.filter(b=>b.k!='rapid').concat({k:'rapid',t:d,T:d,as:RA.rapS(n)});snd('swing',.8);snd('shoot',.8);waves.push({k:'ring',x:hero.x,y:hero.y,r:3.4,t:0,l:.6,c:'110,240,170'},{k:'ring',x:hero.x,y:hero.y,r:1.8,t:0,l:.45,c:'255,225,130'});hero.a='stance';hero.cd=.1}
  else if(A.u=='asc'){for(const a of['ascwing','dawnsword'])if(!img[a])load(a);hero.asc={t:0,T:UL.ascT(n),q:[],S:[0,1,2].map(i=>({i,u:9}))};snd('heal',.8);snd('fireball',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:3,t:0,l:.7,holy:1},{k:'ring',x:hero.x,y:hero.y,r:1.6,t:0,l:.5,holy:1});hero.a='stance';hero.cd=.1}
  else if(A.u=='wb'){load('bfx_quake');hero.wb={i:0,n:UL.wbN(n),k:0,A:UL.wbA(n),B:UL.wbB(n)};hero.a='stance'}
  else if(A.u=='tc'){hero.tc={t:0,T:UL.tcT(n),k:.12,w:0,n:0,x:hero.x,y:hero.y,D:skillDmg()*UL.tcM,c:UL.tcC(n),L:[]};hero.a='stance';snd('shadow',.8);poof(hero.x,hero.y)}
  else if(A.u=='br'){load('bfx_floor');const r=UL.brR(n),f=hero;hero.brit={x:f.x,y:f.y,r,t:0,T:UL.brT(n),k:.35,m:UL.brM(n),L:[]};snd('potion',1);snd('roar',.5);snd('gate',.5);waves.push({k:'ring',x:f.x,y:f.y,r,t:0,l:.6,c:'255,40,40'})}
  else if(A.u=='dis'){hero.dis={t:0,T:UL.rdT(n)+UL.rdW,r:UL.rdR(n),n:UL.rdD(n),c:UL.rdC(n)};snd('shock',.7);snd('shadow',.5);hero.a='stance'}
  else{if(!img.icespike)load('icespike');const f=crowd(5);hero.tri={x:f.x,y:f.y,t:0,k:TRI.bolt,n:8,mk:[],f:U(2),s:U(.6),m:U(5)};snd('ice',.8);snd('shock',.6)}}
 else if(T=='lance'){if(!img.icelance)load('icelance');const f=trip||pv&&OPT.aim?tg:0,l=f?dist(f,hero)||1:1;hero.lan={k,A,D,t:0,n:0,nx:.12,dx:f?(f.x-hero.x)/l:fwd0[0],dy:f?(f.y-hero.y)/l:fwd0[1],seen:new Set};hero.d=face(hero.lan.dx,hero.lan.dy);snd('ice',.6)}
 else if(T=='charge'){hero.chg={k,t:0,T:RA.chg(n),D,dx,dy,reach:A.reach,sp:A.sp,len:0,hand:0};hero.a='shoot';hero.cd=.2;snd('metal',.35)}
 else if(T=='arrow'){const f=pv?tg:near(hero,9).sort((a,b)=>rankF(b)-rankF(a))[0];if(f&&f!==tg){const l=dist(f,hero)||1;dx=(f.x-hero.x)/l;dy=(f.y-hero.y)/l;hero.d=face(dx,dy)}
  hero.a='shoot';hero.relT=.2;hero.rel=()=>{const o={skill:1,k:A.big?1.45:1.15,from:muzzle(),to:f&&live(f)?f:0,far:9,gl:A.boom?'ember':A.big?'blood':'pale',seek:A.seek?f:0};
   if(A.boom)o.end=(x,y)=>{snd('fireball',.9);snd('gravehit',.6);shake=Math.max(shake,11);burst('fx_blast',x,y,.95,-20);waves.push({k:'ring',x,y,r:A.boom,t:0,l:.5,crack:R1(6),c:'255,140,50'});for(const e of near({x,y},A.boom,0)){const l=dist(e,{x,y})||1;hurt(e,e.hp>e.mhp*.7?D*1.25:D,(e.x-x)/l,(e.y-y)/l,{skill:1})}};
   else o.fn=e=>{shake=Math.max(shake,8);waves.push({k:'slit',x:e.x,y:e.y,sc:e.sc,t:0,l:.35,c:BLOODC});gore(e,14);hurt(e,e.b?D*1.3:D,dx,dy,{skill:1});if(live(e))e.bleed={t:5,d:Math.max(e.bleed?e.bleed.d:0,skillDmg()*up(A.dot,n)),a:0}};
   shoot(hero.x,hero.y,dx,dy,'arrows',A.sp,D,0,o);snd('shoot',.9);if(A.big)snd('swing',.6)}}
 else if(T=='smoke'){const d=RA.smkT(n),r=A.r;hero.a='swing';hero.smk={x:hero.x,y:hero.y,r,t:d,T:d,ch:RA.smkC(n),seen:new Set()};hero.buffs=hero.buffs.filter(b=>b.k!='smoke').concat({k:'smoke',t:d,T:d,dodge:RA.smkD(n)});snd('fireball',.35);snd('page',.8);snd('potion',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r,t:0,l:.4,c:'190,195,205'})}
 else if(T=='mirage'){const x0=hero.x,y0=hero.y,L=[0,1,-1].map(s=>{const x=x0-dy*s*1.05,y=y0+dx*s*1.05;return{x:free(x,y)?x:x0,y:free(x,y)?y:y0,d:hero.d,a:9,k:.35+Math.abs(s)*.12+(s>0?.1:0)}});for(const o of L)o.l=A.dur;hero.mir={D,reach:A.reach,every:1,L:[...(hero.mir?hero.mir.L.filter(o=>o.x2||o.dc):[]),...L]};hero.hop={t:0,T:.3,dx:-dx,dy:-dy,v:A.back/.3,A};hero.a='run';hero.inv=.45;hero.cd=.3;snd('swing',.7);snd('page',.7);snd('ice',.3);waves.push({k:'ring',x:x0,y:y0,r:1.6,t:0,l:.45,c:'90,170,255'})}
 else if(T=='frenzy'){const a=allies.find(a=>a.pet&&live(a));a.fr=RA.frT(n);a.frT=a.fr;a.frS=RA.frS(n);a.frC=RA.frC(n);a.ring=.7;a.cd=Math.min(a.cd,.1);snd('roar',1);snd('gravehit',.5);shake=Math.max(shake,9);gore(a,14);waves.push({k:'ring',x:a.x,y:a.y,r:2.2,t:0,l:.5,c:'255,60,30'});float(a,'Frenzy!','#ff6a4a');[hero.a,hero.t,hero.rate,hero.struck,hero.cd]=was}
 else if(T=='cinder'){embN=RA.cinN(n);snd('fireball',.6);burst('fx_blast',hero.x,hero.y,.5,-50);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.4,t:0,l:.4,c:'255,130,40'});float(hero,K.n,'#ff9a4a');[hero.a,hero.t,hero.rate,hero.struck,hero.cd]=was}
 else if(T=='decoy'){const B={D:D/M*RA.hdD(n),r:A.r},l=RA.hdT(n),m=hero.mir||(hero.mir={D:skillDmg()*up(.5,P.sk.deadfall||1),reach:8,every:1,L:[]}),[vx,vy]=hdWay(A.dist),x=hero.x,y=hero.y,o=i=>({x:hero.x,y:hero.y,d:hero.d,a:9,k:.25+i*.3,l:l+i*.15,dc:1,bx:B});m.L.push(o(0));poof(x,y);hero.hop={t:0,T:.24,dx:vx,dy:vy,v:A.dist/.24,low:1,dec:()=>{const q=hero.mir||(hero.mir={D:m.D,reach:8,every:1,L:[]});if(Math.hypot(hero.x-x,hero.y-y)>.45){q.L.push(o(1));poof(hero.x,hero.y)}}};hero.d=face(vx,vy);hero.a='run';hero.inv=.35;hero.cd=.26;snd('swing',.7);snd('page',.6);snd('ice',.3);waves.push({k:'ring',x,y,r:1.3,t:0,l:.4,c:'90,170,255'})}
 else if(T=='star'){const c=RA.star(n);hero.star={t:0,n:c,every:1.5/c,k:.15,r:A.r,D:skillDmg(),A:[]};hero.a='cast';snd('level',.35);snd('shoot',.6);waves.push({k:'ring',x:hero.x,y:hero.y,r:A.r,t:0,l:.7,c:'255,205,100'})}
 else if(T=='tempest'){hero.a='swing';hero.spin=.4;hero.d0=hero.d;snd('swing',.8);snd('metal',.4);hero.tem={t:0,D,r:A.r,a:R1(6.28),hit:[0,1,2,3,4,5].map(()=>new Set())}}
 else if(T=='sdag'){hero.a='swing';hero.spin=.35;hero.d0=hero.d;snd('swing',.8);snd('shadow',.7);const N=AS.sdN(n),q=R1(6.28);hero.sdg={k,s:0,t:0,D,x:hero.x,y:hero.y,L:Array.from({length:N},(_,i)=>{const a=q+i/N*6.2832,dx=Math.cos(a),dy=Math.sin(a);let r=AS.sdR;for(let z=.3;z<=AS.sdR;z+=.1)if(!free(hero.x+dx*z,hero.y+dy*z)){r=Math.max(.2,z-.25);break}return{x:hero.x,y:hero.y,X:hero.x+dx*r,Y:hero.y+dy*r,h:50,s:0,t:-(i%4)*.03,i}})}}
 else if(T=='execute'){const f=aimed(A.r,only(A.r)),l=dist(f,hero)||1,a=(f.d-4)*Math.PI/4;poof(hero.x,hero.y);
  if(!trip){let bx=Math.cos(a)/2+Math.sin(a),by=Math.sin(a)-Math.cos(a)/2;const q=Math.hypot(bx,by),r=.95+(f.sc-1)*.4;bx=f.x-bx/q*r;by=f.y-by/q*r;if(!free(bx,by)||!sees(f,{x:bx,y:by})){bx=f.x-(f.x-hero.x)/l*r;by=f.y-(f.y-hero.y)/l*r}if(free(bx,by)){hero.x=bx;hero.y=by;hero.inv=Math.max(hero.inv,.4);poof(bx,by)}}
  hero.d=face(f.x-hero.x,f.y-hero.y);hero.a='swing';hero.relT=.14;hero.rel=()=>{if(!live(f))return;const low=f.hp<f.mhp*.3;snd('swing',1);snd('gravehit',.8);shake=Math.max(shake,9);waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.38});hurt(f,low?D*2:D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1})}}
 else if(T=='veil'){hero.veil={t:A.dur+A.durr*(n-1),c:AS.veil(n)-2};hero.a='stance';hero.cd=.1;poof(hero.x,hero.y);poof(hero.x,hero.y);snd('page',.6);snd('swing',.4)}
 else if(T=='clones'){const f=aimed(A.r,only(A.r));hero.clones={t:A.dur,T:A.dur,D,tg:f,k:.25,L:[1,-1].map(s=>({s,x:hero.x,y:hero.y,d:hero.d,a:9}))};poof(hero.x,hero.y);snd('swing',.6);snd('page',.5)}
 else if(T=='bomb'){const f=aimed(9);hero.d=face(f.x-hero.x,f.y-hero.y);hero.a='swing';hero.bomb={x0:hero.x,y0:hero.y,x:f.x,y:f.y,t:0,T:.3+dist(f,hero)*.05,D,r:A.r,p:skillDmg()*up(A.dot,n)};snd('swing',.6)}
 else if(T=='blur'){hero.a='swing';hero.blr={x:hero.x,y:hero.y,r:A.r,t:A.dur,T:A.dur,w:BLURW,seen:new Set()};snd('fireball',.35);snd('page',.8);snd('potion',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:A.r,t:0,l:.4,c:'190,195,205'})}
 else if(T=='orbit'){hero.orb={t:A.dur,T:A.dur,D,n:3+(n>2)+(n>4),a:0,cd:new Map()};snd('metal',.7);snd('heal',.5);burst('fx_heal',hero.x,hero.y,1.1,0)}
 else if(T=='bounce'){hero.a='swing';hero.relT=.16;hero.rel=()=>{snd('swing',.8);hero.disc={x:hero.x+dx*.4,y:hero.y+dy*.4,tg,left:A.n+n,D,stun:A.stun,hit:new Set(),t:0,tr:[]}}}
 else if(T=='holy'){hero.holy={x:hero.x,y:hero.y,r:A.r,t:A.dur,T:A.dur,D,n,k:.35};snd('heal',.8);snd('level',.4);waves.push({k:'ring',x:hero.x,y:hero.y,r:A.r,t:0,l:.5,holy:1})}
 else if(T=='cross'){hero.a='swing';hero.relT=.2;hero.rel=()=>{const w=Math.atan2(dy,dx);snd('shock',.8);snd('fireball',.8);snd('level',.4);shake=Math.max(shake,12);waves.push({k:'cross',x:hero.x,y:hero.y,w,r:A.r,t:0,l:.75},{k:'cswords',x:hero.x,y:hero.y,w,r:A.r,t:-.04,l:1.65});for(const f of near(hero,A.r+.4)){const p=f.x-hero.x,q=f.y-hero.y,u=Math.abs(p*dx+q*dy),v=Math.abs(q*dx-p*dy),l=Math.hypot(p,q)||1;if(Math.min(u,v)>.85+(f.sc-1)*.3)continue;hurt(f,f.b?D*1.5:D,p/l,q/l,{skill:1})}}}
 else if(T=='fan'){const c=A.one?1:A.fix||A.n+n,b=Math.atan2(dy,dx);if(hero.a=='cast'&&wep().rng)hero.a='swing';hero.relT=.2;hero.rel=()=>{const from=muzzle();for(let i=0;i<c;i++){const w=b+(i-(c-1)/2)*(A.w||0);shoot(hero.x,hero.y,Math.cos(w),Math.sin(w),A.fx,A.sp,D,0,{pierce:A.pierce,chill:A.chill,skill:1,big:A.one,k:A.one?1:.8,from,to:tg&&live(tg)?tg:0})}snd({arrows:'shoot',fireball:'fireball',icicle:'ice'}[A.fx]||'shock',.7)}}
 else if(T=='strike'){const L=near(hero,8.5).slice(0,A.n+n-(A.fx=='spark'?0:1));snd('shock',.9);shake=Math.max(shake,7);for(const f of L)A.fx=='thunder'?boltAt(f.x,f.y):burst('fx_spark_blue',f.x,f.y,1.6,30);hitAll(L)}
 else if(T=='blast'){zones.push({x:tg.x,y:tg.y,r:A.r,t:A.delay||.12,mine:1,D,A,n})}
 else if(T=='rain')zones.push({x:tg.x,y:tg.y,r:A.r,t:.15,mine:1,D,A,n,rain:A.h})
 else if(T=='sspin')savage(A,D,dx,dy);
 else if(T=='dash'){hero.a='run';hero.dash=A.dist?A.dist/17:.22;if(A.dist)waves.push(P.cls=='knight'?{k:'gold',x:hero.x,y:hero.y,t:0,l:hero.dash+1.05,run:hero.dash,s:R1(8)|0}:shadeWave());hero.vx=dx;hero.vy=dy;hero.inv=hero.dash+.23;hero.cut=new Set();hero.cutD=D;hero.cutS=A.stun;hero.cutO=null;if(A.back){hero.shd={k,x:hero.x,y:hero.y,d:hero.d,t:4+hero.dash,D:D*1.8};poof(hero.x,hero.y)}snd('swing',.7)}
 else if(T=='heal'){heal(S.maxhp*(A.p+A.pr*(n-1)),1);burst('fx_heal',hero.x,hero.y,1,0);snd('heal')}
 else if(T=='buff'){const b={k,t:A.dur+(A.durr||0)*(n-1)};b.T=b.t;if(A.block)b.block=1;if(A.touch){b.touch=up(A.touch,n);b.nx=0;graveArt();snd('shadow',.8)}if(A.cost){const c=Math.floor(hero.hp*A.cost);hero.hp-=c;float(hero,'-'+c,'#ff5a5a');graveArt();bloodSplash(hero.x,hero.y,1.5)}for(const s of['dmg','def','as','spd','armf','coat','ls'])if(A[s])b[s]=A[s]+(A[s+'r']||0)*(n-1);if(k=='unchain'){snd('roar',.8);shake=Math.max(shake,10);gore(hero,20);waves.push({k:'ring',x:hero.x,y:hero.y,r:2.6,t:0,l:.55,c:'255,40,30'})}hero.buffs=hero.buffs.filter(o=>o.k!=k).concat(b);if(P.cls!='gravecaller')burst('fx_heal',hero.x,hero.y,1.2,0);snd('roar',.5);float(hero,K.n,'#ecc65c');if(k=='ffire')[hero.a,hero.t,hero.rate,hero.struck,hero.cd]=was}
 else if(T=='wall'){const l=tg?dist(tg,hero):9;let q=Math.max(.9,Math.min(1.8,l*.6));while(q>.5&&!free(hero.x+dx*q,hero.y+dy*q,.1))q-=.1;const w={x:hero.x+dx*q,y:hero.y+dy*q,ux:-dy,uy:dx,hp:A.hp*n,mhp:A.hp*n,life:A.dur+A.durr*(n-1),up:0,flash:0},run=s=>{let t=0;while(t<A.hw&&free0(w.x+w.ux*s*(t+.1),w.y+w.uy*s*(t+.1),.05))t+=.1;return t},a=run(1),b=run(-1);w.x+=w.ux*(a-b)/2;w.y+=w.uy*(a-b)/2;w.h=Math.max(.3,(a+b)/2);wall=null;for(const f of foes)if(live(f)){const s=(f.x-w.x)*dx+(f.y-w.y)*dy,t=(f.x-w.x)*w.ux+(f.y-w.y)*w.uy;if(Math.abs(t)<w.h+.3&&s>-.2&&s<.6)move(f,dx*(.65-s),dy*(.65-s))}wall=w;graveArt();snd('gravehit',1);shake=Math.max(shake,6);for(let i=-2;i<3;i++)burst('fx_spark_blue',w.x+w.ux*w.h*i/2.5,w.y+w.uy*w.h*i/2.5,1,4)}
 else if(A.pet){for(const a of allies)if(a.pet&&live(a))a.life=0;const hp=S.maxhp*(2.5+.5*(n-1)+S.bearhp)*(1+S.minion),pf=near(hero,9).sort((a,b)=>mighty(b)-mighty(a))[0];let x=hero.x+dx*1.2,y=hero.y+dy*1.2;if(pf){const l=dist(pf,hero)||1,q=Math.max(.8,l-1.3-(pf.sc-1)*.4);x=hero.x+(pf.x-hero.x)/l*q;y=hero.y+(pf.y-hero.y)/l*q}if(!free(x,y)){x=hero.x;y=hero.y}load(bearArt());allies.push({id:k,k:bearArt(),x,y,hp,mhp:hp,m:M,life:A.dur+A.durr*(n-1),rise:0,sp:3.7,far:RA.taunt(n),slam:n>4?5:0,sc:1,d:hero.d,a:'stance',t:0,cd:.2,atk:'swing',pet:1,guard:.1*(n-1),roar:.25});burst('fx_heal',x,y,1.2,0)}
 else if(T=='summon'){const mine=allies.filter(a=>a.id==k&&live(a)),str=1,hp=S.maxhp*.42*(1+S.minion),life=A.dur+(A.durr||0)*(n-1);
  const rise=(x,y,d,up)=>{allies.push({id:k,k:A.k,x,y,hp,mhp:hp,m:M,shot:A.shot,life:life+(up||0),rise:up||0,sp:2.9,str,sc:.92,d,a:'stance',t:0,cd:.4,atk:A.shot?'shoot':'swing'})};load(A.k);graveArt();
  if(A.corpse){const c=1+(n>2)+(n>4);for(const b of bodies(A.corpse).slice(0,c)){b.used=1;rise(b.x,b.y,b.d,.8);waves.push({k:'ghand',x:b.x,y:b.y,t:0,l:1.35,s:R1(9)})}archers(n,life)}
  else if(A.gate){for(const a of mine)a.life=0;let gx=hero.x-.8,gy=hero.y-.8;if(!free(gx,gy)){gx=hero.x;gy=hero.y}waves.push({k:'gate',x:gx,y:gy,t:0,l:2.9});shake=Math.max(shake,9);snd('gate',1);for(let i=0;i<4;i++){const w=-.5+i*.86;let x=gx+.55+Math.cos(w)*.75,y=gy+.55+Math.sin(w)*.75;if(!free(x,y)){x=hero.x;y=hero.y}rise(x,y,hero.d,.7+i*.28)}}
  else{const cap=A.all?4:A.max+(n>2);for(let i=0;i<(A.all?4:1);i++){if(mine.length>=cap&&mine[0])mine.shift().life=0;const w=R1(6.28);let x=hero.x+Math.cos(w)*1.1,y=hero.y+Math.sin(w)*1.1;if(!free(x,y)){x=hero.x;y=hero.y}rise(x,y,hero.d)}}snd('gravehit',.8)}
 if(A.sh)lingers(hero.x,hero.y);
 hud();return true}
// life steal: a normal attack gives at least 1 life outside the arena; what came in shows as one number each second
function steal(v,atk){if(atk&&!pv)v=Math.max(1,v);const a=hero.hp;heal(v);hero.lsN=(hero.lsN||0)+hero.hp-a;if(hero.lsN>=1&&!(now-(hero.lsT??-9)<1)){float(hero,'+'+Math.round(hero.lsN),'#8fce7c');hero.lsN=0;hero.lsT=now}}
// ---------- damage to monsters ----------
function hurt(f,base,kx,ky,o={}){if(!live(f)||f.dig>0)return 0;if(f.grd>0)base*=OWNGUARD;const mine=!o.dot&&!o.ally,own=mine||o.clone;if(mine&&hero.veil&&!hero.veil.mir){if(hero.veil.blur)hero.bz=now;else{hero.vz=now;hero.vc=hero.veil.c}hero.veil=null;poof(hero.x,hero.y)}if(mine){hero.idle=0;if(hero.ph){hero.ph=0;hero.phz=now}}const P2=mine&&hero.phz===now,V=mine&&hero.vz===now,mk=own&&f.mk>0,crit=!o.dot&&!o.exact&&(V||P2||mine&&f.om||o.crit||mine&&hero.ren>0||R1()<S.crit+(own?uCrit(f,o):0));let n=base*(o.dot||o.exact?1:.85+R1(.3))*(crit?1.25+S.cd+(mk?f.mkc:0)+(V?hero.vc:0):1)*(f.cu>0?1+f.cuv:1);
 if(mine&&S.statc&&o.proc&&(hero.stc=(hero.stc||0)+1)>=5){hero.stc=0;hero.zap=f}
 if(mine&&crit&&f.om){f.om=0;float(hero,'Raven’s Omen','#ff6a6a');waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc*1.25,t:0,l:.38,c:['#7a0008','#ff2a34','#ffe0d8']})}
 if(P2)n*=2;if(own&&S.trapper&&f.trp>0)n*=1+S.trapper;
 if(own)n*=uDeal(f,o,crit,mine);if(mk)n*=1+f.mkv;if(V||mine&&hero.bz===now)n*=1+S.invis;if(mine&&S.fresh&&f.hp>f.mhp*.7)n*=1+S.fresh;if(S.merc&&own&&(crit||o.skill)&&f.hp<f.mhp*.3)n*=1+S.merc;
 if(mine&&S.embrace){hero.cc=crit?(hero.cc||0)+1:0;if(hero.cc>=5&&!(hero.ebT>0)){hero.cc=0;hero.ebT=10;hero.buffs.push({k:'embrace',t:5,as:S.embrace});float(hero,'Death’s Embrace','#ff5a7a');snd('level',.4)}}
 if(f.hn>0&&!o.dot)n*=1+GR.hin(S.haunt);const sc1=f.pv?pvScale():1;n=Math.max(1,Math.round(n*sc1));if(f.pv)pvHit(f,n,crit,o);else f.hp-=n;f.awake=true;
 if(o.shade&&S.haunt)f.hn=4;if(S.hemo&&!o.dot&&(o.blood||mine&&crit)&&f.hp>0){const d=skillDmg()*up(.12,S.hemo);f.bleed={t:5,d:Math.max(f.bleed?f.bleed.d:0,d),a:f.bleed?f.bleed.a:0}}
 float(f,n+(crit?'!':''),o.dot?o.c:crit?'#ecc65c':o.ally?'#b9d0c0':'#f3e9d6');
 if(!o.dot){shake=Math.max(shake,crit?5:2);if(!f.b&&!f.pv)move(f,kx*.2,ky*.2);
  const c={z:'#7c1a14',goblin:'#7c1a14',minotaur:'#7c1a14',antlion:'#8a9a3a',wyvern:'#7c1a14'}[f.snd]||'#cfc3a8';if(sparks.length<140)for(let i=0;i<6;i++)sparks.push({x:f.x,y:f.y,z:50+R1(30),vx:R1(3)-1.5+kx*2,vy:R1(3)-1.5+ky*2,vz:60+R1(90),t:0,c});
  if(own){const c=buff('coat');if(c)venom(f,skillDmg()*c);if(S.u)uHit(f,n/sc1)}
  if(mine){hero.fightAt=now;const q=buff('ls')+(S.drink?S.drink*(f.b?.5:1):0);if(q)heal(n*q);}
  if(o.proc)gemHit(f,o);
  if(!o.ally){if(S.ls)steal(n*S.ls,o.proc);
   // gem and passive effects
   if(S.burn){f.burn={t:3,d:Math.max(f.burn?f.burn.d:0,n/sc1*S.burn/3)}}if(S.poison)f.pois={t:3+S.vdur,d:Math.max(f.pois?f.pois.d:0,n/sc1*S.poison*(1+S.vdmg))};
   if(R1()<S.freeze){stun(f,1.4,1);snd('ice',.3)}
   if(o.proc&&R1()<S.burnc)f.burn={t:3,d:Math.max(f.burn?f.burn.d:0,n/sc1*.3)};
   if(o.proc){if(R1()<S.chain){snd('shock',.4);for(const e of near(f,4.5,0).slice(0,3)){boltAt(e.x,e.y);hurt(e,base*S.chainm,0,0,{skill:1})}}}}}
 if(mine&&!o.fu&&S.comb&&(f.burn||f.gbn)&&!(hero.coT>0)&&R1()<S.comb){hero.coT=1;snd('fireball',.6);burst('fx_blast',f.x,f.y,.6,-20);waves.push({k:'ring',x:f.x,y:f.y,r:2,t:0,l:.35,c:'255,120,40'});const D=dmgNow()*up(.6,S.combn);for(const e of near(f,2,0))if(e!==f)hurt(e,D,0,0,{skill:1,fu:1});if(f.hp>0){hurt(f,D,0,0,{skill:1,fu:1});if(!live(f))return n}}
 if(f.hp<=0)kill(f);else if(!o.dot){snd(f.snd+'hit',.45);if(!f.b&&!f.champ&&!f.pv&&f.a!=f.atk&&R1()<.6){f.a='hit';f.t=0}}return n}
const rate=()=>auto?BAL.AUTO:1;
// weaker monsters teach less: all of it up to 5 levels below the hero, then a tenth less for each level, nothing from 15 on
const xpCut=d=>Math.max(0,Math.min(1,(15-d)/10));
function kill(f){if(f.pv)return;egoFeed();f.a='die';f.t=0;if(hero.yard&&!over)claim(f);if(!over&&S.spread&&f.cu>0){f.cu=0;const L=near(f,5,0).sort((a,b)=>(a.cu>0)-(b.cu>0)||dist(a,f)-dist(b,f)).slice(0,1+(S.spread>1)+(S.spread>3));if(L.length)snd('shadow',.5);for(const e of L){e.cu=8;e.cuv=f.cuv;waves.push({k:'chop',x0:f.x,y0:f.y,e,t:0,l:.4,D:skillDmg()*up(.5,S.spread)})}}if(!over&&S.wildf&&(f.burn||f.gbn)){const L=near(f,4,0).filter(e=>!e.burn||e.burn.t<2).slice(0,2);for(const e of L){ignite(e,skillDmg()*up(.2,S.wildf),4);waves.push({k:'ember',x0:f.x,y0:f.y,x:e.x,y:e.y,t:0,l:.35})}}
 if(!over&&S.shatter&&(f.chl>0||f.fz>0)){const D=dmgNow()*up(.6,S.shatter);snd('ice',.6);burst('fx_freeze',f.x,f.y,1,-24);waves.push({k:'ring',x:f.x,y:f.y,r:2.5,t:0,l:.4,c:'150,220,255'});for(const e of near(f,2.5,0)){const l=dist(e,f)||1;hurt(e,D,(e.x-f.x)/l,(e.y-f.y)/l,{skill:1,fu:1,ally:1,clone:1})}}
 f.fz=f.st=0;snd(f.snd+'die');slain++;P.kills++;if(P.run)P.run.kills++;const ti=f.mt??themeOf(f.th),q=rate(),lucky=(p)=>R1()<p*q;
 const xk=xpCut(P.level-f.th);if(xk)gainXp(Math.max(trip?0:1,Math.round(BAL.xp(f.th)*(f.b?f.b.mini?6:14:f.champ?3.2:FOES[f.k].hp)*q*xk+R1()*(trip?.9*xk:0))));
 if(!over){const u=hero.buffs.find(b=>b.k=='unchain');if(u&&(u.more=(u.more||0)+1)<=5){u.t+=1;float(hero,'+1 second','#ff7a3a')}}
 if(S.feast&&!over){heal(S.maxhp*WA.feast(S.feast),1);const q=hero.buffs.find(b=>b.k=='feast'),c=Math.min(5,(q?q.n:0)+1);hero.buffs=hero.buffs.filter(b=>b!==q).concat({k:'feast',n:c,t:4,as:c*WA.feastas(S.feast)})}
 if(S.harvH&&!over&&poisoned(f)){heal(S.maxhp*S.harvH,1);hero.mp=Math.min(S.maxmp,hero.mp+S.maxmp*S.harvM)}
 if(S.relent&&!over)for(const k in cool)cool[k]-=S.relent;
 if(S.kheal&&!over)heal(S.maxhp*S.kheal,1);if(!over)uKill(f);
 if(S.souls&&!over&&dist(f,hero)<8){hero.mp=Math.min(S.maxmp,hero.mp+S.maxmp*GR.soulm(S.souls));waves.push({k:'soul',x0:f.x,y0:f.y,t:0,l:.55});if((hero.souls||0)<GR.souls&&(hero.souls=(hero.souls||0)+1)==GR.souls){float(hero,'8 souls','#cbb0ff');snd('level',.35)}}
 if(S.onkill&&!over){heal(S.maxhp*S.onkill);hero.mp=Math.min(S.maxmp,hero.mp+S.maxmp*S.onkill)}
 if(trip)tripKill();else{tick4('kill',q,ti);if(f.champ)tick4('champ',q)}
 passXp((f.b?f.b.mini?PASSKILL.mini:PASSKILL.boss:f.champ?PASSKILL.champ:PASSKILL.mob)*(trip?PASSTRIP:1));
 if(f.b&&R1()<(f.b.mini?MINIBS:BOSSBS)*(trip?.25:1))toss(f,'bs',1);
 if(trip)dqTick('trip');else{dqTick('kill');dqTick('area',1,ti);if(f.champ)dqTick('champ')}if(f.b)dqTick('boss');
 const G=BAL.gold(f.th)*(1+S.gold);
 if(R1()<COREDROP[f.b?f.b.mini?1:2:0]*S.drop*(trip?.25:1))toss(f,'mat',1,'co');
 dropLuck(f);dropDoran(f);
 if(R1()<SCROLLDROP*(trip?.25:1))toss(f,'mat',1,'rs');
 if(f.b){const mini=f.b.mini,first=!trip&&!mini&&!P.won.includes(ti);toss(f,'gold',Math.max(1,Math.round(G*(first?26:mini?8:14)*(first?1:q))));const m=Math.round((first?12:mini?5:7)*(first?1:q));if(m)toss(f,'mat',m,ti);if(first||lucky(TRODROP[mini?'mini':'boss']*(trip?TRODROP.trip:S.drop)))toss(f,'tro',1,troOf(f.b));for(let i=0;i<(first?2:1);i++)if(first||lucky(mini?.35:.6))dropGem(f,1);toss(f,'pot',first?3:1,anyPot(f.th));dropGear(f,first);
  if(first)P.won.push(ti);say(f.b.name+' is slain',3600);if(first)learned(f.th,1);snd('level',.6);if(!mini&&!trip){zones=[];clouds=[];for(const e of foes)if(e!==f&&live(e)){e.a='die';e.t=0}}save(1)}
 else{const w=trip?1:0,on=(k,sure)=>sure&&!trip||R1()<BAL.drop[k][w]*S.drop;if(on('gold'))toss(f,'gold',Math.max(1,Math.round(G*(.7+R1(.6))*(f.champ?4:1)*q)));if(on('mat',f.champ))toss(f,'mat',f.champ&&!trip?4:1,ti);if(on('scrap',f.champ))toss(f,'mat',f.champ&&!trip?3:1,'s');const gm=gemRoll(f.th);if(on('fern'))toss(f,'mat',1,'f');for(const k of rawsAt(trip?ti*10+(P.deep>ti*10+3?5:1):fl))if(R1()<RAWRATE[k]*S.drop*(trip?.25:1))toss(f,'mat',1,k);if(gm)dropGem(f,0,gm);foeGear(f);if(on('pot'))toss(f,'pot',1,anyPot(f.th))}
 if(!trip&&mb&&!mb.out&&slain>=mb.at)popMini();
 if(!trip&&exit&&!exit.on&&(f.b&&!f.b.mini||(!bossRef||bossRef.b.mini)&&slain>=Math.ceil(total*BAL.clear(fl))&&(!mb||mb.out&&!live(bossRef)))){exit.on=1;snd('gate',.7);if(!f.b)say('You can descend now')}
 goal();hud()}
// ---------- bosses that turn up, and the gear they leave ----------
function arrive(b,x,y,th){const m=foe(b.k,x,y,th,b);m.awake=true;foes.push(m);bossRef=m;if(b.pf)paint(b.pf,x,y,2.6,1);else burst('fx_blast',x,y,1.5,-20);snd('roar',.8);shake=Math.max(shake,10);say(b.name,3400,b.mini?'#ffb070':'#ff6a55');hud();return m}
function popMini(){mb.out=1;const F=flood(hero.x|0,hero.y|0);let P0=[];for(let k=0;k<N*N;k++)if(F[k]>3&&F[k]<8&&free(k%N+.5,(k/N|0)+.5,.4))P0.push(k);const k=P0.length?any(P0):(exit.y|0)*N+(exit.x|0);arrive(mb.b,k%N+.5,(k/N|0)+.5,fl)}
// one random piece the hero's class can use: weapon, armour or accessory
const OTHERDROP=.2; // how much of the gear that monsters drop is weapon or armor for another class
function dropped(t,l,Q){if(R1()>=OTHERDROP)return randomGear(t,l,Q);const me=P.cls;P.cls=any(Object.keys(CLASSES).filter(c=>c!=me));try{let it;do it=randomGear(t,l,Q);while(it.s=='ring'||it.s=='amulet');return it}finally{P.cls=me}}
function randomGear(t,l,Q){let r=R1(),q=0;while(q<4&&(r-=Q[q])>=0)q++;const z=R1(),W=forgeW(P.cls),s=z<.28?'main':z<.5?any(['ring','amulet']):any(['head','chest','hands','legs','feet'].concat(['knight','mage'].includes(cls().arm)?['off']:[])),mg=s=='off'&&cls().arm=='mage';return mk(s=='main'?any(W):mg?any(['book','orb']):s,s,t,l,q,(mg||hasV(s))&&R1()<.25?1:0)}
// gear from ordinary monsters: Common, or Uncommon one time in four. Up to which level, then the chance; expeditions a quarter of it.
const NORMGEAR=[[10,.04],[20,.05],[35,.06],[1e9,.07]],gearChance=l=>NORMGEAR.find(t=>l<=t[0])[1]*S.drop*(trip?.25:1);
function foeGear(f){if(R1()>=gearChance(f.th))return;const t=Math.min(themeOf(P.deep),themeOf(f.th));toss(f,'gear',1,dropped(t,Math.max(t*10+1,Math.min(t*10+10,f.th)),[.75,.25,0,0,0]))}
function luckRing(f){const R=LUCKQ.find(r=>f<=r[0]);if(!R)return null;let r=R1(),q=0;while(q<3&&(r-=R[1][q])>=0)q++;return{b:'luck',s:'ring',t:themeOf(f),l:Math.max(1,f),q,st:luckSt(q),u:0,so:[]}}
function dropLuck(f){if(trip||f.th>20||R1()>=LUCKDROP[f.b?f.b.mini?1:2:0]*S.drop)return;toss(f,'gear',1,luckRing(f.th))}
function dropDoran(f){if(trip||R1()>=DORAN.drop*S.drop)return;const R=DORAN.q.find(r=>f.th<=r[0]);if(!R)return;let r=R1(),q=R[1].findIndex(x=>x>0);while(q<4&&(r-=R[1][q])>=0)q++;toss(f,'gear',1,{b:'doran',s:'amulet',t:themeOf(f.th),l:Math.max(1,f.th),q,st:doranSt(q),u:0,so:[]})}
function dropGear(f,first){const D=GEARDROP[(trip?'trip':'')+(trip?f.b.mini?'Mini':'Boss':f.b.mini?'mini':'boss')],n=trip?+(R1()<D.n*S.drop):D.n+(first?1:0)+(f.b.mini&&R1()<.25*S.drop?1:0),t=Math.min(themeOf(P.deep),themeOf(f.th)),l=Math.max(t*10+1,Math.min(t*10+10,f.th));for(let i=0;i<n;i++)toss(f,'gear',1,dropped(t,l,D.q))}
// gems from ordinary monsters: up to which floor, then the chance of a Chipped, Flawed and Polished one. Your luck raises them.
const GEMT=[[20,.05,0,0],[30,.07,.03,0],[50,.08,.05,0],[70,.10,.07,.03],[1e9,.15,.10,.05]],TRIPGEM=.25; // an expedition uses the row of its area's level, at a quarter of the chance
const gemRow=f=>{const l=trip?AREAS[trip.a].lv:f;return GEMT.find(t=>l<=t[0])};
const gemRoll=f=>{const[,a,b,c]=gemRow(f),k=S.drop*(trip?TRIPGEM:1),r=R1();return r<c*k?3:r<(c+b)*k?2:r<(c+b+a)*k?1:0};
// a gem that is sure to come (bosses, chests, the shop) follows the same proportions; bosses get the better of two tries
const gemQ=(f,b)=>{const[,x,y,z]=gemRow(f),one=()=>{const r=R1()*(x+y+z);return r<z?3:r<z+y?2:1};return b?Math.max(one(),one()):one()};
function dropGem(f,b,g){toss(f,'gem',1,anyGem(),g||gemQ(f.th,b))}
function toss(f,k,n,i,g){if(trip&&k=='pot'){k='mat';i='f'} // no potions on an expedition, ferns to brew them instead
 let x=f.x+R1(1.2)-.6,y=f.y+R1(1.2)-.6;if(!free(x,y)){x=f.x;y=f.y}loot.push({k,x,y,n,i,g,t:0,fx:f.x,fy:f.y,p:R1(6)});if(k=='gem'||k=='tro'||k=='bs')snd('loot',.5)}
const matName=(i,n)=>i=='xb'?n>1?'Exp boost potions':'Exp boost potion':i=='rs'?n>1?'Return scrolls':'Return scroll':RAW[i]?RAW[i][0]:i=='s'?'Metal scrap':i=='f'?n>1?'Ferns':'Fern':THEMES[i].mat,matIcon=i=>i=='rs'||i=='xb'?i:RAW[i]?'m'+RAW[i][1]:i=='s'?'m0':i=='f'?951:+i==0?'m1':'m'+(17+ +i);
// everything picked up during a run is written down for the summary; getting old belongings back is not loot
function pick1(o){const R=o.k=='grave'?null:P.run;if(!R)return pick2(o);const n=P.bag.length,g=P.gold,c=new Map(stacks().map(e=>[e.join('_'),holdN(P,e)]));pick2(o);
 R.gold+=P.gold-g;if(P.bag.length>n&&R.bag.length<RUNCAP)R.bag.push(P.bag[P.bag.length-1]);
 for(const e of stacks()){const[t,k,q]=e,d=holdN(P,e)-(c.get(e.join('_'))||0);if(d<=0)continue;if(t=='p')R.pot[k][q]+=d;else if(t=='g')(R.gems[k]||(R.gems[k]=[0,0,0,0]))[q]+=d;else R.mats[k]=(R.mats[k]||0)+d}}
// down in the dungeon a full bag takes nothing more: it stays on the floor until there is room. a stack that is already in the bag still grows
const pickE=o=>o.k=='pot'?['p',...o.i]:o.k=='gem'?['g',o.i,o.g]:o.k=='mat'||o.k=='tro'?['m',String(o.i)]:0;
function noRoom(o){if(trip||used()<slotsOf())return false;if(o.k=='gear')return true;const e=pickE(o);return!!e&&!holdN(P,e)}
let fullT=-9;function fullWarn(){if(now-fullT<2.2)return;fullT=now;float(hero,'Inventory is full','#ff5a4a',1);snd('cloth',.5)}
function pick2(o){o.got=1;if(o.k=='grave')dig(o.q);else if(o.k=='pot'){addPot(o.i[0],o.i[1],o.n);float(hero,potName(...o.i),o.i[0]=='h'?'#ff8a78':'#8ab4ff');snd('potion',.35)}
 else if(o.k=='gold'){P.gold+=o.n;dqTick('gold',o.n);if(trip)trip.got.g+=o.n;float(hero,'+'+GOLDF(o.n)+' gold','#ecc65c');snd('coins',.4)}
 else if(o.k=='mat'){mat(o.i,o.n);if(o.i!='rs')dqTick('mat',o.n);if(trip)trip.got.m[o.i]=(trip.got.m[o.i]||0)+o.n;float(hero,'+'+o.n+' '+matName(o.i,o.n),lootC(o));snd('metal',.25)}
 else if(o.k=='bs'){P.bs=(P.bs||0)+1;say('Blood stone',3200,'#ff5a5a');snd('level',.6);snd('loot',.8);save(1)}
 else if(o.k=='tro'){mat(o.i,o.n);say(troName(o.i),2600,lootC(o));snd('level',.4)}
 else if(o.k=='gem'){gem(o.i,o.g,1);if(trip)trip.got.gem++;ting(o.g)}
 else if(o.k=='gear'){if(used()<slotsOf()){P.bag.push(o.i);fresh++;say(nameOf(o.i)+', '+RAR[o.i.q][0],3400,lootC(o))}else{scrapOf(o.i);say('Your bag is full',2000)}if(trip)trip.got.gear=(trip.got.gear||0)+1;snd('metal');snd('loot',.7)}
 else if(o.k=='find'){tick4('find',1);say('Found: '+o.what,3600);snd('page',.8)}
 else if(o.k=='chest'){snd('chest',.8);const at={x:o.x,y:o.y,th:fl};P.ch=0;toss(at,'gold',Math.max(1,Math.round(BAL.gold(fl)*9)));const ti=themeOf(fl);toss(at,'mat',3+R1(3)|0,ti);toss(at,'mat',3+R1(3)|0,'s');toss(at,'gear',1,randomGear(ti,Math.max(ti*10+1,Math.min(ti*10+10,fl)),chestRow(fl)[2]));if(R1()<.5)toss(at,'mat',1,'rs')}
 hud()}
// ---------- damage to the hero and the summoned dead ----------
// src = who did it, also for shots and ground strikes; fire can leave you burning
// the Bone Guard's shield: what he has left is taken before the hero's life. Only an empty shield fells him
function soak(n){const v=hero.ds;if(v&&n>0){const q=Math.min(v.hp,n);v.hp-=q;v.flash=.25;float(hero,'-'+q,'#ffe08a');n-=q;if(v.hp<=0)divineEnd()}const c=hero.ice;if(c&&n>0){const q=Math.min(c.hp,n);c.hp-=q;c.flash=.25;float(hero,'-'+q,'#a8e4ff');n-=q;if(c.hp<=0)thaw()}const w=hero.ward;if(w&&n>0){const q=Math.min(w.hp,n);w.hp-=q;w.flash=.25;float(hero,'-'+q,'#ffe08a');n-=q;if(w.hp<=0)hero.ward=null}if(n>0)hero.dmT=now;return n}
// a wave of aura in front of the hero, everything in it is hit at once
function auraCone(w,r,D,kb,small){const dx=Math.cos(w),dy=Math.sin(w);waves.push({k:'cone',x:hero.x,y:hero.y,w,r,t:0,l:small?.32:.45,small});for(const f of near(hero,r)){const l=dist(f,hero)||1,ux=(f.x-hero.x)/l,uy=(f.y-hero.y)/l;if(ux*dx+uy*dy<.55&&l>.8)continue;hurt(f,D,ux,uy,{skill:1});if(kb&&live(f)&&!f.b)f.kb={x:ux,y:uy,t:KBT,v:kb/KBT}}}
// ---------- the Sorcerer ----------
function chill(f,s){if(live(f))f.chl=Math.max(f.chl||0,f.b?s*.6:s)}
function ignite(f,d,t){if(live(f))f.burn={t:Math.max(t,f.burn?f.burn.t:0),d:Math.max(d,f.burn?f.burn.d:0),a:f.burn?f.burn.a:0}}
// where an area skill does the most: the enemy with the most others around it, bosses first
function crowd(r){const L=near(hero,9);let b=L[0],w=-1;for(const f of L){let q=f.b?6:f.champ?2:0;for(const e of L)if(dist(e,f)<r)q++;q-=dist(f,hero)*.05;if(q>w){w=q;b=f}}return b}
let barT=0;
function thaw(){const c=hero.ice;if(!c)return;hero.ice=null;snd('ice',.8);burst('fx_freeze',hero.x,hero.y,1.2,-24)}
function weave(dt){if(barT>0)barT-=dt;if(hero.coT>0)hero.coT-=dt;if(hero.con&&(hero.con.t-=dt)<=0)hero.con=null;
 if(S.bwill){let c=0;for(const f of foes)if(live(f)&&(f.burn||f.gbn)&&dist(f,hero)<9)c++;hero.bw=Math.min(5,c)}
 if(hero.zap){const f=hero.zap;hero.zap=null;if(live(f))thunderclap(f)}
 if(S.barr&&fl&&barT<=0&&hero.hp>0&&hero.hp<S.maxhp*.35){barT=40;const hp=Math.round(S.maxhp*up(.2,S.barr));hero.ice={hp,mhp:hp,t:8,up:0};snd('ice',.9);float(hero,`Ice ${GOLDF(hp)}`,'#a8e4ff')}
 const c=hero.ice;if(c){c.up+=dt;if(c.flash>0)c.flash-=dt;if((c.t-=dt)<=0)thaw()}
 const s=hero.serp;if(s){s.t+=dt;s.w+=dt;s.tr.unshift([s.x,s.y]);if(s.tr.length>26)s.tr.pop();if(!s.tg||!live(s.tg)||!foes.includes(s.tg))s.tg=near(s,8,0)[0]||null;const f=s.tg;if(!f){if((s.miss=(s.miss||0)+dt)>1)hero.serp=null}else{
   if(s.rest>0){s.rest-=dt;s.an+=dt*8.5;s.x=f.x+Math.cos(s.an)*1.15;s.y=f.y+Math.sin(s.an)*1.15}else{const l=dist(f,s)||1,v=10*dt;if(l>.45+v){s.x+=(f.x-s.x)/l*v-(f.y-s.y)/l*Math.sin(s.w*13)*.06;s.y+=(f.y-s.y)/l*v+(f.x-s.x)/l*Math.sin(s.w*13)*.06}else{s.n--;snd('fireball',.35);hurt(f,s.D,0,0,{skill:1});ignite(f,s.dot,4);s.bit=s.bit||new Map();s.bit.set(f,(s.bit.get(f)||0)+1);const o=near(s,6,0).filter(e=>e!==f).sort((a,b)=>(s.bit.get(a)||0)-(s.bit.get(b)||0)||dist(a,s)-dist(b,s))[0];if(o)s.tg=o;else{s.rest=.5;s.an=Math.atan2(s.y-f.y,s.x-f.x)}}}
   if(s.n<=0||s.t>7){for(let i=0;i<10;i++)sparks.push({x:s.x,y:s.y,z:40,vx:R1(3)-1.5,vy:R1(3)-1.5,vz:R1(90),t:.5,c:'#ff9a3a'});hero.serp=null}}}
 if(hero.stars){for(const m of hero.stars){m.t+=dt;if(m.t<m.T)continue;m.gone=1;snd('fireball',1);snd('gravehit',.8);shake=16;burst('fx_blast',m.x,m.y,m.big?1.5:1,-20);waves.push({k:'ring',x:m.x,y:m.y,r:m.r*1.1,t:0,l:.6,...(m.big?{crack:R1(6)}:{}),c:'255,120,40'});for(const f of near(m,m.r,0)){const l=dist(f,m)||1;hurt(f,m.D,(f.x-m.x)/l,(f.y-m.y)/l,{skill:1})}if(m.dot)hero.lava={x:m.x,y:m.y,r:m.r,t:4,T:4,k:.5,D:m.dot}}hero.stars=hero.stars.filter(m=>!m.gone)}
 const v=hero.lava;if(v){v.t-=dt;if((v.k-=dt)<=0){v.k+=1;for(const f of near(v,v.r,0))hurt(f,v.D,0,0,{skill:1,ally:1,clone:1})}if(v.t<=0)hero.lava=null}
 const w=hero.wheart;if(w){w.t-=dt;if((w.k-=dt)<=0){w.k+=.5;const L=near(w,w.r,0);if(L.length)snd('ice',.25);for(const f of L){hurt(f,w.D,0,0,{skill:1,ally:1,clone:1});chill(f,2)}}if(w.t<=0){burst('fx_freeze',w.x,w.y,1.2,-60);snd('ice',.9);waves.push({k:'ishards',x:w.x,y:w.y,z:158,n:16,v:260,t:0,l:.9,w:R1(6)},{k:'ring',x:w.x,y:w.y,r:w.r,t:0,l:.5,c:'140,215,255'});hero.wheart=null}}
 const e=hero.seye;if(e){e.t+=dt;if((e.k-=dt)<=0&&e.n>0){e.k+=.5;e.n--;const L=near(e,e.r,0),f=L.length&&(L.find(q=>q.b&&R1()<.6)||any(L)),x=f?f.x:e.x+R1(e.r)-e.r/2,y=f?f.y:e.y+R1(e.r)-e.r/2;e.hit={x,y,t:e.t,w:R1(6)};burst('fx_spark_blue',x,y,1.2,20);snd('shock',.6);shake=Math.max(shake,4);if(f)hurt(f,e.D,0,0,{skill:1})}if(e.t>5.4)hero.seye=null}}
// Static Charge: a heavy strike, and sparks that run over the floor to everyone near it
function thunderclap(f){const x=f.x,y=f.y,D=dmgNow(),near1=near(f,2.5,0).filter(e=>e!==f),P0=[],to=(X,Y,d)=>{const n=Math.max(4,Math.round(d*4)),p=[[x,y]],a=Math.atan2(Y-y,X-x)+Math.PI/2;for(let i=1;i<=n;i++){const u=i/n,j=(i==n?0:R1(.5)-.25);p.push([x+(X-x)*u+Math.cos(a)*j,y+(Y-y)*u+Math.sin(a)*j])}P0.push(p)};
 for(const e of near1.slice(0,8))to(e.x,e.y,dist(e,f));const a0=R1(6.28),m=Math.max(3,7-near1.length);for(let i=0;i<m;i++){const a=a0+i*6.283/m+R1(.5),d=1.3+R1(1.2);to(x+Math.cos(a)*d,y+Math.sin(a)*d,d)}
 waves.push({k:'clap',x,y,p:P0,t:0,l:.75,s:R1(80)-40},{k:'ring',x,y,r:2.5,t:0,l:.4,c:'150,175,255'});burst('fx_thunderstrike',x,y,1.25,0,0,.34);bang(.8);shake=Math.max(shake,11);
 hurt(f,D*up(1,S.statc),0,0,{skill:1,fu:1});for(const e of near1){burst('fx_spark_blue',e.x,e.y,.8,20);hurt(e,D*.2,0,0,{skill:1,fu:1})}}
// ---------- the Gravecaller ----------
const graveArt=()=>{if(!img.gravemagic)load('gravemagic')},T0skill=A=>A.t!='summon'&&A.t!='wall'&&A.t!='buff';
const bloodSplash=(x,y,k=1,l=.6)=>{graveArt();waves.push({k:'bsplash',x,y,s:k,t:0,l});for(let i=0;i<9*k&&sparks.length<150;i++)sparks.push({x,y,z:20+R1(40),vx:R1(4)-2,vy:R1(4)-2,vz:50+R1(110),t:.4,c:R1()<.5?'#c8141e':'#8a0a12'})};
// the bone archers of the passive skill: they come with the skeletons and leave with them
function archers(n,life){if(!S.archer)return;for(const a of allies)if(a.id=='archer')a.life=Math.min(a.life,.01);load('skeleton_archer');const hp=S.maxhp*.3*(1+S.minion);for(let i=0;i<(S.archer>3?2:1);i++){const w=R1(6.28);let x=hero.x+Math.cos(w)*1.1,y=hero.y+Math.sin(w)*1.1;if(!free(x,y)){x=hero.x;y=hero.y}allies.push({id:'archer',k:'skeleton_archer',x,y,hp,mhp:hp,m:up(.5,S.archer),shot:'arrows',life:life+.8,rise:.8,sp:2.9,str:1,sc:.92,d:hero.d,a:'stance',t:0,cd:.4,atk:'shoot'});waves.push({k:'ghand',x,y,t:0,l:1.35,s:R1(9)})}}
// Night of the Dead: the ground around the spot is a graveyard for ten seconds. q: those who died there and will get up
const YARD={T:10,r:5.5,out:.7,max:9};
function nightfall(n,U){for(const k of['graveyard','gravemagic','skeleton'])if(!img[k])load(k);const y=hero.yard={x:hero.x,y:hero.y,n,t:0,T:YARD.T,r:YARD.r,D:U(.5),m:ug(.8,n),k:.9,h:.5,q:[],w:R1(6)};shake=Math.max(shake,16);snd('gate',1);snd('roar',.6);snd('shadow',.9);
 for(const a of allies)if(a.id=='yard')a.life=Math.min(a.life,.01);const c=3+((n-1)/3|0);for(let i=0;i<c;i++){const a=y.w+i*6.283/c;let X=y.x+Math.cos(a)*2,Z=y.y+Math.sin(a)*2;if(!free(X,Z)){X=y.x+Math.cos(a)*.9;Z=y.y+Math.sin(a)*.9}if(!free(X,Z)){X=y.x;Z=y.y}wake('skeleton',X,Z,i&7,1.1+i*.3)}}
// one of the dead gets up: rise .8 is the time it needs to stand
function wake(k,x,y,d,wait=.8,sc=.92){const Y=hero.yard,A=atlas[k],hp=S.maxhp*.42*(1+S.minion);if(!A||!A.swing||!A.die)k='skeleton';load(k);allies.push({id:'yard',k,x,y,hp,mhp:hp,m:Y.m,life:Math.max(6,Y.T-Y.t)+wait,rise:wait,sp:2.9,str:1,sc,d,a:'stance',t:0,cd:.3,atk:'swing',risen:1});waves.push({k:'ghand',x,y,t:-Math.max(0,wait-.8),l:1.35,s:R1(9)})}
const claim=f=>{const Y=hero.yard;if(!f.b&&Y.t<Y.T&&dist(f,Y)<Y.r+.6&&allies.filter(a=>a.id=='yard'&&live(a)).length+Y.q.length<YARD.max)Y.q.push({f,t:.75})};
function yardOn(dt){const Y=hero.yard;Y.t+=dt;if(Y.t>=Y.T+YARD.out){hero.yard=null;return}if(Y.t>=Y.T)return;
 for(const f of near(Y,Y.r,0))f.slw=.25;
 if((Y.k-=dt)<=0){Y.k+=1;const L=near(Y,Y.r,0);if(L.length)snd('gravehit',.35);for(const f of L)hurt(f,Y.D,0,0,{skill:1,ally:1,clone:1})}
 // the hands take hold of four at a time, those who were not held last first
 if((Y.h-=dt)<=0){Y.h+=1.6;const L=near(Y,Y.r,0).sort((a,b)=>(a.hgr||0)-(b.hgr||0)).slice(0,4);for(const f of L){f.root=Math.max(f.root||0,f.b?.6:1.35);f.hgr=now+1.5;waves.push({k:'grab',f,x:f.x,y:f.y,t:0,l:1.5,s:R1(9)})}if(L.length)snd('metal',.25)}
 for(const q of Y.q){q.t-=dt;if(q.t<=0&&!q.f.used){q.f.used=1;q.f.t=999;wake(q.f.k,q.f.x,q.f.y,q.f.d,.8,q.f.sc)}}Y.q=Y.q.filter(q=>q.t>0)}
function grave(dt){if(hero.yard)yardOn(dt);
 // Blood Drain: ten sips in three seconds. Whoever dies or gets too far away is replaced by the nearest other
 const c=hero.drn;if(c){c.t+=dt;c.L=c.L.filter(f=>live(f)&&foes.includes(f)&&dist(f,hero)<c.A.r+2.5);if(c.L.length<c.c)for(const f of near(hero,c.A.r))if(c.L.length<c.c&&!c.L.includes(f))c.L.push(f);
  if(c.t>=c.nx&&c.nx<=c.A.dur){c.nx+=.3;let sum=0;for(const f of[...c.L])sum+=hurt(f,c.D*.1,0,0,{skill:1,blood:1});if(sum){heal(sum*c.A.heal,1);snd('potion',.3)}}
  c.lost=c.L.length?0:c.lost+dt;if(c.t>c.A.dur+.1||c.lost>.7)hero.drn=null}
 // Blood Nova: the circle fills, then the spikes break out
 const b=hero.bnv;if(b){b.t+=dt;if(b.t>=b.T){hero.bnv=null;const A=b.A;snd('gravehit',1);snd('fireball',.6);snd('metal',.4);shake=Math.max(shake,15);waves.push({k:'bspikes',x:hero.x,y:hero.y,r:A.r,t:0,l:1.7,w:R1(6)},{k:'ring',x:hero.x,y:hero.y,r:A.r,t:0,l:.45,c:'255,50,60'});bloodSplash(hero.x,hero.y,2);let sum=0;for(const f of near(hero,A.r)){const l=dist(f,hero)||1;sum+=hurt(f,b.D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1,blood:1})}heal(sum*A.heal,1)}}
 // Haunting Skulls: they rise around her, then each picks somebody
 const q=hero.skl;if(q){q.t+=dt;for(const s of q.L){s.t+=dt;if(s.t<.4){const u=Math.max(0,s.t/.4+.25),a=s.a+q.t*4;s.vx=-Math.sin(a)*4;s.vy=Math.cos(a)*4;s.x=hero.x+Math.cos(a)*.85*Math.min(1,u);s.y=hero.y+Math.sin(a)*.85*Math.min(1,u);continue}
   if(!s.tg||!live(s.tg)||!foes.includes(s.tg)){const L=near(s,9,0);const H=q.H||(q.H=new Set);s.tg=L.find(f=>!H.has(f)&&!q.L.some(o=>o!==s&&o.tg===f&&!o.gone))||L[s.i%Math.max(1,L.length)]||null}
   const f=s.tg,v=Math.min(13,6+s.t*7);if(f){const l=dist(f,s)||.01,k=Math.min(1,dt*(5+s.t*9));s.vx+=((f.x-s.x)/l*v-s.vx)*k;s.vy+=((f.y-s.y)/l*v-s.vy)*k;if(l<.45+(f.sc-1)*.3){s.gone=1;q.H.add(f);snd('shadow',.45);waves.push({k:'spook',x:f.x,y:f.y,t:0,l:.5,f:s.i%2?1:-1});hurt(f,q.D,s.vx/v,s.vy/v,{skill:1,shade:1})}}
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.tr.unshift([s.x,s.y]);if(s.tr.length>9)s.tr.pop();if(s.t>3.2)s.gone=1}q.L=q.L.filter(s=>!s.gone);if(!q.L.length)hero.skl=null}
 // Wraith Form: a cold touch twice a second
 const w=hero.buffs.find(b=>b.touch);if(w&&(w.nx-=dt)<=0){w.nx+=.5;for(const f of near(hero,1.6,0))hurt(f,skillDmg()*w.touch,0,0,{skill:1,shade:1,ally:1,clone:1})}
 // the leaping curse arrives
 for(const w of waves)if(w.k=='chop'&&!w.hit&&w.t+dt>=w.l){w.hit=1;if(live(w.e)){waves.push({k:'spook',x:w.e.x,y:w.e.y,t:0,l:.5,f:1});hurt(w.e,w.D,0,0,{skill:1,shade:1,fu:1,ally:1,clone:1})}}}
// ---------- the ultimates ----------
// Convergence: when the frost strikes, when the first lightning is aimed, how long a target is marked before it is struck, when the star appears, and when all is over
const TRI={ice:.55,bolt:1.15,aim:.5,star:3.25,land:4.1,end:5};
function wonders(dt){grave(dt);ults2(dt);const d=hero.dawn;hero.dawnin=0;if(d){const t0=d.t;d.t+=dt;if(t0<d.T&&d.t>=d.T){snd('gravehit',1);snd('metal',1);snd('fireball',.8);shake=22;waves.push({k:'ring',x:d.x,y:d.y,r:5,t:0,l:.8,holy:1,crack:R1(6)},{k:'ring',x:d.x,y:d.y,r:3,t:0,l:.5,holy:1});for(const f of near(d,5,0)){const l=dist(f,d)||1;hurt(f,d.D,(f.x-d.x)/l,(f.y-d.y)/l,{skill:1});if(live(f))stun(f,1)}}
   if(d.t>=d.T){hero.dawnin=dist(d,hero)<3.5?1:0;if((d.k-=dt)<=0){d.k+=1;waves.push({k:'ring',x:d.x,y:d.y,r:3.5,t:0,l:.6,holy:1});for(const f of near(d,3.5,0))hurt(f,d.p,0,0,{skill:1,ally:1,clone:1});if(hero.dawnin)heal(S.maxhp*.02,1)}}if(d.t>d.T+6.1)hero.dawn=null}
 const q=hero.night;if(q){q.t+=dt;hero.inv=Math.max(hero.inv,.3);hero.cd=Math.max(hero.cd,.2);for(const s of q.S)if(s.on>0)s.on-=dt;const g0=q.go;
  if(g0){const v=Math.min(g0.l-g0.s,20*dt),k=Math.max(1,Math.ceil(v/.5));for(let i=0;i<k;i++){g0.s+=v/k;q.px=g0.x+g0.dx*g0.s;q.py=g0.y+g0.dy*g0.s;if(!g0.back)for(const f of foes)if(live(f)&&!g0.hit.has(f)&&Math.hypot(f.x-q.px,f.y-q.py)<1.15+(f.sc-1)*.35){g0.hit.add(f);snd('swing',.5);shake=Math.max(shake,5);waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.32});hurt(f,q.D,g0.dx*.5,g0.dy*.5,{skill:1})}}
   if(g0.s>=g0.l-1e-6){waves.push({k:'trail',c:1,x:g0.x,y:g0.y,X:q.px,Y:q.py,t:0,l:.35,run:0});q.go=null;if(g0.back){hero.night=null;hero.inv=.6;hero.a='stance';hero.t=0;hero.d=q.d;poof(hero.x,hero.y)}else{q.S[q.at].on=.3;q.wait=.07}}}
  else if((q.wait-=dt)<=0){let to;if(q.n>0){q.n--;let i;do i=R1(5)|0;while(i==q.at);q.at=i;to=q.S[i]}else to={x:q.x,y:q.y,back:1};const dx=to.x-q.px,dy=to.y-q.py,l=Math.hypot(dx,dy)||.01;q.go={x:q.px,y:q.py,dx:dx/l,dy:dy/l,l,s:0,hit:new Set(),back:to.back};q.d=face(dx,dy);snd('swing',.7)}}
 const r=hero.tri;if(r){const t0=r.t;r.t+=dt;if(t0<TRI.ice&&r.t>=TRI.ice){snd('ice',1);shake=Math.max(shake,10);waves.push({k:'ring',x:r.x,y:r.y,r:5,t:0,l:.55,c:'140,215,255'},{k:'icicles',x:r.x,y:r.y,r:5,t:0,l:1.5,w:R1(6)});for(const f of near(r,5,0)){hurt(f,r.f,0,0,{skill:1});if(live(f)){chill(f,5);stun(f,2,1)}}}
   // every bolt first marks the feet of the one it will strike. if that one is gone by then, it takes another
   if(r.n>0&&(r.k-=dt)<=0){r.k+=.2;r.n--;const L=near(r,5,0),free=L.filter(e=>!r.mk.some(m=>m.f===e)),f=L.find(e=>e.b)||(free.length?any(free):L.length?any(L):null);r.mk.push(f?{f,t:0,x:f.x,y:f.y}:{t:0,x:r.x+R1(6)-3,y:r.y+R1(6)-3})}
   for(const m of r.mk){m.t+=dt;if(m.f&&live(m.f)){m.x=m.f.x;m.y=m.f.y}if(m.t<TRI.aim||m.hit)continue;m.hit=1;let f=m.f;if(!f||!live(f)){const L=near(r,5,0);f=L.length?any(L):null;if(f){m.x=f.x;m.y=f.y}}boltAt(m.x,m.y);snd('shock',.6);shake=Math.max(shake,4);if(f)hurt(f,r.s,0,0,{skill:1})}r.mk=r.mk.filter(m=>m.t<TRI.aim+.25);
   if(!r.star&&r.t>TRI.star){r.star=1;(hero.stars=hero.stars||[]).push({x:r.x,y:r.y,r:5,t:0,T:.85,D:r.m,big:1})}if(r.t>TRI.end)hero.tri=null}}
// ---------- the second ultimates ----------
// Ascension: every blow sends the three swords of light after it, one behind the other. u: how long ago a sword was sent
function ascHit(){const a=hero.asc;if(!a||over)return;const f=hero.aim&&live(hero.aim)&&dist(hero.aim,hero)<3.2+(hero.aim.sc-1)*.4?hero.aim:near(hero,3.2)[0];if(!f)return;for(let i=0;i<3;i++)a.q.push({i,f,d:.04+i*.13})}
function ascTick(dt){const a=hero.asc;if(!a)return;a.t+=dt;
 for(const q of a.q)if((q.d-=dt)<=0){const s=a.S[q.i];if(!live(q.f)||!foes.includes(q.f))q.f=near(hero,4)[0];if(!q.f)continue;s.u=0;s.hit=0;s.f=q.f;s.x=q.f.x;s.y=q.f.y;s.sc=q.f.sc;snd('swing',.35)}a.q=a.q.filter(q=>q.d>0);
 for(const s of a.S){s.u+=dt;const f=s.f;if(!f)continue;if(live(f)){s.x=f.x;s.y=f.y}if(!s.hit&&s.u>=.11){s.hit=1;if(live(f)&&foes.includes(f)){waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.3,c:['#b8862a','#ffe08a','#fff']});snd('hit',.35);hurt(f,dmgNow(),0,0,{skill:1,ally:1,clone:1})}}if(s.u>.5)s.f=null}
 if(a.t>=a.T){hero.asc=null;poof(hero.x,hero.y)}}
// World Breaker: a leap and a blow every .8 seconds. The first one is the big one
function wbTick(dt){const w=hero.wb;if(!w)return;hero.cd=Math.max(hero.cd,.15);w.k-=dt;if(w.k<=0&&w.i<w.n&&!(hero.stn>0)&&hero.a!='die'){w.i++;w.k+=UL.wbG;if(w.k<.6)w.k=.6;const one=w.i==1;hero.sma={t:0,wb:1,big:one?1:0};hero.a='swing';hero.relT=SMT;snd('swing',.7);if(one)snd('roar',.7);
  hero.rel=()=>{snd('gravehit',1);snd('fireball',.7);snd('metal',.5);shake=Math.max(shake,one?22:15);paint('quake',hero.x,hero.y,UL.wbR*.86,.75);bursts[bursts.length-1].lo=4;waves.push({k:'ring',x:hero.x,y:hero.y,r:UL.wbR+.25,t:0,l:.5,c:'255,140,50',crack:R1(6)},{k:'ring',x:hero.x,y:hero.y,r:1.5,t:0,l:.35,c:'255,210,120'});dust(UL.wbR);dust(1.2);
   for(const f of near(hero,UL.wbR)){const l=dist(f,hero)||1;hurt(f,skillDmg()*(one?w.A:w.B),(f.x-hero.x)/l*.4,(f.y-hero.y)/l*.4,{skill:1});if(live(f)){f.jmp=now;f.jmh=f.b?12:one?58:42;stun(f,UL.wbS)}}}}
 if(w.i>=w.n&&w.k<=UL.wbG-SMT-.2)hero.wb=null}
// Thousand Cuts: she is never where she was. With one enemy she circles it, with several she goes from one to the next
function tcTick(dt){const q=hero.tc;if(!q)return;q.t+=dt;hero.cd=Math.max(hero.cd,.15);for(const s of q.L)s.t+=dt;q.L=q.L.filter(s=>s.t<.34);if(q.t>=q.T||hero.a=='die'){hero.tc=null;hero.a='stance';hero.t=0;hero.inv=Math.max(hero.inv,.4);poof(hero.x,hero.y);return}
 if((q.k-=dt)>0)return;q.k=Math.max(0,q.k+UL.tcG);const at={x:q.x,y:q.y},L=near(at,6.5);if(!L.length){if((q.w+=UL.tcG)>.6)q.t=q.T;return}q.w=0;
 const O=L.filter(f=>f!==q.f),f=O.length?any(O.slice(0,4)):L[0];q.f=f;let X=q.x,Y=q.y;for(let i=0;i<10;i++){const a=R1(6.2832),r=.8+(f.sc-1)*.35,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;if(free(x,y)&&sees({x,y},f)){X=x;Y=y;break}}
 q.L.push({x:q.x,y:q.y,d:hero.d,t:0});waves.push({k:'tcut',x:f.x,y:f.y,sc:f.sc,w:R1(3.1416),t:0,l:.26});if(Math.hypot(X-q.x,Y-q.y)>1.2)waves.push({k:'trail',c:1,x:q.x,y:q.y,X,Y,t:0,l:.22,run:0});
 q.x=X;q.y=Y;if(!trip){hero.x=X;hero.y=Y}hero.d=face(f.x-X,f.y-Y);hero.a='swing';hero.t=.12;hero.rate=1;hero.struck=true;hero.aim=f;snd('swing',.5);if((q.n++)%3==0)snd('page',.25);hurt(f,q.D,(f.x-X)*.2,(f.y-Y)*.2,{skill:1,crit:R1()<q.c})}
// Blood Ritual: whoever stands in the circle is drained, and the life runs back to the Gravecaller
function brTick(dt){const b=hero.brit;if(!b)return;b.t+=dt;b.x=hero.x;b.y=hero.y;if(b.t>=b.T){hero.brit=null;return}if((b.k-=dt)>0)return;b.k+=.5;const L=near(b,b.r,0);let n=0;for(const f of L)n+=hurt(f,skillDmg()*b.m*.5,0,0,{skill:1,ally:1,clone:1});b.L=L.filter(live).slice(0,6);if(n){snd('potion',.3);heal(Math.min(n*UL.brH,S.maxhp*.03),1)}}
// Reality Disruption: first everything shakes, then the mirages are twice as many and some are as real as she is
function disTick(dt){const d=hero.dis;if(!d)return;d.t+=dt;if(!d.go&&d.t>=UL.rdW){d.go=1;const m=hero.mir||(hero.mir={D:skillDmg()*up(.5,P.sk.deadfall||1),reach:8,every:1,L:[]}),l=d.T-d.t,In=m.L.filter(o=>dist(o,hero)<=d.r+.1);
  const add=o=>{if(m.L.length>=UL.rdX)return;let x=o.x,y=o.y;for(let i=0;i<14;i++){const a=R1(6.2832),X=o.x+Math.cos(a)*1.1,Y=o.y+Math.sin(a)*1.1;if(free(X,Y)&&m.L.every(q=>Math.hypot(q.x-X,q.y-Y)>.65)){x=X;y=Y;break}}m.L.push({x,y,d:o.d,a:9,k:.2+R1(.5),l,x2:1});poof(x,y)};
  for(const o of In){o.l=Math.max(o.l,l);o.x2=1;add(o)}add(hero);for(let i=0;i<d.n&&m.L.length;i++){const o=any(m.L);m.L=m.L.filter(q=>q!==o);makeDop(o,m,l)}
  snd('shadow',.9);snd('shock',.6);snd('page',.8);shake=Math.max(shake,12);waves.push({k:'ring',x:hero.x,y:hero.y,r:d.r,t:0,l:.5,c:'120,220,255'},{k:'ring',x:hero.x,y:hero.y,r:d.r*.6,t:0,l:.4,c:'255,90,220'})}if(d.t>=d.T)hero.dis=null}
// while it lasts, the mirages shoot fire as long as Cinder Arrows burn, and now and then a shot goes through everybody in its way. Critical hits come from her own chance, as always
const disMod=()=>{const d=hero.dis;return d&&d.go?[embN>0,R1()<d.c]:[0,0]};
const ults2=dt=>{ascTick(dt);wbTick(dt);tcTick(dt);brTick(dt);disTick(dt)};
// ---------- the Ranger ----------
// how strong an enemy is, for the bear
const mighty=e=>(e.b?1e12:e.champ?1e11:0)+e.mhp-dist(e,hero)*.01;
let renT=0;
function snag(f,s){s*=f.b?1/3:1;f.root=Math.max(f.root||0,s);f.trp=Math.max(f.trp||0,s+3)}
function lure(a,dt){a.t+=dt;if(!live(a)||a.hp<=0||(a.life-=dt)<=0){if(a.done)return;a.done=1;a.a='die';a.t=9;snd('fireball',.8);snd('ice',.4);shake=Math.max(shake,9);waves.push({k:'ring',x:a.x,y:a.y,r:a.r,t:0,l:.55,c:'120,225,190'});poof(a.x,a.y);burst('fx_spark_blue',a.x,a.y,1.8,30);for(const f of near(a,a.r,0)){const l=dist(f,a)||1;hurt(f,a.D,(f.x-a.x)/l,(f.y-a.y)/l,{skill:1})}return}
 if((a.k0-=dt)<=0){a.k0=.4;for(const f of foes)if(live(f)&&dist(f,a)<a.pull){f.tau=a;f.awake=true}}}
// Charge Shot: the hero stands, the joystick turns the bow, and the arrow flies when the bow is full. Untouched, the bow follows the nearest enemy
// Ice Lances: the hero stands and sends one lance after the other ahead. The stick turns him; close to the line he aims at the nearest enemy by himself
function lanceStop(){hero.lan=null;hero.a='stance';hero.t=0;hero.cd=.1}
function lanceOn(dt,sx,sy){const c=hero.lan,A=c.A;if(!fl||over){hero.lan=null;return}c.t+=dt;
 if(trip){const f=near(hero,9)[0];if(f){const l=dist(f,hero)||1;c.dx=(f.x-hero.x)/l;c.dy=(f.y-hero.y)/l}}
 else if(Math.hypot(sx,sy)>.12){const x=(sx/96+sy/48)/2,y=(sy/48-sx/96)/2,l=Math.hypot(x,y);c.dx=x/l;c.dy=y/l}
 else if(pv&&OPT.aim){const f=prey(9)[0];if(f){const l=dist(f,hero)||1;c.dx=(f.x-hero.x)/l;c.dy=(f.y-hero.y)/l}}
 hero.d=face(c.dx,c.dy);hero.a=wep().rng?'swing':'cast';hero.rate=1;hero.struck=true;hero.cd=.1;hero.t=.2+.05*Math.sin(c.t*31);
 while(c.t>=c.nx&&c.nx<A.dur){c.nx+=A.rate;let dx=c.dx,dy=c.dy;const f=near(hero,9).find(f=>{const l=dist(f,hero)||1;return((f.x-hero.x)*dx+(f.y-hero.y)*dy)/l>.88});if(f){const l=dist(f,hero)||1;dx=(f.x-hero.x)/l;dy=(f.y-hero.y)/l}
  const o=[0,.34,-.3,.16,-.42,.45,-.14][c.n++%7],w=Math.atan2(dy,dx)+(R1()-.5)*.05,X=hero.x-dy*o,Y=hero.y+dx*o,b=col[Y|0]&&col[Y|0][X|0]!==1&&col[Y|0][X|0]!==undefined;
  shoot(b?X:hero.x,b?Y:hero.y,Math.cos(w),Math.sin(w),'icelance',A.sp,c.D,0,{pierce:1,chill:A.chill,frz:c.seen,fzt:A.fz,skill:1,far:10,from:muzzle()});snd('ice',.28);if(c.n%2)snd('swing',.16)}
 if(c.t>=A.dur)lanceStop()}
function drawBow(dt,sx,sy){const c=hero.chg;if(!fl){hero.chg=null;return}const t0=c.t;c.t+=dt;if(Math.hypot(sx,sy)>.12){c.hand=1;const x=(sx/96+sy/48)/2,y=(sy/48-sx/96)/2,l=Math.hypot(x,y);c.dx=x/l;c.dy=y/l}
 else if(!c.hand&&(!pv||OPT.aim)){const f=prey(c.reach)[0];if(f){const l=dist(f,hero)||1;c.dx=(f.x-hero.x)/l;c.dy=(f.y-hero.y)/l}}
 let q=.4;while(q<c.reach&&col[hero.y+c.dy*q|0]&&(col[hero.y+c.dy*q|0][hero.x+c.dx*q|0]??1)!==1)q+=.2;c.len=q;
 hero.d=face(c.dx,c.dy);hero.a='shoot';hero.t=.15;hero.rate=1;hero.struck=true;hero.cd=.1;
 for(const m of[1/3,2/3])if(t0<c.T*m&&c.t>=c.T*m)snd('swing',.25+m*.3);
 if(c.t>=c.T)loose()}
function loose(){const c=hero.chg;hero.chg=null;if(!c)return;const u=Math.min(1,c.t/c.T),full=u>=1,D=c.D*(full?1:.2+.6*u),K=sksOf()[c.k];cool[c.k]=cdOf(K,P.sk[c.k])*(1-S.cdr);
 hero.a='shoot';hero.t=.2;hero.struck=true;hero.cd=.25;shake=Math.max(shake,full?11:4);snd('shoot',1);if(full){snd('fireball',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.7,t:0,l:.35,c:'190,255,170'})}
 shoot(hero.x,hero.y,c.dx,c.dy,'arrows',c.sp,D,0,{skill:1,k:full?2:1.3,wide:full?.3:.1,from:muzzle(),far:c.reach,pierce:1,keep:.7,gl:full?'charge':'pale'});hud()}
// Smoke Bomb: whoever is in the cloud, or walks into it, is tested once
function addle(f,s){if(!f||!live(f))return;s*=f.b?.5:1;f.awake=true;f.cf=Math.max(f.cf||0,s);f.ct=0;f.vol=f.rush=0;f.trp=Math.max(f.trp||0,s+3);if(f.a!='hit'){f.a='stance';f.t=0}}
function smokeIn(c,dt){for(const f of near(c,c.r,0))if(!c.seen.has(f)){c.seen.add(f);f.awake=true;if(R1()<c.ch)addle(f,c.s||c.T)}return(c.t-=dt)>0}
function smokeTick(dt){if(hero.smk&&!smokeIn(hero.smk,dt))hero.smk=null;if(hero.smks&&!(hero.smks=hero.smks.filter(c=>smokeIn(c,dt))).length)hero.smks=null}
// Cinder Arrows. embN: how many burning arrows are left
let embN=0,snT=0,dpT=0;
function cinder(f){const q=f.cin;f.cin={t:RA.cinT,d:Math.max(dmgNow()*RA.cinD,q?q.d:0),n:Math.min(RA.cinS,(q?q.n:0)+1),a:q?q.a:0}}
// Siphoning Strike: a snake of dark smoke that goes from one enemy to the next and brings the life it took back to her. snT: seconds until the next one
function snakeGo(){if(!S.quiver||snT>0||hero.snk||over)return false;const f=hero.aim&&live(hero.aim)&&dist(hero.aim,hero)<9.5?hero.aim:near(hero,9.5)[0];if(!f)return false;snT=RA.snC(S.quiver);hero.snk={x:hero.x,y:hero.y,t:0,w:R1(6),tg:f,n:0,D:dmgNow(),A:RA.snA(S.quiver),B:RA.snB(S.quiver),hp:0,hit:new Set(),tl:[[hero.x,hero.y]],end:0};snd('shadow',.9);manaHit();return true}
function snakeTick(dt){if(snT>0)snT-=dt;const s=hero.snk;if(!s)return;s.t+=dt;s.w+=dt;if(s.end){s.tl.length=Math.max(2,Math.min(s.tl.length,Math.ceil(s.end/.3*25)));if((s.end-=dt)<=0)hero.snk=null;return}
 let f=s.tg;if(!s.back&&(!f||!live(f)||!foes.includes(f)||s.hit.has(f)))f=s.tg=near(s,7,0).find(e=>!s.hit.has(e))||null;if(!f&&!s.back){s.back=1;snd('shadow',.4)}
 const to=s.back?hero:f,l=dist(to,s)||.01,v=(s.back?13:10)*dt,ux=(to.x-s.x)/l,uy=(to.y-s.y)/l,z=Math.sin(s.w*12)*Math.min(.075,l*.03);
 if(l>v+.3&&s.t<12){s.x+=ux*v-uy*z;s.y+=uy*v+ux*z;for(let p=s.tl[0],q;(q=Math.hypot(p[0]-s.x,p[1]-s.y))>=.13;p=s.tl[0])s.tl.unshift([p[0]+(s.x-p[0])/q*.13,p[1]+(s.y-p[1])/q*.13]);s.tl.length=Math.min(s.tl.length,25);return}
 if(s.back){s.end=.3;if(s.hp>0&&!over){heal(s.hp,1);burst('fx_heal',hero.x,hero.y,1,0);snd('heal',.6);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.2,t:0,l:.4,c:'150,95,255'})}return}
 s.hit.add(f);s.hp+=hurt(f,s.D*(s.n?s.B:s.A),ux*.3,uy*.3,{skill:1})*RA.snH;s.n++;snd('gravehit',.5);snd('swing',.4);waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.32,c:['#1a0a30','#8a4dff','#e6d4ff']});
 const b=hero.buffs.find(b=>b.k=='quiver');if(b){b.n=s.n;b.spd=RA.snV*s.n;b.t=RA.snT}else hero.buffs.push({k:'quiver',n:s.n,t:RA.snT,T:RA.snT,spd:RA.snV*s.n});
 s.tg=null;if(s.n>=RA.snN){s.back=1;snd('shadow',.4)}else s.tg=near(f,7,0).filter(e=>!s.hit.has(e)&&live(e))[0]||null}
// Echoing Mirage: x2 marks a mirage that was called by another one
function echoMir(o){const m=hero.mir||(hero.mir={D:skillDmg()*up(.5,P.sk.deadfall||1),reach:8,every:1,L:[]});if(m.L.filter(q=>q.x2).length>=6)return;let x=o.x,y=o.y;for(let i=0;i<10;i++){const a=R1(6.2832),X=o.x+Math.cos(a)*1.15,Y=o.y+Math.sin(a)*1.15;if(free(X,Y)&&m.L.every(q=>Math.hypot(q.x-X,q.y-Y)>.7)){x=X;y=Y;break}}m.L.push({x,y,d:o.d,a:9,k:.4,l:RA.mcT,x2:1});poof(x,y);snd('page',.4);snd('ice',.25)}
// Doppelganger: a mirage that looks like her in every way. Enemies can hit it, and that muddles them
function doubleUp(dt){if(!S.prep)return;if(dpT>0)dpT-=dt;const m=hero.mir;if(dpT>0||!m||over)return;const L=m.L.filter(o=>o.a!==9||o.l<RA.mcT-.5);if(!L.length)return;const o=any(L);m.L=m.L.filter(q=>q!==o);dpT=RA.dpC(S.prep);makeDop(o,m,RA.dpT)}
function makeDop(o,m,life){const hp=Math.round(S.maxhp*RA.dpH);
 allies.push({id:'prep',decoy:1,dop:1,x:o.x,y:o.y,hp,mhp:hp,d:o.d,a:'stance',t:0,sc:1,life,k0:0,k:.5,r:RA.dpR,D:m.D,reach:m.reach,bx:o.bx});waves.push({k:'ring',x:o.x,y:o.y,r:1,t:0,l:.4,c:'140,215,255'});snd('page',.6)}
// from rank 4 of Windrun the shots of her mirages count: every second one, at rank 5 every one
function mirWind(){if(!(S.windrun>3)||over)return;hero.wm=(hero.wm||0)+1;if(hero.wm>=(S.windrun>4?1:2)){hero.wm=0;windHit()}}
function mirShot(o,D,reach){const Q=near(o,reach);if(!Q.length)return null;mirWind();const f=any(Q.slice(0,4)),l=dist(f,o)||1;o.d=face(f.x-o.x,f.y-o.y);snd('shoot',.3);const[zf,zp]=disMod();shoot(o.x,o.y,(f.x-o.x)/l,(f.y-o.y)/l,'arrows',16,D,0,{k:zf||zp?1.1:.95,gl:zf?'ember':zp?'charge':o.dop?'pale':'mirage',to:f,...(zf?{emb:1}:{}),...(zp?{pierce:1,far:9}:{seek:f}),fn:q=>{hurt(q,D,(q.x-o.x)/l*.3,(q.y-o.y)/l*.3,{skill:1,ally:1,clone:1});if(zf&&live(q))cinder(q)}});if(S.mclone&&!o.x2&&R1()<RA.mcC(S.mclone))echoMir(o);return f}
function double(a,dt){a.t+=dt;if(!live(a)||a.hp<=0||(a.life-=dt)<=0){if(a.done)return;a.done=1;a.a='die';a.t=9;mirBoom(a);const c={x:a.x,y:a.y,r:RA.dpR,t:3,T:3,s:RA.dpS,ch:RA.smkC(P.sk.snare2||1),seen:new Set()};(hero.smks=hero.smks||[]).push(c);snd('fireball',.3);snd('page',.7);snd('potion',.4);waves.push({k:'ring',x:a.x,y:a.y,r:a.r,t:0,l:.4,c:'190,195,205'});return}
 if((a.k0-=dt)<=0){a.k0=.4;for(const f of foes)if(live(f)&&dist(f,a)<RA.dpP){f.tau=a;f.awake=true}}
 if(a.a=='shoot'&&a.t>.45){a.a='stance';a.t=0}if((a.k-=dt)<=0){if(mirShot(a,a.D,a.reach)){a.k+=1;if(a.k<0)a.k=1;a.a='shoot';a.t=0}else a.k=.15}}
// a confused enemy staggers about, looks the wrong way and strikes at nothing
function dizzy(f,dt){f.cf-=dt;f.t+=dt;f.cd=Math.max(f.cd-dt,.25);const an=atlas[f.k][f.a],dur=an?an.d/1000:.4;if(f.a=='hit'){if(f.t>.2){f.a='stance';f.t=0}return}
 if(f.a==f.atk||f.a=='swing'){if(!f.struck&&f.t>dur*.5){f.struck=true;snd('swing',.2);if(f.shot)shoot(f.x,f.y,f.cx,f.cy,f.shot,6.5,f.dmg,1,{by:f,fs:f.sc,to:0})}if(f.t>dur){f.a='stance';f.t=0}return}
 if((f.ct-=dt)<=0){const a=R1(6.283),z=R1();f.cx=Math.cos(a);f.cy=Math.sin(a);f.d=face(f.cx,f.cy);f.ct=.45+R1(.6);f.cgo=z<.6&&f.sp>0;if(z>.72){f.a=f.shot?f.atk:'swing';f.t=0;f.struck=false;return}}
 if(f.cgo&&!(f.root>0)){if(f.a!='run'){f.a='run';f.t=0}move(f,f.cx*f.sp*.6*dt,f.cy*f.sp*.6*dt)}else if(f.a!='stance'){f.a='stance';f.t=0}}
// Assassin's Blur: enemies in the smoke cannot use skills, the hero in it is gone after BLURW seconds and again after every attack
const BLURW=.4;
function blurTick(dt){const c=hero.blr,v=hero.veil;if(!c)return;for(const f of foes)if(live(f)&&dist(f,c)<c.r+(f.sc-1)*.3){f.awake=true;if(!(f.sil>.2))f.sil=.5;if((f.b||f.champ||f.pv==1)&&!c.seen.has(f)){c.seen.add(f);float(f,'Silenced','#d9d4e6')}}
 const in_=dist(c,hero)<c.r&&!over;c.t-=dt;if(c.t<=0||!in_){if(v&&v.blur){hero.veil=null;poof(hero.x,hero.y)}c.w=BLURW;if(c.t<=0)hero.blr=null;return}
 if(v){c.w=BLURW;if(v.blur)v.t=1}else if((c.w-=dt)<=0){hero.veil={t:1,c:0,blur:1};poof(hero.x,hero.y);snd('page',.35)}}
function hunt(dt){smokeTick(dt);blurTick(dt);if(renT>0)renT-=dt;hero.idle=(hero.idle||0)+dt;
 if(S.patient&&fl&&!hero.ph&&hero.idle>=RA.wait(S.patient)){hero.ph=1;snd('level',.4);float(hero,'Ready','#ffe08a')}
 if(S.renew&&fl&&renT<=0&&hero.hp>0&&hero.hp<S.maxhp*.4){renT=35;hero.ren=4;hero.renk=1;float(hero,'Wild Renewal','#9be07a');snd('wyvernhit',.5);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.8,t:0,l:.5,c:'130,230,100'})}
 if(hero.ren>0){hero.ren-=dt;if((hero.renk-=dt)<=1e-6){hero.renk+=1;heal(S.maxhp*(.024+.006*S.renew),1)}}
 snakeTick(dt);doubleUp(dt);
 const m=hero.mir;if(m){for(const o of[...m.L]){o.l-=dt;o.a+=dt;if(o.l<=0||(o.k-=dt)>0)continue;if(!mirShot(o,m.D,m.reach)){o.k=.15;continue}o.a=0;o.k+=m.every;if(o.k<0)o.k=m.every}
  for(const o of m.L)if(o.l<=0)o.bx?mirBoom(o):poof(o.x,o.y);m.L=m.L.filter(o=>o.l>0);if(!m.L.length)hero.mir=null}
 // Starfall: every arrow picks an enemy in reach at random and follows it down; with nobody there it falls to the ground
 const h=hero.star;if(h){h.t+=dt;h.k-=dt;while(h.k<=0&&h.n>0){h.k+=h.every;h.n--;const Q=near(hero,h.r),f=Q.length?any(Q):null;let x=hero.x,y=hero.y;if(f){x=f.x;y=f.y}else for(let i=0;i<12;i++){const a=R1(6.2832),q=h.r*Math.sqrt(R1()),X=hero.x+Math.cos(a)*q,Y=hero.y+Math.sin(a)*q;if(free(X,Y)){x=X;y=Y;break}}h.A.push({f,x,y,ox:f?R1(.5)-.25:0,oy:f?R1(.5)-.25:0,t:0})}
  for(const a of h.A){a.t+=dt;if(a.t<STARF){if(a.f&&live(a.f)){a.x=a.f.x;a.y=a.f.y}continue}if(a.hit)continue;a.hit=1;if(h.A.filter(q=>q.hit).length%2)snd('shoot',.35);if(a.f&&live(a.f)&&foes.includes(a.f)){a.on=a.f.b?46*a.f.sc:34*a.f.sc;hurt(a.f,h.D,0,0,{skill:1})}else shake=Math.max(shake,2)}
  h.A=h.A.filter(a=>a.t<STARF+.45);if(!h.n&&!h.A.length)hero.star=null}}
// ---------- the Warrior ----------
const BLOODC=['#7a0c0c','#ff3a24','#ffe2c8'],JUMPT=.62;let undT=0;
function gore(f,n){if(sparks.length<150)for(let i=0;i<n;i++)sparks.push({x:f.x,y:f.y,z:45+R1(40),vx:R1(4)-2,vy:R1(4)-2,vz:40+R1(130),t:.2,c:any(['#c01c14','#e0382a','#7c1a14'])})}
// life a second right now: Strength, and Savage Vigor for every 3% of life that is missing
const lifeReg=()=>(S.hreg+(S.vigor&&hero?WA.vigor(S.vigor)*Math.floor((1-hero.hp/S.maxhp)*100/3+1e-6):0))*(1+S.hrec);
function warblood(dt){if(undT>0)undT-=dt;const over5=1+S.primal,calm=now-Math.max(hero.fightAt??-99,hero.hitAt??-99)>5,rg=p=>heal(S.maxhp*p*over5,1);
 if(S.titan){if(!hero.tit&&S.maxhp>S.max0){S.maxhp=S.max0;hero.hp=Math.min(hero.hp,S.maxhp)}if(!hero.tit&&hero.hp>0&&hero.hp<S.max0*.3){hero.tit=1;S.maxhp=Math.round(S.max0*1.1);hero.hp+=S.max0*.1;float(hero,'Titan’s Blood','#ffb070')}else if(hero.tit&&hero.hp>S.max0*.6){hero.tit=0;S.maxhp=S.max0;hero.hp=Math.min(hero.hp,S.maxhp)}}
 if(hero.dare>0)hero.dare-=dt;
 const burn=hero.buffs.reduce((a,b)=>a+(b.k=='unchain'?.03:b.k=='brage'?.04:0),0); // Blood Rage costs 4% of full life a second and Unchained 3%, but never the last point
 if(burn){if((hero.uck=(hero.uck??.98)-dt)<=0){hero.uck+=1;const q=Math.min(hero.hp-1,S.maxhp*burn);if(q>0){hero.hp-=q;float(hero,'-'+Math.round(q),'#ff6a55');gore(hero,5);if(S.fury)hero.rage=Math.min(100,(hero.rage||0)+q/S.maxhp*200)}}}else hero.uck=.98;
 if(hero.nxt&&(hero.nxt.t-=dt)<=0)hero.nxt=null;
 if(hero.rage>0&&calm)hero.rage=Math.max(0,hero.rage-10*dt);
 if(fl&&(S.thick||S.primal)&&(hero.thk=(hero.thk||0)+dt)>=5){hero.thk=0;let p=S.thick?WA.thick(S.thick)*(hero.hp<S.maxhp*.4?1.5:1)*over5:0;if(S.primr)p+=WA.prim(S.primr)*(calm?2:1);if(p&&hero.hp<S.maxhp)heal(S.maxhp*p,1)}
 const w=hero.wind;if(w){w.t-=dt;if((w.k-=dt)<=1e-6){w.k+=1;rg(w.p)}if(w.t<=-.05)hero.wind=null}
 if(hero.und>0){hero.und-=dt;if((hero.undk-=dt)<=1e-6){hero.undk+=1;rg(.05)}}}
// up in the air and down again
// Mirage: a short leap backwards, then he is gone from sight
// he is seen again: when the time is up, or as soon as he shoots or uses an attack skill. after Mirage the dodge begins now
function unveil(){const m=hero.veil.mir;hero.veil=null;poof(hero.x,hero.y);if(m)hero.buffs=hero.buffs.filter(b=>b.k!='deadfall').concat({k:'deadfall',t:m.dodget,T:m.dodget,dodge:m.dodge})}
// Hollow Decoy: where she dashes. With the stick, or else away from the nearest enemy, or ahead. A wall in the way makes her look for a freer side
function hdWay(r){let x=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(!trip&&Math.hypot(x,y)>.12){const a=(x/96+y/48)/2,b=(y/48-x/96)/2,l=Math.hypot(a,b);return[a/l,b/l]}
 const f=near(hero,9)[0],[p,q]=f?[hero.x-f.x,hero.y-f.y]:fwd(),w=Math.atan2(q,p);let best=w,m=-1;for(const t of[0,.6,-.6,1.2,-1.2]){const c=Math.cos(w+t),s=Math.sin(w+t);let k=0;while(k<r&&free(hero.x+c*(k+.2),hero.y+s*(k+.2)))k+=.2;if(k>m+.3){m=k;best=w+t}}return[Math.cos(best),Math.sin(best)]}
// a mirage of Hollow Decoy bursts when its time is up
function mirBoom(o){const b=o.bx;if(!b||over)return;snd('fireball',.7);snd('ice',.5);snd('shock',.3);shake=Math.max(shake,9);poof(o.x,o.y);burst('fx_spark_blue',o.x,o.y,2,30);waves.push({k:'ring',x:o.x,y:o.y,r:b.r,t:0,l:.5,c:'90,170,255'},{k:'ring',x:o.x,y:o.y,r:b.r*.55,t:0,l:.35,c:'215,240,255'});for(const f of near(o,b.r,0)){const l=dist(f,o)||1;hurt(f,b.D,(f.x-o.x)/l,(f.y-o.y)/l,{skill:1,ally:1,clone:1})}}
function hopBack(dt){const j=hero.hop,s=Math.min(dt,j.T-j.t);j.t+=dt;hero.a='run';hero.t=.1;move(hero,j.dx*j.v*s,j.dy*j.v*s);if(j.dec&&!j.mid&&j.t>=j.T/2){j.mid=1;j.dec()}if(j.t<j.T)return;if(j.dec){hero.hop=null;hero.a='stance';hero.t=0;return}hero.hop=null;hero.a='stance';hero.t=0;hero.veil={t:j.A.hide,c:0,mir:j.A};poof(hero.x,hero.y);poof(hero.x,hero.y);snd('page',.6)}
const STARF=.26;
function leapt(dt){const j=hero.jump;j.t+=dt;hero.a='swing';hero.struck=true;hero.rate=1;hero.t=j.t<JUMPT*.8?.1:.25;if(j.t<JUMPT)return;hero.jump=null;hero.t=.3;const D=j.D*(hero.hp<S.maxhp*.3?1.5:1);snd('fireball',1);snd('gravehit',1);snd('roar',.4);shake=18;waves.push({k:'ring',x:hero.x,y:hero.y,r:j.r,t:0,l:.7,crack:R1(6),c:'255,110,40'},{k:'ring',x:hero.x,y:hero.y,r:j.r*.6,t:0,l:.5,c:'255,190,90'});dust(j.r*.8);for(let i=0;i<14;i++){const w=i*2.4,q=j.r*(.25+.65*((i*5)%7)/7);burst('fx_blast',hero.x+Math.cos(w)*q,hero.y+Math.sin(w)*q,.2+i%4*.05,-12)}for(let i=0;i<46;i++){const w=R1(6.28),q=R1(j.r*.9);sparks.push({x:hero.x+Math.cos(w)*q,y:hero.y+Math.sin(w)*q,z:6,vx:Math.cos(w)*2,vy:Math.sin(w)*2,vz:120+R1(200),t:.3,c:any(['#ff9a3a','#ffd27a','#8d8172','#ff5a2a'])})}
 for(const f of near(hero,j.r)){const l=dist(f,hero)||1,ux=(f.x-hero.x)/l,uy=(f.y-hero.y)/l;hurt(f,D,ux,uy,{skill:1});if(live(f)&&!f.b)f.kb={x:ux,y:uy,t:KBT,v:j.kb/KBT}}}
// ---------- the Assassin ----------
const rankF=f=>(f.b?1e12:f.champ?1e11:0)+(f===hero.aim?1e10:0)-dist(f,hero);
// the enemy a single-target skill goes for: the marked one, then the last one attacked, then the nearest
// skills that hit one enemy. In the arena they go for the other player first, or with auto aim off for whoever stands in front of the hero
const SOLO=new Set(['charge','fball','serp','bounce','chain','lance','arrow','execute','clones']),
 prey=r=>{const L=near(hero,r);if(!pv)return L;if(OPT.aim)return L.sort((a,b)=>(b.pv==1)-(a.pv==1));const[x,y]=fwd();return L.filter(f=>{const l=dist(f,hero)||1;return((f.x-hero.x)*x+(f.y-hero.y)*y)/l>.7})};
const only=r=>{const L=prey(r);L.solo=1;return L};
const aimed=(r,L=near(hero,r))=>{if(pv&&L.solo&&OPT.aim)return L[0];return L.find(f=>f.om||f.mk>0)||L.find(f=>f===hero.aim)||L[0]};
const poisoned=f=>!!(f.ven||f.plg||f.pois||f.gpo);
function venom(f,d){if(!live(f))return;const q=f.ven||{n:0,d:0,a:0};q.n=Math.min(5,q.n+1);q.d=Math.max(q.d,d*(1+S.vdmg));q.t=5+S.vdur;f.ven=q}
function poof(x,y){const X=sX(x,y),Y=sY(x,y);if(puffs.length<140)for(let i=0;i<14;i++)puffs.push({x:X+R1(50)-25,y:Y-R1(100),vx:R1(90)-45,vy:-R1(50),t:0,l:.4+R1(.4),r:12+R1(16)})}
let lingT=0;
function lingers(x,y){if(!S.linger||lingT>0)return;lingT=8;hero.ling={x,y,t:3,k:.3,d:hero.d,D:skillDmg()*up(.5,S.linger)*(1+S.shadow)}}
// the second press of Shadow Dash: back to where the shadow stands
// Savage Spin: he whirls forward for up to 4 meters. Everything the blade passes is hit once, and what stands in front is thrown ahead of him
const SVT=.42;
function savage(A,D,dx,dy){hero.sv={t:0,D,r:A.r,v:A.dist/SVT,kb:A.kb,x:dx,y:dy,d0:hero.d,hit:new Set,n:0};hero.dash=SVT;hero.cd=SVT+.12;hero.a='swing';hero.t=.12;hero.struck=true;waves.push({k:'sspin',t:0,l:SVT+.2,run:SVT,r:A.r,w:Math.atan2(dy,dx)});snd('roar',.35)}
function spinOn(dt){const s=hero.sv;dt=Math.min(dt,SVT-s.t);s.t+=dt;hero.dash-=dt;hero.a='swing';hero.t=.2;hero.struck=true;hero.d=(s.d0+(s.t/.045|0))&7;move(hero,s.x*s.v*dt,s.y*s.v*dt);
 while(s.n<3&&s.t>=s.n*.14){snd('swing',.75);s.n++;shake=Math.max(shake,3)}
 for(let i=0;i<3&&sparks.length<150;i++){const w=R1(6.28);sparks.push({x:hero.x+Math.cos(w)*1.1,y:hero.y+Math.sin(w)*1.1,z:20+R1(50),vx:Math.cos(w+1.6)*3-s.x*2,vy:Math.sin(w+1.6)*3-s.y*2,vz:20+R1(50),t:.4,c:i?'#ff6a2a':'#ffd08a'})}
 for(const f of near(hero,s.r))if(!s.hit.has(f)){s.hit.add(f);const l=dist(f,hero)||1,ux=(f.x-hero.x)/l,uy=(f.y-hero.y)/l;hurt(f,s.D,ux,uy,{skill:1});if(live(f)&&!f.b&&ux*s.x+uy*s.y>.35)f.kb={x:s.x*.8+ux*.2,y:s.y*.8+uy*.2,t:KBT,v:s.kb/KBT}}
 if(s.t>=SVT-1e-6||over){hero.sv=null;hero.dash=0;hero.d=s.d0;hero.a='stance';hero.t=0}}
// the assassin's dash: the body turns into smoke, runs along the floor as a streak of shadow and takes shape again at the other end
const shadeWave=()=>({k:'shade',x:hero.x,y:hero.y,d:hero.d,t:0,l:hero.dash+.62,run:hero.dash,s:R1(9)|0});
function recall(k){if(sdagBack(k))return true;const s=hero&&hero.shd;if(!s||s.k!=k||!running||over||!fl||hero.dash>0||hero.home||boxOpen()&&!(auto&&fl))return false;const l=dist(s,hero);release1();hero.shd=null;if(l<.3)return true;hero.vx=(s.x-hero.x)/l;hero.vy=(s.y-hero.y)/l;hero.d=face(hero.vx,hero.vy);hero.a='run';hero.t=0;hero.dash=l/17;hero.inv=hero.dash+.23;hero.cut=new Set();hero.cutD=s.D;hero.cutS=0;hero.cutO={skill:1,crit:!buff('coat')};hero.to=s;waves.push(shadeWave());snd('swing',.8);return true}
function shadows(dt){if(lingT>0)lingT-=dt;if(hero.ebT>0)hero.ebT-=dt;if(hero.veil&&(hero.veil.t-=dt)<=0)unveil()
 const s=hero.shd;if(s&&(s.t-=dt)<=0){hero.shd=null;poof(s.x,s.y)}
 if(hero.to&&hero.dash<=0){const q=hero.to;hero.to=null;hero.cutO=null;if(dist(q,hero)<1.5){hero.x=q.x;hero.y=q.y}poof(q.x,q.y)}
 const w=hero.ling;if(w){w.t-=dt;if((w.k-=dt)<=0){w.k+=1;w.sw=.4;for(const f of near(w,2.2,0)){const l=dist(f,w)||1;hurt(f,w.D,(f.x-w.x)/l,(f.y-w.y)/l,{skill:1,ally:1,clone:1})}snd('swing',.35)}if(w.sw>0)w.sw-=dt;if(w.t<=0){hero.ling=null;poof(w.x,w.y)}}
 const m=hero.tem;if(m){m.t+=dt;for(let i=0;i<6;i++){const[x,y]=bladeAt(m,i);for(const f of foes)if(live(f)&&!m.hit[i].has(f)&&Math.hypot(x-f.x,y-f.y)<.75+(f.sc-1)*.3&&sees(hero,f)){m.hit[i].add(f);const l=dist(f,hero)||1;hurt(f,m.D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1})}}if(m.t>TEMT)hero.tem=null}
 const b=hero.bomb;if(b&&(b.t+=dt)>=b.T){hero.bomb=null;snd('fireball',.7);snd('potion',.6);shake=Math.max(shake,8);waves.push({k:'ring',x:b.x,y:b.y,r:b.r,t:0,l:.45,c:'140,220,60'});hero.gas={x:b.x,y:b.y,r:b.r,t:5,T:5,k:0,p:b.p};for(const f of near(b,b.r,0)){const l=dist(f,b)||1;hurt(f,b.D,(f.x-b.x)/l,(f.y-b.y)/l,{skill:1})}}
 const c=hero.gas;if(c){c.t-=dt;if((c.k-=dt)<=0){c.k+=.5;for(const f of near(c,c.r,0))f.plg={t:6+S.vdur,d:c.p*(1+S.vdmg),a:f.plg?f.plg.a:0}}if(c.t<=0)hero.gas=null}
 const p=hero.clones;if(p){p.t-=dt;if(!p.tg||!live(p.tg)||!foes.includes(p.tg))p.tg=aimed(9);const f=p.tg;for(const o of p.L){o.a+=dt;if(f){const dx=f.x-hero.x,dy=f.y-hero.y,l=Math.hypot(dx,dy)||1,r=1+(f.sc-1)*.4,X=f.x-dy/l*r*o.s,Y=f.y+dx/l*r*o.s,q=Math.hypot(X-o.x,Y-o.y),v=16*dt;if(q>v){o.x+=(X-o.x)/q*v;o.y+=(Y-o.y)/q*v}else{o.x=X;o.y=Y}o.d=face(f.x-o.x,f.y-o.y)}}
  if((p.k-=dt)<=0&&f){p.k+=1;snd('swing',.6);for(const o of p.L){o.a=0;if(live(f))hurt(f,p.D,0,0,{skill:1,ally:1,clone:1})}waves.push({k:'slit',x:f.x,y:f.y,sc:f.sc,t:0,l:.3})}
  if(p.t<=0){for(const o of p.L)poof(o.x,o.y);hero.clones=null}}}
const TEMT=1.05,bladeAt=(m,i)=>{const u=m.t/TEMT,a=m.a+i*Math.PI/3+u*7,r=.5+(m.r-.5)*Math.sin(Math.min(1,u*1.05)*Math.PI/2);return[hero.x+Math.cos(a)*r,hero.y+Math.sin(a)*r,a]};
// what the Knight leaves in the world: circling swords, the thrown shield, blessed ground
const ORBR=1.7,ORBW=4.4;let unyT=0;
function relics(dt){const o=hero.orb;if(o){o.a+=ORBW*dt;if((o.t-=dt)<=0)hero.orb=null;else for(const f of foes){if(!live(f))continue;const d=dist(f,hero);if(d>ORBR+.8+(f.sc-1)*.3||o.cd.get(f)>now)continue;for(let i=0;i<o.n;i++){const a=o.a+i*6.2832/o.n;if(Math.hypot(hero.x+Math.cos(a)*ORBR-f.x,hero.y+Math.sin(a)*ORBR-f.y)<.7+(f.sc-1)*.3){o.cd.set(f,now+.3);hurt(f,o.D,(f.x-hero.x)/(d||1)*.3,(f.y-hero.y)/(d||1)*.3,{skill:1});break}}}}
 const h=hero.holy;if(h){h.t-=dt;if((h.k-=dt)<=0){h.k+=1;let c=0;for(const f of near(h,h.r,0)){hurt(f,h.D,0,0,{skill:1});c++}if(c)snd('fireball',.2);if(dist(h,hero)<h.r)heal(S.maxhp*KN.holy(h.n),1)}if(h.t<=0)hero.holy=null}
 const s=hero.disc;if(s){s.t+=dt;s.tr.push([s.x,s.y]);if(s.tr.length>7)s.tr.shift();const q=s.tg||hero,l=Math.hypot(q.x-s.x,q.y-s.y),v=15*dt;if(l>v){s.x+=(q.x-s.x)/l*v;s.y+=(q.y-s.y)/l*v;if(s.t>6)hero.disc=null}
  else if(!s.tg){hero.disc=null;snd('metal',.4)}
  else{s.x=q.x;s.y=q.y;s.hit.add(q);s.left--;if(live(q)){hurt(q,s.D,0,0,{skill:1});if(live(q))stun(q,s.stun);snd('metal',.6)}s.tg=s.left>0&&near(s,5).find(f=>!s.hit.has(f))||null}}}
// Divine Shield: comes by itself every 20 seconds below ground, bursts when it ends or breaks, and heals a second later
let divT=0;
function divine(dt){if(!fl||!S.divine)return;if(hero.mend>0&&(hero.mend-=dt)<=0){heal(S.maxhp*DIV.heal,1);burst('fx_heal',hero.x,hero.y,1,0);snd('heal',.6)}
 if(hero.dsb&&(hero.dsb.t-=dt)<=0)hero.dsb=null;const v=hero.ds;if(v){v.up+=dt;if(v.flash>0)v.flash-=dt;if((v.t-=dt)<=0)divineEnd()}
 if((divT-=dt)<=0){divT=DIV.every;const hp=DIV.hp(S.divine);hero.ds={hp,mhp:hp,t:DIV.dur,up:0};snd('level',.3);float(hero,`Shield ${GOLDF(hp)}`,'#ffe08a')}}
function divineEnd(){hero.ds=null;hero.dsb={up:1,t:.4,flash:.2,x:1};hero.mend=1;waves.push({k:'ring',x:hero.x,y:hero.y,r:DIV.r,t:0,l:.55,holy:1});snd('shock',.6);snd('fireball',.6);shake=Math.max(shake,8);const D=skillDmg()*DIV.m(S.divine);for(const f of near(hero,DIV.r)){const l=dist(f,hero)||1;hurt(f,D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1})}}
// Whirlwind: full turns, one hit each, and the hero keeps walking
const WHT=.36,KBT=.24;let waves=[];
function whirl(dt,sx,sy){const w=hero.wh;w.t+=dt;while(w.n<w.turns&&w.t>=w.n*WHT+.1){w.n++;snd('swing',.7);shake=Math.max(shake,3);waves.push({k:'spin',t:0,l:.34,r:w.r,w:w.n*2});for(const d of[0,2,4,6])burst('fx_cleave',hero.x,hero.y,1.25*w.r/2.6,-34,d);for(const f of near(hero,w.r)){const l=dist(f,hero)||1;hurt(f,w.D,(f.x-hero.x)/l,(f.y-hero.y)/l,{skill:1})}}
 if(w.t>=w.turns*WHT){hero.wh=null;hero.a='stance';hero.t=0;return}
 hero.a='swing';hero.struck=true;hero.rate=1;hero.t=w.t%WHT;hero.d=(w.d0+(w.t/WHT*8|0))&7;
 if(Math.hypot(sx,sy)>.1){const q=1+S.spd+buff('spd'),vx=sx*330*q*dt,vy=sy*215*q*dt;move(hero,(vx/96+vy/48)/2,(vy/48-vx/96)/2)}}
function dust(r){for(let i=0;i<30;i++){const w=R1(6.28),q=R1(r*.8);sparks.push({x:hero.x+Math.cos(w)*q,y:hero.y+Math.sin(w)*q,z:4,vx:Math.cos(w)*1.5,vy:Math.sin(w)*1.5,vz:60+R1(130),t:.6,c:any(['#8d8172','#6b6056','#c9b27a'])})}}
function crack(n){const w=wall;if(!w)return;w.hp-=Math.max(1,Math.round(n));w.flash=.2;snd('skhit',.5);if(w.hp<=0)crumble()}
function crumble(){const w=wall;wall=null;snd('skdie',.8);for(let i=0;i<34;i++){const t=(R1(2)-1)*w.h;sparks.push({x:w.x+w.ux*t,y:w.y+w.uy*t,z:10+R1(90),vx:R1(3)-1.5,vy:R1(3)-1.5,vz:R1(80),t:.8,c:R1()<.5?'#efe4c6':'#b9a98a'})}}
// one of the dead is struck down: it may rise again, otherwise it is gone
function topple(a){if(!a.pet&&!a.back&&R1()<S.revive){a.back=1;a.hp=a.mhp;a.rise=.8;a.a='stance';a.t=0;a.cd=.3;a.life=Math.max(a.life,12);float(a,'Risen again','#dcd6ea');burst('fx_spark_blue',a.x,a.y,1.6,30);snd('gravehit',.6)}else{a.a='die';a.t=0}}
// Grave Legion: stronger together. str: called with eight souls
function deadMul(a){const c=S.legion?Math.min(5,allies.filter(b=>b!==a&&live(b)&&!b.decoy).length):0;return(1+S.minion+(c?c*GR.leg(S.legion):0))*(a.str||1)}
// Final Offering: the fallen burst and give their last strength back
// Shared Blood: the nearest of the dead takes a part of what gets through
// what some bosses do to the hero besides damage. Rimewing slows, the Burrow Queen poisons, Rotmaw leaves poison clouds, Asterion throws him back, and his quake stuns
const ILL={slow:.6,slowT:3,tox:.2,toxT:5,cloud:.35,cloudR:2,cloudT:6,stun:1.2,safe:5};
function poison(d,t){const q=hero.tox;if(!q)float(hero,'Poisoned','#a8dc3c');hero.tox={t:Math.max(t,q?q.t:0),d:Math.max(d,q?q.d:0),a:q?q.a:0}}
function knock(x,y,v){if(hero.sv||hero.dash>0)return;const l=Math.hypot(hero.x-x,hero.y-y)||1;hero.kb={x:(hero.x-x)/l,y:(hero.y-y)/l,v,t:.2}}
function bossHit(f,n,quake){const k=f.b.fx;if(k=='ice'){if(!(hero.slo>0))float(hero,'Slowed','#8fd0ff');hero.slo=ILL.slowT*uShort()}else if(k=='tox'){if(!hero.tox)paint('tox',hero.x,hero.y,.9,.6,.85);poison(n*ILL.tox,ILL.toxT)}
 else if(k=='bull'){knock(f.x,f.y,quake?13:8);if(quake&&!(now<hero.stnT)){hero.stn=ILL.stun*uShort();hero.stnT=now+ILL.stun+ILL.safe;hero.chg=null;hero.rel=null;if(hero.lan)lanceStop();float(hero,'Stunned','#ffe39a')}}}
// time runs for all of it. Poison and clouds never take the last point of life
function ills(dt){if(fortT>0)fortT-=dt;ghostTick(dt);omenTick(dt);sdagTick(dt);mawTick(dt);if(retT>0)retT-=dt;if(flickT>0)flickT-=dt;windTick(dt);{const b=flickOn();if(b&&b.f>0)b.f-=dt}if(S.retri&&hero.ret&&!(pv&&!pv.go))retribution();const wd=hero.ward;if(wd){if(wd.flash>0)wd.flash-=dt;if((wd.t-=dt)<=0)hero.ward=null}if(hero.slo>0)hero.slo-=dt;if(hero.stn>0)hero.stn-=dt;const b=hero.kb;if(b){const z=Math.min(dt,b.t);if(!over)move(hero,b.x*b.v*z,b.y*b.v*z);if((b.t-=dt)<=0)hero.kb=0}
 const q=hero.tox;if(q&&!over){q.t-=dt;q.a=(q.a||0)+dt;if(q.a>=.75){q.a-=.75;hero.hitAt=now;const n=soak(Math.max(1,Math.round(q.d*.75)));if(n){hero.hp=Math.max(1,hero.hp-n);float(hero,'-'+n,'#a8dc3c')}hud()}if(q.t<=0)hero.tox=0}
 for(const c of clouds){c.t-=dt;if((c.k-=dt)<=0){c.k+=.5;if(!over&&!(hero.inv>1)&&dist(c,hero)<c.r)poison(c.d,2);for(const a of allies)if(live(a)&&!a.decoy&&dist(c,a)<c.r)wound(c.raw*.12,0,a,c.by)}}clouds=clouds.filter(c=>c.t>0)}
let quaking=0;
function wound(dmg,by,who=hero,src=by){if(S.fskin&&who===hero){if(src&&src.chl>0)dmg*=1-S.fskin;if(src&&live(src)&&!(hero.inv>0))chill(src,3)}if(src&&src.wk>0)dmg*=1-src.wkv;if(src&&src.hn>0)dmg*=1-GR.hout(S.haunt);if(who.wall){if(wall)crack(dmg);return}if(who.dop&&src&&src!==hero)addle(src,RA.dpS);if(who!==hero){who.hp-=Math.round(dmg*(who.pet?.75*(1-who.guard):.6));if(who.hp<=0&&live(who))topple(who);return}
 if(!over)hero.hitAt=now;if(over||hero.inv>0)return;if(!(pv&&pv.dot)&&R1()<Math.min(.9,S.dodge+buff('dodge'))){hero.inv=.25;float(hero,'Dodge','#bfe0ff');uDodged(src);return}
 if(!(pv&&pv.dot)&&R1()<S.parry){hero.inv=.3;hero.blk=.2;float(hero,'Blocked','#ffe08a');snd('metal',.7);blocked();if(by&&live(by))hurt(by,dmgNow()*KN.parry,0,0,{ally:1});return}
 if(!(pv&&pv.dot)&&uq('w0')&&R1()<uq('w0')/100){hero.inv=.3;hero.blk=.2;float(hero,'Blocked','#96a8c4');snd('metal',.7);blocked();return}
 if(!(pv&&pv.dot)&&S.fort&&fortT<=0){fortT=KN.fort;hero.inv=.3;hero.blk=.35;float(hero,'Iron Fortress','#ffe08a');snd('metal',.9);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.3,t:0,l:.35,c:'255,215,120'});blocked();return}
 // now and then an enemy lands a critical hit too
 critIn=pv?pv.crit:src&&R1()<FOECRIT;if(critIn&&!pv)dmg*=1.5;let k=uTake()*uIn()*BAL.armorK(fl)/(BAL.armorK(fl)+S.arm+(hero.hp>=S.maxhp?uq('g3'):0)+buff('armf')+S.wrarm*(1-Math.min(1,hero.hp/S.maxhp)));k*=(1-Math.min(.75,buff('def')))*(1-S.dr);const hot=src&&FIRE.has(src.k);if(hot)k*=1-S.fres;if(hero.hp<S.maxhp*.35)k*=1-S.last;hero.idle=0;if(hero.dawnin)k*=.75;if(hero.tc)k*=.5;if(hero.und>0)k*=1-WA.undr(S.undying);hero.fightAt=now;const n=soak(Math.max(1,Math.round(dmg*(.85+R1(.3))*k)));if(!pv)hero.inv=.3;if(n){hero.hp-=n;if(S.retri)hero.ret=(hero.ret||0)+n;if(hero.hp<1&&hero.buffs.some(b=>b.k=='bfury')){hero.hp=1;if(!(hero.dare>0)){hero.dare=1;float(hero,'Will not fall','#ffcf6a');waves.push({k:'ring',x:hero.x,y:hero.y,r:1.6,t:0,l:.4,c:'255,190,70'})}}if(S.fury)hero.rage=Math.min(100,(hero.rage||0)+n/S.maxhp*200);if(S.undying&&!(undT>0)&&hero.hp>0&&hero.hp<S.maxhp*.15){undT=WA.und(S.undying);hero.und=5;hero.undk=1;float(hero,'Undying Fury','#ff7a3a');snd('roar',.7);waves.push({k:'ring',x:hero.x,y:hero.y,r:2,t:0,l:.5,c:'255,70,30'})}shake=Math.max(shake,critIn?7:4);float(hero,'-'+n+(critIn?'!':''),critIn?'#ffb03a':'#ff6a55');snd('hurt',.45);if(S.dh&&hero.hp>0&&hero.hp<S.maxhp*DORAN.under&&!(now<hero.dhT)){hero.dhT=now+DORAN.wait;heal(S.dh,1);snd('level',.35);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.3,t:0,l:.5,c:'255,60,80'})}if(!pv&&(hero.a=='stance'||hero.a=='run')){hero.a='hit';hero.t=0}}else snd('gravehit',.3)
 if(n&&critIn&&uq('s22'))hero.buffs=hero.buffs.filter(b=>b.k!='cgu').concat({k:'cgu',t:5,armf:S.arm*uq('s22')/100});if(uq('s19')&&n&&by&&live(by))hurt(by,dmg*uq('s19')/100,0,0,{ally:1});
 if(n)uStruck(n,src);if(n&&src&&src.b&&src.b.fx&&hero.hp>0)bossHit(src,n,quaking);
 if(n&&hot&&R1()<.35)hero.burn={t:3,d:n*.15};
 if(S.shk&&src&&live(src)&&!(hero.shk>0)&&R1()<S.shk){hero.shk=5;boltAt(src.x,src.y);snd('shock',.5);stun(src,1);hurt(src,dmgNow()*1.5,0,0,{ally:1})}
 if(S.thorns&&by&&live(by))hurt(by,dmgNow()*S.thorns,0,0,{ally:1});
 if(hero.hp<=0&&S.unyield&&unyT<=0){unyT=KN.uny(S.unyield);hero.hp=Math.round(S.maxhp*.2);hero.inv=2;hero.uny=2;float(hero,'Unyielding','#ffe08a');snd('level',.7);snd('roar',.5);shake=Math.max(shake,10);waves.push({k:'ring',x:hero.x,y:hero.y,r:2.4,t:0,l:.6,holy:1})}
 if(hero.hp<=0)uSave();
 if(hero.hp<=0){hero.hp=0;over=true;hero.a='die';hero.t=0;snd('herodie');release();stopStick();if(pv)pvDown();else{if(!trip)dropAll();setTimeout(youDied,1500)}}hud()}
// ---------- what boss powers do ----------
const uq=k=>S.u&&S.u[k]||0,uWait={},uReady=(k,s)=>{if(now<(uWait[k]||0))return false;uWait[k]=now+s;return true};
// the powers of the second make. magicIn and critIn: what kind of hit is on its way to the hero
let magicIn=0,critIn=0;const uw=k=>S.w&&S.w[k]||0;
function uSwing(){if(uq('s4')){hero.keen=hero.kn>=4;hero.kn=hero.keen?1:(hero.kn||0)+1}if(uq('s17')){hero.rh=now-(hero.rhT||-9)<2?(hero.rh||0)+1:1;hero.rhT=now;if(hero.rh>=3)hero.buffs=hero.buffs.filter(b=>b.k!='rhy').concat({k:'rhy',t:4,as:uq('s17')/100})}}
const uCrit=(f,o)=>(uq('s15')&&f.hp>f.mhp*.8?uq('s15')/100:0)+(uq('s4')&&hero.keen&&o.proc?uq('s4')/100:0);
function uSec(f,o,crit,mine){let m=0;if(uq('s11')&&f.hp<f.mhp*.3)m+=uq('s11')/100;if(uq('s13')&&hero.hp<S.maxhp*.4)m+=uq('s13')/100;if(uq('s16')&&R1()<.15)m+=uq('s16')/100;if(uq('s18')&&o.skill&&now<hero.srg)m+=uq('s18')/100;
 if(uq('s23')&&mine){hero.rlN=hero.rlF===f?Math.min(5,hero.rlN+1):0;hero.rlF=f;m+=hero.rlN*uq('s23')/100}return(1+m)*(crit&&uq('s7')?1+uq('s7')/100:1)}
const uIn=()=>(magicIn?1-uq('s3')/100:1)*(critIn?1-uq('s9')/100:1),uShort=()=>1-uq('s21')/100;
function uSecTick(dt){if(hero.unyU&&uq('s14')&&now-(hero.dmT??-99)>uw('s14')){hero.unyU=0;float(hero,'Unyielding ready','#cec4aa')}if(!fl||over||hero.hp<=0)return;
 if(uq('s1')){hero.rgT=(hero.rgT||0)+dt;if(hero.rgT>=uw('s1')&&hero.hp<S.maxhp){hero.rgT=0;heal(S.maxhp*uq('s1')/100,1)}}
 if(uq('s5')&&hero.hp<S.maxhp&&now-(hero.dmT??-99)>uw('s5')){heal(S.maxhp*uq('s5')/100*dt);if(uReady('s5f',2))float(hero,'Second Wind','#8fce7c')}
 if(uq('s6')){const L=near(hero,uw('s6'),0).filter(f=>!f.b&&!f.pv&&f.sp);if(L.length&&uReady('s6',4)&&R1()<uq('s6')/100){snd('roar',.4);waves.push({k:'ring',x:hero.x,y:hero.y,r:uw('s6'),t:0,l:.5,c:'200,60,60'});for(const f of L){f.fe=2;float(f,'Afraid','#ff9a80')}}}}
function uDodged(src){if(uq('s12')&&src&&src!==hero&&live(src)&&R1()<uq('s12')/100){float(hero,'Counter','#ffcf6a');snd('swing',.6);hurt(src,dmgNow(),0,0,{ally:1})}}
function uDeal(f,o,crit,mine){let m=1;if(uq('r2')&&(f.chl>0||f.slw>0||f.fz>0))m+=uq('r2')/100;if(uq('q3')&&poisoned(f))m+=uq('q3')/100;if(uq('b2')&&hero.hp<S.maxhp*.4)m+=uq('b2')/100;if(uq('a2')&&o.skill&&hero.mp>S.maxmp*.7)m+=uq('a2')/100;if(uq('b0')&&hero.ram){hero.ram=hero.runT=0;m+=uq('b0')/100;float(hero,'Charge','#ffb03a');snd('gravehit',.6)}return m*uSec(f,o,crit,mine)}
function uHit(f,n){const c=k=>uq(k)&&R1()<uq(k)/100;if(!live(f))return;
 if(c('q0'))f.pois={t:4,d:Math.max(f.pois?f.pois.d:0,n/4),a:f.pois?f.pois.a:0};if(c('r0'))chill(f,3);if(c('c0'))ignite(f,n*.4,3);if(c('m2')){f.wk=4;f.wkv=Math.max(f.wkv||0,.2)}if(c('b1')){stun(f,1);float(f,'Stunned','#ffe39a')}
 if(c('w1')){f.root=Math.max(f.root||0,f.b?.7:2);float(f,'Chained','#96a8c4');snd('metal',.5)}
 if(uq('c3')&&uReady('c3',6)){snd('fireball',.7);uBoom(f,2,uq('c3')/100,'255,130,40','fx_blast')}
 if(c('d3')&&uReady('d3',.6)){const[x,y]=fwd(),w=Math.atan2(y,x);snd('swing',1);snd('shadow',.5);waves.push({k:'kslash',x:hero.x,y:hero.y,w,r:3.4,t:0,l:.4});for(const e of near(hero,3.4,0)){const l=dist(e,hero)||1,ux=(e.x-hero.x)/l,uy=(e.y-hero.y)/l;if(ux*x+uy*y>.35)hurt(e,dmgNow()*2.5,ux,uy,{ally:1})}}}
function uBoom(p,r,m,c,fx){waves.push({k:'ring',x:p.x,y:p.y,r,t:0,l:.45,c});burst(fx,p.x,p.y,fx=='fx_freeze'?1:.8,-20);for(const e of near(p,r,0)){const l=dist(e,p)||1;hurt(e,dmgNow()*m,(e.x-p.x)/l,(e.y-p.y)/l,{ally:1})}}
// powers that wait for a skill, and the ones that run by themselves
function uCast(){if(uq('s18')){hero.arc=(hero.arc||0)+1;hero.srg=0;if(hero.arc>=10){hero.arc=0;hero.srg=now+3;float(hero,'Arcane Surge','#8fb4ff');snd('level',.4)}}const c=k=>uq(k)&&R1()<uq(k)/100;if(c('d0'))uFriend('death_knight',10);
 if(c('a3')){const f=near(hero,9)[0];if(f){const l=dist(f,hero)||1;shoot(hero.x,hero.y,(f.x-hero.x)/l,(f.y-hero.y)/l,'plasmaball',11,dmgNow()*1.5,0,{to:f,skill:1});snd('shock',.5)}}}
function uTick(dt){uSecTick(dt);if(uq('m3')&&fl){hero.rot=(hero.rot||0)+dt;if(hero.rot>=1){hero.rot-=1;for(const f of near(hero,3,0))hurt(f,dmgNow()*uq('m3')/100,0,0,{dot:1,c:'#a8dc3c'})}}
 if(uq('d1')&&fl){const L=near(hero,3,0);if(L.length&&uReady('d1',10)){snd('shadow',.8);waves.push({k:'ring',x:hero.x,y:hero.y,r:3,t:0,l:.6,c:'190,40,70'});for(const f of L){waves.push({k:'soul',x0:f.x,y0:f.y,t:0,l:.55});hurt(f,dmgNow()*1.5,0,0,{ally:1})}heal(S.maxhp*uq('d1')/100,1)}}
 if(uq('d2')&&fl&&hero.hp>0&&hero.hp<S.maxhp*.5&&!(hero.dkh>0)&&uReady('d2',120)){hero.dkh=10;float(hero,'Dark healing','#c08aff');snd('level',.5)}
 if(hero.dkh>0){hero.dkh-=dt;heal(S.maxhp*uq('d2')/1000*dt)}}
function uKill(f){if(uq('s20'))heal(S.maxhp*uq('s20')/100,1);if(uq('g0'))heal(S.maxhp*uq('g0')/100,1);if(uq('g1')&&(f.b||f.champ))heal(S.maxhp*uq('g1')/100,1);if(uq('a1'))hero.mp=Math.min(S.maxmp,hero.mp+S.maxmp*uq('a1')/100);if(uq('c1'))hero.buffs=hero.buffs.filter(b=>b.k!='uas').concat({k:'uas',t:4,as:uq('c1')/100});
 if(uq('g5')&&!f.mend&&R1()<uq('g5')/100)toss(f,'pot',1,anyPot(f.th));if(uq('l3')&&R1()<uq('l3')/100)uFriend('skeleton',10);if(uq('r3')&&(f.chl>0||f.fz>0||f.slw>0)){snd('ice',.6);uBoom(f,2.5,uq('r3')/100,'150,220,255','fx_freeze')}
 if(uq('q1')&&R1()<uq('q1')/100)uFriend('antlion_small',10);if(uq('m0')&&R1()<uq('m0')/100){snd('potion',.6);hero.gas={x:f.x,y:f.y,r:2.2,t:5,T:5,k:0,p:dmgNow()*.35}}}
function uFriend(k,life){load(k);const L=allies.filter(a=>a.id=='uq'&&live(a));const big=k=='death_knight';if(L.length>(big?2:1))L[0].life=.01;const w=R1(6.28);let x=hero.x+Math.cos(w)*1.1,y=hero.y+Math.sin(w)*1.1;if(!free(x,y)){x=hero.x;y=hero.y}const hp=S.maxhp*.3*(1+S.minion),up_=k=='antlion_small'?0:.8;allies.push({id:'uq',k,x,y,hp:big?hp*2:hp,mhp:big?hp*2:hp,m:big?1.1:.6,life:life+up_,rise:up_,sp:3.1,sc:1,d:hero.d,a:'stance',t:0,cd:.4,atk:'swing'});snd(k!='antlion_small'?'gravehit':'antliondie',.6);waves.push({k:'ring',x,y,r:1.2,t:0,l:.5,c:'200,190,150'})}
const uTake=()=>(1-uq('g4')/100)*(uq('w2')&&near(hero,4,0).length>2?1-uq('w2')/100:1)*(now<hero.uHalf?.5:1)*(now<hero.uSkin?1-uq('q2')/100:1);
function uStruck(n,src){if(hero.hp<=0)return;if(uq('l1')&&hero.hp<S.maxhp*.2&&uReady('l1',60)){hero.uHalf=now+5;float(hero,'Half damage','#cec4aa');snd('level',.4);waves.push({k:'ring',x:hero.x,y:hero.y,r:1.6,t:0,l:.5,c:'206,196,170'})}
 if(uq('q2')&&n>S.maxhp*.15&&uReady('q2',15)){hero.uSkin=now+4;float(hero,'Hard skin','#c98a4a')}
 if(src&&src!==hero&&live(src)){if(uq('r1')&&R1()<uq('r1')/100&&uReady('r1',4)){stun(src,1.5,1);snd('ice',.6)}
  if(uq('c2')&&R1()<uq('c2')/100&&uReady('c2',3)){snd('fireball',.8);burst('fx_blast',hero.x,hero.y,1.1,-20);waves.push({k:'ring',x:hero.x,y:hero.y,r:3,t:0,l:.45,c:'255,130,40'});for(const e of near(hero,3,0)){const l=dist(e,hero)||1;hurt(e,dmgNow()*1.5,(e.x-hero.x)/l,(e.y-hero.y)/l,{ally:1})}}}}
// the Gravelord's gear and death. The ten minutes go on while the game is closed
function uSave(){const T=Date.now(),W=P.uc||(P.uc={}),up_=(hp,s,t)=>{hero.hp=hp;hero.inv=Math.max(hero.inv,s);hero.tox=hero.burn=0;float(hero,t,'#cec4aa');snd('level',.7);snd('roar',.4);shake=Math.max(shake,10);waves.push({k:'ring',x:hero.x,y:hero.y,r:2.4,t:0,l:.6,c:'206,196,170'})};
 if(uq('s14')&&!hero.unyU){hero.unyU=1;up_(1,uq('s14'),'Unyielding');return}
 if(uq('l0')&&!(W.l0>T)){W.l0=T+6e5;up_(1,uq('l0'),'Not yet');return}
 if(uq('l2')&&!(W.l2>T)&&R1()<.1){W.l2=T+6e5;up_(Math.round(S.maxhp*.3),1.5,'You rise again');uFriend('skeleton',10)}}
// ---------- losing it all, and getting it back ----------
// a fall in the dungeon leaves everything on that floor: gold, bag and worn gear. it lies there until the hero comes back for it
const SCROLLDROP=.02,plain=it=>it&&!it.q&&it.l==1&&!it.u&&!(it.so||[]).some(Boolean);
// a quarter of the gear and of everything else is lost for good. another quarter of all gear, worn and in the bag, starter pieces too, rounded down but never less than one piece, comes back broken (it.bk): gray with a cross, only good for metal scrap
const LOST=.25,partOf=n=>{const v=n*LOST;return Math.floor(v)+(R1()<v%1?1:0)},scrapN=it=>it.br?1:(it.s=='main'?4:3)+it.q+it.u,gemsBack=(it,put)=>{for(const g of it.so||[])if(g)put(g[0],g[1])};
function perish(q){const keep=i=>i.name||i.s=='back'||i.bk||i.br,L=[...q.bag.map((it,i)=>[it,i]),...Object.entries(q.eq).map(([k,it])=>[it,k])].filter(([it])=>it&&!keep(it));for(let i=L.length-1;i>0;i--){const j=R1(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
 const fine=L.filter(([it])=>!plain(it)).length,out=new Set,bad=[];for(const it of[...q.bag,...Object.values(q.eq)])if(it&&it.br&&!it.bk){out.add(it);bad.push(it)}const scrap=Math.max(bad.length?0:1,Math.floor(L.length*LOST));for(const[it]of L.slice(0,scrap)){out.add(it);bad.push(it);gemsBack(it,(g,n)=>{(q.gems[g]||(q.gems[g]=[0,0,0,0]))[n]++})}
 for(const[it]of L.slice(scrap).filter(([it])=>!plain(it)).slice(0,partOf(fine)))out.add(it);
 const less=n=>n-partOf(n);q.gold=less(q.gold);for(const k in q.mats){q.mats[k]=less(q.mats[k]);if(!q.mats[k])delete q.mats[k]}for(const k in q.gems)q.gems[k]=q.gems[k].map(n=>less(n||0));for(const w of'hm')q.pot[w]=q.pot[w].map(n=>less(n||0));
 q.bag=q.bag.filter(i=>!out.has(i));for(const k in q.eq)if(out.has(q.eq[k]))delete q.eq[k];for(const it of bad){it.bk=1;it.so=[];q.bag.push(it)}}
function dropAll(){const eg=Object.entries(P.eq).filter(([,i])=>isEgo(i)),eb=P.bag.filter(isEgo);for(const[k]of eg)delete P.eq[k];P.bag=P.bag.filter(i=>!isEgo(i));const q={f:fl,gold:P.gold,bag:P.bag,eq:P.eq,mats:P.mats,pot:P.pot,gems:P.gems};perish(q);const some=q.gold||q.bag.length||stacks(q).length||Object.values(q.eq).some(Boolean);
 if(some){P.graves.push(q);if(P.graves.length>GRAVES){const i=P.graves.findIndex(z=>![...Object.values(z.eq),...z.bag].some(i=>i&&!i.bk&&!plain(i)));P.graves.splice(i<0?0:i,1)}loot.push({k:'grave',x:hero.x,y:hero.y,t:0,q,fx:hero.x,fy:hero.y,p:0})}
 P.gold=0;P.bag=[];P.mats={};P.pot={h:[0,0,0,0],m:[0,0,0,0]};P.gems={};P.eq=Object.fromEntries(eg);P.bag=eb;P.at=0;P.run=null;save(1)}
function dig(q){const i=P.graves.indexOf(q);if(i<0)return;const got=[...Object.values(q.eq),...q.bag].filter(it=>it&&(it.bk||!plain(it))&&!it.name);P.graves.splice(i,1);P.gold+=q.gold;for(const k in q.mats)mat(k,q.mats[k]);for(const k in q.gems)for(let g=1;g<4;g++)if(q.gems[k][g])gem(k,g,q.gems[k][g]);for(const w of'hm')for(let g=1;g<4;g++)addPot(w,g,q.pot[w][g]);
 P.bag.push(...q.bag);for(const s in q.eq){const it=q.eq[s],o=P.eq[s];if(!it)continue;if(!o||plain(o))P.eq[s]=it;else P.bag.push(it)}if(P.eq.off&&both(P.eq.main)){P.bag.push(P.eq.off);delete P.eq.off}calc();looks=dress();fresh++;say('You have your belongings back',3600,'#ffcf6a');snd('chest',.8);snd('level',.6);save(1);if(got.length&&!over)panel('spoils',{L:got,x:got.map((it,i)=>it.bk?i:-1).filter(i=>i>=0)})}
// ---------- the way home: a return scroll, a beaten boss, or walking out of an expedition ----------
const SCROLLT=5,scrollWait=()=>Math.max(0,SCROLLT-(now-(hero.hitAt??-99))),bossDown=()=>!!(fl&&!trip&&!over&&fl%10==0&&bossRef&&!bossRef.b.mini&&!live(bossRef));
// reading the scroll: runes light up at the feet, a pillar of light rises, and the hero is gone. A blow breaks it off and the scroll is kept
const HOMET=2.6;
function homing(dt){const h=hero.home;if(!h)return false;if(over||hero.hitAt>h.at){hero.home=null;if(!over)say('You were attacked. The scroll was not used');return false}h.t+=dt;if(!h.up&&h.t>.75){h.up=1;snd('level',.6)}if(h.t>1&&!(frame%3))sparks.push({x:hero.x+R1(1.6)-.8,y:hero.y+R1(1.6)-.8,z:10,vx:0,vy:0,vz:260+R1(160),t:.5,c:'#cfeeff'});if(h.t<HOMET)return false;hero.home=null;mat('rs',-1);goHome('#d9f1ff');return true}
function goHome(c){const q=P.run;P.run=null;town();RISE.t=0;fade(c);burst('fx_heal',hero.x,hero.y,1.3,0);snd('heal');save(1);hud();summary(q,q&&(q.to>q.from?`Floors ${q.from} to ${q.to}`:`Floor ${q.from}`))}
function readScroll(){if(!running||over||!fl||trip||boxOpen()||hero.home)return;if(!P.mats.rs){say('You have no return scroll');return}const w=scrollWait();if(w>0){say(`You were just attacked. Wait ${Math.ceil(w)} s`,1200);return}hero.wh=hero.chg=hero.lan=null;hero.home={t:0,at:now};hero.a='stance';hero.t=0;hero.dash=hero.spin=0;hero.rel=hero.cut2=null;hero.struck=true;stopStick();release();snd('page',.7);snd('heal',.6)}
// the fallen wake in the circle in town, whole. After an expedition they still have everything
// the death screen stays until the hero is called back to town; the world stands still behind it
function youDied(){if(!over||!running||!fl)return;$('died').hidden=false;$('rise').disabled=true;setTimeout(()=>{$('rise').disabled=false},1300)}
function fallen(){$('died').hidden=true;if(!over||!running||!fl)return;const t=trip,m=t?`${t.A.name}: ${t.sum||0} beaten`:P.graves.some(q=>q.f==fl)?`Your belongings lie on floor ${fl}`:`You fell on floor ${fl}`;trip=null;P.run=null;auto=false;if(boxOpen())closePanel();calc();looks=dress();town();hero.x=RISE.x;hero.y=RISE.y;hero.d=6;cam=null;hero.inv=2;RISE.t=0;burst('fx_heal',hero.x,hero.y,1.3,0);snd('heal');fade();say(m,5200);save(1);hud()}

function descend(){const f=fl;
 if(f>=100){goHome();return}dqTick('down');dungeon(f+1);fade()}

// ===================== EACH FRAME =====================
let now=0;
function update(dt){
 if(pv)pvTick(dt);if(shake>0)shake=Math.max(0,shake-dt*24);P.time+=dt;if(P.xb>0&&(P.xb-=dt)<=0){P.xb=0;say('The exp boost has worn off',3200)}if(trip)tripStep(dt);
 for(const w of waves)w.t+=dt;waves=waves.filter(w=>w.t<w.l);
 for(const f of floats)f.t+=dt;floats=floats.filter(f=>f.t<.9);
 for(const s of sparks){s.t+=dt;s.vz-=420*dt;s.z=Math.max(0,s.z+s.vz*dt);if(s.z>0){s.x+=s.vx*dt;s.y+=s.vy*dt}}sparks=sparks.filter(s=>s.t<1.4);
 if(!fl&&!over&&!pv)visits();
 if(!fl&&!over){const d=Math.hypot(exit.x-hero.x,exit.y-hero.y)<.62?'gate':Math.hypot(WILDS.x-hero.x,WILDS.y-hero.y)<.75?'exped':'';if(d&&d!=atDoor){atDoor=d;panel(d);return}if(!d)atDoor=''}
 fieldT-=dt;if(fl&&(fieldT<=0||!field)){field=flood(hero.x|0,hero.y|0);fieldT=.25;reveal()}
 if(over)hero.lan=null;hero.t+=dt;hero.cd-=dt;hero.inv-=dt;hero.pcd-=dt;hero.mcd-=dt;if(hero.shk>0)hero.shk-=dt;ills(dt);
 if(hero.burn&&!over){const q=hero.burn;q.t-=dt;q.a=(q.a||0)+dt;if(q.a>=.75){q.a-=.75;hero.hitAt=now;const n=soak(Math.max(1,Math.round(q.d*.75)));if(n){hero.hp=Math.max(1,hero.hp-n);float(hero,'-'+n,'#ff9a4a')}hud()}if(q.t<=0)hero.burn=0}gemZap();if(hero.gcd>0)hero.gcd-=dt;for(const k in cool)cool[k]-=dt;for(const b of hero.buffs)b.t-=dt;hero.buffs=hero.buffs.filter(b=>b.t>0);
 if(homing(dt))return;
 if(unyT>0)unyT-=dt;if(hero.uny>0)hero.uny-=dt;if(!over){divine(dt);relics(dt);shadows(dt);warblood(dt);hunt(dt);weave(dt);wonders(dt)}
 if(!over){hero.mp=Math.min(S.maxmp,hero.mp+S.reg*dt*(fl?1:5));if(hero.hp>0&&hero.hp<S.maxhp)hero.hp=Math.min(S.maxhp,hero.hp+(lifeReg()+(uq('g2')&&now-Math.max(hero.fightAt||-99,hero.hitAt||-99)>10?uq('g2'):0))*dt);if(S.u)uTick(dt);if(uq('b0')){hero.runT=hero.a=='run'?(hero.runT||0)+dt:0;if(hero.runT>2&&!hero.ram){hero.ram=1;float(hero,'Ready to charge','#ffb03a')}}}
 if(!over){
  let sx=joy.x+((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0),sy=joy.y+((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0);
  if(trip){think();sx=bot.x;sy=bot.y}if(hero.chg){drawBow(dt,sx,sy);sx=sy=0}if(hero.lan){lanceOn(dt,sx,sy);sx=sy=0}if(hero.home||hero.stn>0)sx=sy=0;if(pv)[sx,sy]=pvWalk(sx,sy);
  const l=Math.hypot(sx,sy);if(l>1){sx/=l;sy/=l}
  if(hero.spin>0){hero.spin-=dt;hero.d=(hero.d0+((.4-hero.spin)/.05|0))&7}
  if(hero.sv){sx=sy=0;spinOn(dt)}
  if(hero.dash>0&&!hero.sv){hero.dash-=dt;hero.a='run';sx=sy=0;const v=17*dt;move(hero,hero.vx*v,hero.vy*v);for(const f of foes)if(live(f)&&!hero.cut.has(f)&&dist(f,hero)<1.2){hero.cut.add(f);hurt(f,hero.cutD,hero.vx,hero.vy,hero.cutO||{skill:1});if(hero.cutS)stun(f,hero.cutS)}for(let i=0;i<2;i++)sparks.push({x:hero.x,y:hero.y,z:30+R1(60),vx:0,vy:0,vz:20,t:1,c:hero.cutO||hero.shd?'#a06bff':'#f3efe2'})}
  else if((hitting!==false||keys[' '])&&hero.cd<=0&&!chat()&&fl&&!trip&&!hero.home&&!hero.chg&&!hero.lan&&!hero.hop&&!hero.sma&&!(hero.stn>0)&&!(pv&&!pvFree()))swing();
  if(hero.rel&&(hero.relT-=dt)<=0)release1();if(hero.cut2&&(hero.second-=dt)<=0){const c=hero.cut2;hero.cut2=null;snd('swing',.35);c()}
  if(hero.dash>0||hero.chg||hero.lan);else if(hero.wh)whirl(dt,sx,sy);else if(hero.jump)leapt(dt);else if(hero.hop)hopBack(dt);else if(hero.sma){smashing(dt);if(hero.wb&&l>.1){const v=(pv?pvSlow():1)*.8;move(hero,(sx*330*v*dt/96+sy*215*v*dt/48)/2,(sy*215*v*dt/48-sx*330*v*dt/96)/2);hero.d=(Math.round(Math.atan2(sy,sx)/(Math.PI/4))+4)&7}}else if(hero.night){hero.a='stance'}else if(hero.tc);else if(hero.a=='swing'||hero.a=='shoot'||hero.a=='cast'){const q=hero.t*(hero.rate||1);if(!hero.struck&&q>.2){hero.struck=true;strike()}if(q>.4){hero.a='stance';hero.t=0}}
  else if(hero.a=='hit'&&hero.t<.1);
  else if(l>.1){if(hero.a!='run'){hero.a='run';hero.t=0}hero.d=(Math.round(Math.atan2(sy,sx)/(Math.PI/4))+4)&7;
   const sp=(1+S.spd+buff('spd'))*(pv?pvSlow():hero.slo>0?ILL.slow:1),vx=sx*330*sp*dt,vy=sy*215*sp*dt;move(hero,(vx/96+vy/48)/2,(vy/48-vx/96)/2);hero.step-=dt;if(hero.step<=0){hero.step=.27;snd(R1()<.5?'step1':'step2',.18)}}
  else if(hero.a!='stance'){hero.a='stance';hero.t=0}
  for(const o of loot){o.t+=dt;const d=Math.hypot(o.x-hero.x,o.y-hero.y);if(d>1.7)o.fw=0;if(d<1.1&&o.t>.6&&noRoom(o)){if(!o.fw){o.fw=1;fullWarn()}continue}if(d<2.4&&noRoom(o))continue;if(o.t>(trip?1.5:.9)&&o.k!='chest'&&o.k!='find'&&o.k!='grave'&&d<(trip?99:2.4)&&d>.5){o.x+=(hero.x-o.x)/d*7*dt;o.y+=(hero.y-o.y)/d*7*dt}if(o.t>(trip&&o.k!='chest'?1.5:.6)&&d<(o.k=='chest'||o.k=='grave'?1.2:.75))pick1(o)}
  loot=loot.filter(o=>!o.got);
  // the circle counts as discovered once it has been on the screen with no wall in the way
  if(fl&&!trip&&exit&&!exit.found&&Math.abs(sX(exit.x,exit.y)-sX(hero.x,hero.y))<W/2/Z-40&&Math.abs(sY(exit.x,exit.y)-sY(hero.x,hero.y)+40)<H/2/Z-20&&sees(hero,exit)){exit.found=1;nextBtn()}
  const ex=exit&&exit.on&&Math.hypot(exit.x-hero.x,exit.y-hero.y);if(exit&&exit.on&&fl){exit.t=(exit.t||0)+dt;if(ex>exit.r)exit.in=1;else if(exit.in||exit.t>2.5){descend();return}} // anywhere on the stone. if it opens under his feet he gets a moment to pick things up
  if(!fl){if(ex<.9&&!hero.gateSeen&&!boxOpen()){hero.gateSeen=1;stopStick();panel('gate')}if(ex>2)hero.gateSeen=0}
 }
 for(const n of NPCS)n.t+=dt;
 for(const b of bursts)b.t+=dt;bursts=bursts.filter(b=>b.t<b.life);
 for(const z of zones){z.t-=dt;if(!z.isn&&z.t<=ISWT&&z.t>0&&iceSword(z)){z.isn=1;if(!z.q)snd('swing',.7)}if(z.t>0)continue;if(z.vis){z.gone=1;continue}if(!z.mine){z.gone=1;if(z.cloud){snd('potion',.8);clouds.push({x:z.x,y:z.y,r:ILL.cloudR,t:ILL.cloudT,T:ILL.cloudT,k:.1,by:z.by,raw:z.dmg*2,d:z.dmg*2*ILL.cloud*BAL.armorK(fl)/(BAL.armorK(fl)+S.arm)});if(clouds.length>4)clouds.shift();paint('tox',z.x,z.y,1.7)}else if(z.quake){snd('gravehit',1);snd('roar',.4);waves.push({k:'ring',x:z.x,y:z.y,r:z.r,t:0,l:.6,crack:R1(6)});paint('quake',z.x,z.y,z.r*1.1,.95)}else{if(iceSword(z)){paint(z.pf,z.x,z.y,z.r*1.1,1.3);bursts[bursts.length-1].isw=z.r;waves.push({k:'ring',x:z.x,y:z.y,r:z.r,t:0,l:.5,c:'150,215,255',crack:R1(6)});if(!z.q)snd('ice',.8);shake=Math.max(shake,z.r>2.5?13:9)}else if(z.pf)paint(z.pf,z.x,z.y,z.r*1.1);else burst(z.fx||'fx_blast',z.x,z.y,z.r*(z.fx=='fx_freeze'?.7:.3),-20);if(!z.q)snd(z.fx=='fx_freeze'||z.pf=='ice'?'ice':z.pf=='steel'?'metal':z.own?'gravehit':'fireball',.5)}shake=Math.max(shake,z.quake?12:z.cloud?2:6);if(dist(z,hero)<z.r){const h0=hero.hp;quaking=z.quake;magicIn=!z.quake;wound(z.dmg,0,hero,z.by);quaking=magicIn=0;if(z.ill&&hero.hp<h0&&hero.hp>0)bossHit({x:z.x,y:z.y,b:{fx:z.ill}},h0-hero.hp)}for(const a of allies)if(live(a)&&dist(a,z)<z.r)wound(z.dmg,0,a);continue}
  const A=z.A,hit=()=>{for(const f of near(z,z.r,0)){hurt(f,z.D,0,0,{skill:1});if(A.fz)stun(f,A.fz+.25*(z.n-1),1);if(A.stun)stun(f,A.stun)}};
  if(z.rain){z.rain--;z.t=.29;if(!z.rain)z.gone=1;hit();for(let i=0;i<3;i++){const a=R1(6.28),q=R1(z.r),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q;if(A.fx=='thunder')boltAt(x,y);else drops.push({x,y,t:0})}snd(A.fx=='thunder'?'shock':'shoot',.5)}
  else{z.gone=1;hit();shake=Math.max(shake,9);if(A.fx=='freeze'){snd('ice',.8);for(let i=0;i<9;i++){const a=i*.7,q=i?z.r*.6:0;burst('fx_freeze',z.x+Math.cos(a)*q,z.y+Math.sin(a)*q,.8,-24)}}else{snd('fireball',.9);burst('fx_blast',z.x,z.y,1.15,-20)}}}
 zones=zones.filter(z=>!z.gone);for(const d of drops)d.t+=dt;drops=drops.filter(d=>d.t<.3);
 for(const s of shots){if(!s.go){s.go=1;continue}s.t+=dt;if(s.seek&&live(s.seek)&&foes.includes(s.seek)){const l=dist(s.seek,s);if(l>.3){s.dx=(s.seek.x-s.x)/l;s.dy=(s.seek.y-s.y)/l}}s.x+=s.dx*s.sp*dt;s.y+=s.dy*s.sp*dt;const c=col[s.y|0]&&col[s.y|0][s.x|0];
  if(c===undefined||c==1||s.t>1.5||s.far&&s.t*s.sp>s.far){s.gone=1;if(s.end)s.end(s.x-s.dx*.3,s.y-s.dy*.3);boom(s);continue}
  if(s.vis){if(!s.pierce&&Math.hypot(s.x-hero.x,s.y-hero.y)<.45){s.gone=1;boom(s)}continue}
  if(pv&&!s.foe&&wall&&wall.ow&&wallCut(s.x-s.dx*s.sp*dt,s.y-s.dy*s.sp*dt,s.x,s.y)){s.gone=1;boom(s);pvWall(s.dmg);continue}
  if(s.foe&&wall&&wallCut(s.x-s.dx*s.sp*dt,s.y-s.dy*s.sp*dt,s.x,s.y)){s.gone=1;boom(s);crack(s.dmg);continue}
  if(s.foe&&!over&&Math.hypot(s.x-hero.x,s.y-hero.y)<.95&&buff('block')){s.gone=1;boom(s);hero.blk=.2;snd('metal',.35);blocked();continue}
  if(s.foe){if(!over&&Math.hypot(s.x-hero.x,s.y-hero.y)<.5){s.gone=1;boom(s);magicIn=s.fx!='arrows'&&s.fx!='stone';wound(s.dmg,0,hero,s.by);magicIn=0}else for(const a of allies)if(live(a)&&dist(a,s)<.5){s.gone=1;boom(s);wound(s.dmg,0,a,s.by);break}}
  else for(const f of foes)if(live(f)&&!s.hit.has(f)&&(!s.seek||s.seek===f||!live(s.seek))&&Math.hypot(s.x-f.x,s.y-f.y)<.55*Math.max(1,f.sc)+.1+(s.wide||0)){if(s.proc&&!s.hit.size)manaHit();s.hit.add(f);const pow=s.dmg*(s.first&&s.hit.size==1?s.first:1);if(s.thru>0){s.thru--;s.dmg*=s.keep}else if(!s.pierce){s.gone=1;boom(s)}else if(s.keep)s.dmg*=s.keep;if(s.fn||s.end){(s.end?s.end(f.x,f.y):s.fn(f));break}const o={proc:s.proc,skill:s.skill,ally:s.ally,dead:s.dead};if(s.aoe){for(const e of near(s,s.aoe,0))hurt(e,e==f?s.dmg:s.dmg*.6,s.dx,s.dy,e==f?o:{skill:1})}else hurt(f,pow,s.frz?0:s.dx,s.frz?0:s.dy,o);if(s.emb&&live(f))cinder(f);if(s.chill&&live(f))chill(f,s.chill);if(s.frz&&live(f)&&!s.frz.has(f)){s.frz.add(f);stun(f,s.fzt,1);snd('ice',.6);burst('fx_freeze',f.x,f.y,.7,-40)}if(s.gone)break}}
 shots=shots.filter(s=>!s.gone);
 if(wall){wall.up+=dt;if(wall.flash>0)wall.flash-=dt;if((wall.life-=dt)<=0)wall=null}for(const a of allies)ally(a,dt);allies=allies.filter(a=>a.a!='die'||a.t<1.2);
 for(const f of foes)f.pv?pvMob(f,dt):mob(f,dt);foes=foes.filter(f=>(f.a!='die'||f.t<corpseT())&&!f.lost&&!f.used);
 if((cloudT+=dt)>40&&dirty)push();if((saveT+=dt)>5){saveT=0;save()}}
let saveT=0,drops=[],puffs=[];
// the Bone Guard floats around the hero and sweeps his scythe through everything in reach
function ally(a,dt){if(a.decoy)return a.dop?double(a,dt):lure(a,dt);if(a.rise>0&&live(a)){a.rise-=dt;a.life-=dt;return}a.t+=dt;a.cd-=dt;a.life-=dt;if(!live(a))return;if(a.life<=0){a.a='die';a.t=0;return}if(a.pet&&(a.roar-=dt)<=0){a.roar=1e9;a.ring=.7;snd('roar',.75);shake=Math.max(shake,6);float(a,'Roar!','#ffcf6a');for(const e of foes)if(live(e)&&dist(a,e)<a.far){e.tau=a;e.awake=true}}if(a.slam&&(a.slam-=dt)<=0){if(near(a,3,0).length){a.slam=5;snd('gravehit',1);snd('roar',.4);shake=Math.max(shake,9);waves.push({k:'ring',x:a.x,y:a.y,r:3,t:0,l:.55,crack:R1(6)});for(const e of near(a,3,0)){const l=dist(e,a)||1;hurt(e,skillDmg()*1.5*(1+S.minion),(e.x-a.x)/l,(e.y-a.y)/l,{ally:1})}}else a.slam=.3}if(a.ring>0)a.ring-=dt;if(a.fr>0)a.fr-=dt;if(a.pet){const q=(S.maul?RA.maS(S.maul):0)+(a.fr>0?a.frS:0);a.cd-=dt*q;if(a.a==a.atk)a.t+=dt*q}const A=atlas[a.k][a.a],dur=A?A.d/1000:.4;
 if(a.a==a.atk){if(!a.struck&&a.t>dur*.5){a.struck=true;const f=a.tg,D=skillDmg()*a.m*deadMul(a);if(f&&live(f)){const l=dist(a,f)||1;if(a.shot){shoot(a.x,a.y,(f.x-a.x)/l,(f.y-a.y)/l,a.shot,11,D,0,{ally:1,dead:a,to:f});snd('shoot',.25)}else if(a.pet){ // one enemy a blow, like every ordinary attack. in a frenzy he cleaves
    if(l<2.15+(f.sc-1)*.4){hurt(f,D,(f.x-a.x)/l*1.6,(f.y-a.y)/l*1.6,{ally:1});if(S.maul&&live(f)&&R1()<RA.maC(S.maul)){stun(f,RA.maT);float(f,'Pinned','#ffcf6a');snd('gravehit',.7);waves.push({k:'ring',x:f.x,y:f.y,r:.9*f.sc,t:0,l:.35,crack:R1(6)})}}
    if(a.fr>0)for(const e of foes)if(e!==f&&live(e)){const q=dist(a,e),z=q||1;if(q<2.4+(e.sc-1)*.4&&((e.x-a.x)*(f.x-a.x)+(e.y-a.y)*(f.y-a.y))/(z*l)>.1){waves.push({k:'slit',x:e.x,y:e.y,sc:e.sc*.8,t:0,l:.26,c:BLOODC});hurt(e,D*a.frC,(e.x-a.x)/z,(e.y-a.y)/z,{ally:1})}}snd('wyvernhit',.4);shake=Math.max(shake,4)}else if(l<1.9+(f.sc-1)*.4){const q=hurt(f,D,(f.x-a.x)/l,(f.y-a.y)/l,{ally:1,dead:a});if(a.id=='raise')heal(q*.1,1)}}}if(a.t>dur){a.a='stance';a.t=0;a.cd=a.pet?Math.max(.1,1.5-dur):.45}return}
 let f=null,bd=7.5;if(a.pet){let w=-1;for(const e of foes)if(live(e)&&e.awake&&dist(a,e)<8.5&&mighty(e)>w&&sees(a,e)){w=mighty(e);f=e}if(f)bd=dist(a,f)}else for(const e of foes)if(live(e)&&e.awake){const d=dist(a,e);if(d<bd&&sees(a,e)){bd=d;f=e}}const reach=a.shot?5.5:1.2+(f?(f.sc-1)*.4:0);
 if(f&&bd<reach){a.d=face(f.x-a.x,f.y-a.y);if(a.cd<=0){a.a=a.atk;a.t=0;a.struck=false;a.tg=f}else if(a.a!='stance'){a.a='stance';a.t=0}return}
 const dh=dist(a,hero);let to=f?[f.x,f.y]:dh>2?null:0;if(to===0){if(a.a!='stance'){a.a='stance';a.t=0}return}if(dh>13){a.x=hero.x;a.y=hero.y}
 if(!to)to=sees(a,hero)?[hero.x,hero.y]:field&&toward(a)||[hero.x,hero.y];const dx=to[0]-a.x,dy=to[1]-a.y,l=Math.hypot(dx,dy)||1;if(a.a!='run'){a.a='run';a.t=0}a.d=face(dx,dy);let ex=0,ey=0;for(const b of allies)if(b!==a){const q=dist(a,b);if(q<.8&&q>.01){ex+=(a.x-b.x)/q;ey+=(a.y-b.y)/q}}move(a,(dx/l+ex*.7)*a.sp*dt,(dy/l+ey*.7)*a.sp*dt)}
// ---------- Valroth's own skills: three death knights, three mages who heal him, and the draining sword ----------
const KING={knights:3,again:26,mages:3,heal:.25,healT:10,call:[.5,.3,.1],strong:1.5,ch:5,chWait:15,r:2,drain:.04,sl:.85,slR:3.6,slD:1.7};
const spells=f=>f.shot&&f.shot!='arrows'; // mages throw spells, archers only shoot
function kingCall(f,k,n,r,o){load(k);for(let i=0,w=R1(6.28);i<n;i++,w+=6.283/n){let x=f.x,y=f.y;for(let q=r;q>.4;q-=.3)if(free(f.x+Math.cos(w)*q,f.y+Math.sin(w)*q,.4)){x=f.x+Math.cos(w)*q;y=f.y+Math.sin(w)*q;break}const m=foe(k,x,y,f.th);if(!o)m.hp=m.mhp=Math.round(m.mhp*.6);Object.assign(m,{awake:true,of:f},o);foes.push(m);paint('portal',x,y,1.15,1.1)}snd('roar',.8);snd('shadow',.7)}
function king(f,dt){if(!f.awake)return false;const K=f.kg||(f.kg={kn:7,ch:11,on:0,sl:0}),tg=hero,d=dist(tg,f);K.kn-=dt;K.ch-=dt;if(f.sil>0){K.kn=Math.max(K.kn,.4);K.ch=Math.max(K.ch,.4);K.on=0;if(!(K.sl>0))return false}
 // the mages come at 50, 30 and 10% life, each time once. The last ones heal half as much again
 const st=KING.call.filter(q=>f.hp<f.mhp*q).length;if(st>(K.mg||0)&&!(f.sil>0)&&!over){K.mg=st;const big=st==KING.call.length;if(!(K.on>0||K.sl>0)){f.a='swing';f.t=0;f.struck=true}float(f,big?'Dark ritual!':'Dark mages!','#c08aff');kingCall(f,'dark_mage',KING.mages,3.6,{mend:KING.healT,hl:KING.heal*(big?KING.strong:1),big});say(big?'The mages heal him much faster now. Kill them!':'Kill the mages, they heal him',3400,big?'#ff7ad0':'#c08aff')}
 if(K.on>0){K.on-=dt;K.k-=dt;if(f.a!='stance'){f.a='stance';f.t=0}f.d=face(tg.x-f.x,tg.y-f.y);if(K.k<=0){K.k+=.5;const n=over||hero.inv>1||d>KING.r+.2?0:soak(Math.max(1,Math.round(S.maxhp*KING.drain/2*(1-uq('s3')/100))));if(n){hero.hp=Math.max(1,hero.hp-n);hero.hitAt=now;float(hero,'-'+n,'#ff4a6a');f.hp=Math.min(f.mhp,f.hp+n);float(f,'+'+n,'#ff8a9a');snd('hurt',.3);hud()}for(const a of allies)if(live(a)&&dist(a,f)<KING.r){const q=a.mhp*KING.drain/2;a.hp-=q;f.hp=Math.min(f.mhp,f.hp+q);if(a.hp<=0)topple(a)}}
  if(K.on<=0){K.sl=KING.sl;const l=d||1;K.w=Math.atan2((tg.y-f.y)/l,(tg.x-f.x)/l);snd('metal',.7)}return true}
 if(K.sl>0){const p=K.sl;K.sl-=dt;f.d=face(Math.cos(K.w),Math.sin(K.w));if(f.a!='swing'){f.a='swing';f.t=0;f.struck=true}if(p>.25&&K.sl<=.25){snd('swing',1);snd('gravehit',.8);shake=Math.max(shake,12);waves.push({k:'kslash',x:f.x,y:f.y,w:K.w,r:KING.slR,t:0,l:.45});const in_=e=>{const l=dist(e,f)||1;return l<KING.slR&&((e.x-f.x)*Math.cos(K.w)+(e.y-f.y)*Math.sin(K.w))/l>.35};if(in_(hero))wound(f.dmg*KING.slD,f);for(const a of allies)if(live(a)&&in_(a))wound(f.dmg*KING.slD,0,a)}if(K.sl<=0){f.a='stance';f.t=0;f.cd=.8}return true}
 if(f.a!='stance'&&f.a!='run'||over)return false;
 if(K.kn<=0&&d<11&&!foes.some(e=>e.of===f&&!e.mend&&live(e))){K.kn=KING.again;kingCall(f,'death_knight',KING.knights,2.2);float(f,'Rise!','#7fd8d0');return false}
 if(K.ch<=0&&(d<KING.r+.8||K.ch<-9)){K.ch=KING.chWait;K.on=KING.ch;K.k=.5;float(f,'Absorbs life','#ff4a6a');snd('roar',.6);return true}
 return false}
// a mage stands still and heals until his ten seconds are over or he falls. Each of the three brings a third
function mending(f,dt){const b=f.of;f.mend-=dt;if(f.a!='cast'||f.t>.4){f.a='cast';f.t=f.a=='cast'?0:f.t}f.t+=dt*.5;if(!b||!live(b)||f.mend<=0){f.a='die';f.t=0;return}f.d=face(b.x-f.x,b.y-f.y);if(f.sil>0)return;const hl=f.hl||KING.heal;b.hp=Math.min(b.mhp,b.hp+b.mhp*hl/KING.mages/KING.healT*dt);if((f.mf=(f.mf||0)-dt)<=0){f.mf=1;float(b,'+'+GOLDF(Math.round(b.mhp*hl/KING.mages/KING.healT)),'#c08aff')}}
// ---------- every boss and mini boss has one skill of its own. The ground shows where it lands before it does ----------
// ownZ: one marked spot. k = damage, pf = painted effect, ill = what it leaves on the hero, q = no sound of its own
const OWNGUARD=.25,ownZ=(f,x,y,r,t,pf,o={})=>{if(solid(x,y))return;zones.push({x,y,by:f,r,t,T:t,dmg:f.dmg*(o.k||1.15),pf,own:1,ill:o.ill,q:o.q})},
 ownLine=(f,a,n,r,t,gap,step,pf,o={})=>{for(let i=0;i<n;i++)ownZ(f,f.x+Math.cos(a)*(1.3+i*step),f.y+Math.sin(a)*(1.3+i*step),r,t+i*gap,pf,{...o,q:i%2})},
 ownRing=(f,x,y,n,R,r,t,pf,o={})=>{const a0=R1(6.28);for(let i=0;i<n;i++)if(i!==o.gap)ownZ(f,x+Math.cos(a0+i*6.283/n)*R,y+Math.sin(a0+i*6.283/n)*R,r,t,pf,{...o,q:i>0})},
 ownSpot=(x,y,R)=>{for(let i=0;i<14;i++){const a=R1(6.28),q=x+Math.cos(a)*R,w=y+Math.sin(a)*R;if(free(q,w,.4)&&sees({x:q,y:w},{x,y}))return[q,w]}return null},
 ownDig=(f,ill)=>{f.dig=1.35;f.dx=hero.x;f.dy=hero.y;f.ill=ill;const l=dist(f,hero)||1,n=Math.min(6,Math.floor(l/1.1));for(let i=1;i<n;i++)ownZ(f,f.x+(hero.x-f.x)*i/n,f.y+(hero.y-f.y)*i/n,.8,.25+i*.16,f.b.mini?'tox':'tox',{k:.5,q:1});ownZ(f,hero.x,hero.y,f.b.mini?1.7:2.2,1.35,'tox',{k:1.35,ill});snd('gravehit',.7)},
 ownBlink=(f,R)=>{const p=ownSpot(hero.x,hero.y,R);burst('fx_spark_blue',f.x,f.y,1.6,30);if(p){f.x=p[0];f.y=p[1];burst('fx_spark_blue',f.x,f.y,1.6,30)}snd('shock',.4)},
 ownCall=(f,k,n,h)=>{for(let i=0;i<n;i++){const p=ownSpot(f.x,f.y,1.6);if(!p)continue;const m=foe(k,p[0],p[1],f.th);m.awake=true;m.hp=m.mhp=Math.round(m.mhp*h);foes.push(m);paint('tox',p[0],p[1],1,.6)}};
const OWN={ // name, colour, seconds between, what it does (f: the boss, m: more than 1 when he is enraged)
 rubble:['Rubble rain','#ffca70',9,(f,m)=>{for(let i=0;i<(m>1?9:7);i++)ownZ(f,hero.x+(i?R1(6)-3:0),hero.y+(i?R1(6)-3:0),1.15,.95+i*.13,'quake',{q:i%2})}],
 graves:['Closing graves','#8fe0cf',10,(f,m)=>{const x=hero.x,y=hero.y;ownRing(f,x,y,10,3.5,1.05,1,'grave',{gap:0});ownRing(f,x,y,6,1.9,1,1.55,'grave',{gap:m>1?-1:0});ownZ(f,x,y,1.15,2.1,'grave',{k:1.4})}],
 dig:['Burrow','#a8dc3c',10,f=>ownDig(f,'tox')],
 breath:['Frost breath','#a8dcff',9,(f,m)=>{const a=Math.atan2(hero.y-f.y,hero.x-f.x);for(let i=0;i<4;i++)for(let j=0;j<=i;j++){const b=a+(j-i/2)*.42,R=1.6+i*1.6;ownZ(f,f.x+Math.cos(b)*R,f.y+Math.sin(b)*R,1.05,.85+i*.2/m,'ice',{ill:'ice',q:j>0})}}],
 guard:['Raised shield','#cfd8e6',12,(f,m)=>{f.grd=3.2;f.slm=['steel',3.3,1.5]}],
 rows:['Rows of fire','#ffb04a',10,(f,m)=>{const a=R1(6.28),c=Math.cos(a),s=Math.sin(a);for(let k=0;k<3;k++)for(let i=-2;i<3;i++)ownZ(f,hero.x+c*i*1.6-s*(k-1)*2.3,hero.y+s*i*1.6+c*(k-1)*2.3,1.05,.95+k*.5/m,'fire',{q:i>-2})}],
 blink:['Arc step','#9fb4ff',10,(f,m)=>{ownZ(f,f.x,f.y,1.9,.8,'arc');ownBlink(f,3.2);f.bl=m>1?3:2;f.blt=.75}],
 split:['Ground split','#ffca70',10,f=>ownLine(f,Math.atan2(hero.y-f.y,hero.x-f.x),6,1,.75,.11,1.35,'quake')],
 brood:['Brood','#a8dc3c',14,f=>ownCall(f,'plague_zombie',3,.3)],
 wail:['Wail','#cdbcff',10,f=>{waves.push({k:'ring',x:f.x,y:f.y,r:3,t:0,l:.8,c:'170,150,255'});ownZ(f,f.x,f.y,3,1.05,'grave',{ill:'ice'})}],
 whirl:['Steel whirl','#cfd8e6',10,f=>{ownZ(f,f.x,f.y,2.2,.8,'steel');ownRing(f,f.x,f.y,7,3.3,1.05,1.3,'steel',{k:.9})}],
 leap:['Burning leap','#ffb04a',9,f=>{f.dig=.95;f.up=1;f.dx=hero.x;f.dy=hero.y;ownZ(f,hero.x,hero.y,1.9,.95,'fire',{k:1.3});snd('roar',.4)}],
 icering:['Ice ring','#a8dcff',10,f=>ownRing(f,hero.x,hero.y,8,2.1,1.05,1.05,'ice',{ill:'ice',gap:0})],
 stoneskin:['Stone skin','#d8c8a8',12,f=>{f.grd=3;f.slm=['quake',2.7,1.35]}],
 embers:['Falling embers','#ffb04a',9,f=>{for(let i=0;i<6;i++)ownZ(f,hero.x+(i?R1(5)-2.5:0),hero.y+(i?R1(5)-2.5:0),1.1,.9+i*.2,'fire',{q:i%2})}],
 sting:['Burrow','#a8dc3c',10,f=>ownDig(f,'tox')],
 step:['Hollow step','#c08aff',10,f=>{ownBlink(f,1.5);ownZ(f,f.x,f.y,2,.8,'abyss',{k:1.25})}]};
// true while the skill keeps him busy
function owned(f,dt){
 if(f.dig>0){f.dig-=dt;f.t+=dt;if(f.dig<=0){f.dig=0;f.up=0;if(free(f.dx,f.dy,.4)){f.x=f.dx;f.y=f.dy}f.a='stance';f.t=0;f.cd=.7}return true}
 if(f.grd>0){f.grd-=dt;f.t+=dt;if(f.a!='stance'){f.a='stance';f.t=0}f.d=face(hero.x-f.x,hero.y-f.y);if(f.sil>0)f.grd=0;else if(f.grd<=0){f.a=f.atk;f.t=0;f.struck=true;ownZ(f,f.x,f.y,f.slm[1],.7,f.slm[0],{k:f.slm[2]})}if(f.grd<=0)f.grd=0;return true}
 if(f.bl>0&&!(f.sil>0)&&(f.blt-=dt)<=0){f.bl--;f.blt=.75;ownZ(f,f.x,f.y,1.9,.8,'arc');ownBlink(f,2.8)}
 return false}
function mob(f,dt){if(!live(f)){f.t+=dt;return}
 if(f.cu>0)f.cu-=dt;if(f.hn>0)f.hn-=dt;
 if(f.kb){const q=f.kb,z=Math.min(dt,q.t);move(f,q.x*q.v*z,q.y*q.v*z);if((q.t-=dt)<=0)f.kb=0;f.t+=dt;return}
 if(f.sil>0)f.sil-=dt;if(f.mk>0)f.mk-=dt;if(f.wk>0)f.wk-=dt;if(f.root>0)f.root-=dt;if(f.trp>0)f.trp-=dt;for(const[k,c]of[['gbn','#ff7a3a'],['gpo','#8fd35a'],['burn','#ff9a4a'],['cin','#ff8a3a'],['pois','#8fd35a'],['ven','#8fd35a'],['plg','#c3dc4a'],['bleed','#ff5040']]){const q=f[k];if(!q)continue;q.t-=dt;q.a=(q.a||0)+dt;if(q.a>=.75){q.a-=.75;hurt(f,q.d*.75*(q.n||1),0,0,{dot:1,c});if(!live(f))return}if(q.t<=0)f[k]=0}
 if(f.fz>0)f.fz-=dt;if(f.st>0){f.st-=dt;return}
 if(f.gsl&&(f.gsl.t-=dt)<=0)f.gsl=0;if(f.slw>0){f.slw-=dt;dt*=f.b?.8:.6}if(f.chl>0){f.chl-=dt;dt*=.67}
 if(f.cf>0&&!over){dizzy(f,dt);return}
 if(f.fe>0){f.fe-=dt;f.t+=dt;if(f.a!='run'){f.a='run';f.t=0}const l=dist(f,hero)||1,x=(f.x-hero.x)/l,y=(f.y-hero.y)/l;f.d=face(x,y);if(!(f.root>0))move(f,x*f.sp*dt,y*f.sp*dt);if(f.fe<=0){f.a='stance';f.t=0}return}
 let tg=hero,d=dist(f,hero);if(d>(trip?40:16)){return}if(hero.veil)d=99;if(over){if(f.a!='stance'){f.a='stance';f.t=0}f.t+=dt;return}
 if(f.tau&&live(f.tau)&&allies.includes(f.tau)){tg=f.tau;d=dist(tg,f)}else for(const a of allies)if(live(a)){const q=dist(a,f);if(q<d-.4&&q<5){d=q;tg=a}}
 if(hero.veil&&tg===hero){if(f.a!='stance'){f.a='stance';f.t=0}f.t+=dt;f.rush=0;return}
 // the bone wall is in the way: break it down
 if(wall&&wallCut(f.x,f.y,tg.x,tg.y)){const[x,y]=wallAt(f.x,f.y);tg={x,y,wall:1,a:'stance',sc:1};d=dist(tg,f)}
 f.t+=dt;f.cd-=dt;f.sk-=dt;f.slam-=dt;f.own-=dt;const an=atlas[f.k][f.a],dur=an?an.d/1000:.4,B=f.b,mad=B&&f.hp<f.mhp*.35?1.35:1;
 if(f.sil>0&&B){f.slam=Math.max(f.slam,.4);f.sk=Math.max(f.sk,.4);f.own=Math.max(f.own,.4);f.rush=0;if(f.vol){f.vol=0;f.a='stance';f.t=0}}
 if(f.mend>0){mending(f,dt);return}if(B&&B.king&&king(f,dt))return;if(B&&B.own&&owned(f,dt))return;
 if(f.a=='hit'){if(f.t>.2){f.a='stance';f.t=0}return}
 if(f.a==f.atk||f.a=='swing'){if(!f.struck&&f.t>dur*.5){f.struck=true;const l=d||1,dx=(tg.x-f.x)/l,dy=(tg.y-f.y)/l;
   if(spells(f)&&f.sil>0);else if(f.shot){shoot(f.x,f.y,dx,dy,f.shot,6.5,f.dmg,1,{by:f,fs:f.sc,to:tg});snd(f.shot=='arrows'?'shoot':'fireball',.3)}
   else if(f.vol&&B.cloud){f.vol=0;const T=.95;for(let i=0;i<(mad>1?2:1);i++){const x=hero.x+(i?R1(4)-2:0),y=hero.y+(i?R1(4)-2:0),q=Math.hypot(x-f.x,y-f.y)||1;zones.push({x,y,by:f,r:ILL.cloudR,t:T,T,dmg:f.dmg*.5,cloud:1});shoot(f.x,f.y,(x-f.x)/q,(y-f.y)/q,'spit',Math.max(2,q/T),0,1,{vis:1,sn:1,k:2,far:q,pierce:1,fs:f.sc})}snd('potion',.6);snd('roar',.25)}
   else if(f.vol){f.vol=0;if(B.ring)paint(B.pf,f.x,f.y,1.5,.6,.8);const n=B.ring?14:5+(mad>1?2:0),a0=Math.atan2(dy,dx);for(let i=0;i<n;i++){const a=B.ring?a0+i*Math.PI*2/n:a0+(i-(n-1)/2)*.24;shoot(f.x,f.y,Math.cos(a),Math.sin(a),B.vol,5.6,f.dmg*.65,1,{by:f,fs:f.sc,to:B.ring?0:tg})}snd({icicle:'ice',stone:'swing'}[B.vol]||'fireball',.6)}
   else if(d<1.75+.6*(f.sc-1)+(B?.4:0))wound(f.dmg,f,tg)}
  if(f.t>dur){f.a='stance';f.t=0;f.cd=(f.shot?1.6:B?.75:1)/mad}return}
 if(!f.awake){if(d<6.8&&sees(f,tg)){f.awake=true;for(const o of foes)if(!o.awake&&dist(o,f)<3)o.awake=true;if(f.snd=='z')snd('zgroan',.35)}else{if(f.a!='stance'){f.a='stance';f.t=0}return}}
 const see=sees(f,tg);f.d=face(tg.x-f.x,tg.y-f.y);
 if(B){if(B.slam&&f.slam<0&&d<11){f.slam=(5.5-B.slam*.35)/mad;const n=B.quake?0:Math.ceil(B.slam/2);if(B.quake){zones.push({x:hero.x,y:hero.y,by:f,r:2.6,t:1.25,T:1.25,dmg:f.dmg*1.25,quake:1,pf:B.pf});snd('roar',.35)}for(let i=0;i<n;i++)zones.push({x:hero.x+(i?R1(5)-2.5:0),y:hero.y+(i?R1(5)-2.5:0),by:f,r:1.7,t:1.05,T:1.05,dmg:f.dmg*1.25,pf:B.pf,...(B.fx=='ice'?{fx:'fx_freeze'}:{})})}
  if(B.own&&f.own<0&&see&&d<10){const W=OWN[B.own];f.own=W[2]/mad;f.sk=Math.max(f.sk,1.6);f.slam=Math.max(f.slam,2.2);f.rush=0;f.a=f.atk;f.t=0;f.struck=true;float(f,W[0],W[1]);snd('roar',.35);W[3](f,mad);return}
  if(f.sk<0&&see){f.sk=4.2/mad;const o=[];if(B.vol)o.push('vol');if(B.rush&&d>2.5)o.push('rush');if(B.call&&foes.filter(live).length<5)o.push('call');const c=any(o);
   if(c=='call'){for(let i=0;i<2;i++){const x=f.x+R1(4)-2,y=f.y+R1(4)-2;if(free(x,y,.4)){const m=foe(B.call,x,y,f.th);m.awake=true;m.hp=m.mhp=Math.round(m.mhp*.6);foes.push(m);burst('fx_spark_blue',x,y,1.6,30)}}snd('roar',.5)}else if(c=='rush'){f.rush=1.1;snd('roar',.5)}else if(c=='vol'){f.vol=1;f.a=f.atk;f.t=0;f.struck=false;return}}}
 f.rush=Math.max(0,(f.rush||0)-dt);const reach=f.shot?trip?wep().rng?4:1.5:6:1.2+.55*(f.sc-1);
 if(d<reach&&see){if(f.cd<=0&&!(f.sil>0&&spells(f))){f.a=f.shot?f.atk:'swing';f.t=0;f.struck=false}else if(f.a!='stance'){f.a='stance';f.t=0}}
 else if(f.root>0){if(f.a!='stance'){f.a='stance';f.t=0}}
 else if(f.sp){let to=[tg.x,tg.y];if(!see||trip&&d>1.8&&!clearWay(f.x,f.y,tg.x,tg.y)){to=field&&toward(f);if(!to)return}if(f.a!='run'){f.a='run';f.t=0}let dx=to[0]-f.x,dy=to[1]-f.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;f.d=face(dx,dy);for(const o of foes)if(o!==f&&live(o)){const q=dist(o,f);if(q<.9&&q>.01){dx+=(f.x-o.x)/q*.7;dy+=(f.y-o.y)/q*.7}}const v=f.sp*(f.rush?2.6:1)*mad*(f.gsl?1-f.gsl.v:1)*dt;move(f,dx*v,dy*v)}
 else if(f.a!='stance'){f.a='stance';f.t=0}}
function boom(s){if(s.fx=='shadow'){const[x,y]=shotAt(s);for(let i=0;i<9;i++)puffs.push({x:x+R1(16)-8,y:y+R1(16)-8,vx:R1(80)-40,vy:R1(60)-40,t:0,l:.35+R1(.3),r:12+R1(12)})}if(s.fx=='fireball'||s.aoe)burst(s.fx=='fireball'?'fx_blast':'fx_spark_blue',s.x,s.y,s.fx=='fireball'?.5:1.1,s.fx=='fireball'?-22:62-s.h);if(sparks.length>120)return;const c={fireball:'#f79a35',icicle:'#a8dcff',icelance:'#a8dcff',plasmaball:'#8fb4ff',spit:'#a5d24a',shadow:'#6a4a8c'}[s.fx]||'#b9ab92';for(let i=0;i<5;i++)sparks.push({x:s.x,y:s.y,z:s.h,vx:R1(4)-2,vy:R1(4)-2,vz:R1(90),t:.6,c})}
function reveal(){if(!seenMap)return;const hx=hero.x|0,hy=hero.y|0;for(let y=Math.max(0,hy-7);y<=Math.min(N-1,hy+7);y++)for(let x=Math.max(0,hx-7);x<=Math.min(N-1,hx+7);x++)if(!seenMap[y*N+x]&&col[y][x]!=1&&field[y*N+x]>=0&&field[y*N+x]<13)seenMap[y*N+x]=1}
