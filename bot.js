"use strict";
// ===================== A COMPUTER PLAYER =====================
// Runs in a hidden frame with its own copy of the game: a real hero with real gear and skills, moved by brain() instead of a thumb.
// It draws nothing, plays no sound and saves nothing. pvp.js in the page above calls step() every frame and passes the messages.
tick=()=>{};draw=()=>{};mini=()=>{};hud=()=>{};meters=()=>{};track=()=>{};audio=()=>{};snd=(o=>function(n,v){if(pv&&pv.go&&!/^(step|cloth|page|hurt)/.test(n))pv.sn.add(n)})();
OPT.aim=1;
const brainS={t:0,sk:1.2,turn:1,x:0,y:0,flee:0};
function brain(dt){const b=brainS,o=pv.op;if(!pvFree()||!live(o)){joy.x=joy.y=0;hitting=false;return}
 b.t-=dt;b.sk-=dt;b.flee-=dt;const d=dist(o,hero),far=!!wep().rng,want=far?3.3:1.15,seen=!o.hid;
 if(b.t<=0){b.t=.13+R1(.24);if(R1()<.13)b.turn=-b.turn;let dx=0,dy=0;
  if(!seen){const a=R1(6.28);dx=Math.cos(a);dy=Math.sin(a);b.t=.5}
  else{const ux=(o.x-hero.x)/(d||1),uy=(o.y-hero.y)/(d||1);let go=d>want+.45?1:far&&d<want-1.1?-1:0;if(hero.hp<S.maxhp*.25&&b.flee<-6&&R1()<.2)b.flee=1.2;if(b.flee>0)go=-1;
   const side=(go?.45:.8)*b.turn*(R1()<.2?0:1);dx=ux*go-uy*side;dy=uy*go+ux*side;const X=hero.x-PVC,Y=hero.y-PVC;if(Math.hypot(X,Y)>PVR-.8&&dx*X+dy*Y>0){const l=Math.hypot(X,Y);dx-=X/l*1.3;dy-=Y/l*1.3}if(!go&&R1()<.25)dx=dy=0}
  const l=Math.hypot(dx-dy,dx+dy);b.x=l>.05?(dx-dy)/l:0;b.y=l>.05?(dx+dy)/l:0;b.hit=seen&&d<(far?7.5:1.95)&&R1()<.93}
 joy.x=b.x;joy.y=b.y;hitting=b.hit?1:false;
 if(b.sk<=0&&seen){b.sk=.35+R1(.5);const L=barAll().filter(k=>!(cool[k]>0)&&hero.mp>=sksOf()[k].mp).sort(()=>R1()-.5);for(const k of L){const A=sksOf()[k].act;if((A.t=='heal'||A.t=='wind')&&hero.hp>S.maxhp*.6)continue;if(A.t=='veil'&&hero.hp>S.maxhp*.7)continue;if(!far&&d>4.5&&A.r&&A.r<4&&A.t!='dash')continue;if(cast(k)){b.sk=.7+R1(1.1);break}}}}
window.PVB={ready:()=>!!(atlas&&tiles&&!$('go').disabled),cb:null,
 start(save,F,send){P=clean(JSON.parse(save));P.key='bot';NET.chan=(id,cb)=>{PVB.cb=cb;return{send:m=>send(JSON.stringify(m)),leave(){}}};pvEnter(JSON.parse(F))},
 got(s){if(PVB.cb)PVB.cb(JSON.parse(s))},step(dt){now+=dt;frame++;if(running&&pv){brain(dt);update(dt)}}};
