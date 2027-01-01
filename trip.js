"use strict";
// ===================== EXPEDITIONS: the hero holds the middle, monsters come a few at a time =====================
// th: which floor materials an area gives (only zones you have reached), foes: who comes
const AREAS=[
 {id:'forest',lv:10,name:'Forest',c:'#86cc70',amb:[148,160,128],mus:'wild',th:[0,6,8],foes:['goblin','horn_goblin','spore_ant','hobgoblin'],fl:ids('x',32,47),tall:['g248','g249','g250','g251','g252','g253','g254','g255','g248','g250'],low:['g136','g122','g123','g128','g130'],bits:['g112','g113','g114','g116','g117','g118','g120','g122','g124'],dense:.32,air:'leaf'},
 {id:'plains',lv:25,name:'Plains',c:'#e6c65e',amb:[190,178,150],mus:'town',th:[0,1,4],foes:['antlion_small','antlion','hobgoblin_archer','horned_brute'],fl:ids('x',16,31),tall:['g252','g254','g240','g242'],low:['g128','g129','g130','g131','g136','g100'],bits:['g124','g125','g126','g127','g124','g126','g118','g119'],dense:.1,air:'seed'},
 {id:'snow',lv:50,name:'Snowfield',c:'#a6d8f4',amb:[136,152,182],mus:'magic',th:[3,7],foes:['frozen_zombie','ice_ant','frost_fiend','skeleton_mage_ice'],fl:ids('s',16,31),alt:['s574','s576','s580','s582'],tall:['x60','x61','x62','x63','x60','x62','s244','s246'],low:['s128','s129','s130','s552','s554','s556'],bits:['s124','s125','s126','s127','s558','s559'],dense:.34,air:'snow'},
 {id:'lava',lv:65,name:'Lava fields',c:'#ff8a3c',amb:[150,108,94],mus:'deep',th:[2,5,9],foes:['fire_ant','cinder_imp','skeleton_mage_fire'],fl:ids('x',0,15),tall:['x56','x57','x58','x59','x48','x50'],low:['x52','x53','x54','x55'],bits:['c150','x55','c150'],dense:.2,air:'ember',lava:1},
 {id:'grave',lv:80,name:'Cursed graveyard',c:'#b79cf0',amb:[104,92,140],mus:'lord',th:[7,9],foes:['zombie_ghost','void_imp','abyss_knight','abyss_caller','gargoyle'],fl:ids('x',200,215),tall:['x220','x221','x222','x223','x224','x226','x221'],low:['g140','g141','g142','g143','g140','g142','r241'],bits:['d176','d177','d178','d180','g140','g142','c132'],dense:.17,graves:1,air:'mist'}];
const unlocked=a=>P.level>=AREAS[a].lv;
const TRIP={boss:300, // seconds between a mini boss, a boss, a mini boss ...
 first:1,every:4.2,most:9,share:.45,step:20}; // seconds between groups, most monsters at once, starting strength, kills per level
let trip=null,air=[];
const tripMats=a=>{const m=themeOf(P.deep),L=AREAS[a].th.filter(t=>t<=m);return L.length?L:[m]};
const tripStart=()=>Math.max(1,Math.round(P.deep*TRIP.share));
async function expedition(a){const A=AREAS[a];if(!unlocked(a)){say(A.name+' opens at level '+A.lv);return}$('wait').hidden=false;freeArt([A.foes]);await Promise.all(['tiles_x',...A.foes].map(loadMon));$('wait').hidden=true;
 if(!img.tiles_x||!img.tiles_x.i){say('The area did not load. Try again.');return}
 trip={a,A,cx:32.5,cy:32.5,next:TRIP.first,most:P.level<6?6:TRIP.most,safe:0,kills:0,t:0,due:TRIP.boss,cap:P.deep,run:0,got:{xp:0,g:0,m:{},gem:0}};P.run=newRun(1,P.time);theme=A;clearStage();fl=tripStart();N=65;
 const r=rng(Math.random()*1e9|0),pk=L=>L[r()*L.length|0],C=32;col=grid(N,0);obj=grid(N,0);bg=grid(N,0);
 const hot=new Set();if(A.lava){// pools of lava round the edge of the view, with gaps for the monsters to come through
  const a0=r()*6.28,skip=r()*8|0;for(let p=0;p<34;p++){const ring=p<8?0:p<20?1:2,w=a0+p*[.785,.52,.45][ring]+r()*.3;if(p==skip||p==(skip+4)%8)continue;const sx=Math.cos(w)*([600,1080,1650][ring]+r()*110),sy=Math.sin(w)*([300,560,900][ring]+r()*60),X=C+(sx/96+sy/48)/2,Y=C+(sy/48-sx/96)/2,R=1.25+r()*(ring?1.1:.75);
   for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const u=(x-y)*96,v=(x+y-2*C)*48;if(Math.hypot(x-X,y-Y)<R+(r()-.5)*.5&&Math.hypot(u/330,v/170)>1)hot.add(y*N+x)}}
  for(const k of[...hot]){const x=k%N,y=k/N|0,n=[k-1,k+1,k-N,k+N].filter(q=>hot.has(q)).length;if(!n)hot.delete(k)}}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,d=Math.hypot(x-C,y-C),sx=(x-y)*96,sy=(x+y-2*C)*48;
  if(hot.has(k)){const m=(hot.has(k-1)?0:1)|(hot.has(k+1)?0:2)|(hot.has(k-N)?0:4)|(hot.has(k+N)?0:8);bg[y][x]='x'+(100+m*4+x%2+y%2*2);col[y][x]=2;if((x+y*2)%3==0)lights.push({x:x+.5,y:y+.5,z:0,r:270,c:1});continue}
  bg[y][x]=pk(A.alt&&r()<.12?A.alt:A.fl);if(x<1||y<1||x>N-2||y>N-2){col[y][x]=1;continue}
  // tall things stay behind the hero and at the sides, so they never cover the fight
  const tall=d>4&&(sy<-260||Math.abs(sx)>560||sy>(Math.abs(sx)<240?560:440));
  if(tall&&r()<A.dense*Math.min(1,(d-1)/7))put(x,y,pk(A.tall),0);else if(d>5&&r()<.035)put(x,y,pk(A.low),2);else if(d>1.6&&r()<(d<5?.16:.24))put(x,y,pk(A.bits),0)}
 if(A.graves)for(let j=-24;j<=24;j+=4)for(let i=-24;i<=24;i+=3){const x=C+i,y=C+j,d=Math.hypot(i,j);if(d>4.5&&r()<.62&&!obj[y][x]&&x>2&&y>2&&x<N-2&&y<N-2)put(x,y,pk(['g140','g141','g142','g143']),d<9?0:2)}
 exit={x:-9,y:-9,on:0};lights.forEach(l=>l.p=R1(9));hero=null;place(32.5,32.5,6);seenMap=null;auto=true;field=flood(32,32);{let n=0;for(let k=0;k<N*N;k++)if(field[k]>0&&Math.abs(Math.hypot(k%N-32,(k/N|0)-32)-11)<1)n++;trip.open=n}air=[];track(A.mus);prune(new Set(A.foes));say(A.name);fade();hud();save()}
function leaveTrip(){const t=trip;if(!t)return;const q=P.run;P.run=null;trip=null;auto=false;town();fade();save(1);hud();summary(q,t.A.name)}
// a small group steps out of the scenery, all from about the same side
const edge=q=>{const c=Math.abs(Math.cos(q)-Math.sin(q))*96,s=Math.abs(Math.cos(q)+Math.sin(q))*48;return Math.min(17,Math.max(9,Math.min((W/2/Z+50)/(c||1e-6),(H/2/Z+90)/(s||1e-6))))}; // just outside the picture
function swarm(){const A=trip.A,live0=foes.filter(live).length,n=Math.min(trip.most-live0-(bossRef&&live(bossRef)?3:0),2+(R1()*(fl>15?3:2)|0));let w=R1(6.28);
 for(let i=0,c=0;i<60&&c<n;i++){const q=w+R1(.9)-.45+(i>30?R1(6.28):0),d=edge(q)+R1(1.2),x=trip.cx+Math.cos(q)*d,y=trip.cy+Math.sin(q)*d;if(!free(x,y,.4)||!field||field[(y|0)*N+(x|0)]<0)continue;
  const L=fl>3?A.foes:A.foes.slice(0,2),f=foe(any(L),x,y,fl,null,c==0&&trip.run>0&&trip.run%12==11);f.awake=true;f.mt=any(tripMats(trip.a));f.born=.5;foes.push(f);c++}
 trip.run++}
function tripStep(dt){const t=trip;t.t+=dt;
 if(over)return;const h=hero.hp/S.maxhp;t.low=Math.min(t.low??1,h);if(h<.4)t.next=Math.max(t.next,1.2);hero.hp=Math.min(S.maxhp,hero.hp+S.maxhp*.014*(1+S.primal)*dt);t.next-=dt;for(const f of foes)if(live(f)&&!f.b&&dist(f,hero)>5&&(f.far=(f.far||0)+dt)>40)f.lost=1; // never let one hold up the rest
 const big=Math.round(t.due/TRIP.boss)%2==0;if(!t.nb)t.nb=big?BOSSES[any(tripMats(t.a))]:any(MINIS);if(t.t>t.due-45)load(t.nb.k);
 if(t.t>=t.due&&!(bossRef&&live(bossRef))&&img[t.nb.k]&&img[t.nb.k].i&&field){let x=t.cx,y=t.cy-8;for(let i=0;i<80;i++){const q=R1(6.28),d=7+R1(2),X=t.cx+Math.cos(q)*d,Y=t.cy+Math.sin(q)*d;if(free(X,Y,.4)&&field[(Y|0)*N+(X|0)]>=0){x=X;y=Y;break}}
  const m=arrive({...t.nb,slam:0,h:big?.42:.24,m:(t.nb.m||1)*(big?.55:.55)},x,y,fl);m.mt=any(tripMats(t.a));t.nb=null;t.due+=TRIP.boss}
 const n=foes.filter(live).length+(bossRef&&live(bossRef)?4:0);if(t.next<=0&&n<trip.most-1||!n&&t.next<TRIP.every-1.4){swarm();t.next=TRIP.every}}
function tripKill(){const t=trip;t.kills++;if(++t.safe%50==0){t.cap++;t.most=Math.min(TRIP.most,t.most+1)}t.sum=(t.sum||0)+1;const b=P.trips||(P.trips=[0,0,0,0,0]);b[t.a]=(b[t.a]||0)+1;if(t.kills>=TRIP.step){t.kills=0;if(t.low<.4){fl=Math.max(1,fl-(t.low<.2?2:1));t.cap=Math.max(1,fl);t.safe=0;t.most=Math.max(4,t.most-1)}else if(t.low>.6&&fl<Math.min(t.cap,P.deep))fl++;t.low=1}}
// the hero never leaves the middle: turn, hit what is in reach, use skills, drink
function think(){bot.x=bot.y=0;if(over||!trip)return;const hp=hero.hp/S.maxhp,w=wep().rng,L=near(hero,8.5);if(hp<.35&&P.bring&&!byHand('h'))drink();if(hero.mp<S.maxmp*.25&&P.bringm&&!byHand('m'))drink('m');if(hero.chg||hero.lan)return;
 const ox=trip.cx-hero.x,oy=trip.cy-hero.y;if(Math.hypot(ox,oy)>.3){const sx=(ox-oy)*96,sy=(ox+oy)*48,l=Math.hypot(sx/330,sy/215)||1;bot.x=sx/330/l;bot.y=sy/215/l;return}
 if(hero.cd<=0&&hero.dash<=0)for(const k of barAll()){const K=sksOf()[k],A=K&&K.act;if(!A||byHand(k)||A.t=='dash'||cool[k]>0||hero.mp<K.mp)continue;const c=near(hero,(A.r||3)).length;
  if(A.t=='heal'?hp<.55:A.t=='ult'?A.u=='br'?near(hero,UL.brR(P.sk[k]||1)+.3).length>1||near(hero,UL.brR(P.sk[k]||1)+.3).some(f=>f.b||f.champ):A.u=='wb'?near(hero,2.4).length>2||near(hero,2.4).some(f=>f.b||f.champ):A.u=='fury'&&L.length&&hp<.35||L.length>3||L.some(f=>f.b||f.champ):A.t=='drain'||A.t=='skulls'?L.length:A.t=='scream'?near(hero,A.r-.5).length>1||L[0]&&L[0].b&&dist(L[0],hero)<A.r:A.t=='bnova'?near(hero,A.r-1).length>1||L[0]&&L[0].b&&dist(L[0],hero)<A.r-1:A.t=='lance'?L.length&&dist(L[0],hero)<8:A.t=='serp'||A.t=='chain'||A.t=='fball'?L.length:A.t=='meteor'||A.t=='wheart'||A.t=='tomb'||A.t=='seye'?L.length>1||L[0]&&L[0].b:A.t=='tstep'?near(hero,A.r).length:A.t=='smoke'?near(hero,A.r).length>1||L[0]&&dist(L[0],hero)<A.r&&(L[0].b||hp<.6):A.t=='mirage'?L[0]&&dist(L[0],hero)<4&&!(hero.mir&&hero.mir.L.some(o=>!o.x2&&!o.dc))&&(L.length>1||L[0].b||hp<.6):A.t=='decoy'?L.length>1||L[0]&&L[0].b:A.t=='star'?L.length&&!hero.star:A.t=='wind'?hp<.6:A.t=='brage'?hp>.5&&L[0]&&dist(L[0],hero)<3:A.t=='sspin'?L[0]&&dist(L[0],hero)<4:A.t=='cry'||k=='unchain'?L.length>1||L[0]&&L[0].b:A.t=='cata'?c>2||c&&L[0].b:A.one&&A.t!='fan'?c:A.t=='veil'||A.t=='execute'||A.coat?L[0]&&dist(L[0],hero)<3:A.t=='tempest'?near(hero,3).length:A.t=='cinder'?L.length&&!embN:A.t=='frenzy'?L.length&&allies.some(a=>a.pet&&live(a)&&!(a.fr>0)):A.t=='sdag'?near(hero,2.6).length&&!hero.sdg:A.t=='clones'?L.length&&!hero.clones:A.t=='bomb'?L.length>1||L[0]&&L[0].b:A.t=='blur'?c>1||c&&(L[0].b||hp<.6):A.t=='whirl'||A.t=='orbit'?c:A.t=='holy'?c&&!hero.holy:A.t=='cross'?c>1||c&&L[0].b:A.t=='bounce'?L.length&&!hero.disc:A.t=='cone'?c>1||c&&L[0].b:A.t=='nova'?c>=(A.r>3?2:1):A.t=='buff'?L.length>1&&dist(L[0],hero)<(w?6:3):A.t=='wall'?!wall&&L[0]&&dist(L[0],hero)<5:A.t=='summon'?L.length&&(A.corpse||allies.filter(a=>a.id==k&&live(a)).length<(A.all?1:A.max)):w||A.t!='fan'?L.length:L[0]&&dist(L[0],hero)<4){if(cast(k))return}}
 if(L[0]&&dist(L[0],hero)<(w?7:(wep().reach||1.85)-.1)+(L[0].sc-1)*.3)swing()}
const bot={x:0,y:0};
// ---------- weather in front of the scene ----------
const MIST=glow([[0,'rgba(165,138,224,.5)'],[.5,'rgba(165,138,224,.2)'],[1,'rgba(165,138,224,0)']]);
function weather(dt){const k=trip&&trip.A.air;if(!k)return;const n=k=='snow'?70:k=='ember'?34:k=='seed'?12:k=='mist'?11:14;while(air.length<n)air.push({x:R1(),y:R1(),v:.5+R1(),p:R1(9),n:1});
 g.save();g.setTransform(D,0,0,D,0,0);for(const o of air){const s=o.v;if(k=='ember'){o.y-=.05*s*dt;if(o.y<0){o.y=1;o.x=R1()}}else{o.y+=(k=='snow'?.13:k=='leaf'?.06:.02)*s*dt;o.x+=(k=='seed'||k=='mist'?.03:.012)*s*dt;if(o.y>1||o.x>1){o.y=o.x>1?R1():0;o.x=o.x>1?0:R1()}}
   const x=(o.x+Math.sin(now*.8*s+o.p)*.012)*W,y=o.y*H;
   if(k=='snow'){g.globalAlpha=.75;g.fillStyle='#f2f8ff';g.beginPath();g.arc(x,y,1+s*1.1,0,7);g.fill()}
   else if(k=='ember'){g.globalAlpha=.4+.5*Math.abs(Math.sin(now*3+o.p));g.fillStyle='#ffb04a';g.fillRect(x,y,1.5+s,1.5+s)}
   else if(k=='mist'){const R=120+s*90;g.globalAlpha=.34;g.drawImage(MIST,x-R*1.7,y-R*.5,R*3.4,R);if(o.p>5){g.globalAlpha=.5+.4*Math.sin(now*2+o.p);g.fillStyle='#d9c8ff';g.beginPath();g.arc(x+30*Math.sin(now+o.p),y-20,1.8,0,7);g.fill()}}
   else if(k=='seed'){g.globalAlpha=.5;g.fillStyle='#fff6d8';g.beginPath();g.arc(x,y,1.4,0,7);g.fill()}
   else{g.globalAlpha=.8;g.save();g.translate(x,y);g.rotate(now*s+o.p);g.fillStyle=o.p>4?'#8a9a3a':'#b98a35';g.beginPath();g.ellipse(0,0,4,1.8*Math.abs(Math.sin(now*1.4+o.p))+.4,0,0,7);g.fill();g.restore()}}
 g.restore()}
