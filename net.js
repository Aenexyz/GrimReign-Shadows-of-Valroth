"use strict";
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

// ---------- the sheet: sign in, account, and messages. It stands upright on a phone, because the phone's keyboard does too ----------
const css=document.createElement('style');css.textContent=`#net{position:fixed;inset:0;z-index:50;overflow:auto;display:grid;place-items:center;padding:20px;background:#070404f0 url(art/open_b.webp) center/cover;font-size:17px;color:var(--ink)}#net[hidden]{display:none}#net:before{content:"";position:fixed;inset:0;background:#070404d9}
#net form{position:relative;width:min(100%,380px);display:grid;gap:12px;padding:22px 20px;background:#15100ef2;border-radius:6px;box-shadow:inset 0 0 0 1px #6b5543,0 8px 30px #000}#net h2{margin:0;font:700 34px/1.05 var(--goth);text-align:center;color:#f0e3c8}#net p{margin:0;line-height:1.35;text-align:center;color:#cfc0a4}#net .er{color:#ff8a74;font-weight:700}#net .er:empty{display:none}
#net label{display:grid;gap:4px;font-size:15px;color:#cfc0a4}#net input{width:100%;box-sizing:border-box;min-height:48px;padding:8px 12px;font:inherit;font-size:17px;color:#fff3e0;background:#0b0807;border:1px solid #6b5543;border-radius:4px}#net input:focus{outline:2px solid var(--ember);outline-offset:1px}#net .or{display:flex;align-items:center;gap:10px;color:#a5988a;font-size:15px}#net .or:before,#net .or:after{content:"";flex:1;height:1px;background:#4a3a2d}#net .btn{width:100%}#net .ln{background:none;border:0;color:#e9b84e;font:inherit;min-height:44px;text-decoration:underline;cursor:pointer}
#neta{position:absolute;right:var(--sr);bottom:var(--sb);z-index:2;max-width:29%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;document.head.append(css);
const box=document.createElement('div');box.id='net';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.append(box);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fields=(neu)=>`<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" required></label><label>Password<input name="pass" type="password" autocomplete="${neu?'new-password':'current-password'}" minlength="8" required></label>`;
const guest=()=>!!(user&&user.is_anonymous);
let done=null,mode='';
function sheet(m,note=''){mode=m;const G=google?`<button type="button" class="btn quiet" data-net="google">Continue with Google</button>`:'';
 const V={
  gate:()=>`<h2>Welcome</h2><p>Your heroes are saved online, so you can play on any device.</p><button type="button" class="btn" data-net="guest">Play as a guest</button>${G}<div class="or">or use your email</div>${fields(0)}<button class="btn quiet">Sign in</button><button type="button" class="ln" data-net="new">Create an account</button>`,
  new:()=>`<h2>Create an account</h2>${fields(1)}<p>At least 8 characters.</p><button class="btn">Create account</button><button type="button" class="ln" data-net="gate">Back</button>`,
  link:()=>`<h2>Keep your heroes</h2><p>You are playing as a guest. Add an email, and you can sign in on any device.</p>${G}${fields(1)}<p>At least 8 characters.</p><button class="btn">Save my account</button><button type="button" class="ln" data-net="close">Not now</button><button type="button" class="ln" data-net="sw">Sign in to another account</button>`,
  sw:()=>`<h2>Leave this guest?</h2><p>The heroes of this guest are lost when you sign in to another account. Add an email first if you want to keep them.</p><button type="button" class="btn quiet" data-net="out">Leave and sign in</button><button type="button" class="ln" data-net="acct">Back</button>`,
  me:()=>`<h2>Your account</h2><p>${esc(user.email||'')}</p><button type="button" class="btn quiet" data-net="out">Sign out</button><button type="button" class="ln" data-net="close">Close</button>`,
  taken:()=>`<h2>Playing somewhere else</h2><p>This hero was opened on another device or in another tab. Only one can play at a time.</p><button type="button" class="btn" data-net="reload">Play here instead</button>`,
  off:()=>`<h2>No connection</h2><p>The game could not reach the server. Check your internet and try again.</p><button type="button" class="btn" data-net="reload">Try again</button>`}[m];
 box.innerHTML=`<form novalidate>${V()}<p class="er" role="alert">${esc(note)}</p></form>`;box.hidden=false}
const err=t=>{const e=box.querySelector('.er');if(e){e.style.color='';e.textContent=t}},good=t=>{err(t);const e=box.querySelector('.er');if(e)e.style.color='#8fce7c'};
const words=e=>{const c=e&&(e.code||''),m=String(e&&e.message||'');
 return c=='invalid_credentials'?'That email and password do not match.':c=='email_exists'||c=='user_already_exists'?'That email already has an account. Sign in with it instead.':c=='email_not_confirmed'?'Open the link we sent to your email first, then sign in.':c=='weak_password'?'Choose a longer password, at least 8 characters.':/rate_limit/.test(c)?'Too many tries. Wait a few minutes and try again.':c=='validation_failed'||c=='email_address_invalid'?'Check the email address.':/fetch|network|timeout/i.test(m)?'No connection. Try again.':'That did not work. Try again.'};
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
  if(r.ok){sess=r.sess;mrev=r.mrev;rows[k]={key:k,ts,sess,mrev};kept.net=Date.now()}else if(r.why=='full'){say('You have no room for another hero',4000)}else{stop=true;running=false;sheet('taken')}}
 catch(e){dirty=true}cloudBusy=false};
const flush=async()=>{save();for(let i=0;i<20&&(dirty||cloudBusy);i++){await push();if(dirty||cloudBusy)await new Promise(r=>setTimeout(r,150))}};
start=async function(c,first,nm,face){if(!on)return old.start(c,first,nm,face);stop=false;const have=filePos==null&&slots[c];sess=null;mrev=0;
 if(have&&rows[c]){let r;try{r=await timeout(rpc('open_hero',{p_key:c}),12000)}catch(e){sheet('off');return}if(!r.ok){delete slots[c];delete rows[c];forget(c);fileCards();return}
  if(r.ts!=rows[c].ts||r.mrev!=rows[c].mrev){const s=clean(r.save);if(s){s.key=c;s.pos=slots[c].pos;slots[c]=s}}sess=r.sess;mrev=r.mrev}
 await old.start(c,first,nm,face);if(on&&P)push()};
const when=()=>kept.net?`Saved online ${Date.now()-kept.net<2500?'just now':Math.round((Date.now()-kept.net)/1000)+' seconds ago'}.`:'Not saved online yet.';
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
