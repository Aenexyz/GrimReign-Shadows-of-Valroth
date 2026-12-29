"use strict";
const NET={}; // what the market below needs from the part above it
// Accounts and online saves. Only the version on its own web page loads this file; it takes the place of the save functions in core.js.
// The server is right about every save. A copy on the device only bridges the seconds between two online saves.
// If the server does not allow guests (or this page cannot reach it on a first visit), the game keeps saving on the device alone, as before.
(()=>{
const URL_='https://uufeysxcqklwqwhhayar.supabase.co',KEY_='sb_publishable_UuJd4-luziLCbK1Usjwctg_jNQ8gZws';
let sb=null,user=null,on=false,google=false,sess=null,mrev=0,stop=false,rows={};
const old={keep,drop,push,wipe,cloudSaves,start},before={...slots},spot=k=>'grimreign-'+user.id+'-'+k;
for(const k in slots)delete slots[k]; // saves from before accounts stay on the device, but do not enter the shared world
const rpc=async(f,a)=>{const{data,error}=await sb.rpc(f,a);if(error)throw error;return data};
const timeout=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);

// ---------- the sheet: sign in, account, and messages. It lies on its side like the rest of the game, so on a phone the game's own keyboard types into it ----------
const css=document.createElement('style');css.textContent=`#net{position:absolute;inset:0;z-index:24;overflow:auto;display:grid;align-items:center;justify-items:center;padding:10px var(--sr) var(--sb) var(--sl);background:linear-gradient(#070404d9,#070404d9),url(art/open_b.webp) center/cover;font-size:16px;color:var(--ink)}#net[hidden]{display:none}
#net form{width:min(100%,440px);display:grid;gap:10px;padding:16px 20px;background:#15100ef2;border-radius:6px;box-shadow:inset 0 0 0 1px #6b5543,0 8px 30px #000}#net form.two{width:min(100%,780px);grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:8px 26px;align-items:center}#net .co{display:grid;gap:9px;align-content:center}#net form.two .co+.co{border-left:1px solid #4a3a2d;padding-left:26px}#net form.two .er{grid-column:1/-1}
#net h2{margin:0;font:700 32px/1.05 var(--goth);text-align:center;color:#f0e3c8}#net p{margin:0;line-height:1.3;text-align:center;color:#cfc0a4}#net .er{color:#ff8a74;font-weight:700}#net .er:empty{display:none}
#net label{display:grid;gap:3px;font-size:14px;color:#cfc0a4}#net input{width:100%;box-sizing:border-box;min-height:44px;padding:6px 12px;font:inherit;font-size:17px;color:#fff3e0;background:#0b0807;border:1px solid #6b5543;border-radius:4px}#net input:focus{outline:2px solid var(--ember);outline-offset:1px}#net .btn{width:100%;min-height:46px}#net .ln{background:none;border:0;color:#e9b84e;font:inherit;min-height:38px;text-decoration:underline;cursor:pointer}
#nk{position:absolute;inset:0;z-index:25;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2cqh,16px);padding:8px var(--sr) var(--sb) var(--sl);background:#0a0706fa}#nk[hidden]{display:none}#nk>div{width:min(100%,820px)}#nk .kf{height:46px;font-size:21px;padding:0 74px 0 12px;justify-content:flex-start;overflow:hidden}#nk .kf small{position:absolute;right:10px;top:50%;transform:translateY(-50%)}#nk .kf small button{font-size:15px;color:#e9b84e;min-height:40px;padding:0 6px}#nkv{white-space:nowrap;direction:ltr}#nkv:after{content:'';display:inline-block;width:2px;height:24px;margin-left:3px;vertical-align:-5px;background:var(--ember);animation:blink 1s steps(2) infinite}#nkv.no{color:#8a7862;font-weight:400}
#nkk{display:grid;gap:clamp(4px,1.3cqh,9px)}#nkk>div{display:flex;justify-content:center;gap:clamp(4px,.7cqw,8px)}#nkk button{flex:0 1 calc((100% - 9*.7cqw)/10);height:clamp(38px,12cqh,64px);background:#2b221c;border-radius:6px;box-shadow:inset 0 0 0 1px var(--edge),0 2px 0 #0008;font-weight:700;font-size:23px;touch-action:none;display:grid;place-items:center}#nkk button:active,#nkk .on{background:#6b2a22;box-shadow:inset 0 0 0 1px #d4574a}#nkk .w{flex-basis:calc((100% - 9*.7cqw)/10*1.45);background:#1d1714;font-size:18px}#nkk svg{width:26px;height:26px}
#neta{position:absolute;right:var(--sr);bottom:var(--sb);z-index:2;max-width:29%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;document.head.append(css);
const box=document.createElement('div');box.id='net';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');$('app').append(box);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const touch=()=>matchMedia('(pointer:coarse)').matches;
const fields=(neu)=>`<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" ${touch()?'readonly':''} required></label><label>Password${neu?', at least 8 characters':''}<input name="pass" type="password" autocomplete="${neu?'new-password':'current-password'}" minlength="8" ${touch()?'readonly':''} required></label>`;
const guest=()=>!!(user&&user.is_anonymous);
let done=null,mode='';
function sheet(m,note=''){mode=m;const G=google?`<button type="button" class="btn quiet" data-net="google">Continue with Google</button>`:'';
 const V={
  gate:()=>`<div class="co"><h2>Welcome</h2><p>Your heroes are saved online, so you can play on any device.</p><button type="button" class="btn" data-net="guest">Play as a guest</button>${G}<button type="button" class="ln" data-net="new">Create an account</button></div><div class="co">${fields(0)}<button class="btn quiet">Sign in</button></div>`,
  new:()=>`<div class="co"><h2>Create an account</h2><p>Your heroes are saved online, so you can play on any device.</p><button type="button" class="ln" data-net="gate">Back</button></div><div class="co">${fields(1)}<button class="btn">Create account</button></div>`,
  link:()=>`<div class="co"><h2>Keep your heroes</h2><p>You are playing as a guest. Add an email, and you can sign in on any device.</p>${G}<button type="button" class="ln" data-net="close">Not now</button><button type="button" class="ln" data-net="sw">Sign in to another account</button></div><div class="co">${fields(1)}<button class="btn">Save my account</button></div>`,
  sw:()=>`<h2>Leave this guest?</h2><p>The heroes of this guest are lost when you sign in to another account. Add an email first if you want to keep them.</p><button type="button" class="btn quiet" data-net="out">Leave and sign in</button><button type="button" class="ln" data-net="acct">Back</button>`,
  me:()=>`<h2>Your account</h2><p>${esc(user.email||'')}</p><button type="button" class="btn quiet" data-net="out">Sign out</button><button type="button" class="ln" data-net="close">Close</button>`,
  stale:()=>`<h2>One moment</h2><p>A trade went through, but the answer did not arrive. Continue to load your hero as the server has it.</p><button type="button" class="btn" data-net="reload">Continue</button>`,
  taken:()=>`<h2>Playing somewhere else</h2><p>This hero was opened on another device or in another tab. Only one can play at a time.</p><button type="button" class="btn" data-net="reload">Play here instead</button>`,
  off:()=>`<h2>No connection</h2><p>The game could not reach the server. Check your internet and try again.</p><button type="button" class="btn" data-net="reload">Try again</button>`}[m];
 box.innerHTML=`<form novalidate class="${/^(gate|new|link)$/.test(m)?'two':''}">${V()}<p class="er" role="alert">${esc(note)}</p></form>`;box.hidden=false}
const err=t=>{const e=box.querySelector('.er');if(e){e.style.color='';e.textContent=t}},good=t=>{err(t);const e=box.querySelector('.er');if(e)e.style.color='#8fce7c'};
const words=e=>{const c=e&&(e.code||''),m=String(e&&e.message||'');
 return c=='invalid_credentials'?'That email and password do not match.':c=='email_exists'||c=='user_already_exists'?'That email already has an account. Sign in with it instead.':c=='email_not_confirmed'?'Open the link we sent to your email first, then sign in.':c=='weak_password'?'Choose a longer password, at least 8 characters.':/rate_limit/.test(c)?'Too many tries. Wait a few minutes and try again.':c=='validation_failed'||c=='email_address_invalid'?'Check the email address.':/fetch|network|timeout/i.test(m)?'No connection. Try again.':'That did not work. Try again.'};
// ---------- the keyboard for email and password, on touch screens ----------
const nk=document.createElement('div');nk.id='nk';nk.hidden=true;nk.innerHTML='<div class="kt"><button type="button" class="btn quiet" data-nk="x">Back</button><div class="kf"><span id="nkv"></span><small><button type="button" data-nk="eye">Show</button></small></div><button type="button" class="btn" data-nk="ok">Done</button></div><div id="nkk"></div>';$('app').append(nk);
let F=null,up=false,sym=false,eye=false,was='';
const SHIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 4 4 12h4v7h8v-7h4z"/></svg>',DEL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h12v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg>';
function nkDraw(){const pw=F.name=='pass',v=F.value,el=$('nkv');el.className=v?'':'no';el.textContent=v?pw&&!eye?'\u2022'.repeat(v.length):v.length>30?'\u2026'+v.slice(-30):v:pw?'Your password':'Your email';nk.querySelector('[data-nk=eye]').hidden=!pw;nk.querySelector('[data-nk=eye]').textContent=eye?'Hide':'Show';nk.querySelector('[data-nk=ok]').textContent=pw?'Done':'Next';
 const R=sym?['1234567890','!?#$%&*+=/','()[]{};:,\'','"<>~^|\\`'].map(r=>[...r]):['1234567890','qwertyuiop','asdfghjkl','zxcvbnm'].map(r=>[...r]);if(!sym)R[3].unshift('shift');R[3].push('del');R.push(['sym','@','.','_','-',...(pw?[]:['.com'])]);
 $('nkk').innerHTML=R.map(r=>`<div>${r.map(c=>`<button type="button" class="${c.length>1?'w':''} ${c=='shift'&&up?'on':''}" data-c="${esc(c)}" ${c=='shift'?'aria-label="Capital letters"':c=='del'?'aria-label="Delete"':''}>${c=='shift'?SHIFT:c=='del'?DEL:c=='sym'?(sym?'abc':'#+='):esc(up&&c.length==1?c.toUpperCase():c)}</button>`).join('')}</div>`).join('')}
function nkOpen(f){F=f;was=f.value;up=sym=eye=false;nk.hidden=false;nkDraw()}
function nkKey(c){if(c=='shift')up=!up;else if(c=='sym')sym=!sym;else if(c=='del')F.value=F.value.slice(0,-1);else if(F.value.length<100){F.value+=up&&c.length==1?c.toUpperCase():c;up=false}snd('cloth',.25);nkDraw()}
nk.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-c]');if(b){e.preventDefault();nkKey(b.dataset.c)}});nk.addEventListener('click',e=>{const k=e.target.closest('[data-c]');if(k&&!e.detail){nkKey(k.dataset.c);return}const b=e.target.closest('[data-nk]');if(!b)return;const a=b.dataset.nk;if(a=='eye'){eye=!eye;nkDraw()}else if(a=='x'){F.value=was;nk.hidden=true}else if(F.name=='email'&&F.form.pass&&!F.form.pass.value)nkOpen(F.form.pass);else nk.hidden=true});
box.addEventListener('click',e=>{const f=e.target.closest('input');if(f&&f.readOnly){f.blur();nkOpen(f)}});
// a real keyboard still types into it
addEventListener('keydown',e=>{if(nk.hidden)return;e.stopImmediatePropagation();if(e.key=='Backspace')nkKey('del');else if(e.key=='Enter')nk.querySelector('[data-nk=ok]').click();else if(e.key=='Escape')nk.querySelector('[data-nk=x]').click();else if(e.key.length==1&&!e.ctrlKey&&!e.metaKey){e.preventDefault();up=false;F.value+=e.key;nkDraw()}},true);
let busy=false;
async function act(f){if(busy)return;busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);try{await f()}catch(e){err(words(e))}finally{busy=false;box.querySelectorAll('button').forEach(b=>b.disabled=false)}}
async function enter(s){user=s.user;try{await load_()}catch(e){user=null;throw e}box.hidden=true;if(done){const d=done;done=null;d()}}
box.addEventListener('submit',e=>{e.preventDefault();const f=e.target,email=(f.email?f.email.value:'').trim(),password=f.pass?f.pass.value:'';if(!/^\S+@\S+\.\S+$/.test(email)){err('Check the email address.');return}if(password.length<8&&mode!='gate'){err('Choose a longer password, at least 8 characters.');return}
 act(async()=>{if(mode=='gate'){const{data,error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;await enter(data.session)}
  else if(mode=='new'){const{data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;if(data.session)await enter(data.session);else good('Almost done. Open the link we sent to '+email+', then sign in.')}
  else if(mode=='link'){let r=await sb.auth.updateUser({email},{emailRedirectTo:location.origin+location.pathname});if(r.error)throw r.error;
   if(r.data.user.email!=email.toLowerCase()&&r.data.user.email!=email){good('Open the link we sent to '+email+'. Then come back here to choose a password.');return}
   r=await sb.auth.updateUser({password});if(r.error)throw r.error;const q=await sb.auth.refreshSession();if(q.data.session)user=q.data.session.user;chip();sheet('me');good('Saved. You can now sign in on any device.')}})});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-net]');if(!b||b.disabled)return;const a=b.dataset.net;
 if(a=='guest')act(async()=>{const{data,error}=await sb.auth.signInAnonymously();if(error)throw error;await enter(data.session)});
 else if(a=='google')act(async()=>{const o={provider:'google',options:{redirectTo:location.origin+location.pathname}},{error}=guest()?await sb.auth.linkIdentity(o):await sb.auth.signInWithOAuth(o);if(error)throw error});
 else if(a=='new'||a=='gate'||a=='sw')sheet(a);else if(a=='close')box.hidden=true;else if(a=='acct')sheet(guest()?'link':'me');else if(a=='reload')location.reload();
 else if(a=='out')act(async()=>{if(P&&running)await flush();await sb.auth.signOut({scope:'local'});location.reload()})});
// on the page with the three files: who is signed in
function chip(){let b=$('neta');if(!b){b=document.createElement('button');b.id='neta';b.className='btn quiet sm';b.dataset.net='acct';$('ofl').append(b)}b.textContent=guest()?'Guest. Save my account':user.email||'Account'}

// ---------- saves ----------
const locals=k=>{try{return JSON.parse(localStorage.getItem(spot(k)))}catch(e){return null}},forget=k=>{try{localStorage.removeItem(spot(k))}catch(e){}};
async function load_(){const{data,error}=await timeout(sb.from('heroes').select('key,save,ts,sess,mrev'),12000);if(error)throw error;rows={};for(const k in slots)delete slots[k];
 for(const r of data)if(SAVEIDS.includes(r.key))rows[r.key]=r;
 for(const k of SAVEIDS){const r=rows[k],l=locals(k);let s=null;try{if(r){s=clean(r.save);if(l&&l.sess==r.sess&&l.mrev==r.mrev&&l.save.ts>r.ts)s=clean(l.save)||s}else if(l&&!l.sess)s=clean(l.save);else if(l)forget(k)}catch(e){}if(s){s.key=k;slots[k]=s}}
 seat();cloud={id:user.id,db:{doc:p=>({delete:()=>rpc('drop_hero',{p_key:p.split('/').pop()})})}};chip();cloudDone=false;filesReady()}
keep=function(k,s){if(!on)return old.keep(k,s);if(!user||stop)return;try{localStorage.setItem(spot(k),JSON.stringify({sess,mrev,save:s}));kept.ls=true;kept.at=Date.now()}catch(e){kept.ls=false}};
drop=function(k){if(!on)return old.drop(k);forget(k);return Promise.resolve()};
wipe=async function(k){if(!on)return old.wipe(k);try{if(rows[k])await timeout(rpc('drop_hero',{p_key:k}),8000);delete rows[k];delete slots[k];forget(k);return true}catch(e){return false}};
push=async function(){if(!on)return old.push();if(!dirty||cloudBusy||!P||stop)return;cloudBusy=true;dirty=false;cloudT=0;const k=P.key,ts=P.ts||Date.now();
 try{const r=await timeout(rpc('save_hero',{p_key:k,p_sess:sess,p_mrev:mrev,p_ts:ts,p_save:JSON.parse(JSON.stringify(P))}),15000);
  if(r.ok){sess=r.sess;mrev=r.mrev;rows[k]={key:k,ts,sess,mrev};kept.net=Date.now()}else if(r.why=='full'){say('You have no room for another hero',4000)}else{stop=true;running=false;sheet(r.why=='stale'?'stale':'taken')}}
 catch(e){dirty=true}cloudBusy=false};
const flush=async()=>{save();for(let i=0;i<20&&(dirty||cloudBusy);i++){await push();if(dirty||cloudBusy)await new Promise(r=>setTimeout(r,150))}};
start=async function(c,first,nm,face){if(!on)return old.start(c,first,nm,face);stop=false;const have=filePos==null&&slots[c];sess=null;mrev=0;
 if(have&&rows[c]){let r;try{r=await timeout(rpc('open_hero',{p_key:c}),12000)}catch(e){sheet('off');return}if(!r.ok){delete slots[c];delete rows[c];forget(c);fileCards();return}
  if(r.ts!=rows[c].ts||r.mrev!=rows[c].mrev){const s=clean(r.save);if(s){s.key=c;s.pos=slots[c].pos;slots[c]=s}}NET.lost=r.lost;sess=r.sess;mrev=r.mrev}
 await old.start(c,first,nm,face);if(on&&P&&running){push();NET.enter()}};
const when=()=>kept.net?`Saved online ${Date.now()-kept.net<2500?'just now':Math.round((Date.now()-kept.net)/1000)+' seconds ago'}.`:'Not saved online yet.';
// one trade: save first, then let the server change the hero, then take over what it answers
NET.on=()=>on&&!!user;NET.guest=guest;NET.rpc=(f,a)=>timeout(rpc(f,a),12000);
// the arena: the hero is saved and then stands still until the fight is over
NET.hold=async()=>{await flush();if(dirty||cloudBusy||stop)throw new Error('network');stop=true;return{p_key:P.key,p_sess:sess,p_mrev:mrev}};
NET.sess=()=>sess;
NET.free=r=>{if(r&&r.mrev!=null){mrev=r.mrev;rows[P.key]={...rows[P.key],mrev}}stop=false};
NET.chan=(id,cb)=>{let up=false;const c=sb.channel('fight:'+id,{config:{private:true,broadcast:{self:false,ack:false}}});c.on('broadcast',{event:'m'},m=>cb(m.payload));Promise.resolve(sb.realtime.setAuth()).catch(()=>{}).then(()=>c.subscribe(s=>{up=s=='SUBSCRIBED'}));return{send:p=>{if(up)c.send({type:'broadcast',event:'m',payload:p})},leave:()=>{up=false;setTimeout(()=>sb.removeChannel(c),400)}}};
NET.trade=async(f,a,take)=>{await flush();if(dirty||cloudBusy||stop)throw new Error('network');stop=true;try{const{_gear,...q}=a,r=await NET.rpc(f,{p_key:P.key,p_sess:sess,p_mrev:mrev,...q});mrev=r.mrev;rows[P.key]={...rows[P.key],mrev};take(r);stop=false}
 catch(e){stop=false;const m=e&&e.message;if(m=='taken'||m=='stale'){stop=true;running=false;sheet(m)}throw e}};
// the page Save in the menu. Without save codes: a code could be used twice
netKeep=()=>on?`<p>${when()} The game saves by itself.</p><h3>Account</h3><p>${guest()?'You are playing as a guest. If this browser is cleared, your heroes are gone. Add an email to keep them.':'Signed in as '+esc(user.email||'your Google account')+'.'}</p><div class="bt"><button class="btn quiet sm" data-net="acct">${guest()?'Save my account':'Account'}</button></div>`:'';
// the premium pass is for sale only once payments work
$('pan').addEventListener('click',e=>{const b=on&&e.target.closest('[data-a]');if(b&&(b.dataset.a=='pp'||b.dataset.a=='load')){e.stopImmediatePropagation();e.preventDefault();say('The premium pass is not for sale yet',2600)}},true);

const local=()=>{on=false;Object.assign(slots,before);return old.cloudSaves()};
cloudSaves=async function(){let S=null;try{S=await timeout(fetch(URL_+'/auth/v1/settings',{headers:{apikey:KEY_}}).then(r=>r.ok?r.json():null),8000)}catch(e){}
 let known=false;try{known=localStorage.getItem('grimreign-online')=='1'}catch(e){}
 if(!S||!window.supabase){if(known){on=true;sheet('off');return}return local()}
 if(!S.external||!S.external.anonymous_users)return local();
 on=true;google=!!S.external.google;try{localStorage.setItem('grimreign-online','1')}catch(e){}
 sb=supabase.createClient(URL_,KEY_,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'grimreign-auth'}});
 try{const{data}=await sb.auth.getSession();if(data.session)await enter(data.session)}catch(e){sheet('off')}
 if(!user&&$('open').className=='two')sheet('gate')};
// the way in: nobody passes the first screen without being signed in
const ost=$('ost').onclick;$('ost').onclick=function(e){if(on&&!user){audio();done=()=>ost.call(this,e);sheet('gate');return}ost.call(this,e)};
})();

// ===================== THE MARKET: players sell gear, materials and gems to each other for gold =====================
// The server does every trade in one step. Before one, the hero is saved online and nothing else may change until the answer is here.
(()=>{
let M={t:'buy',k:'gear',s:'',o:'new',L:null,more:false,ask:0,pick:null,n:1,price:'',mine:null,er:'',ok:''},wait=false,ready=0;
SHOPS.market='Market';
const css=document.createElement('style');css.textContent=`#mwait{position:fixed;inset:0;z-index:45;background:#0004;display:grid;place-items:center;font:700 26px var(--goth);color:#f0e3c8}
.mk{display:grid;gap:8px}.mk .top{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mk .top .seg{flex:1 1 auto}.mk .gd{color:#ecc65c;font-weight:700;white-space:nowrap}.mk .er{color:#ff8a74;font-weight:700;margin:0}.mk .gdm{color:#8fce7c;font-weight:700;margin:0}.mk .row .btn{clear:both;width:100%;margin-top:6px}.mk .row small{display:block;font-size:14px;color:#a5988a}.mk .row p{margin:2px 0}
.mk .sell{display:grid;gap:10px}@container(min-width:600px){.mk .sell{grid-template-columns:minmax(0,1fr) 310px}}.mk .sell .g8{align-content:start}.mk .np{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;width:100%}.mk .np button{min-height:42px;background:#2b221c;border-radius:4px;box-shadow:inset 0 0 0 1px #4a3a2d;font-weight:700;font-size:18px}.mk .prs{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;width:100%}.mk .prs .btn{margin:0}.mk .sell .card{padding:8px 10px;gap:5px}.mk .sell .card p{margin:0;font-size:15px;line-height:1.25}.mk .sell h3{margin:0;font-size:20px}.mk .pr{padding:6px 10px;background:#0b0807;border-radius:4px;box-shadow:inset 0 0 0 1px #6b5543;font-size:22px;font-weight:700;color:#ecc65c;text-align:right}.mk .pr.no{color:#8a7862;font-weight:400;font-size:18px}.mk .mqn{display:flex;align-items:center;gap:6px;width:100%}.mk .mqn b{flex:1;text-align:center;font-size:20px}.mk .mqn .btn{min-width:0;margin:0;padding:4px 9px;min-height:40px}`;document.head.append(css);
const num_=n=>Number(n).toLocaleString('en'),gold=n=>`<span class="gd">${num_(n)} gold</span>`;
// other players' items go through the same check as a save before they are shown or kept
const fit=it=>{try{return clean({cls:P.cls,bag:[it],tw:1,gv:3}).bag[0]||null}catch(e){return null}};
const known=(kind,i)=>kind=='gem'?!!GEMS[i.k]&&i.g>0&&i.g<4:isTro(i.k)?+i.k[1]>=0:!!RAW[i.k]||i.k=='s'||i.k=='f'||/^\d$/.test(i.k);
const label=(kind,i)=>kind=='gear'?nameOf(i):kind=='gem'?GRADE[i.g]+' '+GEMS[i.k].n:isTro(i.k)?troName(i.k):matName(i.k),pict=(kind,i)=>kind=='gear'?icoIt(i):kind=='gem'?gico(i.k,i.g,50):ico(isTro(i.k)?i.k:matIcon(i.k),50);
const tint=(kind,i)=>kind=='gear'?colr(i.q):kind=='gem'?`style="color:${GEMS[i.k].c}"`:'';
const bases=()=>[...cls().wep,...(cls().arm=='knight'?['off']:cls().arm=='mage'?['book','orb']:[])];
const lines=it=>`${isAcc(it)?'':`<p><b>${GOLDF(power(it))}</b> ${it.s=='main'?'damage':'armor'}${(()=>{const o=rival(it),d=o?Math.round(power(it)-power(o)):0;return d?` <span class="${d>0?'up':'dn'}">${d>0?'+':''}${d}</span>`:''})()}</p>`}<p class="af">${statL(it).join('<br>')}</p>${(it.so||[]).length?`<p>${it.so.length} socket${it.so.length>1?'s':''}${it.so.some(Boolean)?', '+it.so.filter(Boolean).map(g=>GRADE[g[1]]+' '+GEMS[g[0]].n).join(', '):''}</p>`:''}`;
const TROUBLE={guest:'Add an email to your account first, then you can sell.',ten:'You already have 10 items for sale.',stones:'You need 5 blood stones to list a Legendary item.',gone:'You no longer have that.',sold:'Somebody was faster. That is no longer for sale.',own:'This is your own item.',gold:'You do not have enough gold.',full:'Your bag is full.',price:'Set a price first.','not for sale':'This cannot be sold.',hold:'This hero cannot trade. Its save did not look right to the server.','not in town':'Go back to town first.'};
const trouble=e=>{const m=String(e&&e.message||'');return TROUBLE[m]||(/fetch|network|timeout/i.test(m)?'No connection. Try again.':'That did not work. Try again.')};
const show=()=>{if(open=='market'&&!$('pan').hidden)render()};
const veil=on=>{let v=$('mwait');if(on&&!v){v=document.createElement('div');v.id='mwait';document.body.append(v)}else if(!on&&v)v.remove()};
async function load(more){const q=M;M.er='';if(!more)M.L=null;show();try{const a=await NET.rpc('market_browse',{p_kind:M.k,p_slot:M.k=='gear'&&M.s||null,p_bases:bases(),p_sort:M.o,p_from:more?M.L.length:0});if(q!==M)return;const R=a.map(l=>({...l,item:l.kind=='gear'?fit(l.item):l.item})).filter(l=>l.item&&(l.kind=='gear'||known(l.kind,l.item)));M.more=a.length==30;M.L=more?[...M.L,...R]:R}catch(e){M.er=trouble(e);M.L=M.L||[]}show()}
async function mine(){try{M.mine=await NET.rpc('market_mine',{});ready=M.mine.filter(l=>l.st!='open').length}catch(e){if(open=='market')M.er=trouble(e);M.mine=M.mine||[]}dot();show()}
function dot(){const d=$('mkd');if(d){d.hidden=!ready;d.textContent=ready}}
async function trade(f,a,after){if(wait||!P)return;wait=true;veil(1);M.er=M.ok='';let done=false;try{await NET.trade(f,a,r=>{const got=f=='market_buy'&&a._gear;P.gold=r.gold;P.bs=r.bs;P.mats=r.mats;P.gems=r.gems;P.bag=r.bag;if(got){const i=fit(P.bag[P.bag.length-1]);if(i)P.bag[P.bag.length-1]=i}for(const k in P.mats)if(P.mats[k])(P.fnd||(P.fnd={}))[k]=1;sel=null;done=true});after()}catch(e){if(!done)M.er=trouble(e)}wait=false;veil(0);if(done){calc();hud();save(1)}show();return done}
const rows=()=>!M.L?'<p class="dim">Looking at the stalls…</p>':!M.L.length?`<p class="dim">Nothing here right now.${M.k=='gear'?' Only what this hero can use is shown.':''}</p>`:`<div class="list l3">${M.L.map((l,i)=>{const poor=P.gold<l.price;return`<div class="row">${pict(l.kind,l.item)}<h4 ${tint(l.kind,l.item)}>${label(l.kind,l.item)}${l.n>1?' x'+l.n:''}</h4>${l.kind=='gear'?lines(l.item):''}<small>From ${esc_(l.by)}${l.n>1?', '+num_(Math.round(l.price/l.n*10)/10)+' gold each':''}</small>${l.mine?`<p>${gold(l.price)}</p><small>Your own item</small>`:`<button class="btn sm ${M.ask==l.id?'':'quiet'}" data-m="buy:${i}" ${poor?'disabled':''}>${M.ask==l.id?'Buy for '+num_(l.price)+'?':num_(l.price)+' gold'}</button>`}</div>`}).join('')}</div>${M.more?'<button class="btn quiet sm" data-m="more">Show more</button>':''}`;
const esc_=t=>String(t).replace(/[&<>"]/g,'');
const buy=()=>`<div class="top"><div class="seg">${[['gear','Gear'],['mat','Materials'],['gem','Gems']].map(([k,n])=>`<button data-m="k:${k}" aria-pressed="${M.k==k}">${n}</button>`).join('')}</div><button class="btn quiet sm" data-m="sort">${{new:'Newest',cheap:'Cheapest',best:'Best'}[M.o]} first</button></div>${M.k=='gear'?`<div class="seg parts">${[['','All'],['main','Weapon'],...(bases().some(b=>/off|book|orb/.test(b))?[['off',cls().arm=='mage'?'Book, orb':'Shield']]:[]),['head','Head'],['chest','Chest'],['hands','Hands'],['legs','Legs'],['feet','Feet'],['amulet','Amulet'],['ring','Ring']].map(([k,n])=>`<button data-m="s:${k}" aria-pressed="${M.s==k}">${n}</button>`).join('')}</div>`:''}${rows()}`;
const goods=()=>[...P.bag.filter(i=>i.s!='back'&&!i.bk&&!i.br&&!i.name).map(i=>['gear',i,1]),...Object.keys(P.mats).filter(k=>P.mats[k]>0&&k!='rs'&&k!='xb'&&known('mat',{k})).map(k=>['mat',{k},P.mats[k]]),...Object.keys(P.gems).flatMap(k=>[3,2,1].filter(g=>GEMS[k]&&P.gems[k][g]>0).map(g=>['gem',{k,g},P.gems[k][g]]))];
const same=(a,b)=>a&&b&&(a[1]===b[1]||a[0]!='gear'&&a[0]==b[0]&&a[1].k==b[1].k&&a[1].g==b[1].g);
function sell(){if(NET.guest())return'<div class="card"><h3>Sell your items</h3><p>You are playing as a guest. Add an email to your account to sell here. You can already buy.</p><button class="btn sm" data-net="acct">Save my account</button></div>';
 const G=goods();if(M.pick)M.pick=G.find(g=>same(g,M.pick))||null;const c=M.pick,p=+M.price||0;if(c)M.n=Math.max(1,Math.min(M.n,c[2],999));
 return`<div class="sell"><div class="g8">${G.map((g,i)=>g[0]=='gear'?`<button class="s q${g[1].q} ${same(g,c)?'sel':''}" data-m="pick:${i}" aria-label="${label(...g)}">${icoIt(g[1])}${g[1].u?`<b>+${g[1].u}</b>`:''}</button>`:`<button class="s ${same(g,c)?'sel':''}" data-m="pick:${i}" aria-label="${label(...g)}, ${g[2]}">${pict(...g)}<b>${GOLDF(g[2])}</b></button>`).join('')||'<p class="dim">You have nothing to sell.</p>'}</div>
 <div class="card">${!c?'<p class="dim">Tap what you want to sell.</p>':`<h3 ${tint(...c)}>${label(...c)}</h3>${c[0]=='gear'?`<p class="af">${statL(c[1]).join(', ')}</p>`:`<div class="mqn"><button class="btn quiet sm" data-m="n:-10">-10</button><button class="btn quiet sm" data-m="n:-1">-1</button><b>${M.n}</b><button class="btn quiet sm" data-m="n:1">+1</button><button class="btn quiet sm" data-m="n:10">+10</button><button class="btn quiet sm" data-m="n:999">All</button></div>`}${c[0]=='gear'&&c[1].q==4?`<p style="color:#ff9a9a">Costs 5 blood stones to list, not returned. You have ${P.bs||0}.</p>`:''}<div class="prs"><div class="pr ${p?'':'no'}">${p?num_(p)+' gold':'Set your price'}</div><button class="btn sm" data-m="list" ${p&&!(c[0]=='gear'&&c[1].q==4&&(P.bs||0)<5)?'':'disabled'}>Sell</button></div><div class="np">${[1,2,3,4,5,'00',6,7,8,9,0,'<'].map(d=>`<button data-m="d:${d}" ${d=='<'?'aria-label="Delete"':''}>${d=='<'?'&#9003;':d}</button>`).join('')}</div>${p?`<p>${M.n>1?num_(Math.round(p/M.n*10)/10)+' gold each. ':''}You get ${gold(Math.max(1,Math.floor(p*.95)))} after the 5% tax.</p>`:''}`}</div></div>`}
const left=s=>s>86400?Math.floor(s/86400)+' d '+Math.floor(s%86400/3600)+' h left':s>3600?Math.floor(s/3600)+' h left':Math.max(1,Math.floor(s/60))+' min left';
const own=()=>!M.mine?'<p class="dim">Looking…</p>':!M.mine.length?'<p class="dim">You have nothing for sale. Items stay on the market for 3 days, 10 at a time.</p>':`<div class="list l3">${M.mine.map(l=>{const i=l.kind=='gear'?fit(l.item):l.item;if(!i||l.kind!='gear'&&!known(l.kind,i))return'';return`<div class="row">${pict(l.kind,i)}<h4 ${tint(l.kind,i)}>${label(l.kind,i)}${l.n>1?' x'+l.n:''}</h4><p>${gold(l.price)}</p><small>${l.st=='sold'?'Sold':l.st=='back'?'Nobody bought it':left(l.left)}</small><button class="btn sm ${l.st=='sold'?'':'quiet'}" data-m="take:${l.id}">${l.st=='sold'?'Collect '+num_(l.pay)+' gold':'Take it back'}</button></div>`}).join('')}</div>`;
VIEW.market=()=>`<div class="mk"><div class="top"><div class="seg">${[['buy','Buy'],['sell','Sell'],['own','My items'+(ready?` (${ready})`:'')]].map(([k,n])=>`<button data-m="t:${k}" aria-pressed="${M.t==k}">${n}</button>`).join('')}</div>${gold(P.gold)}</div>${M.er?`<p class="er" role="alert">${M.er}</p>`:''}${M.ok?`<p class="gdm">${M.ok}</p>`:''}${M.t=='buy'?buy():M.t=='sell'?sell():own()}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-m]');if(!b||b.disabled||wait||!P)return;const s=b.dataset.m,j=s.indexOf(':'),a=j<0?s:s.slice(0,j),x=j<0?'':s.slice(j+1);if(a!='buy')M.ask=0;M.er=M.ok='';
 if(a=='t'){M.t=x;snd('cloth',.4);if(x=='buy')load();else if(x=='own')mine()}
 else if(a=='k'){M.k=x;if(x!='gear'&&M.o=='best')M.o='cheap';load()}else if(a=='s'){M.s=x;load()}else if(a=='sort'){const L=M.k=='gear'?['new','cheap','best']:['new','cheap'];M.o=L[(L.indexOf(M.o)+1)%L.length];load()}else if(a=='more')load(1);
 else if(a=='buy'){const l=M.L[+x];if(!l)return;const have=l.kind=='mat'?P.mats[l.item.k]>0:l.kind=='gem'&&P.gems[l.item.k]&&P.gems[l.item.k][l.item.g]>0;if(!have&&used()>=slotsOf()){M.er=TROUBLE.full}else if(M.ask!=l.id){M.ask=l.id;snd('cloth',.4)}else{M.ask=0;trade('market_buy',{p_id:l.id,p_price:l.price,_gear:l.kind=='gear'},()=>{M.ok='You bought '+label(l.kind,l.item)+(l.n>1?' x'+l.n:'')+'.';snd('coins');M.L=M.L.filter(o=>o!==l)}).then(ok=>{if(!ok&&M.er==TROUBLE.sold){const t=M.er;load().then(()=>{M.er=t;show()})}});return}}
 else if(a=='pick'){M.pick=goods()[+x]||null;M.n=1;M.price='';snd('cloth',.4)}else if(a=='n'){const c=M.pick;if(c)M.n=Math.max(1,Math.min(c[2],999,+x==999?999:M.n==1&&+x==10?10:M.n+ +x))}
 else if(a=='d'){M.price=x=='<'?M.price.slice(0,-1):String(Math.min(1e8,+(M.price+x)||0)||'');snd('cloth',.25)}
 else if(a=='list'){const c=M.pick,p=+M.price;if(!c||!p)return;trade('market_list',{p_kind:c[0],p_item:c[1],p_at:c[0]=='gear'?P.bag.indexOf(c[1]):0,p_n:c[0]=='gear'?1:M.n,p_price:p},()=>{M.ok=label(...c)+' is for sale for '+num_(p)+' gold.';M.pick=null;M.price='';snd('coins');mine()});return}
 else if(a=='take'){const l=M.mine.find(l=>l.id==x);if(!l)return;if(l.st!='sold'&&l.kind=='gear'&&used()>=slotsOf()){M.er=TROUBLE.full;show();return}trade('market_take',{p_id:l.id},()=>{M.ok=l.st=='sold'?num_(l.pay)+' gold collected.':'You took it back.';M.mine=M.mine.filter(o=>o!==l);ready=M.mine.filter(l=>l.st!='open').length;dot();snd('coins')});return}
 show()});
// the way in: the stall in town and the button beside the store
market=()=>{if(!NET.on()){say('The market opens in the online game',3000);return}M.ask=0;M.er=M.ok='';panel('market');if(M.t=='own')mine();else if(M.t=='buy')load()};
setInterval(()=>{if(NET.on()&&running&&!fl&&!trip&&!document.hidden&&!wait)mine()},90000);NET.enter=mine;
})();
