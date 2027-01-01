"use strict";
const $=id=>document.getElementById(id);
// ===================== BALANCE: tune the whole game here =====================
const BAL={
 mobHp:f=>(18+8.5*f+1.7*f*f)*(1+Math.min(.9,Math.max(0,f-20)*.02)), mobDmg:f=>(5.5+1.75*f+.078*f*f)*(1+Math.min(.3,Math.max(0,f-20)*.008)), // from floor 20 on they grow faster, as heroes do
 bossHp:21, bossDmg:1.45, champHp:2.6, champDmg:1.3,
 weapon:l=>5+1.1*l+.035*l*l, armor:l=>2+.9*l, armorK:f=>18+6.2*f, life:L=>70+13*L+.36*L*L, mana:L=>45+2.2*L,
 xp:f=>6+2.2*f, need:L=>60+72*L+2.1*L*L, gold:f=>2+f*.55, cap:100,
 AUTO:.15, // share of XP, gold and materials you get on an expedition, where the hero fights alone
 drop:{gold:[.6,.45],mat:[.35,.2],scrap:[.2,.2],pot:[.08,.014],fern:[.05,.05]}, // chance per monster: [dungeon, expedition]
 clear:f=>f<20?.7:.85};
const BARE={head:'head_short',chest:'default_chest',hands:'default_hands',legs:'default_legs',feet:'default_feet'};
const OA=['main','feet','legs','hands','chest','off','head'],OB=['feet','legs','hands','chest','off','head','main'];
const ORDER=[OA,OA,OA,OB,OB,OB,['feet','legs','hands','main','chest','head','off'],['main','feet','legs','hands','chest','head','off']];

// ---------- loading ----------
const img={};let atlas,tiles;
const load=n=>{if(img[n])return img[n];const i=new Image();let p;p=img[n]=new Promise((r,j)=>{i.onload=()=>{const go=()=>{p.i=i;if(!isMon(n)||typeof createImageBitmap!='function'){r(i);return}createImageBitmap(i).then(b=>{p.i=b;WARM.push(n);r(b)},()=>r(i))};i.decode?i.decode().then(go,go):go()};i.onerror=()=>j(new Error(n))}).catch(()=>{setTimeout(()=>{if(img[n]===p)delete img[n]},3000)});i.src='art/'+n+'.webp';return p};
const pic=n=>{const p=load(n);p.s=performance.now();return img[n].i};
// ---------- memory: the pictures of monsters are large. They are kept ready to paint while they are needed, and let go when he is on another floor ----------
const WARM=[];let MONART=null;
function isMon(n){if(!MONART){if(!atlas)return false;MONART=new Set;for(const L of[...THEMES.map(t=>t.foes),...(typeof AREAS!='undefined'?Object.values(AREAS).map(a=>a.foes||[]):[]),...[...BOSSES,...MINIS].map(b=>[b.k].concat(b.call||[]))])for(const k of L)MONART.add(atlas[k]&&atlas[k].i||k)}return MONART.has(n)}
const loadMon=k=>load(atlas[k]&&atlas[k].i||k);
function freeArt(keep){const K=new Set(keep.filter(Boolean).flat().map(k=>atlas[k]&&atlas[k].i||k)),t=performance.now();for(const n in img){const p=img[n];if(!p.i||K.has(n)||!isMon(n)||t-(p.s||0)<15000)continue;delete img[n];if(p.i.close)p.i.close()}}
// ---------- sound ----------
// what the player chose in the menu. It belongs to the device, not to a hero
const OPT={q:0,qa:-1,mus:10,fx:10,shake:1,nums:1,left:0,size:1,warn:1,aim:1},OPTKEY='grimreign-options';
try{const o=JSON.parse(localStorage.getItem(OPTKEY)||'{}');for(const k in OPT)if(Number.isFinite(o[k]))OPT[k]=Math.max(0,Math.min(k=='mus'||k=='fx'?10:k=='size'?2:1,Math.round(o[k])))}catch(e){}
let ac,mg=null,bufs={},tune='';const mus=new Audio();mus.loop=true;
const SND='swing hurt herodie skhit skdie zhit zdie zgroan goblinhit goblindie antlionhit antliondie minotaurhit minotaurdie wyvernhit wyverndie gravehit gravedie metal cloth potion level loot step1 step2 shoot fireball ice shock heal roar coins page chest gate'.split(' ');
function audio(){if(ac){ac.resume();return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)();SND.forEach(n=>fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((y,x)=>ac.decodeAudioData(b,y,x))).then(b=>bufs[n]=b).catch(()=>{}))}catch(e){}}
function track(n){if(tune==n)return;tune=n;mus.src='snd/m_'+n+'.mp3';musVol();if(OPT.mus)mus.play().catch(()=>{})}
// iPhones ignore the volume of a sound element, there it goes through a gain instead
function musVol(){const v=OPT.mus/10;mus.volume=v;if(mg)mg.gain.value=v;else if(ac&&v&&Math.abs(mus.volume-v)>.02)try{mg=ac.createGain();mg.gain.value=v;ac.createMediaElementSource(mus).connect(mg).connect(ac.destination)}catch(e){mg=null}}
function applyOpt(){musVol();if(!OPT.mus)mus.pause();else if(mus.paused&&tune)mus.play().catch(()=>{});const h=$('hud').classList;h.toggle('lefty',!!OPT.left);h.toggle('bsm',OPT.size==0);h.toggle('blg',OPT.size==2);try{localStorage.setItem(OPTKEY,JSON.stringify(OPT))}catch(e){}}
let last={};
// a small bright bell for a gem, higher for a better one
function ting(g=1){if(!ac||!OPT.fx)return;const t=ac.currentTime,f=1760*[1,1,1.122,1.335][g];for(const[m,v,l]of[[1,.2,.9],[2.01,.09,.55],[3.02,.05,.3]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*m;q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v*OPT.fx/10,t+.006);q.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+l+.05)}}
// a clap of thunder close by: a hard crack, a crackle behind it and a deep boom that rolls away. made here, needs no file
let bangB=null;
function bang(v=1){if(!ac||!OPT.fx)return;const T=ac.currentTime;if(T-(last.bang??-1)<.09)return;last.bang=T;
 if(!bangB){const r=ac.sampleRate,n=r*1.7|0,b=ac.createBuffer(1,n,r),d=b.getChannelData(0);let l1=0,l2=0,p=0,top=0;for(let i=0;i<n;i++){const t=i/r,w=Math.random()*2-1;l1+=(w-l1)*.16;l2+=(w-l2)*.018;p+=2*Math.PI*(34+70*Math.exp(-t*14))/r;const cr=t<.35&&Math.random()<.006*(1-t/.35)?(Math.random()*2-1)*1.3:0;
   d[i]=Math.tanh(2.6*(w*Math.exp(-t*42)*1.1+cr+l1*1.5*Math.exp(-t*8)+l2*6*Math.exp(-t*2.9)*(.75+.25*Math.sin(t*23))+Math.sin(p)*.95*Math.exp(-t*5.5)));top=Math.max(top,Math.abs(d[i]))}
  for(let i=0;i<n;i++)d[i]*=Math.min(1,(n-i)/(r*.2))/top;bangB=b}
 const s=ac.createBufferSource(),q=ac.createGain();s.buffer=bangB;s.playbackRate.value=.92+Math.random()*.16;q.gain.value=v*OPT.fx/10;s.connect(q).connect(ac.destination);s.start()}
function snd(n,v=.6){let pr=1;if(n=='shadow'){n='zgroan';v*=.5;pr=1.9}if(!ac||!OPT.fx||!bufs[n])return;const t=ac.currentTime;if(t-(last[n]||0)<.05)return;last[n]=t;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=bufs[n];s.playbackRate.value=pr*(.93+Math.random()*.14);g.gain.value=v*OPT.fx/10;s.connect(g).connect(ac.destination);s.start()}

// ===================== THE PLAYER: P is everything that gets saved =====================
let P,S={},hero,fresh=0;
const cls=()=>CLASSES[P.cls],sksOf=()=>cls().sk;
// the three skills a new hero can start with: the first usable one of each branch
const firsts=c=>{const T=CLASSES[c].sk;return[0,1,2].map(b=>Object.keys(T).find(k=>T[k].b==b&&!T[k].t&&T[k].act)).filter(Boolean)};
// the bank: gold, gear and stacks that stay in town, whatever happens below
const newBank=()=>({gold:0,bag:[],mats:{},pot:{h:[0,0,0,0],m:[0,0,0,0]},gems:{}});
// what one run brings in, from walking out of town until the way back
const newRun=(f,t=0)=>({...newBank(),xp:0,kills:0,t0:t,from:f,to:f}),RUNCAP=120;
// the three skills on the bar, and as a fourth the ultimate as soon as it is learned
const ultK=()=>{const T=sksOf();return Object.keys(T).find(k=>T[k].ult&&P.sk[k]>0)},barK=i=>i<3?P.bar[i]:ultK(),barAll=()=>[...P.bar,...(ultK()?[ultK()]:[])];
function newPlayer(c,first){const C=CLASSES[c],a=C.arm;P={v:1,gv:3,trq:1,cls:c,level:1,xp:0,gold:0,pot:{h:[0,4,0,0],m:[0,2,0,0]},use:{h:0,m:0},face:FACE0[c],faces:[],fr:0,frs:[],cos:[],cw:{},deep:1,eq:{},bag:[],mats:{},gems:{},sk:{},bar:[],q:{},won:[],bonus:0,trips:[0,0,0,0,0],bring:1,bringm:1,man:{},fnd:{},seen:{},kills:0,time:0,ts:0,at:0,rsg:1,graves:[],run:null,ch:0,bank:newBank(),tw:1};P.mats.rs=1;
 P.tu={c:0,s:0,n:0};if(C.start.off)P.eq.off=mk('off','off',0,1,0);for(const s of['chest','legs','feet'])P.eq[s]=mk(s,s,0,1,0);
 const k=first||firsts(c)[0];P.sk[k]=1;P.bar=[k]}
const R1=(a=1)=>Math.random()*a,any=a=>a[Math.random()*a.length|0];
const roll1=()=>Math.round((.75+R1(.5))*100)/100;
// random stats: gear never repeats one; a ring or amulet has only four to pick from, so a fifth doubles one
function rollStats(s,n,have=[],mag){const acc=s=='ring'||s=='amulet',st=[...have],all=mag?MAGST:acc?ACCSTATS:GEARSTATS;let left=all.filter(k=>!st.some(a=>a[0]==k));while(st.length<n){if(!left.length)left=[...all];st.push([left.splice(R1()*left.length|0,1)[0],roll1()])}return st}
// attributes a better version always carries
const sureStats=(s,v)=>!v?[]:s=='ring'&&v==1?['luck']:ACCX[s]&&v==2?['luck',cls().main]:[cls().main];
// v: 0 plain, 1 the class's better make, 2 made from a boss. both of those always carry the class's own attribute
function mk(b,s,t,l,q,v=0){const it={b,s,t,l,q,st:isMag({b})?rollStats(s,magLines(q),v?[[MAGSURE[b],roll1()]]:[],1):rollStats(s,q+1,sureStats(s,v).map(k=>[k,roll1()])),u:0,...(v?{v}:{})};if(!isAcc(it)){const[c,a,z]=SOCK[q];it.so=R1()<c?Array(a+(R1()*(z-a+1)|0)).fill(null):[]}else it.so=[];if(isSec(it))it.x=newS(it);if(P&&tagOf(it,P.cls))it.c=P.cls;return it}
// every enhancement lifts each stat the piece has by 6 percent, but never by less than a step you can see
const STEP={gf:.005,mdmg:.003,cdr:.001,as:.002,dodge:.001,reg:.1},// the blades of the Assassin: 5 to 30 percent attack speed. Half of it is the roll, half the rarity, and enhancing never lifts it over 30
 bladeAs=(it,r)=>{const v=.05+.25*(Math.max(0,Math.min(1,(r-.75)/.5))*.5+it.q*.125);return Math.min(.3,v+it.u*v*.06)},
 statV=(it,k,r)=>{if(k=='as'&&isBlade(it))return bladeAs(it,r);const v=Math.max(STEP[k]?0:1,STAT[k].v(it.l,r)*(isMag(it)?MAGQ[it.q]*MAGV[it.v||0]*(MAGK[k]||1):1));return v+it.u*Math.max(STEP[k]||1,v*.06)+1e-7};
const statsOf=it=>{const m={};for(const[k,r]of it.st)m[k]=(m[k]||0)+r;return Object.entries(m)};
// how good a ring or amulet is, or the damage or armor of anything else
const worth=it=>isMag(it)?statsOf(it).reduce((a,[k,r])=>a+20*statV(it,k,r)/STAT[k].v(it.l,1)/(MAGK[k]||1),0)+it.l:isAcc(it)?statsOf(it).reduce((a,[k,r])=>a+statV(it,k,r)*(k=='gf'?20:1),0):power(it);
// the Gravecaller has her own black and gray art, and skulls on her wands
const GC=new Set(['wand','rod','staff','greatstaff','mage_hood','mage_vest','mage_sleeves','mage_skirt','mage_boots','leather_hood','cloth_shirt','cloth_pants']);
// on floors 1 to 10 the Gravecaller's armor is worn in the colour of their icon: brown, purple, red
const WORN={head:'gc_veil_',chest:'gc_vest_',hands:'gc_wraps_',legs:'gc_shroud_',feet:'gc_treads_'};
// the same for the other classes: plain, second and boss version. The Sorcerer's first two pairs of shoes really are slippers
const WORN3={knight:{head:'he_k0 he_k1 he_k2',chest:'le_chest_lb pl_cuirass_sc pl_cuirass_bk',hands:'le_gloves_lb pl_gauntlets_sc pl_gauntlets_bk',legs:'le_pants_lb pl_greaves_sc pl_greaves_bk',feet:'le_boots_lb pl_boots_sc pl_boots_bk'},
 warrior:{head:'he_w0 he_w1 he_w2',chest:'le_chest_lb le_chest_lr pl_cuirass_bk',hands:'le_gloves_lb le_gloves_lr pl_gauntlets_bk',legs:'le_pants_lb le_pants_lr pl_greaves_bk',feet:'le_boots_lb le_boots_lr pl_boots_bk'},
 assassin:{head:'leather_hood le_hood_bl gc_veil_re',chest:'leather_chest le_chest_bl le_chest_rb',hands:'leather_gloves le_gloves_bl le_gloves_rb',legs:'leather_pants le_pants_bl le_pants_rb',feet:'as_boots_0 as_boots_1 as_boots_2'},
 ranger:{head:'leather_hood le_hood_gn gc_veil_re',chest:'leather_chest le_chest_gn le_chest_rb',hands:'le_gloves_st le_gloves_gn le_gloves_rb',legs:'leather_pants le_pants_gn le_pants_rb',feet:'ra_boots_0 ra_boots_1 ra_boots_2'},
 sorcerer:{head:'so_hat_br so_hat_pu so_hat_re',chest:'gc_vest_br gc_vest_pu gc_vest_re',hands:'gc_wraps_br gc_wraps_pu gc_wraps_re',legs:'gc_shroud_br gc_shroud_pu gc_shroud_re',feet:'cloth_sandals cloth_sandals gc_treads_re'}},
 worn3=(it,c)=>!it.t&&WORN3[c]&&WORN3[c][it.s]?WORN3[c][it.s].split(' ')[it.v||0]:0;
const lookOf=(it,c=P.cls)=>{c=it.c||c;const n=look0(it,c),bt=worn3(it,c);if(bt)return bt;if(c=='gravecaller'&&!it.t&&WORN[it.s]&&!sandals(it,c))return WORN[it.s]+['br','pu','re'][it.v||0];return c=='gravecaller'&&GC.has(n)?'gc_'+n:n};
const look0=(it,c)=>isAcc(it)?'':it.s=='main'?WEAPONS[it.b].look[it.t]:it.s=='off'?SHIELD[it.t]:it.s=='back'?it.b:ARMOR[CLASSES[c].arm][it.t][it.s];
// a hero can carry and sell every item, but only wear what his class can. Armor and jewelry fit everybody
const canWear=(it,c=P.cls)=>{const C=CLASSES[c];return isEgo(it)?c=='assassin':it.s=='main'?C.wep.includes(it.b)&&(!it.c||it.c==c):it.s!='off'?!it.c||it.c==c||PAIR[c]==it.c:C.arm==(isMag(it)?'mage':'knight')},usersOf=it=>Object.keys(CLASSES).filter(c=>canWear(it,c)).map(c=>CLASSES[c].n).join(', '),madeFor=it=>canWear(it)?P.cls:Object.keys(CLASSES).find(c=>canWear(it,c))||P.cls;
const nameOf=it=>it.name||(isDoran(it)?DORAN.n+(it.u?' +'+it.u:''):isLuck(it)?'Ring of fortune'+(it.u?' +'+it.u:''):isMag(it)?(it.v==2?BOSSOF[it.t]:THEMES[it.t].adj)+' '+MAGN[it.b][it.v||0]+(it.u?' +'+it.u:''):sandals(it,P&&P.cls)?'Commoner’s sandals'+(it.u?' +'+it.u:''):ACCX[it.s]?(it.v==2?BOSSOF[it.t]:THEMES[it.t].adj)+' '+ACCN[it.s][it.v||0]+(it.u?' +'+it.u:''):ARMORCOST[it.s]?(it.v==2?BOSSOF[it.t]:THEMES[it.t].adj)+' '+(it.v==1?PIECE[it.c||(P?P.cls:'knight')].w+' ':'')+PIECE[it.c||(P?P.cls:'knight')][it.s]+(it.u?' +'+it.u:''):it.s=='back'?WINGS[it.b][0]:THEMES[it.t].adj+' '+(it.s=='main'?wepOf(it.b,it.c||P&&P.cls).n:it.s=='off'?'shield':{head:'helm',chest:'armor',hands:'gloves',legs:'greaves',feet:'boots',ring:'ring',amulet:'amulet'}[it.s]).toLowerCase()+(it.u?' +'+it.u:''));
const power=it=>{if(it.s=='back'||isAcc(it))return 0;if(isEgo(it))return BAL.weapon(Math.max(1,EGO.lv(it)))*WEAPONS.belz.m;const v=(it.s=='main'?BAL.weapon(it.l)*WEAPONS[it.b].m:BAL.armor(it.l)*ARMW[it.s]*ARMV[it.v||0])*RAR[it.q][2];return v+it.u*Math.max(1,v*.06)};
const worn=()=>Object.values(P.eq).filter(Boolean);
// the assassin's blades: the right hand is the slot main, the left hand is off
const slotOf=it=>Object.keys(P.eq).find(k=>P.eq[k]===it),bladesOn=()=>[P.eq.main,P.eq.off].filter(isBlade),
 handFor=()=>!P.eq.main?'main':!P.eq.off?'off':power(P.eq.off)<power(P.eq.main)?'off':'main',rival=it=>P.eq[isBlade(it)?handFor():it.s];
// it.br: the plain weapon Old Bram lends to a hero who has none left, in hand, bag or bank. it never survives a fall
const wepIn=L=>L.some(i=>i&&i.s=='main'&&!i.bk),noWep=()=>!wepIn(Object.values(P.eq))&&!wepIn(P.bag)&&!wepIn(P.bank.bag);
function lendWep(){const one=()=>({...mk(cls().start.main,'main',0,1,0),so:[],br:1}),it=P.eq.main=one();if(both(it)&&P.eq.off){P.bag.push(P.eq.off);delete P.eq.off}else if(isBlade(it)&&!P.eq.off)P.eq.off=one();calc();looks=dress();save(1);return it}
const arms=()=>{const L=bladesOn();return L.length?L:P.eq.main?[P.eq.main]:[]},wep=()=>{const L=arms();return L[0]?wepOf(L[0].b,P.cls):{n:'Fists',m:.5,as:1}},ONEBLADE=.7,
 // two blades hit with the middle of their damage, a single one is weaker than a pair
 wpow=()=>{const L=arms();return L.length>1?(power(L[0])+power(L[1]))/2:L[0]?power(L[0])*(isBlade(L[0])?ONEBLADE:1):4};
// S = totals from gear, gems and passive skills
const bearArt=()=>'bear'+Math.max(1,Math.min(5,P.sk.bear||1));
function calc(){if(P&&P.cls=='knight'&&P.sk.mastery)load('bfx_steel');if(P&&P.sk.bear)load(bearArt());if(P&&(P.sk.snare2||P.sk.bloom))load('smokebomb');const C=cls(),t={dmg:0,hp:0,mp:0,arm:0,crit:.06,cd:.75,sk:0,ls:0,spd:0,as:0,reg:0,gold:0,thorns:0,burn:0,poison:0,freeze:0,chain:0,chainm:0,minion:0,multi:0,last:0,onkill:0,kheal:0,divine:0,echo:0,relent:0,parry:0,retri:0,fort:0,steel:0,unyield:0,wrath:0,wrarm:0,merc:0,shadow:0,fresh:0,primr:0,quiver:0,flick:0,windrun:0,patient:0,trapper:0,tcd:0,mclone:0,prep:0,bearhp:0,maul:0,renew:0,wildf:0,bwill:0,comb:0,combn:0,fskin:0,shatter:0,barr:0,statc:0,cond:0,circle:0,invis:0,linger:0,gdag:0,omen:0,vdmg:0,vdur:0,harvH:0,harvM:0,feast:0,bers:0,drink:0,vigor:0,fury:0,thick:0,primal:0,titan:0,undying:0,embrace:0,str:0,dex:0,int:0,luck:0,hpF:0,armF:0,mpF:0,regF:0,luckF:0,dodge:0,burnc:0,bolt:0,cdr:0,emer:0,gls:0,dr:0,fres:0,gas:0,shk:0,gsk:0,hrec:0,mhit:0,gdmg:0,dh:0,gbn:0,gpo:0,gli:0,glf:0,gsl:0,gms:0};
 const add=(o,n=1)=>{for(const k in o)t[k]=(t[k]||0)+o[k]*n};
 for(const k in P.sk)if(C.sk[k]&&C.sk[k].pas){add(C.sk[k].pas,P.sk[k]);if(P.sk[k]&&C.sk[k].pas0)add(C.sk[k].pas0)}
 t.u={};t.w={};let ar=0;for(const it of worn()){if(it.x){const k=it.x[0],v=uVal(it);if(!(t.u[k]>v)){t.u[k]=v;t.w[k]=uVal2(it)}} // the same power twice does not add up, the higher one counts
  if(it.s!='main')ar+=power(it);for(const[k,r]of statsOf(it))t[{hp:'hpF',arm:'armF',mp:'mpF',reg:'regF',mdmg:'dmg',lk:'luck',gf:'gold'}[k]||k]+=statV(it,k,r);for(const g of it.so||[])if(g){const G=GEMS[g[0]];t[G.k]+=G.v[g[1]];if(G.k2)t[G.k2]+=G.v2[g[1]]}}
 t.ls+=((t.u.m1||0)+(t.u.s10||0))/100;t.hp+=(t.u.s2||0)/100;t.crit+=(t.u.s0||0)/100;t.dodge+=(t.u.s8||0)/100;t.thorns+=(t.u.w3||0)/100;t.spd+=(t.u.b3||0)/100;for(const k in GEMS)t[GEMS[k].k]=Math.min(GEMS[k].cap,t[GEMS[k].k]);
 t.spd+=.12; // base run speed
 const AR=arms(),was=AR.length?AR.reduce((a,i)=>a+wepOf(i.b,P.cls).as,0)/AR.length:1;for(const i of AR){const w=wepOf(i.b,P.cls);t.crit+=w.crit||0;t.ls+=w.ls||0;t.poison+=w.poison||0;if(isEgo(i)){const n=t.ego=EGO.lv(i);t.as+=EGO.as(n);t.ls+=EGO.ls(n);t.crit+=EGO.crit(n)}}
 for(const k of['str','dex','int'])t[k]=Math.round(t[k])+(P.ab&&P.ab[k]||0)*ABX;t.luck=Math.round(t.luck+t.luckF);const Q=ATTR;t.dmg+=t[C.main]*Q.dmg;t.as+=t.dex*Q.as;t.dodge=Math.min(.4,t.dodge+t.dex*Q.dodge);t.crit+=t.luck*Q.crit;t.cd+=t.dex*Q.cd;t.sk+=t.int*Q.sk;t.hreg=t.str*Q.hreg;t.drop=1+Math.min(1,t.luck*Q.drop);
 S=t;S.arm=(ar+t.armF+t.str*Q.arm)*(1+t.arm);S.maxhp=Math.round((BAL.life(P.level)*C.hp+t.hpF+t.str*Q.hp)*(1+t.hp));S.max0=S.maxhp;if(hero&&hero.tit&&t.titan)S.maxhp=Math.round(S.max0*1.1);S.maxmp=Math.round((BAL.mana(P.level)+t.mpF+t.int*Q.mp)*(1+t.mp));S.base=wpow()*(1+.02*P.level)*(1+t.dmg)*C.dmg;S.as=was*(1+t.as);S.reg=(.5+(P.level-1)*.015+t.regF+t.int*Q.reg)*(1+t.reg);
 if(hero){hero.hp=Math.min(hero.hp,S.maxhp);hero.mp=Math.min(hero.mp,S.maxmp)}}
const buff=k=>{let v=0;for(const b of hero.buffs)v+=b[k]||0;return v};
const dmgNow=()=>S.base*(1+buff('dmg')+(S.wrath?S.wrath*(1-Math.min(1,hero.hp/S.maxhp)):0)+(S.bers?S.bers*Math.max(0,Math.min(9,Math.floor((1-hero.hp/S.maxhp)*10+1e-6))):0)+S.bwill*(hero.bw||0)),skillDmg=()=>dmgNow()*(1+S.sk);
const need=()=>Math.round(BAL.need(P.level)),ABX=3,abSum=(p=P)=>p.ab?p.ab.str+p.ab.dex+p.ab.int:0,points=()=>P.level+P.bonus-abSum()-Object.values(P.sk).reduce((a,b)=>a+b,0); // P.ab: skill points put into Strength, Dexterity and Intelligence, each worth ABX

const inTree=b=>Object.entries(P.sk).reduce((a,[k,n])=>a+(sksOf()[k].b==b?n:0),0);
// a skill opens when the branch has enough points and something right above it is learned
const above=k=>{const T=sksOf(),K=T[k];return Object.keys(T).filter(j=>T[j].b==K.b&&T[j].t==K.t-1)};
// a branch is mastered when every skill in it is at the top
const mastered=b=>Object.keys(sksOf()).every(k=>sksOf()[k].b!=b||(P.sk[k]||0)>=topOf(k)),branchMax=b=>Object.keys(sksOf()).reduce((a,k)=>a+(sksOf()[k].b==b?topOf(k):0),0);
// the ultimate opens at level 30 and can grow by one rank every 5 levels
const ULT0=30,ULTSTEP=5,ultLv=n=>ULT0+ULTSTEP*(n-1),ultCap=(l=P.level)=>l<ULT0?0:1+Math.floor((l-ULT0)/ULTSTEP);
// only one ultimate at a time
const ultTaken=k=>Object.keys(sksOf()).find(j=>j!=k&&sksOf()[j].ult&&P.sk[j]>0);
const skOpen=k=>{const K=sksOf()[k];if(K.ult)return!ultTaken(k)&&(P.sk[k]||0)<ultCap();return!K.t||inTree(K.b)>=TIERREQ[K.t]&&above(k).some(j=>P.sk[j]>0)};
// fnd = every material the player has ever held. Harl only offers those
const known=k=>!!(P.fnd&&P.fnd[k]);
const mat=(k,n=0)=>(n>0&&((P.fnd||(P.fnd={}))[k]=1),P.mats[k]=Math.max(0,(P.mats[k]||0)+n));
const gem=(k,g,n=0)=>{k=gemK(k);const a=P.gems[k]||(P.gems[k]=[0,0,0,0]);return a[g]=Math.max(0,a[g]+n)};
// potions: h heals, m restores mana, each in three levels. The strongest is drunk first unless you pick another one in the bag.
// portraits: 0 to 7 are free, 8 to 15 are earned by reaching a goal (p gives how far you are) or bought for blood stones
const FACEBS=10,FRAMEBS=5,FRAMES=['','Iron band','Bronze crest','Flame crest','Horned skulls','First season'], // the last one is only won in the pass of season 1 (FRAMEPASS)
 FACE0={knight:4,warrior:2,assassin:5,ranger:1,sorcerer:6,gravecaller:7},sumT=()=>(P.trips||[]).reduce((a,b)=>a+(b||0),0);
const FACES=[...['Squire','Hunter','Blacksmith','Herbalist','Guard','Wanderer','Hermit','Scout'].map(n=>({n})),
 {n:'Dread knight',t:'Defeat Valroth on floor 100',p:()=>[+P.won.includes(9),1]},{n:'Warlord',t:'Reach level 30',p:()=>[P.level,30]},{n:'Frost sage',t:'Defeat the boss of floor 40',p:()=>[+P.won.includes(3),1]},{n:'Iron queen',t:'Reach level 60',p:()=>[P.level,60]},
 {n:'Bone shaman',t:'Defeat the boss of floor 20',p:()=>[+P.won.includes(1),1]},{n:'Shadow',t:'Defeat 3,000 monsters',p:()=>[P.kills,3000]},{n:'Horned raider',t:'Defeat 2,000 monsters on expeditions',p:()=>[sumT(),2000]},{n:'Veteran',t:'Defeat the boss of floor 10',p:()=>[+P.won.includes(0),1]},{n:'Guardian',pass:1,t:'Level 36 of the premium season pass'}];
// costumes only change the looks. s: the place they cover, from: where they come from
const COSTUMES={guard:{s:'head',n:'Guardian helm',pic:'co_helm',from:'Level 59 of the premium season pass.'},ember:{s:'main',n:'Ember edge',pic:'co_ember',from:'Level 9 of the premium season pass.'}};
const wearsCo=(k,p=P)=>!!(p.cw&&p.cw[COSTUMES[k].s]==k&&p.cos.includes(k));
const XPBOOST=1.25,XPBOOSTT=3600; // the exp boost potion: how much more, and for how many seconds of play
const earned=i=>{const[a,b]=FACES[i].p();return a>=b},hasFace=i=>i<8||P.faces.includes(i);
const POTN=['','Lesser','Minor','Major'],POTV=[0,.4,.6,.9],potName=(w,g)=>`${POTN[g]} ${w=='h'?'healing':'mana'} potion`,npot=w=>P.pot[w][1]+P.pot[w][2]+P.pot[w][3];
// what goes along on an expedition, and which buttons the player presses alone (man)
const carries=w=>w=='h'?P.bring:P.bringm,byHand=k=>!!(P.man&&P.man[k]);
const potUse=w=>{const a=P.pot[w],u=P.use[w];return u&&a[u]?u:a[3]?3:a[2]?2:a[1]?1:0},addPot=(w,g,n)=>P.pot[w][g]=Math.min(99,P.pot[w][g]+n);
// which potion a monster on floor f drops: stronger ones the deeper you are
const anyPot=f=>{const r=Math.random();return[Math.random()<.65?'h':'m',r<Math.min(.45,f*.005)?3:r<Math.min(.9,.1+f*.02)?2:1]};
// the bag starts with 18 slots, 6 across and 3 down, the bank with 24, 6 across and 4 down, and both grow by a row of 6 for blood stones: every piece of gear takes one, and so does every kind of material, heart, gem and the potions
const GRAVES=6,SLOT0=18,BANK0=42,ROWCOST=5,ROW1=1500,XBCOST=10,ROWMAX=12,slotsOf=(o=P)=>(o===P?SLOT0:BANK0)+6*((o===P?P.sl:P.bsl)||0),BOSSBS=.3,MINIBS=.15,stacks=(o=P)=>{const L=[];for(const w of'hm')for(let g=3;g;g--)if(o.pot[w][g])L.push(['p',w,g]);if(o.mats.rs)L.push(['m','rs']);if(o.mats.xb)L.push(['m','xb']);for(const k in GEMS)for(let g=3;g;g--)if((o.gems[k]||[])[g])L.push(['g',k,g]);THEMES.forEach((T,i)=>['4','3','2','1',''].forEach(q=>o.mats['t'+i+q]&&L.push(['m','t'+i+q])));MINITRO.forEach((T,i)=>o.mats['u'+i]&&L.push(['m','u'+i]));if(o.mats.f)L.push(['m','f']);if(o.mats.s)L.push(['m','s']);for(const k in RAW)if(o.mats[k])L.push(['m',k]);THEMES.forEach((T,i)=>o.mats[i]&&L.push(['m',String(i)]));return L},used=(o=P)=>o.bag.length+stacks(o).length;
const GOLDF=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(1).replace('.0','')+'k':String(Math.round(n));
// ---------- saves: this browser at once, the account's private storage every little while ----------
const KEY='hundred-below-',slots={};let netPals=null,netKeep=null,netCode=null,pv=null,cloud=null,cloudT=0,cloudBusy=false,dirty=false;
function clean(s){if(!s||!CLASSES[s.cls])return null;
 // boss trophies from before they had a rarity were all as good as Rare
 if(!s.trq){const up=o=>{if(!o||!o.mats)return o;const m={};for(const k in o.mats)m[/^t\d$/.test(k)?k+'2':k]=o.mats[k];return{...o,mats:m}};s=up(s);s.bank=up(s.bank);s.run=up(s.run);if(Array.isArray(s.graves))s.graves=s.graves.map(up)}
 // saves from before the three qualities had six: 1-2 become Chipped, 3-4 Flawed, 5-6 Polished
 const old=s.gv!==3,grade=g=>old?(g+1)>>1:Math.min(3,g);const C=CLASSES[s.cls],num=(v,d,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)?+v:d));
 // gear made before random stats: its old bonuses become the nearest new ones, then it is topped up to its rarity
 const stats=i=>{if(isDoran(i))return doranSt(num(i.q,0,0,4)|0);if(isLuck(i))return luckSt(num(i.q,0,0,3)|0);const acc=i.s=='ring'||i.s=='amulet',mag=isMag(i),ok=mag?MAGST:acc?ACCSTATS:GEARSTATS,q=num(i.q,0,0,4)|0;let st=(i.st||[]).filter(a=>a&&ok.includes(a[0])).map(a=>[a[0],num(a[1],1,.5,1.5)]);
  if(!i.st)for(const a of i.af||[]){const k={dmg:C.main,hp:'hp',crit:'dex',sk:'int',ls:'hp',mp:'mp',arm:'arm',spd:'as',gold:'dodge'}[a[0]];if(k&&!st.some(z=>z[0]==k))st.push([k,num(a[1],1,.75,1.25)])}
  return mag?rollStats(i.s,magLines(q),st.slice(0,magLines(q)),1):(n=>rollStats(i.s,n,st.slice(0,n)))(Math.max(q+1,acc&&i.v==2?2:1))};
 const fits=(i,k)=>i.s==k||k=='off'&&s.cls=='assassin'&&isBlade(i),item=i=>{if(isEgo(i))return egoMk(num(i.ek,0,0,1e6)|0,[0,1].map(k=>{const g=(i.so||[])[k];return g&&GEMS[g[0]]?[gemK(g[0]),grade(num(g[1],1,1,6)|0)]:null}));if(!i||!SLOTS[i.s]||(i.s=='main'?!WEAPONS[i.b]:i.s=='back'?!WINGS[i.b]:false))return null;return{b:i.s=='main'||i.s=='back'||i.s=='off'&&isMag(i)||isLuck(i)||isDoran(i)?i.b:i.s,s:i.s,t:num(i.t,0,0,9)|0,l:num(i.l,1,1,120),q:num(i.q,0,0,4)|0,u:num(i.u,0,0,15)|0,st:stats(i),...((hasV(i.s)||isMag(i))&&(i.v==1||i.v==2)?{v:i.v}:{}),...(i.s!='back'?{so:(isMag(i)?[]:i.so||[]).slice(0,MAXSLOT).map(g=>g&&GEMS[g[0]]?[gemK(g[0]),grade(num(g[1],1,1,6)|0)]:null)}:{so:[]}),...(i.name=='Ilse'?{name:'Ilse'}:{}),...(i.bk?{bk:1}:{}),...(tagOf(i,s.cls)||i.c&&tagOf(i,i.c)?{c:Object.hasOwn(CLASSES,i.c||'')&&tagOf(i,i.c)?i.c:s.cls}:{}),...(i.br&&i.s=='main'?{br:1}:{}),...powerOf(i)}},powerOf=i=>{const j={...i,t:num(i.t,0,0,9)|0,q:num(i.q,0,0,4)|0,st:stats(i)};if(isSec(j))return{x:Array.isArray(i.x)&&secFit(j,i.x[0])?[i.x[0],num(i.x[1],0,0,.99)]:oldS(j)};const boss=i.v==2&&(hasV(i.s)||isMag(i));if(!boss&&i.s!='main')return{};if(Array.isArray(i.x)&&uFits(j,i.x[0]))return{x:[i.x[0],num(i.x[1],0,0,.99)]};return boss?{x:oldU(j.t,i.st||[])}:{}};
 const o={v:1,gv:3,trq:1,cls:s.cls,pos:Number.isInteger(s.pos)&&s.pos>=0&&s.pos<40?s.pos:null,level:num(s.level,1,1,BAL.cap)|0,xp:num(s.xp,0,0,1e9),gold:num(s.gold,0,0,1e12)|0,pot:{h:[0,1,2,3].map(g=>g&&s.pot&&s.pot.h?num(s.pot.h[g],0,0,99)|0:0),m:[0,1,2,3].map(g=>g&&s.pot&&s.pot.m?num(s.pot.m[g],0,0,99)|0:0)},use:{h:num((s.use||{}).h,0,0,3)|0,m:num((s.use||{}).m,0,0,3)|0},deep:num(s.deep,1,1,100)|0,bonus:num(s.bonus,0,0,20)|0,kills:num(s.kills,0,0,1e9)|0,time:num(s.time,0,0,1e9),ts:num(s.ts,0,0,1e15),trips:[0,1,2,3,4].map(i=>num((s.trips||[])[i],0,0,1e9)|0),bring:s.bring===0?0:1,bringm:s.bringm===0?0:1,man:Object.fromEntries(Object.keys(s.man||{}).filter(k=>k=='h'||k=='m'||C.sk[k]).map(k=>[k,1])),at:num(s.at,0,0,100)|0,ch:s.ch?1:0,bs:num(s.bs,0,0,1e6)|0,bx:[0,1].map(i=>num((s.bx||[])[i],0,0,999)|0),rk:[0,1].map(i=>num((s.rk||[])[i],0,0,1e4)|0),sl:num(s.sl,0,0,12)|0,rsp:num(s.rsp,0,0,1e6)|0,bsl:num(s.bsl,0,0,12)|0,rsg:1,eq:{},bag:[],mats:{},gems:{},sk:{},bar:[],q:{},won:[],seen:{}};
 const matsOf=m=>{const r={};for(const k in m||{})if(/^(s|f|rs|xb|[tu]?\d|t\d[1-4])$/.test(k)||Object.hasOwn(RAW,k)){const n=num(m[k],0,0,1e7)|0;if(n)r[k]=n}return r},potOf=(p,top)=>({h:[0,1,2,3].map(g=>g&&p&&p.h?num(p.h[g],0,0,top)|0:0),m:[0,1,2,3].map(g=>g&&p&&p.m?num(p.m[g],0,0,top)|0:0)}),gemsOf=G=>gemJoin(G),
  // what lies in the bank, and what fell with the hero on a floor
  hoard=(b,top)=>({gold:num((b||{}).gold,0,0,1e12)|0,bag:((b||{}).bag||[]).map(item).filter(Boolean).slice(0,300),mats:matsOf((b||{}).mats),pot:potOf((b||{}).pot,top),gems:gemsOf((b||{}).gems)});
 o.bank=hoard(s.bank,1e5);if(o.at&&s.run){const q=s.run;o.run={...hoard(q,1e6),xp:num(q.xp,0,0,1e12)|0,kills:num(q.kills,0,0,1e7)|0,t0:num(q.t0,0,0,1e12),from:num(q.from,1,1,100)|0,to:num(q.to,1,1,100)|0}}else o.run=null;o.graves=(s.graves||[]).slice(-GRAVES).map(q=>{const r=hoard(q,99);r.f=num(q.f,1,1,100)|0;r.eq={};for(const k in SLOTS){const i=item((q.eq||{})[k]);if(i&&fits(i,k))r.eq[k]=i}return r});
 for(const k in SLOTS){const i=item((s.eq||{})[k]);if(i&&fits(i,k))o.eq[k]=i}if(!s.tw&&isBlade(o.eq.main)&&!o.eq.off)o.eq.off={...o.eq.main,st:o.eq.main.st.map(a=>[...a]),so:o.eq.main.so.map(()=>null)};o.tw=1;o.bag=(s.bag||[]).map(item).filter(Boolean).slice(0,300);if(o.eq.off&&both(o.eq.main)){o.bag.push(o.eq.off);delete o.eq.off}
 for(const k in s.mats||{})if(/^(s|f|rs|xb|[tu]?\d|t\d[1-4])$/.test(k)||Object.hasOwn(RAW,k))o.mats[k]=num(s.mats[k],0,0,1e7)|0;if(!s.rsg)o.mats.rs=(o.mats.rs||0)+1;// an older save: what is in the bag, or what the floors already walked must have shown
 o.fnd={};for(const[k]of SMELT)if(s.fnd?s.fnd[k]||o.mats[k]:o.mats[k]||o.deep>(RAW[k]?rawFirst(k)+3:k*10+3))o.fnd[k]=1;for(const k0 of Object.keys(s.gems||{}))if(Object.hasOwn(GEMS,k0)&&s.gems[k0]){const k=gemK(k0),a=o.gems[k]||[0,0,0,0];for(let i=1;i<7;i++)a[grade(i)]+=!old&&i>3?0:num(s.gems[k0][i],0,0,1e6)|0;o.gems[k]=a};
 for(const k in s.sk||{})if(C.sk[k])o.sk[k]=num(s.sk[k],0,0,C.sk[k].max||TOP)|0;{let u=0;for(const k in o.sk)if(C.sk[k].ult&&o.sk[k]){const m=ultCap(num(s.level,1,1,200));if(u||!m)delete o.sk[k];else{o.sk[k]=Math.min(o.sk[k],m);u=1}}}{const q=s.ab||{},a={str:num(q.str,0,0,120)|0,dex:num(q.dex,0,0,120)|0,int:num(q.int,0,0,120)|0};if(abSum({ab:a})&&abSum({ab:a})+Object.values(o.sk).reduce((x,y)=>x+y,0)<=o.level+o.bonus)o.ab=a}o.bar=(s.bar||[]).filter(k=>o.sk[k]&&C.sk[k].act&&!C.sk[k].ult).slice(0,3);o.won=(s.won||[]).filter(n=>n>=0&&n<10);
 for(const n of NPCS)if((s.q||{})[n.id]){const q=s.q[n.id];o.q[n.id]={c:num(q.c,0,0,99)|0,s:q.s?1:0,n:num(q.n,0,0,1e6),...(q.b?{b:{th:num(q.b.th,0,0,9)|0,n:num(q.b.n,20,1,200)|0}}:{})}}
 if(s.dq&&Array.isArray(s.dq.q)&&s.dq.q.length==3&&s.dq.q.every(q=>q&&Object.hasOwn(DAILY,q.k)&&Array.isArray(q.e)))o.dq={d:num(s.dq.d,0,0,1e6)|0,r:num(s.dq.r,0,0,99)|0,s:s.dq.s?1:0,q:s.dq.q.map(q=>{const n=num(q.n,1,1,1e9)|0,e=q.e[0]=='g'&&GEMS[q.e[1]]?['g',q.e[1],num(q.e[2],1,1,3)|0]:q.e[0]=='b'?['b','',num(q.e[2],1,1,2)|0]:['m',/^(s|f|rs|\d)$/.test(q.e[1])?q.e[1]:'s',num(q.e[2],1,1,99)|0];return{k:q.k,n,c:num(q.c,0,0,n)|0,o:q.o?1:0,th:num(q.th,0,0,9)|0,g:num(q.g,0,0,1e6)|0,x:num(q.x,0,0,1e6)|0,e}})};
 if(s.seen&&s.seen.tip)o.seen.tip=1;if(s.seen&&s.seen.gift)o.seen.gift=1;for(const k of['duel','mkt','dun'])if(s.seen&&s.seen[k])o.seen[k]=1;if(s.seen&&s.seen.tp>0)o.seen.tp=num(s.seen.tp,0,0,65535)|0;if(o.deep>1)o.seen.dun=1;if(s.stock&&s.stock.w>0&&Array.isArray(s.stock.g)&&Array.isArray(s.stock.n))o.stock={w:num(s.stock.w,0,0,1e9)|0,g:[0,1,2].map(i=>item(s.stock.g[i])),n:SUPPLY.map((m,i)=>num(s.stock.n[i],0,0,m)|0)};o.uc={};for(const k of['l0','l2'])if(s.uc&&s.uc[k]>Date.now())o.uc[k]=Math.min(+s.uc[k],Date.now()+6e5);o.name=tidy(s.name);o.faces=[...new Set(s.faces||[])].filter(i=>i>7&&i<FACES.length&&i%1==0);o.face=s.face>=0&&s.face%1==0&&(s.face<8||o.faces.includes(s.face))?s.face:FACE0[s.cls];o.cos=[...new Set(Array.isArray(s.cos)?s.cos:[])].filter(k=>Object.hasOwn(COSTUMES,k));o.cw={};for(const k of o.cos)if(s.cw&&s.cw[COSTUMES[k].s]===k)o.cw[COSTUMES[k].s]=k;if(s.xb>0)o.xb=num(s.xb,0,0,360000);o.frs=[...new Set(Array.isArray(s.frs)?s.frs:[])].filter(i=>i>0&&i<FRAMES.length&&i%1==0);if(s.sp&&s.sp.s==1&&Array.isArray(s.sp.c)&&s.sp.c.includes(10)&&!o.frs.includes(1))o.frs.push(1);o.fr=o.frs.includes(s.fr)?s.fr:0;if(s.tu&&s.tu.c>=0&&s.tu.c<TUT.length&&s.tu.c%1==0)o.tu={c:s.tu.c,s:s.tu.s?1:0,n:num(s.tu.n,0,0,99)|0};if(s.sp&&Array.isArray(s.sp.c))o.sp={s:num(s.sp.s,1,1,1e4)|0,x:num(s.sp.x,0,0,1e6),p:s.sp.p?1:0,c:[...new Set(s.sp.c)].filter(l=>PASSALL.some(r=>r[0]===l))};if(!s.pot&&s.pots)o.pot.h[2]=num(s.pots,0,0,99)|0;return o}
// what the player calls the hero; one name is remembered for heroes that have none yet
const tidy=t=>String(t??'').replace(/[^\p{L}\p{N} '._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
const lastName=()=>{try{return tidy(localStorage.getItem(KEY+'name'))}catch(e){return''}};
function setName(t){P.name=tidy(t);try{localStorage.setItem(KEY+'name',P.name)}catch(e){}}
// the gear pictures of the areas this hero has reached come in while the game runs, not before it starts
function gearSheets(){const m=themeOf(P.deep);for(let t=Math.min(9,m+1);t>0;t--)for(const c of[P.cls,PAIR[P.cls],'all',...(cls().arm=='mage'?['mag']:[])])if(GEARART[c].includes(t))load('gear_'+c+'_'+t).catch(()=>{})}
// on the device a save is kept twice, in local storage and in the browser's database, because phones sometimes empty the first.
// kept: when it last worked, and in how many of the two places
const kept={at:0,ls:false,db:false};let devDb=null;
const device=()=>devDb||(devDb=new Promise((r,j)=>{const q=indexedDB.open('grimreign',1);q.onupgradeneeded=()=>q.result.createObjectStore('saves');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);q.onblocked=()=>j(new Error('blocked'))}));
const inDb=(mode,f)=>device().then(d=>new Promise((r,j)=>{const t=d.transaction('saves',mode),q=f(t.objectStore('saves'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)}));
function keep(k,s){const j=JSON.stringify(s);try{localStorage.setItem(KEY+k,j);kept.ls=true;kept.at=Date.now()}catch(e){kept.ls=false}inDb('readwrite',o=>o.put(j,k)).then(()=>{kept.db=true;kept.at=Date.now()},()=>{kept.db=false})}
function drop(k){try{localStorage.removeItem(KEY+k)}catch(e){}return inDb('readwrite',o=>o.delete(k)).catch(()=>{})}
// the second copy: whatever is missing or older in local storage comes back from here
async function dbSaves(){try{const got=await Promise.race([inDb('readonly',o=>o.getAllKeys()).then(async K=>Promise.all(K.map(async k=>[k,await inDb('readonly',o=>o.get(k))]))),new Promise(r=>setTimeout(()=>r([]),2500))]);let n=0;for(const[k,j]of got){if(!SAVEIDS.includes(k)||P&&P.key==k)continue;let s=null;try{s=clean(JSON.parse(j))}catch(e){}if(s&&(!slots[k]||s.ts>slots[k].ts)){s.key=k;slots[k]=s;try{localStorage.setItem(KEY+k,j)}catch(e){}n++}}if(n){seat();if(typeof fileCards=='function'&&!running)fileCards()}}catch(e){}
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}}
const keptText=()=>!kept.at?'This browser does not let the game save on this device.'+(cloud?' Your progress is saved online.':' Copy a save code below to keep your progress.'):`Saved on this device ${Date.now()-kept.at<2500?'just now':Math.round((Date.now()-kept.at)/1000)+' seconds ago'}${cloud?', and online':''}.`;
function save(now){if(pv)return;if(!P)return;P.ts=Date.now();slots[P.key]=P;dirty=true;keep(P.key,P);if(now)push()}
async function push(){if(!cloud||!dirty||cloudBusy||!P)return;cloudBusy=true;dirty=false;cloudT=0;try{await cloud.db.doc('data/users/'+cloud.id+'/'+P.key).set({save:JSON.stringify(P),ts:P.ts})}catch(e){dirty=true}cloudBusy=false}
// a save has a key, where it is stored, and a place (pos) among the files on the opening screen. the oldest saves are stored under
// the name of their class; every newer one under f0, f1 ...
const SAVEIDS=[...Object.keys(CLASSES),...Array.from({length:12},(_,i)=>'f'+i)],freeId=()=>SAVEIDS.find(k=>k[0]=='f'&&!slots[k]),freePos=(n=0)=>{const T=Object.values(slots).map(s=>s.pos);while(T.includes(n))n++;return n};
// saves without a place get one: played heroes from the front, ones that never got going behind the first three
function seat(){const A=Object.entries(slots).sort((a,b)=>b[1].ts-a[1].ts),T=new Set;for(const[,s]of A){if(!Number.isInteger(s.pos)||T.has(s.pos))s.pos=null;else T.add(s.pos)}
 for(const[k,s]of A)if(s.pos==null){s.pos=freePos(s.level<2&&s.deep<2&&s.time<300?3:0);try{if(localStorage.getItem(KEY+k))localStorage.setItem(KEY+k,JSON.stringify(s))}catch(e){}}}
function localSaves(){for(const c of SAVEIDS)try{const s=clean(JSON.parse(localStorage.getItem(KEY+c)));if(s){s.key=c;slots[c]=s}}catch(e){}seat()}
let cloudDone=false;
// erases one save here and online. online a small mark stays behind, so that another device of the player drops its copy too
async function wipe(k){if(window.claude&&claude.use){if(!cloud)return false;const ok=await Promise.race([cloud.db.doc('data/users/'+cloud.id+'/'+k).set({save:'',del:Date.now()}).then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),6000))]);if(!ok)return false}
 delete slots[k];drop(k);return true}
async function cloudSaves(){setTimeout(filesReady,6000);await dbSaves();try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
  const got=await Promise.all(SAVEIDS.map(c=>db.doc('data/users/'+id+'/'+c).get()));for(let i=0;i<got.length;i++){const s=got[i],c=SAVEIDS[i];if(s.metadata&&s.metadata.fromCache&&!s.exists)return;if(s.exists){const del=s.data().del;if(del){if(slots[c]&&slots[c].ts<=del&&!(P&&P.key==c)){delete slots[c];drop(c)}continue}const v=clean(JSON.parse(s.data().save));if(v&&(!slots[c]||v.ts>slots[c].ts)&&!(P&&P.key==c)){v.key=c;if(v.pos==null&&slots[c])v.pos=slots[c].pos;slots[c]=v}}}seat();
  cloud={db,id};}catch(e){}finally{filesReady()}}
function filesReady(){if(cloudDone)return;cloudDone=true;if(typeof fileCards=='function')fileCards()}

// ===================== PLACES =====================
let N=27,col,obj,bg,lights=[],fl=0,theme=null,foes=[],allies=[],loot=[],shots=[],bursts=[],floats=[],sparks=[],zones=[],clouds=[],exit=null,total=0,slain=0,seenMap=null,note='';
let amb=[138,126,122],shake=0,over=false,running=false,auto=false,bossRef=null,mb=null;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const grid=(n,v)=>Array.from({length:n},()=>Array(n).fill(v));
const put=(x,y,o,c=2)=>{obj[y][x]=o;col[y][x]=c};
const lamp=(x,y,o)=>{put(x,y,o);lights.push(o=='g102'?{x:x+.5,y:y+.5,z:62,r:480,c:2}:{x:x+.5,y:y+.5,z:84,r:450,c:2})};
function clearStage(){posts=[];wall=null;foes=[];allies=[];loot=[];shots=[];if(hero)hero.rel=null;bursts=[];floats=[];sparks=[];zones=[];clouds=[];if(typeof puffs!='undefined')puffs=[];exit=null;lights=[];slain=total=0;bossRef=mb=null;field=null}
// the resurrection circle on the south path: where the fallen come back
const GUARDS=[{x:14.3,y:5.7,k:'town_guardl'},{x:19.1,y:5.7,k:'town_guardr'}],WILDS={x:30.9,y:16.5};let atDoor='';
const RISE={x:17.1,y:22.9,t:9};
// the bank's chest
// the players' market: the square at the south end. x, y: where its counter's front corner stands, s: where a customer stands
const STALL={x:13.6,y:35.6,sx:14.6,sy:34.4},DUEL={x:17.75,y:34.9,r:1.35}; // DUEL: the dueling circle in front of the stall
const ANGEL={x:20.2,y:17.6,r:1.95},BANK={x:13.5,y:18.5},BOARD={x:16.5,y:16.5};
// what blocks the way in town, as close to the pictures as possible: circles [x, y, r], measured from the middle of an object's square
const SHAPE={r289:[[-.05,-.05,.48]],r281:[[-.05,.28,.22],[.03,-.30,.22]],r283:[[-.25,-.23,.45]],g98:[[-.08,-.19,.32]],g96:[[-.11,-.13,.36]],g103:[[-.05,-.01,.45]],g138:[[-.10,-.10,.15]],r285:[[-.11,-.11,.3]],r287:[[-.09,-.09,.25]],g128:[[-.10,-.05,.38]],g102:[[-.05,-.05,.48]],g252:[[-.09,-.06,.14]],g253:[[-.09,-.06,.14]],g254:[[-.09,-.06,.14]],g255:[[-.09,-.06,.14]]},
 GATEPOSTS=[[29.52,17.75,0.34],[29.41,18.28,0.16],[29.51,15.04,0.34],[29.59,14.52,0.16],[29.61,13.93,0.16]];let posts=[];
function town(){fl=0;if(P)P.at=0;theme=null;N=42;const B=33;clearStage();col=grid(N,0);obj=grid(N,0);bg=grid(N,0);const r=rng(77),pickR=a=>a[r()*a.length|0],O=3;
 for(let y=0;y<B;y++)for(let x=0;x<B;x++){bg[y][x]=pickR(ids('g',16,31));const e=Math.min(x,y,B-1-x,B-1-y);if(e<3)e==2||r()<.55?put(x,y,pickR(['g252','g253','g254','g255','g252']),1):col[y][x]=1}
 const T=(x,y,o,c)=>put(x+O,y+O,o,c),hutA=(x,y)=>{T(x,y,'g209');T(x-1,y,'g208');T(x,y-1,'g210');T(x,y-2,'g211');for(let b=0;b<3;b++)for(let a=0;a<2;a++)col[y+O-b][x+O-a]=1},hutB=(x,y)=>{T(x,y,'g214');T(x,y-1,'g215');T(x-1,y,'g213');T(x-2,y,'g212');for(let b=0;b<2;b++)for(let a=0;a<3;a++)col[y+O-b][x+O-a]=1};
 for(let n=0;n<54;n++){const x=r()*27|0,y=r()*27|0;if(!obj[O+y][O+x]&&Math.hypot(x-13,y-13)>9.6)T(x,y,pickR(['g112','g113','g116','g118','g119','g124']),0)}
 for(let y=0;y<27;y++)for(let x=0;x<27;x++)if(Math.abs(x-13)<=1||Math.abs(y-13)<=1||Math.hypot(x-13,y-13)<6.8){bg[O+y][O+x]='g'+(32+(r()*10|0));if(!col[O+y][O+x])obj[O+y][O+x]=0}
 // the market square, south of the old edge of town: the path runs on through the trees to an open place. Nothing is walkable outside it
 {const q=rng(913),one=a=>a[q()*a.length|0],T1=['g252','g253','g254','g255','g252'];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(x>=B||y>=B)col[y][x]=1;
  for(let y=29;y<N;y++)for(let x=5;x<29;x++){const way=x>14&&x<18&&y<33,sq=((x-15.6)/4.6)**2+((y-35)/3.9)**2<1,near=((x-15.6)/6.2)**2+((y-35)/5.4)**2<1;if(y>=B)bg[y][x]=one(ids('g',16,31));if(way||sq){bg[y][x]='g'+(32+(q()*10|0));obj[y][x]=0;col[y][x]=0}else if(near){obj[y][x]=0;col[y][x]=0;if(y<33&&x>12&&x<20)continue;if(((x-15.6)/5.7)**2+((y-35)/4.9)**2>1&&q()<.5){obj[y][x]=one(['g112','g113','g116','g118'])}}else if(y>=B){col[y][x]=1;obj[y][x]=y+x>54&&q()<.75?one(['g112','g113','g116','g118','g119','g124']):q()<.5?one(T1):0}}}
 hutA(4,6);hutB(23,4);hutA(4,23);hutB(23,23);
 // Bram's smithy, right behind him
 for(let y=17;y<23;y++)for(let x=5;x<11;x++){if(x<10||y<22)obj[y][x]=0;if(x>5&&x<10&&y>18&&y<22)col[y][x]=2;else if(x!=10||y!=22)col[y][x]=0}
 // Harl's smelter, at the north end, with a paved way to it
 for(let y=3;y<11;y++)for(let x=8;x<15;x++){obj[y][x]=0;col[y][x]=0;if(x>11||y>7)bg[y][x]=r()<.72?'g'+(32+(r()*10|0)):bg[y][x]}for(let y=5;y<9;y++)for(let x=9;x<13;x++)if(x<12||y<8)col[y][x]=2;
 for(const[x,y]of[[8,8],[18,8],[18,18]])lamp(x+O,y+O,'g102');
 for(const[x,y,o]of[[21,9,'r289'],[22,17,'r283'],[22,16,'g98'],[22,18,'g96'],[8,20,'g103'],[5,12,'r287'],[4,11,'r285'],[19,5,'r281'],[1,14,'g128'],[10,23,'g138'],[25,9,'g254'],[1,18,'g252'],[17,25,'g253'],[2,3,'g254'],[25,20,'g138'],[21,1,'g252'],[7,25,'g255']])T(x,y,o,o[0]=='r'&&y<2?1:2);
 // the cave down, in the north, and the gate out to the wilds, in the east
 for(let y=0;y<5;y++)for(let x=12;x<21;x++){obj[y][x]=0;if(y<4||x<15||x>18)col[y][x]=1;if(y<5&&!bg[y][x])bg[y][x]='g16'}col[4][12]=col[4][20]=0;
 for(let y=14;y<21;y++)for(let x=27;x<33;x++){if(y>14&&y<18){obj[y][x]=0;col[y][x]=x>31?1:0;bg[y][x]='g'+(32+(r()*10|0))}else if(y>17&&obj[y][x]){obj[y][x]=x>28?pickR(['g112','g113','g116']):0;col[y][x]=x>28?1:0}}
 exit={x:16.5,y:4.7,town:1,on:1};lights.push({x:12.2,y:6.6,z:20,r:330,c:1},{x:9.6,y:20,z:20,r:430,c:1},{x:16.5,y:4.6,z:0,r:400,c:4},{x:14.6,y:4.3,z:120,r:330,c:1},{x:18.2,y:4.3,z:120,r:330,c:1},{x:29.7,y:15.4,z:190,r:260,c:1},{x:29.7,y:17.6,z:190,r:260,c:1});atDoor='';for(let y=18;y<30;y++)for(let x=12;x<23;x++)if(obj[y][x]&&Math.hypot(x+.5-RISE.x,y+.5-RISE.y)<4.4&&(!col[y][x]||'g240'<obj[y][x]&&obj[y][x]<'g256'))obj[y][x]=col[y][x]?pickR(['g112','g113','g116','g118']):0;lights.push({x:RISE.x,y:RISE.y,z:0,r:260,c:3},{x:STALL.x+.2,y:STALL.y+.1,z:90,r:330,c:1},{x:STALL.x+.3,y:STALL.y-2.5,z:110,r:330,c:1},{x:16.8,y:35.6,z:190,r:380,c:1},{x:DUEL.x,y:DUEL.y,z:0,r:300,c:1});
 obj[18][13]=obj[16][16]=0;for(const n of NPCS){n.wx=n.x+O+.5;n.wy=n.y+O+.5;posts.push([n.wx,n.wy,.26]);n.t=R1(4);n.face=n.d}
 // the squares of single objects open up, and a shape that fits the picture takes their place. Boxes are [x0, y0, x1, y1]
 for(let y=3;y<N-3;y++)for(let x=3;x<N-3;x++){const s=col[y][x]==2&&SHAPE[obj[y][x]];if(s){col[y][x]=0;for(const[a,b,r]of s)posts.push([x+.5+a,y+.5+b,r])}}
 for(let y=19;y<22;y++)for(let x=6;x<10;x++)col[y][x]=0;for(let y=5;y<9;y++)for(let x=9;x<13;x++)col[y][x]=0;col[3][12]=col[4][13]=col[4][19]=col[3][20]=0;
 posts.push([6.5,18.6,10.1,22],[8.8,5.3,12.7,7.4],[9.2,7.4,11.8,8.8],[BANK.x-.03,BANK.y-.08,.42],[ANGEL.x,ANGEL.y,.62],[STALL.x-1.5,STALL.y-2.45,STALL.x+.05,STALL.y+.05],[STALL.x-1.75,STALL.y,STALL.x-.45,STALL.y+.75],[12.6,3.4,15.35,5.25],[17.35,3.4,20.6,5.5],...GATEPOSTS,...GUARDS.map(G=>[G.x,G.y,.3]),...[-.3,0,.3].map(a=>[BOARD.x+a,BOARD.y-a,.2]));
 lights.forEach(l=>l.p=R1(9));place(RISE.x,RISE.y,6);seenMap=null;goal();track('town')}
function place(x,y,d){hero={x,y,d,souls:hero&&hero.souls||0,unyU:hero&&fl?hero.unyU:0,dmT:hero&&fl?hero.dmT:undefined,a:'stance',t:0,hp:hero&&fl?hero.hp:S.maxhp,mp:hero&&fl?hero.mp:S.maxmp,cd:0,inv:1,step:0,spin:0,dash:0,buffs:[],pcd:0,mcd:0};if(!fl){hero.hp=S.maxhp;hero.mp=S.maxmp}over=false;for(const k in sksOf())cool[k]=0;cam=null}
const cool={};
// Rooms joined by corridors. Boss floors are one entry room and an arena.
function dungeon(f){const keep=hero&&fl?{hp:hero.hp,mp:hero.mp}:null;const newF=f>P.deep;const again=P.at==f;fl=f;if(!P.at||!P.run)P.run=newRun(f,P.time);P.run.to=Math.max(P.run.to,f);P.at=f;P.deep=Math.max(P.deep,f);const ti=themeOf(f),T=theme=THEMES[ti],boss=f%10==0;clearStage();freeArt([T.foes,BOSSES[ti].k,BOSSES[ti].call,MINIS[ti]&&MINIS[ti].k]);N=boss?38:Math.min(54,42+(f%10)+(f/20|0));
 const r=rng((Math.random()*1e9)|0),pickR=a=>a[r()*a.length|0],ri=(a,b)=>a+(r()*(b-a+1)|0);let rooms=[],fg;
 for(let tries=0;tries<40;tries++){rooms=[];fg=grid(N,0);
  if(boss)rooms=[{x:4,y:14,w:7,h:7},{x:15,y:8,w:19,h:19}];
  else for(let i=0;i<220&&rooms.length<9;i++){const w=ri(7,11),h=ri(7,11),x=ri(2,N-w-3),y=ri(2,N-h-3);if(!rooms.some(o=>x<o.x+o.w+3&&o.x<x+w+3&&y<o.y+o.h+3&&o.y<y+h+3))rooms.push({x,y,w,h})}
  if(boss||rooms.length>=6)break}
 for(const m of rooms){m.cx=m.x+(m.w>>1);m.cy=m.y+(m.h>>1);for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)fg[y][x]=1}
 const dig=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(y+b>1&&x+a>1&&y+b<N-2&&x+a<N-2&&!fg[y+b][x+a])fg[y+b][x+a]=2},link=(a,b)=>{let x=a.cx,y=a.cy;const h=r()<.5,sx=()=>{while(x!=b.cx){x+=Math.sign(b.cx-x);dig(x,y)}},sy=()=>{while(y!=b.cy){y+=Math.sign(b.cy-y);dig(x,y)}};h?(sx(),sy()):(sy(),sx())};
 const inn=[rooms[0]],out=rooms.slice(1);while(out.length){let best=[1e9];for(const a of inn)for(const b of out){const d=Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy);if(d<best[0])best=[d,a,b]}link(best[1],best[2]);inn.push(best[2]);out.splice(out.indexOf(best[2]),1)}
 if(!boss&&rooms.length>5)link(rooms[1],pickR(rooms.slice(3)));
 col=grid(N,1);obj=grid(N,0);bg=grid(N,0);
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const fr=()=>pickR(T.alt&&r()<.13?T.alt:T.fl);if(fg[y][x]){col[y][x]=0;bg[y][x]=fr()}else{let near=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(fg[y+b][x+a])near=1;if(near){bg[y][x]=fr();put(x,y,pickR(T.wall),1)}}}
 const start=rooms[0];let end=rooms[0],bd=-1;
 // distance from the entry decides where the way down is
 const D=flood(start.cx,start.cy);for(const m of rooms){const d=D[m.cy*N+m.cx];if(d>bd){bd=d;end=m}}if(boss)end=rooms[1];
 const inRoom=(m,x,y)=>x>=m.x&&y>=m.y&&x<m.x+m.w&&y<m.y+m.h,nearC=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(fg[y+b][x+a]==2||col[y+b][x+a]==2)return true};
 for(const m of rooms){const L=boss&&m==rooms[1]?[[3,3],[m.w-4,3],[3,m.h-4],[m.w-4,m.h-4],[m.w>>1,1],[1,m.h>>1],[m.w>>1,m.h-2],[m.w-2,m.h>>1]]:[[1,1],[m.w-2,m.h-2]].concat(m.w>9?[[m.w-2,1]]:[]);for(const[a,b]of L)if(!nearC(m.x+a,m.y+b))lamp(m.x+a,m.y+b,T.lamp);
  const np=boss?m==rooms[1]?7:2:ri(2,5);for(let i=0;i<np*3;i++){const x=ri(m.x+1,m.x+m.w-2),y=ri(m.y+1,m.y+m.h-2);if(i<np&&Math.abs(x-m.cx)+Math.abs(y-m.cy)>2&&!nearC(x,y))put(x,y,pickR(T.prop));else if(!obj[y][x]&&r()<.6)put(x,y,pickR(T.decor),0)}}
 // chest, story item, exit
 exit={x:end.cx+.92,y:end.cy-.08,on:0,r:1.1};for(let y=end.y;y<end.y+end.h;y++)for(let x=end.x;x<end.x+end.w;x++)if(Math.hypot(x+.5-exit.x,y+.5-exit.y)<1.6&&obj[y][x]){obj[y][x]=0;col[y][x]=0}obj[end.cy][end.cx]='g265';col[end.cy][end.cx]=0;
 const mid=rooms.filter(m=>m!=start&&m!=end),spotIn=m=>{for(let i=0;i<60;i++){const x=ri(m.x+1,m.x+m.w-2)+.5,y=ri(m.y+1,m.y+m.h-2)+.5;if(free(x,y,.4)&&Math.hypot(x-m.cx-.5,y-m.cy-.5)>1.2)return[x,y]}return[m.cx+.5,m.cy+.5]};
 for(const q of P.graves)if(q.f==f){const[x,y]=spotIn(boss?start:pickR(mid));loot.push({k:'grave',x,y,t:0,q})}
 // rolled once per visit: closing the game and coming back finds the same chest, or none
 if(!again)P.ch=R1()<chestRow(f)[1]?1:0;if(P.ch){const[x,y]=spotIn(boss?start:pickR(mid));loot.push({k:'chest',x,y,t:0})}
 const L=quests().find(q=>q.on&&q.o.t=='find'&&q.o.f==f&&!q.done);if(L){const[x,y]=spotIn(boss?start:pickR(mid));loot.push({k:'find',x,y,t:0,what:L.o.what})}
 // monsters
 const kinds=T.foes.slice(0,f%10&&f%10<4?2:9);
 if(boss){const b=BOSSES[ti];bossRef=foe(b.k,exit.x,exit.y,f,b);foes.push(bossRef);total=1;[b.k].concat(T.foes.slice(0,2),b.call||[]).forEach(loadMon)}
 else for(const m of rooms){if(m==start)continue;const n=ri(3,4)+(m.w*m.h>90?1:0)+(f>20?1:0);for(let i=0;i<n;i++){const[x,y]=spotIn(m);foes.push(foe(pickR(kinds),x,y,f,null,r()<.05+f*.0004))}}
 mb=null;if(f%10==5){mb={b:any(MINIS),at:0};load(mb.b.k)}
 total=foes.length;if(mb)mb.at=Math.max(3,Math.ceil(total*.4));kinds.forEach(loadMon);lights.forEach(l=>l.p=R1(9));lights.push({x:exit.x,y:exit.y,z:6,r:330,c:3,p:0,ex:1});
 place(start.cx+.5,start.cy+.5,5);if(keep){hero.hp=Math.max(keep.hp,S.maxhp*.3);hero.mp=keep.mp}
 seenMap=new Uint8Array(N*N);mini0=null;track(boss?(f==100?'lord':'boss'):T.mus);say(boss?BOSSES[ti].name:f%10==1?T.name+', floor '+f:'Floor '+f);if(newF)learned(f);if(boss)snd('roar',.7);gearSheets();prune(new Set(foes.map(q=>q.k).concat(kinds,mb?[mb.b.k]:[],boss?BOSSES[ti].call||[]:[])));hud();save()}
// tells the player what a floor reached for the first time adds to the forge
function learned(f,won){const t=themeOf(f),c=P.cls,W=[];
 if(won)W.push(BOSSOF[t]+' armor and accessories');else{const add=(s,b,v)=>{if(recipeAt(c,s,b,t,v)==f)W.push(nameOf({s,b,t,v}))};forgeW(c).forEach(b=>add('main',b,0));if(cls().arm=='knight')add('off','off',0);if(cls().arm=='mage')for(const b of['book','orb'])for(const v of[0,1])add('off',b,v);for(const v of[0,1])for(const s of[...ARMORX,'ring','amulet'])add(s,s,v)}
 if(W.length)setTimeout(()=>{if((won||fl==f)&&!over)say('New recipe'+(W.length>1||won?'s':'')+': '+W.map((w,i)=>i?w.replace(THEMES[t].adj+' ',''):w).join(', '),3800,'#ffcf6a')},won?7200:2900)}
function foe(k,x,y,f,b,champ){if(b&&b.own)for(const n of OWNART[b.own]||[])load('bfx_'+n);if(b&&b.own=='guard')load('iceburst');if(b&&b.pf){load('bfx_'+b.pf);if(b.cloud){load('bfx_gas');load('bfx_floor')}if(b.quake)load('bfx_floor');if(b.king)for(const n of['portal','floor','slash'])load('bfx_'+n)}const F=FOES[k]||{},m=b?1:(champ?BAL.champHp:1)*F.hp,dm=b?BAL.bossDmg*(b.m||1):(champ?BAL.champDmg:1)*F.dmg,hp=Math.round(BAL.mobHp(f)*(b?BAL.bossHp*(b.h||1):m));
 return{k,x,y,b,champ:!!champ,n:b?b.name:F.n,snd:(b||F).snd,shot:F.shot,atk:b?b.a||'swing':F.a||'swing',hp,mhp:hp,dmg:BAL.mobDmg(f)*dm,sp:b?b.sp:F.sp*(champ?1.08:1),sc:(b?b.sc:F.sc||1)*(champ?1.28:1),vk:b&&b.v||1,d:R1(8)|0,a:'stance',t:R1(),cd:R1(),sk:3.5,slam:5,own:4.5,th:f}}
const monsterArt=new Set([...Object.keys(FOES),...BOSSES.map(b=>b.k)]);
function prune(keep){for(const k in cls().sk){const a=cls().sk[k].act;if(a&&a.k)keep.add(a.k)}for(const k in img)if(monsterArt.has(k)&&!keep.has(k))delete img[k]}
// ---------- walking ----------
const solid=(x,y)=>{x|=0;y|=0;return !col[y]||col[y][x]!==0};
const inPost=(x,y,r)=>posts.some(p=>p.length>3?x>p[0]-r&&x<p[2]+r&&y>p[1]-r&&y<p[3]+r:(x-p[0])**2+(y-p[1])**2<(p[2]+r)**2);
const free0=(x,y,r=.28)=>!(solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r)||posts.length&&inPost(x,y,r));
const free=free0;
// the bone wall: one straight line of bones. Nobody walks through it but the summoned dead
let wall=null;
const wallAt=(x,y)=>{const w=wall,t=Math.max(-w.h,Math.min(w.h,(x-w.x)*w.ux+(y-w.y)*w.uy));return[w.x+w.ux*t,w.y+w.uy*t]},wallD=(x,y)=>{const[a,b]=wallAt(x,y);return Math.hypot(x-a,y-b)},
 // does the way from a to b lead through the wall
 wallCut=(ax,ay,bx,by)=>{const w=wall;if(!w)return false;const s=(x,y)=>(x-w.x)*-w.uy+(y-w.y)*w.ux,p=s(ax,ay),q=s(bx,by);if(p*q>=0)return false;const k=p/(p-q),t=(ax+(bx-ax)*k-w.x)*w.ux+(ay+(by-ay)*k-w.y)*w.uy;return Math.abs(t)<w.h+.2};
function move(e,dx,dy){const free=wall&&!allies.includes(e)?(x,y,r)=>free0(x,y,r)&&(wallD(x,y)>.45||wallD(x,y)>=wallD(e.x,e.y)&&!wallCut(e.x,e.y,x,y)):free0;if(free(e.x+dx,e.y))e.x+=dx;else if(Math.abs(dy)<.01){const s=free(e.x+dx,e.y+.5)?1:-1;if(free(e.x,e.y+s*Math.abs(dx)*.7))e.y+=s*Math.abs(dx)*.7}if(free(e.x,e.y+dy))e.y+=dy;else if(Math.abs(dx)<.01){const s=free(e.x+.5,e.y+dy)?1:-1;if(free(e.x+s*Math.abs(dy)*.7,e.y))e.x+=s*Math.abs(dy)*.7}}
const face=(dx,dy)=>(Math.round(Math.atan2((dx+dy)*.5,dx-dy)/(Math.PI/4))+4)&7;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function sees(a,b){const n=Math.ceil(dist(a,b)*3);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n|0,y=a.y+(b.y-a.y)*i/n|0;if(col[y]&&col[y][x]==1)return false}return true}
const clearWay=(ax,ay,bx,by)=>{const n=Math.ceil(Math.hypot(ax-bx,ay-by)*4);for(let i=1;i<=n;i++)if(!free(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,.29))return false;return true};
let field=null,fieldT=0;
function flood(cx,cy){const F=new Int16Array(N*N).fill(-1),q=[cy*N+cx];F[q[0]]=0;for(let i=0;i<q.length;i++){const c=q[i],x=c%N,y=c/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=N||v>=N||col[v][u])continue;const k=v*N+u;if(F[k]<0){F[k]=F[c]+1;q.push(k)}}}return F}
const at=e=>field?field[(e.y|0)*N+(e.x|0)]:-1;
// one step along the flood field from e towards the hero
function toward(e){const x=e.x|0,y=e.y|0;let bk=null,bv=at(e);if(bv<0)bv=1e9;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=field[(y+b)*N+x+a];if(v>=0&&v<bv){bv=v;bk=[x+a+.5,y+b+.5]}}return bk}
// where the hero should walk next to reach (tx,ty)
function route(tx,ty){if(clearWay(hero.x,hero.y,tx,ty))return[tx,ty];let x=tx|0,y=ty|0,v=field[y*N+x];if(v<0)return null;const path=[[x+.5,y+.5]];while(v>1){let n=null;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(field[(y+b)*N+x+a]==v-1){n=[x+a,y+b];break}if(!n)break;[x,y]=n;v--;path.push([x+.5,y+.5])}path.reverse();let best=path[0];for(let i=1;i<Math.min(path.length,8);i++)if(clearWay(hero.x,hero.y,...path[i]))best=path[i];else break;return best}
const say=(t,s=2600,c='')=>{const m=$('msg');m.textContent=t;m.style.color=c;m.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>m.style.opacity=0,s)};
const float=(e,t,c,big)=>{if(floats.length<40||big)floats.push({x:big?e.x:e.x+R1(.3)-.15,y:e.y,z:big?130:110,t:big?-.9:0,s:t,c,big})};

// ===================== QUESTS =====================
function quests(){return NPCS.map(n=>{if(n.id=='corin'&&P.tu)return tutQuest(n);const st=P.q[n.id]||(P.q[n.id]={c:0,s:0,n:0});if(n.shop=='bounty'){const b=st.b;return{npc:n,st,on:st.s==1,bounty:1,o:b?{t:'kill',th:b.th,n:b.n}:{t:'none'},cur:Math.floor(st.n),max:b?b.n:0,done:!!b&&st.n>=b.n,t:'Bounty',ready:1}}
 const q=n.q[st.c];if(!q)return{npc:n,st,end:1,o:{t:'none'}};const o=q.o,max=o.n===undefined||o.t=='boss'?1:o.n;const cur=o.t=='boss'?+P.won.includes(o.n):o.t=='floor'?Math.min(P.deep,o.n):o.t=='mat'?Math.min(P.mats[o.i]||0,o.n):Math.floor(st.n);return{npc:n,st,q,t:q.t,o,cur:Math.min(cur,max),max,on:st.s==1,done:st.s==1&&cur>=max,ready:!P.tu&&P.deep>=q.f}})}
function goalText(q){if(q.tut)return q.done?q.q.t:q.q.goal();const o=q.o;return{floor:()=>`Reach floor ${o.n}`,boss:()=>`Defeat ${BOSSES[o.n].name} on floor ${o.n*10+10}`,kill:()=>`Defeat monsters in the ${THEMES[o.th].name} (floors ${o.th*10+1} to ${o.th*10+10})`,champ:()=>'Defeat champions, the larger monsters with a golden name',mat:()=>`Bring ${THEMES[o.i].mat} (floors ${o.i*10+1} to ${o.i*10+10})`,craft:()=>'Craft something at the forge',up:()=>'Enhance gear at the forge',gem:()=>'Combine ten gems into one at Snig’s wheel',socket:()=>'Put a gem in any gear with a socket. Bram can cut one into a weapon',find:()=>`Find ${o.what} on floor ${o.f}`,none:()=>''}[o.t]()}
function tick4(type,n,th){if(type=='craft'||type=='up')dqTick(type,n);for(const q of quests()){if(!q.on||q.done||q.o.t!=type)continue;if(type=='kill'&&q.o.th!=th)continue;const was=Math.floor(q.st.n);q.st.n+=n;if(q.st.n>=q.max&&was<q.max){say('Quest ready: '+q.t);snd('level',.4)}}}
function reward(r,f){const got=[];if(r.g){P.gold+=r.g;got.push(GOLDF(r.g)+' gold')}if(r.xp){const x=Math.round(r.xp*BAL.xp(Math.max(1,f)));gainXp(x);got.push(GOLDF(x)+' XP')}if(r.pots){const g=f<20?1:f<50?2:3;addPot('h',g,r.pots);got.push(r.pots+' '+potName('h',g).toLowerCase()+'s')}if(r.mat){mat(r.mat[0],r.mat[1]);got.push(r.mat[1]+' '+THEMES[r.mat[0]].mat)}if(r.gem){const k=anyGem(r.gem[0]);gem(k,r.gem[1],1);got.push(GRADE[r.gem[1]]+' '+GEMS[k].n+' ('+GEMS[k].t+')')}if(r.sp){P.bonus+=r.sp;got.push(r.sp+' skill point'+(r.sp>1?'s':''))}
 if(r.wings){P.bag.push({b:r.wings,s:'back',t:0,l:1,q:3,af:[],u:0});fresh++;got.push(WINGS[r.wings][0])}if(r.item=='ilse'){const it=mk(cls().wep[Math.min(2,cls().wep.length-1)],'main',9,105,4);it.name='Ilse';it.so=[null,null,null];P.bag.push(it);fresh++;got.push('Ilse, a legendary '+WEAPONS[it.b].n.toLowerCase())}return got}
function gainXp(n){if(P.level>=BAL.cap)return;if(P.xb>0)n=Math.floor(n*XPBOOST+R1());P.xp+=n;let up=0;while(P.xp>=need()&&P.level<BAL.cap){P.xp-=need();P.level++;up=1}if(trip)trip.got.xp+=n;if(P.run)P.run.xp+=n;if(up){calc();if(!over){hero.hp=S.maxhp;hero.mp=S.maxmp}{const o=AREAS.find(A=>A.lv==P.level);say(o?`Level ${P.level}: ${o.name} is open`:`Level ${P.level}: new skill point`)};snd('level');if(hero&&atlas)burst('fx_heal',hero.x,hero.y,1.1,0)}}
