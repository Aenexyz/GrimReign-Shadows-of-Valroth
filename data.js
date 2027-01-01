"use strict";
// ===================== CONTENT: everything here is safe to edit =====================
const ICONS=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,64,65,68,69,70,71,88,96,97,98,99,100,101,102,103,104,105,106,107,109,110,111,112,113,114,115,117,118,119,120,121,122,123,129,130,131,132,136,137,138,139,140,144,145,146,147,148,152,153,154,155,156,160,161,162,163,164,224,225,226,901,902,903,910,911,920,921,922,923,924,925,926,927,928,929,919,930,931,932,933,934,935,936,937,938,939,198,199,200,201,202,203,204,205,206,207,212,213,214,215,950,951];
const pct2=v=>String(Math.round(v*10)/10);
const ids=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+(a+i));
const pc=v=>Math.round(v*100)+'%';

// ---------- monsters: hp and dmg are multipliers on the floor's base numbers ----------
const FOES={
 goblin:{n:'Goblin',hp:.8,dmg:.85,sp:2.3,snd:'goblin'},horn_goblin:{n:'Horned goblin',hp:1.1,dmg:1,sp:2.1,snd:'goblin'},antlion_small:{n:'Antling',hp:.7,dmg:.8,sp:2.6,snd:'antlion'},
 zombie:{n:'Risen',hp:1.15,dmg:1,sp:1.3,snd:'z'},grave_fiend:{n:'Grave fiend',hp:1.3,dmg:1.1,sp:1.6,snd:'z'},cursed_grave:{n:'Cursed grave',hp:1.1,dmg:.8,sp:0,snd:'grave',shot:'plasmaball',a:'cast'},
 antlion:{n:'Antlion',hp:1.25,dmg:1.1,sp:1.9,snd:'antlion'},venom_antlion:{n:'Venom antling',hp:.75,dmg:.95,sp:2.7,snd:'antlion',sc:1.15},
 ice_ant:{n:'Ice antlion',hp:1.2,dmg:1.05,sp:2,snd:'antlion'},frozen_zombie:{n:'Frozen dead',hp:1.35,dmg:1.05,sp:1.3,snd:'z'},skeleton_mage_ice:{n:'Frost mage',hp:.85,dmg:.9,sp:1.7,snd:'sk',shot:'icicle',a:'cast'},frost_fiend:{n:'Frost fiend',hp:1.05,dmg:1.1,sp:2.3,snd:'goblin'},
 skeleton:{n:'Skeleton',hp:1.05,dmg:1,sp:2.1,snd:'sk'},skeleton_archer:{n:'Skeleton archer',hp:.8,dmg:.85,sp:1.9,snd:'sk',shot:'arrows',a:'shoot'},bone_knight:{n:'Bone knight',hp:1.6,dmg:1.2,sp:1.9,snd:'sk'},
 fire_ant:{n:'Fire antlion',hp:1.15,dmg:1.1,sp:2.2,snd:'antlion'},cinder_imp:{n:'Cinder imp',hp:.8,dmg:1,sp:2.7,snd:'goblin',sc:1.2},skeleton_mage_fire:{n:'Ember mage',hp:.85,dmg:.95,sp:1.7,snd:'sk',shot:'fireball',a:'cast'},
 plague_zombie:{n:'Plague dead',hp:1.4,dmg:1.05,sp:1.5,snd:'z'},spore_ant:{n:'Spore wing',hp:1.1,dmg:1.1,sp:2.3,snd:'antlion'},blight_brute:{n:'Blight brute',hp:1.5,dmg:1.25,sp:1.9,snd:'goblin',sc:1.3},
 skeleton_mage:{n:'Vault mage',hp:.9,dmg:.95,sp:1.7,snd:'sk',shot:'fireball',a:'cast'},zombie_ghost:{n:'Pale shade',hp:1,dmg:1.05,sp:2.2,snd:'z'},gargoyle:{n:'Gargoyle',hp:1.6,dmg:1.2,sp:2.1,snd:'goblin',sc:1.35},
 hobgoblin:{n:'Hobgoblin',hp:1.2,dmg:1.1,sp:2.1,snd:'goblin',sc:1.1},hobgoblin_archer:{n:'Hobgoblin archer',hp:.9,dmg:.9,sp:1.9,snd:'goblin',shot:'arrows',a:'shoot',sc:1.1},horned_brute:{n:'Horned brute',hp:1.7,dmg:1.3,sp:2.2,snd:'goblin',sc:1.4},
 death_knight:{n:'Death knight',hp:1.3,dmg:1.15,sp:2.4,snd:'sk'},dark_mage:{n:'Dark mage',hp:.55,dmg:.9,sp:1.7,snd:'sk',a:'cast'},abyss_knight:{n:'Abyss knight',hp:1.5,dmg:1.2,sp:2.2,snd:'sk'},void_imp:{n:'Void imp',hp:.9,dmg:1.1,sp:2.9,snd:'goblin',sc:1.25},abyss_caller:{n:'Abyss caller',hp:1,dmg:1,sp:1.8,snd:'sk',shot:'plasmaball',a:'cast'}};
// ---------- bosses: vol = fan of shots, ring = shots all round, call = summons, rush = charges, slam = ground strikes ----------
const BOSSES=[
 {name:'Grubnak, King of Crumbs',own:'rubble',k:'boss_grubnak',sp:2,sc:2,v:.76,snd:'goblin',vol:'stone',call:'goblin'},
 {name:'The Gravelord',own:'graves',pf:'grave',k:'boss_gravelord',sp:1.7,sc:1.7,v:.94,m:.85,snd:'z',call:'grave_fiend',slam:3},
 {name:'The Burrow Queen',own:'dig',pf:'tox',k:'boss_queen',sp:1.9,sc:1.4,v:1.2,m:.78,snd:'antlion',vol:'spit',call:'antlion_small',fx:'tox'},
 {name:'Rimewing',own:'breath',pf:'ice',k:'wyvern_water',sp:2.1,sc:1.75,v:1.72,snd:'wyvern',vol:'icicle',a:'cast',slam:3,fx:'ice'},
 {name:'The Crypt Warden',own:'guard',pf:'steel',k:'skeleton_knight_boss',sp:1.9,sc:1.5,v:1.08,m:.74,snd:'sk',call:'skeleton',rush:1,slam:3},
 {name:'Cinderwing',own:'rows',pf:'fire',k:'wyvern_fire',sp:2.2,sc:1.75,v:1.06,snd:'wyvern',vol:'fireball',a:'cast',slam:4},
 {name:'Rotmaw',pf:'tox',k:'boss_rotmaw',sp:2.2,sc:1.75,v:1.77,snd:'wyvern',vol:'spit',a:'cast',call:'plague_zombie',slam:4,cloud:1},
 {name:'The Hollow Magus',own:'blink',pf:'arc',k:'skeleton_mage_high_boss',sp:1.7,sc:1.45,v:1.13,m:.78,snd:'sk',vol:'plasmaball',a:'cast',ring:1,slam:5},
 {name:'Asterion, the Minotaur',pf:'quake',k:'minotaur',sp:2.1,sc:1.65,v:1,snd:'minotaur',rush:1,slam:4,fx:'bull',quake:1},
 {name:'Valroth, the Digging King',pf:'abyss',k:'boss_vharoth',sp:2.2,sc:1.4,v:1.24,snd:'minotaur',rush:1,vol:'plasmaball',ring:1,call:'void_imp',slam:6,king:1}];
// the painted effects each boss's own skill needs
// the Crypt Warden's red circles: an ice sword drops out of the dark and bursts where it lands. ISWT: seconds it falls
const ISWT=.56,ISWS=.24,iceSword=z=>z.pf=='steel'&&!z.mine&&z.by&&z.by.b&&z.by.b.own=='guard';
const OWNART={rubble:['quake'],graves:['grave'],dig:['tox'],breath:['ice'],guard:['steel'],rows:['fire'],blink:['arc'],split:['quake'],brood:['tox'],wail:['grave'],whirl:['steel'],leap:['fire'],icering:['ice'],stoneskin:['quake'],embers:['fire'],sting:['tox'],step:['abyss']};
// ---------- raw materials: name and place in art/mats.webp; then where they turn up, and how often ----------
const RAW={wo:['Wood',3],hi:['Raw hide',4],cu:['Copper ore',5],fe:['Iron ore',6],si:['Animal sinew',7],am:['Raw amber',8],sc:['Monster scales',9],bh:['Beast hide',10],my:['Mythril ore',11],di:['Dark iron',12],co:['Monster core',13],ch:['Chitin carapace',14],ob:['Obsidian shard',15],ci:['Cold iron',16],ru:['Runestone',17]};
// which floors carry them: [floors 1 to 9 of the area, added from the 4th floor on]. boss floors have none. any monster there can drop them
// monster cores fall from everything on every floor: [normal, mini boss, boss]
const COREDROP=[.03,.05,.1];
// how enhancing goes: the chance of each step, and what one try costs
const ENH=[.8,.6,.4,.3,.25,.2,.17,.14,.12,.1,.08,.07,.06,.05,.04],enhGold=u=>[200,300,450,650,900,1200,1600,2100,2700,3400,4300,5400,6700,8200,10000][u];
const RAWFLOOR=[[['wo','cu','si'],['hi']],[['fe','hi','si'],['bh']],[['am','si','ch'],['sc']],[['hi','ci'],['bh','ru']],[['wo','si'],['di']],[['am','ch','ob'],['ru']],[['si','sc'],['bh']],[['my','ru'],['ob']],[['wo','cu','si','di'],['bh','sc']],[['my','di','ob'],['ru']]],
 RAWRATE={wo:.04,hi:.04,cu:.04,fe:.04,ch:.04,ci:.04,si:.03,am:.03,sc:.03,bh:.03,ob:.03,ru:.03,di:.025,my:.015},
 rawsAt=f=>{const L=RAWFLOOR[(f-1)/10|0],n=f%10;return!L||!n?[]:n<4?L[0]:L[0].concat(L[1])},
 rawSpans=(k,t)=>{const q=[];for(let f=t==null?1:t*10+1;f<(t==null?101:t*10+10);f++)if(rawsAt(f).includes(k)){const l=q[q.length-1];if(l&&f==l[1]+1)l[1]=f;else q.push([f,f])}return q.map(a=>a.join('–'))};
// what Harl smelts: two pieces of the first for all of the rest. each metal is made from the one before it, and none of it costs gold
const SMELTN=2,SMELT=[[0],['cu',0,10],['fe','cu'],[2,'fe'],['ci',2],[4,'ci'],['di',4],['ob','di'],['my','ob'],[9,'my']].map(([k,from,q=5])=>[k,[['s',5],...(from==null?[]:[[from,q]])]]);
// what armor costs, the same for every class: [the area's own material, metal scrap], and then one more material found in that same area
const ARMORCOST={head:[6,3],chest:[12,6],hands:[5,3],legs:[8,4],feet:[6,3]},ARMORX=['head','chest','hands','legs','feet'],
 ARMOREXTRA=['cu2 hi4 si2 cu3 hi2','fe2 bh4 hi2 fe3 si2','am2 ch4 si2 sc3 ch2','ru2 ci4 hi2 ci3 bh2','di2 di4 si2 si3 wo2','ru2 ob4 am2 ob3 ch2','co2 sc4 si2 sc3 bh2','ru2 my4 ru2 ob3 co2','di2 sc4 bh2 di3 bh2','co2 my4 ru2 di3 ob2'].map(r=>r.split(' ').map(q=>[q.slice(0,2),+q.slice(2)]));
// ---------- recipes ----------
// every class has three weapons and three versions of each armor piece in every area. armor costs the same for all classes.
// version 1 is the plain one, 2 the class's own better make and takes a trophy of any mini boss, 3 takes something from the area's boss
const ARMORX2=['si2 cu3 cu2 hi2 wo2','hi2 fe3 si2 si2 bh2','ch2 sc3 am2 si2 am2','ci2 ru2 bh2 bh2 ci2','si2 wo3 wo2 di2 si2','am2 ch3 ob2 am2 ob2','bh2 co2 sc2 bh2 si2','my2 ru3 ob2 co2 ru2','sc2 di3 si2 sc2 si2','ru2 di3 ob2 co2 di2'].map(r=>r.split(' ').map(q=>[q.slice(0,2),+q.slice(2)])),
 // the other materials of the three weapons, area by area; some come from earlier floors
 WEPX=Object.fromEntries(Object.entries({
  steel:['cu3|wo3|cu3 hi2','fe3|si3|fe3 bh2','ch3|fe3|ch3 sc2','ci3|hi3|ci3 ru2','wo3|ci3|di3 si2','ob3|ch3|ob3 ru2','sc3|di3|sc3 co2','ob3|my2|my3 ru2','di3|sc3|di3 bh2','ob3|my3|my3 co2'],
  wood:['wo3|si3|wo3 hi2','si3|hi3|wo3 bh2','si3|am3|ch3 sc2','hi3|ci3|wo3 ru2','wo3|si3|wo3 di2','am3|wo3|ch3 ru2','si3|sc3|sc3 bh2','wo3|ru3|ru2 my2','wo3|si3|wo3 di2','ob3|ru3|ob3 my2'],
  magic:['wo3|cu3|wo3 hi2','wo3|fe3|wo3 bh2','am3|ch3|am3 sc2','wo3|am3|ru3 ci2','wo3|am3|ru2 di2','am3|ob3|am3 ru2','co2|am3|co3 bh2','ru3|ob3|ru3 my2','wo3|ru3|ru2 co2','ru3|ob3|co3 my2']}).map(([k,L])=>[k,L.map(r=>r.split('|').map(w=>w.split(' ').map(q=>[q.slice(0,2),+q.slice(2)])))])),
 WEPKIND={ranger:'wood',sorcerer:'magic',gravecaller:'magic'},FORGEW={sorcerer:['wand','rod','greatstaff'],gravecaller:['wand','staff','greatstaff']},forgeW=c=>FORGEW[c]||CLASSES[c].wep,
 ARMV=[1,1.08,1.18],
 // what each class calls its armor
 PIECE={knight:{head:'greathelm',chest:'plate',hands:'gauntlets',legs:'greaves',feet:'sabatons',w:'bulwark'},warrior:{head:'warhelm',chest:'harness',hands:'fists',legs:'legguards',feet:'warboots',w:'berserker'},assassin:{head:'cowl',chest:'vest',hands:'grips',legs:'leggings',feet:'softboots',w:'shadow'},ranger:{head:'hood',chest:'jerkin',hands:'bracers',legs:'breeches',feet:'boots',w:'hunter'},sorcerer:{head:'cap',chest:'robe',hands:'gloves',legs:'skirt',feet:'slippers',w:'arcane'},gravecaller:{head:'veil',chest:'vestments',hands:'wraps',legs:'shroud',feet:'treads',w:'dread'}},
 BOSSOF=['Grubnak’s','Gravelord’s','Burrow Queen’s','Rimewing’s','Crypt Warden’s','Cinderwing’s','Rotmaw’s','Magus’s','Asterion’s','Valroth’s'],
 // rings and amulets: the first extra material, and the one version 2 adds. the same for every class
 ACCX={ring:['cu2 si2','fe2 si2','am2 ch2','ci2 ru2','di2 si2','ob2 am2','co2 sc2','my2 ru2','di2 cu2','ob2 ru2'],amulet:['si2 wo2','hi2 bh2','sc2 am2','ru2 ci2','wo2 di2','am2 ru2','sc2 co2','ru2 co2','bh2 sc2','co2 my2']},ACCN={ring:['ring','lucky ring','signet'],amulet:['amulet','hero’s amulet','pendant']},
 hasV=s=>!!(ARMORCOST[s]||ACCX[s]),
 // the materials besides the area's own and scrap
 extras=(c,s,b,t,v)=>{const i=ARMORX.indexOf(s);if(s=='main'){const w=Math.max(0,forgeW(c).indexOf(b)),X=WEPX[WEPKIND[c]||'steel'][t][w];return w==2?[...X,['t'+t,1]]:X}const as=isMag({b})?{book:'amulet',orb:'ring'}[b]:s,Q=ACCX[as]&&ACCX[as][t].split(' ').map(q=>[q.slice(0,2),+q.slice(2)]);if(i<0&&!Q)return[];const[k,n]=Q?Q[0]:ARMOREXTRA[t][i];return!v?[[k,n]]:v==1?[[k,Math.ceil(n*1.5)],Q?Q[1]:ARMORX2[t][i],...(isMag({b})?[]:[['u'+t,1]])]:[[k,n*2],['t'+t,1]]};
// recipes open one by one: the floor of each area on which Bram learns the piece, or later if a material turns up later. version 3 opens when the boss is beaten
// the third weapon and every version 3 are made with the boss's own material
const needsBoss=(c,s,b,v)=>v==2||s=='main'&&forgeW(c).indexOf(b)==2;
const LEARN={book:3,orb:5,hands:2,off:3,head:4,feet:4,legs:5,chest:6,ring:7,amulet:8},rawFirst=k=>k=='co'?1:+rawSpans(k)[0].split('–')[0],
 recipeAt=(c,s,b,t,v)=>{if(v==2)return t*10+10;let f=t*10+(s=='main'?[1,3,5][Math.max(0,forgeW(c).indexOf(b))]:v&&LEARN[s]>6?9:(LEARN[b]||LEARN[s])+(v?3:0));const X=extras(c,s,b,t,v);while(f%10&&f%10<9&&!X.every(([k])=>k=='co'||isTro(k)||(s=='main'?rawFirst(k)<=f:rawsAt(f).includes(k))))f++;return f},
 knows=(p,s,b,t,v)=>v==2?p.won.includes(t):p.deep>=recipeAt(p.cls,s,b,t,v);
// drawn icons: art/gear_<class>_<area>.webp, 5 across and 4 down: three weapons, shield, then helm, armor, gloves, greaves and boots in three versions each. gear_all_<area> holds the three rings and three amulets
// the areas that have their own pictures for gear and for their material
const NOPIC={}, // pictures still to be drawn: class + area -> cells
 GEARART={knight:[0,1,2,3,4,5,6,7,8,9],warrior:[0,1,2,3,4,5,6,7,8,9],assassin:[0,1,2,3,4,5,6,7,8,9],ranger:[0,1,2,3,4,5,6,7,8,9],sorcerer:[0,1,2,3,4,5,6,7,8,9],gravecaller:[0,1,2,3,4,5,6,7,8,9],all:[0,1,2,3,4,5,6,7,8,9],mag:[0,1,2,3,4,5,6,7,8,9]},// the plain pair a Gravecaller starts with
 // whose gear it is: armor and the magic weapons carry the class they were made for in it.c. Armor also fits the partner class, weapons do not
PAIR={knight:'warrior',warrior:'knight',ranger:'assassin',assassin:'ranger',sorcerer:'gravecaller',gravecaller:'sorcerer'},tagOf=(it,c)=>ARMORX.includes(it.s)||it.s=='main'&&['wand','rod','staff','greatstaff'].includes(it.b)&&CLASSES[c].arm=='mage'?c:0,
 sandals=(it,c)=>(it.c||c)=='gravecaller'&&it.s=='feet'&&!it.t&&!it.v&&!it.q&&it.l==1,
 gearPic=(it,c)=>{if(isEgo(it))return['gear_ego2',0];c=it.c||c;if(sandals(it,c))return null;if(isMag(it))return['gear_mag_'+it.t,(it.b=='orb'?3:0)+(it.v||0)];if(isLuck(it))return['gear_luck',0];if(isDoran(it))return['gear_doran',0];if(ACCX[it.s])return GEARART.all.includes(it.t)?['gear_all_'+it.t,(it.s=='amulet'?3:0)+(it.v||0)]:null;if(c=='gravecaller'&&it.b=='rod')c='sorcerer';else if(c=='sorcerer'&&it.b=='staff')c='gravecaller';if(!(GEARART[c]||[]).includes(it.t)||it.s=='back')return null;const i=ARMORX.indexOf(it.s),n=it.s=='main'?forgeW(c).indexOf(it.b):it.s=='off'?3:i<0?-1:4+i*3+(it.v||0);return n<0||(NOPIC[c+it.t]||[]).includes(n)?null:['gear_'+c+'_'+it.t,n]};
// ---------- mini bosses: one of these, at random, on floors 5, 15, 25 ... and every so often on an expedition ----------
const MINIS=[
 {name:'Gorrak Splitjaw',own:'split',k:'horned_brute',sp:2.2,sc:2.07,v:1.15,snd:'goblin',rush:1},{name:'Mother Husk',own:'brood',k:'plague_zombie',sp:1.7,sc:1.79,v:1.15,snd:'z',vol:'spit'},
 {name:'The Pale Widow',own:'wail',k:'zombie_ghost',sp:2.1,sc:1.79,v:1.15,snd:'z',vol:'plasmaball'},{name:'Captain Rusk',own:'whirl',k:'bone_knight',sp:2.1,sc:1.68,v:1.15,snd:'sk',rush:1},
 {name:'Cindertooth',own:'leap',k:'cinder_imp',sp:2.4,sc:2.24,v:1.15,snd:'goblin',vol:'fireball'},{name:'Frostmaw',own:'icering',k:'frost_fiend',sp:2.3,sc:1.96,v:1.15,snd:'goblin',vol:'icicle'},
 {name:'The Grinning Idol',own:'stoneskin',k:'gargoyle',sp:2.1,sc:2.02,v:1.15,snd:'goblin',rush:1},{name:'The Ashen Choir',own:'embers',k:'skeleton_mage_fire',sp:1.8,sc:1.68,v:1.15,snd:'sk',vol:'fireball',a:'cast'},
 {name:'Venomspine',own:'sting',k:'venom_antlion',sp:2.5,sc:2.13,v:1.15,snd:'antlion',vol:'spit'},{name:'Sir Morrow the Hollow',own:'step',k:'abyss_knight',sp:2.2,sc:1.68,v:1.15,snd:'sk',rush:1}].map(b=>({...b,mini:1,h:.42,m:.86}));
// what each boss (t0 to t9, named in THEMES) and each mini boss (u0 to u9) leaves behind, and how often. pictures: art/troph.webp
const MINITRO=['Splitjaw’s tusk','Mother Husk’s spore sac','Pale Widow’s silk','Rusk’s insignia','Cindertooth’s horn','Frostmaw’s ice fang','Grinning Idol’s stone eye','Ashen Choir’s ember cinder','Venomspine’s barb','Sir Morrow’s abyss shard'],TRODROP={boss:.5,mini:.25,trip:1},
 isTro=k=>/^(u\d|t\d[1-4]?)$/.test(k),
 // what a boss leaves has a rarity: t3 is Common, t31 Uncommon up to t34 Legendary. What Bram makes with it takes over that rarity, one time in five a better one
 TROODDS=[.7,.15,.07,.05,.03],TROUP=.2,troQ=k=>k[0]=='t'?+k[2]||0:0,troLuck=()=>{let r=Math.random(),q=0;while(q<4&&(r-=TROODDS[q])>=0)q++;return q},troMake=q=>Math.min(4,q+(Math.random()<TROUP?1:0)),
 troName=k=>k[0]=='u'?MINITRO[k[1]]:RAR[troQ(k)][0]+' '+THEMES[k[1]].tro,troAt=k=>+k[1]+(k[0]=='u'?10:0),troFrom=k=>(k[0]=='u'?MINIS:BOSSES)[k[1]].name,
 troOf=b=>b.mini?'u'+MINIS.findIndex(q=>q.name==b.name):'t'+BOSSES.findIndex(q=>q.name==b.name)+(troLuck()||'');
// gear from bosses. odds: Common, Uncommon, Rare, Epic, Legendary. n: how many pieces, or the chance of one on an expedition
// treasure chests: from which floor, the chance that a floor has one, and the rarity of the piece inside
const CHESTS=[[50,.30,[.30,.25,.25,.10,.10]],[1,.10,[.50,.30,.10,.08,.02]]],chestRow=f=>CHESTS.find(c=>f>=c[0]);
const GEARDROP={mini:{n:1,q:[0,.5,.33,.14,.03]},boss:{n:2,q:[0,.15,.45,.3,.1]},tripMini:{n:.35,q:[.45,.35,.15,.045,.005]},tripBoss:{n:.7,q:[.2,.4,.28,.1,.02]}};
// ---------- ten floor themes, ten floors each ----------
const THEMES=[
 {name:'Goblin Cellars',adj:'Cellar',mat:'Goblin iron',tro:'Grubnak’s jaw',c:'#9a9a9a',amb:[74,66,62],lamp:'d151',mus:'wild',fl:ids('d',16,47),wall:['r223','r224','r225','r226'],prop:['g96','g98','g100','d128','d129','r285'],decor:['d176','d177','d178','d179'],foes:['goblin','antlion_small','horn_goblin']},
 {name:'Old Catacombs',adj:'Gravebone',mat:'Grave bone',tro:'Gravelord’s rib',c:'#cec4aa',amb:[56,58,78],lamp:'d151',mus:'wild',fl:ids('d',16,47),wall:['r223','r227','r228','r226'],prop:['g140','g141','g142','g143','d128','r291'],decor:['d176','d177','d178','d179','d180','d181'],foes:['zombie','cursed_grave','grave_fiend']},
 {name:'The Hive',adj:'Chitin',mat:'Chitin plate',tro:'Burrow Queen’s mandible',c:'#a0623a',amb:[90,70,54],lamp:'d151',mus:'cave',fl:ids('c',16,31),alt:ids('c',48,55),wall:['c145','c146','c147','c144','c153'],prop:['c132','c133','c151','c152','c153','c145'],decor:['c134','c150','d179'],foes:['antlion_small','antlion','venom_antlion']},
 {name:'Frozen Halls',adj:'Frost',mat:'Frost shard',tro:'Rimewing’s claw',c:'#82c8f0',amb:[60,76,112],lamp:'d151',mus:'cave',fl:ids('s',16,31),alt:['s574','s576','s578','s580'],wall:['s554','s555','s556','s557'],prop:['s552','s558','s559','s532','s533'],decor:['s124','s125','s126','s127'],foes:['frozen_zombie','ice_ant','frost_fiend','skeleton_mage_ice']},
 {name:'Hall of Lanterns',adj:'Warden',mat:'Warden steel',tro:'Warden’s shackle',c:'#96a8c4',amb:[62,66,80],lamp:'d151',mus:'wild',fl:ids('r',153,166),wall:['r229','r230','r231','r232','r233','r234'],prop:['r241','r243','r245','r246','r274','r278'],decor:['d176','d180','r187','r189'],foes:['skeleton','skeleton_archer','bone_knight']},
 {name:'Ember Forge',adj:'Ember',mat:'Ember core',tro:'Cinderwing’s feather',c:'#f56e24',amb:[104,60,44],lamp:'g102',mus:'cave',fl:ids('r',104,119),wall:['c153','c145','c147','c146'],prop:['c151','c152','c145','c128','c130'],decor:['c150','d176','d179'],foes:['fire_ant','cinder_imp','skeleton_mage_fire']},
 {name:'Blight Garden',adj:'Blight',mat:'Blight sap',tro:'Rotmaw’s bile tooth',c:'#80b234',amb:[66,86,56],lamp:'d151',mus:'deep',fl:ids('g',16,31),wall:['g244','g245','g246','g247','g248','g250'],prop:['g128','g130','g136','g244','g246','g98'],decor:['g112','g114','g118','g120','g122','g124','g126'],foes:['plague_zombie','spore_ant','blight_brute']},
 {name:'Rune Vault',adj:'Rune',mat:'Rune dust',tro:'Magus’s void focus',c:'#6878f0',amb:[60,66,100],lamp:'d151',mus:'magic',fl:[...ids('r',24,31),'r38','r40','r42'],alt:['r74','r75','r76'],wall:['r229','r230','r232','r234'],prop:['r152','r185','r186','r242','r244','r293'],decor:['r188','r192','r312','r316'],foes:['zombie_ghost','skeleton_mage','gargoyle']},
 {name:'The Labyrinth',adj:'Horn',mat:'Bull horn',tro:'Asterion’s horn',c:'#c4a070',amb:[88,74,62],lamp:'d151',mus:'deep',fl:ids('r',153,166),wall:['r223','r226','r228','r225'],prop:['r152','r185','r242','r274','d128'],decor:['d178','d180','r188','r192'],foes:['hobgoblin','hobgoblin_archer','horned_brute']},
 {name:'The Abyss',adj:'Abyss',mat:'Abyss glass',tro:'Valroth’s digging claw',c:'#8440b0',amb:[70,46,88],lamp:'d151',mus:'magic',fl:ids('d',16,47),alt:['r74','r75','r76'],wall:['r229','r231','r233','r234'],prop:['r241','r245','r246','r186','d129'],decor:['d176','d177','d180','d181'],foes:['void_imp','abyss_knight','abyss_caller']}];
const themeOf=f=>Math.min(9,(f-1)/10|0);

// ---------- weapons and armor. look = art per crafting tier ----------
const rep=(...a)=>a.flatMap(([l,n])=>Array(n).fill(l));
const WEAPONS={
 sword:{n:'Sword',cls:'knight',note:'Balanced',m:1,as:1,look:rep(['shortsword',3],['longsword',3],['greatsword',2],['zweihander',2])},
 axe:{n:'Axe',cls:'knight',note:'+6% critical chance',m:1.02,as:.95,crit:.06,look:rep(['hand_axe',3],['infantry_axe',3],['battle_axe',4])},
 hammer:{n:'Hammer',cls:'knight',note:'Slow and heavy',m:1.38,as:.74,look:rep(['smith_hammer',2],['mace',3],['war_hammer',2],['maul',3])},
 shortbow:{n:'Shortbow',cls:'ranger',note:'Fast',m:.8,as:1.28,rng:{a:'shoot',fx:'arrows',sp:12,s:'shoot',off:1},look:rep(['shortbow',10])},
 longbow:{n:'Longbow',cls:'ranger',note:'Balanced',m:1,as:1,rng:{a:'shoot',fx:'arrows',sp:14,s:'shoot',off:1},look:rep(['longbow',10])},
 greatbow:{n:'Greatbow',cls:'ranger',note:'Slow, hits hard',m:1.3,as:.74,rng:{a:'shoot',fx:'arrows',sp:16,s:'shoot',off:1},look:rep(['greatbow',10])},
 wand:{n:'Wand',cls:'mage',note:'Fast ice bolts',m:.82,as:1.24,rng:{a:'swing',fx:'icicle',k:.62,sp:10,s:'ice'},look:rep(['wand',10])},
 rod:{n:'Rod',cls:'mage',note:'Fireballs',m:.88,as:.95,rng:{a:'swing',fx:'fireball',k:.75,sp:9,s:'fireball'},look:rep(['rod',10])},
 staff:{n:'Staff',cls:'mage',note:'Balanced venom bolts',m:1.03,as:1,rng:{a:'swing',fx:'spit',k:.7,sp:10,s:'shock'},look:rep(['staff',10])},
 greatstaff:{n:'Greatstaff',cls:'mage',note:'Slow, hits hard',m:1.22,as:.74,rng:{a:'swing',fx:'plasmaball',k:.7,sp:9,s:'shock'},look:rep(['greatstaff',10])},
 // blades: one hand each, right or left. with one in each hand every swing lands twice. bl: row in art/blades.webp, len: metres. two-handed swords: long reach, wide arc
 twin:{n:'Shortsword',cls:'assassin',note:'1.5 attacks a second',m:.98,as:.69,bl:0,len:.58,look:rep(['shortsword',10])},
 fangs:{n:'Venom dagger',cls:'assassin',note:'1.8 attacks a second, poisons',m:.89,as:.828,poison:.08,bl:1,len:.47,look:rep(['as_venom',10])},
 reds:{n:'Bloodletter',cls:'assassin',note:'2 attacks a second, +4% critical chance',m:1.02,as:.92,crit:.04,bl:2,len:.52,look:rep(['as_blood',10])},
 belz:{n:'Ego dagger',cls:'assassin',note:'',m:1.285,as:.92,bl:3,len:.56,ego:1,look:rep(['as_blood',10])},
 gsword:{n:'Greatsword',cls:'warrior',note:'Two hands, long reach. Cleaves for 10% of your damage',clv:.1,m:1.42,as:.78,reach:2.35,look:rep(['zweihander',1],['greatsword',9])},
 zwei:{n:'Zweihander',cls:'warrior',note:'Very slow, hits the hardest. Cleaves for 20% of your damage',clv:.2,m:1.8,as:.6,reach:2.55,look:rep(['zweihander',10])},
 claymore:{n:'Black claymore',cls:'warrior',note:'Heals 2% of damage dealt. Cleaves for 30% of your damage',clv:.3,m:1.3,as:.8,ls:.02,reach:2.35,look:rep(['wa_black',10])}};
// the Gravecaller's wand is a bone wand: shadow instead of ice
const BONEWAND={...WEAPONS.wand,n:'Bone wand',note:'Fast shadow bolts',rng:{a:'swing',fx:'shadow',k:1,sp:8.5,s:'shadow'}};
// one hand: the second weapon slot stays free for a shield, and later for a book or an orb
const ONEHAND=['sword','axe','hammer','wand','rod','twin','fangs','reds','belz'],isBlade=it=>!!it&&it.s=='main'&&!!WEAPONS[it.b]&&WEAPONS[it.b].bl!=null,both=it=>!!it&&!ONEHAND.includes(it.b);
// books and orbs: the second hand of the Gravecaller and the Sorcerer, next to a wand or a rod. No armor and no gem slots, only one or two of four stats, stronger with rarity and version
const isMag=it=>it.b=='book'||it.b=='orb',MAGST=['mdmg','cdr','mp','reg'],MAGQ=[1,1.35,1.5,2,2.6],MAGV=[1,1.15,1.3],MAGK={mp:1.4,reg:1.4},MAGSURE={book:'cdr',orb:'mdmg'},magLines=q=>q<2?1:2,
 MAGN={book:['spellbook','grimoire','tome'],orb:['orb','seer’s orb','soul orb']};
const wepOf=(b,c)=>b=='wand'&&c=='gravecaller'?BONEWAND:WEAPONS[b];
const SLOTS={head:'Head',chest:'Chest',hands:'Hands',main:'Weapon',legs:'Legs',feet:'Feet',off:'Shield',amulet:'Amulet',ring:'Ring'};
const ARMW={head:.8,chest:1.4,hands:.6,legs:1,feet:.6,off:1.3};
const PARTS=(set,h,c,g,l,b)=>({head:set+'_'+h,chest:set+'_'+c,hands:set+'_'+g,legs:set+'_'+l,feet:set+'_'+b});
const LEATHER=PARTS('leather','hood','chest','gloves','pants','boots'),CHAIN=PARTS('chain','coif','cuirass','gloves','greaves','boots'),PLATE=PARTS('plate','helm','cuirass','gauntlets','greaves','boots'),MAGE=PARTS('mage','hood','vest','sleeves','skirt','boots'),CLOTH={...PARTS('cloth','','shirt','gloves','pants','sandals'),head:'leather_hood'};
const ARMOR={knight:rep([LEATHER,2],[CHAIN,3],[PLATE,5]),ranger:rep([CLOTH,2],[LEATHER,5],[CHAIN,3]),mage:rep([CLOTH,2],[MAGE,8])};
const PRE=(p,o)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,p+v]));
ARMOR.assassin=rep([{...PRE('as_',CLOTH),hands:'cloth_gloves',feet:'cloth_sandals'},2],[PRE('as_',LEATHER),8]);
ARMOR.warrior=rep([{...CLOTH,head:'leather_hood',chest:'wa_cloth_shirt',feet:'leather_boots',hands:'leather_gloves'},1],[PRE('wa_',CHAIN),4],[PRE('wa_',PLATE),5]);
// recolored art keeps the frames of the sheet it came from
const SAMEAS={as_:['leather_hood','leather_chest','leather_gloves','leather_pants','leather_boots','cloth_shirt','cloth_pants'],wa_:['chain_coif','chain_cuirass','chain_gloves','chain_greaves','chain_boots','plate_helm','plate_cuirass','plate_gauntlets','plate_greaves','plate_boots','cloth_shirt']};
const SHIELD=rep(['buckler',2],['iron_buckler',3],['shield',2],['kite_shield',3]);
const LOOKI={dagger:96,shortsword:97,longsword:98,greatsword:99,zweihander:100,smith_hammer:101,war_hammer:102,maul:103,wand:104,rod:105,staff:106,greatstaff:107,club:109,reinforced_club:110,mace:111,slingshot:112,shortbow:113,longbow:114,greatbow:115,hand_axe:117,infantry_axe:118,battle_axe:119,buckler:120,iron_buckler:121,kite_shield:122,shield:123,cloth_shirt:129,cloth_gloves:130,cloth_pants:131,cloth_sandals:132,mage_hood:136,mage_vest:137,mage_sleeves:138,mage_skirt:139,mage_boots:140,leather_hood:144,leather_chest:145,leather_gloves:146,leather_pants:147,leather_boots:148,chain_coif:152,chain_cuirass:153,chain_gloves:154,chain_greaves:155,chain_boots:156,plate_helm:160,plate_cuirass:161,plate_gauntlets:162,plate_greaves:163,plate_boots:164,angel_wings:901,raven_wings:902,demon_wings:903};
for(const p in SAMEAS)for(const n of SAMEAS[p])LOOKI[p+n]=LOOKI[n];LOOKI.as_venom=LOOKI.as_blood=LOOKI.shortsword;LOOKI.wa_black=LOOKI.greatsword;
const WINGS={angel_wings:['Angel wings',.12],raven_wings:['Raven wings',.18],demon_wings:['Demon wings',.25]};
// rarity: name, colour, strength of the piece itself. A piece has one stat more for every step up.
// Belzebub: Glutton's Shiv, the ego dagger. it.ek: the monsters killed with it worn, which make its level (need(n): all the kills up to level n). it sleeps until the first 100. m in WEAPONS: a boss dagger, middle of the five rarities. its own name keeps it off the market, out of gifts and out of ranked loot
const EGO={n:'Belzebub: Glutton’s Shiv',say:'It speaks one word, and the word is more.',need:n=>Math.round(2*n**1.5)*50,
 lv(it){let n=0;while(n<100&&(it.ek||0)>=EGO.need(n+1))n++;return n},at:(n,a,b)=>n?a+(b-a)*(n-1)/99:0,
 as:n=>EGO.at(n,.01,.5),ls:n=>EGO.at(n,.05,.3),crit:n=>EGO.at(n,.005,.15),hits:n=>Math.round(EGO.at(n,30,20)),bite:n=>EGO.at(n,1,5),eat:.3},
 isEgo=it=>!!it&&it.s=='main'&&it.b=='belz',egoMk=(ek=0,so)=>({b:'belz',s:'main',t:0,l:1,q:4,u:0,st:[],so:so||[null,null],name:EGO.n,ek});
const RAR=[['Common','#f4f0e6',1],['Uncommon','#6fd35f',1.1],['Rare','#5c9dff',1.22],['Epic','#bf7bff',1.38],['Legendary','#ff9a3c',1.6]];
// chance to come with sockets, and how many: [chance, fewest, most]
// the most gem slots a found piece can have, and how many Bram will bring a piece up to, one at a time
const MAXSLOT=3,MAXCUT=2;
const SOCK=[[.05,1,1],[.25,1,1],[.3,1,2],[.4,1,3],[.5,2,3]];
// ---------- boss powers: every piece made with a boss's trophy has exactly one, from that boss ----------
// [key, lowest, highest, text]. The rarity picks the part of the span: Common the lowest fifth, Legendary the highest. No span: always the same
// ---------- powers of the second make: the one between the plain piece and the boss piece ----------
// [key, lowest, highest, text, second number from Common to Legendary]. SECNOT: a piece that already has this stat never gets the power
// chests in the store. q: chances for Common to Legendary, second: how often the golden one holds the second make, else boss gear
const BOXES=[{n:'Common chest',art:'c1',c:50,q:[.8,.1,.1,0,0]},{n:'Golden chest',art:'c2',c:250,q:[0,0,.7,.25,.05],second:.75}],
 BSPACKS=[['Small pack',20,1],['Medium pack',110,5],['Big bag',240,10],['Large chest',520,20]];
const SECU=[
 ['s0',1,5,v=>`${v}% more critical chance`],
 ['s1',1,3,(v,w)=>`Restores ${v}% of your life every ${w} seconds`,[20,10]],
 ['s2',3,8,v=>`${v}% more life`],
 ['s3',3,10,v=>`You take ${v}% less magic damage`],
 ['s4',3,10,v=>`Keen Momentum: after every 4th attack the next one has ${v}% more critical chance`],
 ['s5',1,1.5,(v,w)=>`Second Wind: after ${w} seconds without damage, restores ${v}% of your life every second`,[20,10]],
 ['s6',20,40,(v,w)=>`Intimidating Presence: every 4 seconds, a ${v}% chance to scare off enemies within ${w} meters. Not bosses`,[1.5,3]],
 ['s7',20,40,v=>`Deadly Precision: critical hits do ${v}% more damage`],
 ['s8',2,8,v=>`Phantom Reflex: ${v}% more dodge`],
 ['s9',10,30,v=>`Iron Constitution: critical hits do ${v}% less damage to you`],
 ['s10',1,8,v=>`Bloodthirst: heals you for ${v}% of the damage you deal`],
 ['s11',5,20,v=>`Executioner: ${v}% more damage to enemies below 30% life`],
 ['s12',30,70,v=>`Counterattack: a ${v}% chance to strike back when you dodge`],
 ['s13',20,40,v=>`Berserker’s Instinct: ${v}% more damage while your life is below 40%`],
 ['s14',1,2,(v,w)=>`Unyielding: a deadly hit leaves you with 1 life and unharmed for ${v} seconds. Ready again after ${Math.round(w)} seconds without damage`,[105,30]],
 ['s15',5,10,v=>`Predator: ${v}% more critical chance against enemies above 80% life`],
 ['s16',20,50,v=>`Crushing Force: every hit has a 15% chance to break through armor for ${v}% more damage`],
 ['s17',3,8,v=>`Combat Rhythm: 3 attacks in a row give ${v}% attack speed for 4 seconds`],
 ['s18',30,80,v=>`Arcane Surge: every 10th skill does ${v}% more damage`],
 ['s19',10,20,v=>`Thorns: sends ${v}% of melee damage back to the attacker`],
 ['s20',.5,2,v=>`Soul Harvest: killing an enemy restores ${v}% of your life`],
 ['s21',15,40,v=>`Steadfast: stuns and slows on you end ${v}% sooner`],
 ['s22',10,30,v=>`Critical Guard: a critical hit on you gives ${v}% more armor for 5 seconds`],
 ['s23',1,3,v=>`Relentless: every hit in a row on the same enemy does ${v}% more damage, up to 5 times`]],
 SECW=['axe','longbow','rod','staff','fangs','zwei'],SECNOT={s2:'hp',s8:'dodge',s17:'as'},FOECRIT=.05,
 isSec=i=>i.v==1&&(hasV(i.s)||isMag(i))||i.s=='main'&&SECW.includes(i.b),
 secOk=(i,k)=>!(k=='s14'&&i.q<3)&&!(k=='s0'&&i.b=='axe')&&!(SECNOT[k]&&(i.st||[]).some(a=>a[0]==SECNOT[k])),secFit=(i,k)=>isSec(i)&&SECU.some(u=>u[0]==k)&&secOk(i,k),
 secHas=i=>SECU.map(u=>u[0]).filter(k=>secOk(i,k)),newS=i=>{const L=secHas(i);return[L[Math.random()*L.length|0],Math.floor(Math.random()*100)/100]},
 oldS=i=>{let h=7;for(const c of i.s+i.b+JSON.stringify(i.st))h=(h*31+c.charCodeAt(0))>>>0;const L=secHas(i);return[L[h%L.length],(h>>>9)%100/100]};
const UNIQ=[
 [['g0',1,5,v=>`Killing an enemy restores ${v}% of your life`],['g1',15,25,v=>`Killing an elite or a boss restores ${v}% of your life`],['g2',1,5,v=>`After 10 seconds without a fight, heals ${v} life a second`],['g3',10,15,v=>`${v} more armor while your life is full`],['g4',5,10,v=>`You take ${v}% less damage`],['g5',3,8,v=>`Every kill has a ${v}% chance to drop a potion`]],
 [['l0',.5,3,v=>`A deadly hit leaves you with 1 life and unharmed for ${v} seconds. Once every 10 minutes`],['l1',0,0,()=>'Below 20% life you take half damage for 5 seconds. Once a minute'],['l2',0,0,()=>'10% chance to rise again when you fall, with a skeleton at your side for 10 seconds. Once every 10 minutes'],['l3',5,12,v=>`Every kill has a ${v}% chance to raise a skeleton that fights for you for 10 seconds`]],
 [['q0',10,20,v=>`Your hits have a ${v}% chance to poison: the same damage again over 4 seconds`],['q1',8,15,v=>`${v}% chance that a kill hatches a burrowling. It fights for you for 10 seconds`],['q2',15,30,v=>`Losing 15% of your life in one hit hardens your skin: ${v}% less damage for 4 seconds. Once every 15 seconds`],['q3',8,16,v=>`${v}% more damage to poisoned enemies`]],
 [['r0',10,25,v=>`Your hits have a ${v}% chance to slow the enemy for 3 seconds`],['r1',8,16,v=>`${v}% chance to freeze whoever hits you for 1.5 seconds`],['r2',10,20,v=>`${v}% more damage to slowed and frozen enemies`],['r3',80,150,v=>`A slowed or frozen enemy that dies bursts into ice: ${v}% damage within 2.5 meters`]],
 [['w0',5,10,v=>`${v}% chance to block a hit completely`],['w1',4,10,v=>`Every hit has a ${v}% chance to chain the enemy to the ground for 2 seconds`],['w2',8,16,v=>`${v}% less damage while three or more enemies stand around you`],['w3',20,40,v=>`Whoever hits you takes ${v}% of your damage back`]],
 [['c0',10,20,v=>`Your hits have a ${v}% chance to set the enemy on fire: 120% of the hit over 3 seconds`],['c1',8,18,v=>`A kill makes you attack ${v}% faster for 4 seconds`],['c2',6,14,v=>`${v}% chance when you are hit to burst into flames: 150% damage to everything within 3 meters`],['c3',80,160,v=>`Every 6 seconds your next hit explodes: ${v}% damage within 2 meters`]],
 [['m0',12,25,v=>`${v}% chance that a kill leaves a poison cloud for 5 seconds`],['m1',.5,2,v=>`Heals you for ${v}% of the damage you deal`],['m2',8,18,v=>`Every hit has a ${v}% chance to weaken the enemy: 20% less damage for 4 seconds`],['m3',10,25,v=>`Enemies within 3 meters rot: ${v}% of your damage every second`]],
 [['a0',6,14,v=>`${v}% chance that a skill is ready again at once`],['a1',3,8,v=>`Killing an enemy restores ${v}% of your mana`],['a2',8,16,v=>`Skills do ${v}% more damage while your mana is above 70%`],['a3',15,30,v=>`Every skill cast has a ${v}% chance to throw a magic bolt: 150% damage`]],
 [['b0',40,80,v=>`After running for 2 seconds your next hit does ${v}% more damage`],['b1',4,9,v=>`Every hit has a ${v}% chance to stun the enemy for 1 second`],['b2',10,20,v=>`${v}% more damage while your life is below 40%`],['b3',8,15,v=>`You run ${v}% faster`]],
 [['d0',4,15,v=>`Every skill cast has a ${v}% chance to summon a death knight. He fights for you for 10 seconds`],['d1',3,8,v=>`Every 10 seconds you absorb life from all enemies within 3 meters: 150% damage, and ${v}% of your life comes back`],['d2',10,25,v=>`Below 50% life, dark magic heals you for ${v}% of your life over 10 seconds. Once every 2 minutes`],['d3',5,12,v=>`Every hit has a ${v}% chance to add a sword wave: 250% damage to everything in front of you`]]],
 UQ=Object.fromEntries([...UNIQ.flat(),...SECU].map(u=>[u[0],u])),BOSSW=['hammer','greatbow','greatstaff','reds','claymore'],
 uFits=(i,k)=>secFit(i,k)||(i.v==2||i.s=='main'&&BOSSW.includes(i.b))&&UNIQ[i.t|0].some(u=>u[0]==k),
 uVal=it=>{const u=UQ[it.x[0]];const v=u[1]+(u[2]-u[1])*(it.q+it.x[1])/5;return u[2]?u[1]>=10?Math.round(v):Math.round(v*10)/10:1},uVal2=it=>{const w=UQ[it.x[0]][4];return w?Math.round((w[0]+(w[1]-w[0])*(it.q+it.x[1])/5)*10)/10:0},uText=it=>UQ[it.x[0]][3](uVal(it),uVal2(it)),
 newU=t=>[UNIQ[t][Math.random()*UNIQ[t].length|0][0],Math.floor(Math.random()*100)/100],
 // boss gear from before there were powers gets one too, always the same for the same piece
 oldU=(t,st)=>{let h=7;for(const c of JSON.stringify(st))h=(h*31+c.charCodeAt(0))>>>0;return[UNIQ[t][h%UNIQ[t].length][0],(h>>>9)%100/100]};
// ---------- random stats. v(l,r): how much, for a level l piece with a roll r of .75 to 1.25 ----------
const pts=(l,r)=>(2+.35*l)*r;
const STAT={
 str:{n:'Strength',v:pts},dex:{n:'Dexterity',v:pts},int:{n:'Intelligence',v:pts},luck:{n:'Luck',v:pts},
 hp:{n:'life',v:(l,r)=>BAL.life(l)*.045*r},arm:{n:'armor',v:(l,r)=>BAL.armor(l)*.4*r},as:{n:'attack speed',pc:1,v:(l,r)=>(.02+.0003*l)*r},
 dodge:{n:'dodge',pc:1,v:(l,r)=>(.012+.00018*l)*r},mp:{n:'mana',v:(l,r)=>BAL.mana(l)*.07*r},reg:{n:'mana a second',d:1,v:(l,r)=>(.08+.005*l)*r},
 lk:{n:'Luck',v:(l,r)=>r},gf:{n:'gold drop',pc:1,v:(l,r)=>r},dh:{n:'life when below 30% life',v:(l,r)=>r},
 mdmg:{n:'magic damage',pc:1,v:(l,r)=>(.04+.0005*l)*r},cdr:{n:'shorter cooldowns',pc:1,v:(l,r)=>(.02+.0002*l)*r}};
const GEARSTATS=['int','dex','str','hp','arm','as','dodge','mp','reg'],ACCSTATS=['luck','str','dex','int'];
// the Ring of fortune: never made at the forge, only monsters on floors 1 to 20 carry it. [Luck, extra gold] for Common to Epic
const LUCKR=[[2,.10],[3,.12],[5,.15],[7,.20]],isLuck=it=>it.s=='ring'&&it.b=='luck',luckSt=q=>{const[a,b]=LUCKR[Math.min(3,q)];return[['lk',a],['gf',b]]},
 LUCKDROP=[.01,.05,.10], // chance from a monster, a mini boss, a boss. your Luck raises it
 LUCKQ=[[10,[.75,.25,0,0]],[20,[.5,.3,.15,.05]]]; // up to which floor, then how often each rarity
// Doran's Trinket: an amulet that only monsters on floors 1 to 25 carry. It heals when a hit leaves the hero under 30% life. heal: life for Common to Legendary
const DORAN={n:'Doran’s Trinket',heal:[30,40,60,90,130],under:.3,wait:20,drop:.001,
 q:[[11,[.75,.25,0,0,0]],[25,[0,0,.75,.2,.05]]]},isDoran=it=>it.s=='amulet'&&it.b=='doran',doranSt=q=>[['dh',DORAN.heal[Math.min(4,q)]]],
 oddOne=it=>isLuck(it)?1:isDoran(it)?2:0; // these two are never compared with ordinary jewelry
const isAcc=it=>it.s=='ring'||it.s=='amulet'||isMag(it);
// what one point of each attribute does. Your class's own attribute also adds damage.
// hreg: life a second from Strength, cd: critical damage from Dexterity, sk: skill damage from Intelligence
const ATTR={hp:1.5,arm:.45,hreg:.1,as:.0007,dodge:.0005,cd:.01,mp:.6,reg:.02,sk:.001,crit:.0005,drop:.0025,dmg:.0025};
// ---------- gems: effect at grade g (1 to 6) ----------
const GRADE=['','Chipped','Flawed','Polished'];
// Gems change the basic attack. v = strength at each quality, the same stones add up, cap = most you can stack.
const FIRE=new Set(['fire_ant','cinder_imp','skeleton_mage_fire','wyvern_fire']); // these can set you on fire
const GEMS={
 ruby:{n:'Ruby',ic:70,c:'#ff6a55',k:'gbn',v:[0,.05,.08,.10],cap:1,d:p=>`${p}% chance with each basic attack to burn the enemy for ${GEMX.burn*100}% of its max life every second, for ${GEMX.dotT} seconds. Burns stack up to ${GEMX.burnN} times, and each new one starts the ${GEMX.dotT} seconds again. Bosses resist 30 to 90% of it, more on deeper floors.`,t:'burn chance'},
 topaz:{n:'Topaz',ic:910,c:'#ffc84a',k:'gli',v:[0,.05,.08,.10],cap:1,d:p=>`${p}% chance with each basic attack to call chain lightning. It deals ${GEMX.zap*100}% of your damage and jumps up to ${GEMX.jumps} times.`,t:'lightning chance'},
 sapphire:{n:'Sapphire',ic:68,c:'#6fa8ff',k:'gsl',v:[0,.001,.002,.0033],cap:9,d:p=>`Each basic attack that hits makes the enemy move ${p}% slower for ${GEMX.slowT} seconds. This stacks without limit, and each hit starts the ${GEMX.slowT} seconds again. Bosses resist 30 to 90% of it, more on deeper floors.`,t:'slow'},
 emerald:{n:'Emerald',ic:69,c:'#5fd07a',k:'gpo',v:[0,.05,.08,.10],cap:1,d:p=>`${p}% chance with each basic attack to poison the enemy for ${GEMX.dot*100}% of your damage every second, for ${GEMX.dotT} seconds. Poison stacks without limit, and each new one starts the ${GEMX.dotT} seconds again. Bosses resist 30 to 90% of it, more on deeper floors.`,t:'poison chance'},
 amethyst:{n:'Amethyst',ic:911,c:'#c08aff',k:'glf',v:[0,.05,.08,.10],k2:'gms',v2:[0,.5,.8,1],cap:9,d:(p,g)=>`Each basic attack that hits gives you life equal to ${p}% of your damage and steals ${GEMS.amethyst.v2[g]} mana.`,t:'life and mana per attack'},
 diamond:{n:'Diamond',ic:71,c:'#f2f6ff',k:'gas',v:[0,.05,.08,.10],cap:.5,d:p=>`After ${GEMX.asN} basic attacks you attack ${p}% faster for ${GEMX.asT} seconds. Ready again after ${GEMX.asCd} seconds.`,t:'attack speed'}};
// burn: a second of one stack as a part of the enemy's max life, burnN: most stacks. dot: a second of one stack of poison, zap: the lightning, both as a part of the player's damage. slowX: nobody is slowed more than this
const GEMX={burn:.005,burnN:10,dot:.5,dotT:5,zap:1,jumps:5,slowT:3,slowX:.9,asN:5,asT:5,asCd:10};
// gems used to come with different effects (ruby2, topaz3 and so on). They all count as the plain stone now; the old names still find it, but nothing lists them
const gemK=k=>String(k).replace(/\d$/,'');for(const k of['ruby2','topaz2','topaz3','sapphire2','emerald2','amethyst2','diamond2'])Object.defineProperty(GEMS,k,{value:GEMS[gemK(k)]});
const gemJoin=(G,lim=1e6)=>{const r={};for(const k0 of Object.keys(G||{})){const k=gemK(k0);if(!Object.hasOwn(GEMS,k)||!G[k0])continue;const a=r[k]||(r[k]=[0,0,0,0]);for(let g=1;g<4;g++)a[g]=Math.min(lim,a[g]+(Math.max(0,+G[k0][g]||0)|0))}return r};
// where a gem sits in art/gemset.webp: one column for each stone, rows for Chipped, Flawed and Polished
const GEMCOL=k=>['ruby','topaz','sapphire','emerald','amethyst','diamond'].indexOf(k.replace(/\d/,''));
// a random gem: every kind equally likely, then one of its effects
const anyGem=n=>{const K=Object.keys(GEMS);n=n||K.filter(k=>!/\d/.test(k))[Math.random()*6|0];const L=K.filter(k=>GEMS[k].n==GEMS[n].n);return L[Math.random()*L.length|0]};
const lootQ=o=>o.k=='gear'?o.i.q:o.k=='tro'?troQ(o.i):o.k=='gem'?o.g:0,lootC=o=>o.k=='bs'?'#ff5a5a':RAR[lootQ(o)][1];
const gemT=(k,g)=>GEMS[k].d(pct2(GEMS[k].v[g]*100),g);

// ===================== CLASSES =====================
// act.t: nova, fan, strike, blast, rain, dash, heal, buff, summon. m = damage per hit, grows 20% per rank.
const up=(m,n)=>m*(1+.2*(n-1));
// the Knight's Divine Shield: what it takes, how hard it bursts, how much it heals
const DIV={every:20,dur:8,heal:.2,r:3.2,hp:n=>300+150*(n-1),m:n=>up(1.2,n)};
// numbers of the Assassin: Shadow Daggers (how many, how far, seconds in the ground, damage on the way back), Shadow Veil (critical hit in all)
// the Gravecaller's passives, most of them about the dead he calls
const GR={leg:n=>.02+.01*n,hin:n=>.08+.03*n,hout:n=>.06+.02*n,price:n=>.15+.05*n,soulm:n=>.01+.004*n,soul:n=>.15+.07*n,souls:8};
const AS={gdN:n=>3+n,gdC:n=>32-2*n,gdM:.5,omC:n=>22-2*n,sdN:n=>Math.min(16,6+2*n),sdR:2.5,sdT:4,sdB:1.5,veil:n=>2+.2*(n-1)};
// numbers of the Warrior
const pct2t=v=>String(Math.round(v*100)/100);
const WA={feast:n=>.03+.005*(n-1),feastas:n=>.05+.01*(n-1),vigor:n=>.1+.05*(n-1),fury:n=>.25+.07*(n-1),weak:n=>.2+.03*(n-1),next:n=>.2+.05*(n-1),prim:n=>.01+.0025*(n-1),thick:n=>.02+.005*(n-1),wind:n=>.1+.02*(n-1),windr:n=>.03+.005*(n-1),undr:n=>.3+.03*(n-1),und:n=>90-5*(n-1)};
// numbers of the Ranger: Cinder Arrows (cin), Siphoning Strike (sn: wait, first and other bites, how many, healing, speed), Echoing Mirage (mc), Doppelganger (dp: wait, life, confusion, smoke, pull, share of her life), Pinning Maul (ma: speed, chance, seconds), Frenzied Bear (fr: seconds, speed, cleave), wait of Patient Hunter, mana of a mirage kill, arrows of Starfall, reach of the bear's taunt
const RA={hdT:n=>2+.75*(n-1),hdD:n=>1+.5*(n-1),maS:n=>.3+.175*(n-1),maC:n=>.2+.025*(n-1),maT:1.5,frT:n=>4+.5*(n-1),frS:n=>.6+.1*(n-1),frC:n=>.3+.05*(n-1),cinN:n=>[5,8,10,13,15][Math.max(1,Math.min(5,n))-1],cinD:.3,cinT:5,cinS:5,snC:n=>25-3.75*(n-1),snA:n=>2+.5*(n-1),snB:n=>.8+.05*(n-1),snN:5,snH:.5,snV:.05,snT:5,mcC:n=>.05+.025*(n-1),mcT:5,dpC:n=>15-1.75*(n-1),dpT:5,dpS:2,dpR:1,dpP:3,dpH:.3,smkT:n=>3+.5*(n-1),smkD:n=>.5+.025*(n-1),smkC:n=>.3+.05*(n-1),chg:n=>3-.25*(n-1),rapT:n=>5+.334*(n-1),rapS:n=>.75+.05*(n-1),wait:n=>8-n,star:n=>16+4*n,wrS:n=>.003+.00125*(n-1),wrT:10,flN:5,flT:3,flD:.3,flS:n=>.5+.075*(n-1),flC:n=>45-4*(n-1),taunt:n=>3+.5*(n-1)};
// the second ultimates, ranks 1 to 10. asc: Ascension, wb: World Breaker (blows, first and other damage, reach, pace, stun), tc: Thousand Cuts (time, damage, critical chance, pace), br: Blood Ritual (time, reach, damage a second, healing), rd: Reality Disruption (time, reach, chance to pierce, doubles, shaking, most mirages)
const u10=(a,b)=>n=>a+(b-a)*(n-1)/9,UL={ascT:u10(5,15),wbN:n=>3+Math.floor((n-1)/3),wbA:u10(2,4),wbB:u10(.5,.8),wbR:2.5,wbG:.8,wbS:.3,tcT:u10(3,8),tcM:.5,tcC:u10(.2,.5),tcG:.15,brT:u10(5,12),brR:u10(1,3),brM:n=>1+.1*(n-1),brH:.2,rdT:u10(5,10),rdR:u10(1.5,3),rdC:u10(.03,.1),rdD:n=>n>9?3:n>4?2:1,rdW:.6,rdX:12};
// growth of an ultimate, ten ranks
const ug=(m,n)=>m*(1+.1*(n-1));
// other numbers of the Knight: Aura Echo, Perfect Guard, Unyielding (seconds between uses), Holy Ground (life a second)
const KN={ret:[0,100,300,500,500,500],retk:n=>1+.125*(n-1),rett:n=>30-2.5*(n-1),fort:30,ward:.02,wards:5,wardT:10,echo:n=>.5+.1*n,parry:.8,uny:n=>300-30*(n-1),holy:n=>.015+.005*(n-1)};
const CLASSES={
 knight:{n:'Knight',main:'str',arm:'knight',wep:['sword','axe','hammer'],hp:1.12,dmg:1,ic:4,blurb:'Steel, shield and stubbornness. Stands in the middle and does not move.',start:{main:'sword',off:1},trees:['Blade','Bulwark','Crusade'],sk:{
  // pas0 is given once with the first rank, pas with every rank. A passive that is only a count (echo, unyield, divine) is worked out in fight.js
  cleave:{n:'Whirlwind',ic:26,b:0,t:0,mp:14,cd:10,act:{t:'whirl',turns:3,r:2.6,m:1},d:n=>`Spin three times with your weapon, hitting everything near you for ${pc(up(1,n))} damage each turn. You can move while you spin.`},
  mastery:{n:'Retribution',ic:1,b:0,t:1,pas:{retri:1},d:n=>`Stores the damage you take. Once it reaches ${KN.ret[n]}, a shockwave hits everything within 1 meter around you for ${pct2(KN.retk(n)*100)}% of the stored damage. Ready again after ${pct2(KN.rett(n))} seconds. Damage you take in the meantime is stored too.`},
  echo:{n:'Aura Echo',ic:32,b:0,t:1,pas:{echo:1},d:n=>`Every fourth swing sends out a small wave of aura for ${pc(KN.echo(n))} damage.`},
  aslash:{n:'Aura Slash',ic:46,b:0,t:2,mp:28,cd:25,act:{t:'cone',r:4.6,m:2.5,kb:3},d:n=>`Slash a wave of aura forward in a cone. It deals ${pc(up(2.5,n))} damage and throws enemies back 3 meters. Bosses hold their ground.`},
  blades:{n:'Circle of Blades',ic:40,b:0,t:3,mp:32,cd:24,act:{t:'orbit',r:2.4,m:.3,dur:8},d:n=>`${['','Three','Three','Four','Four','Five'][n]} swords of aura circle you for 8 seconds and cut whatever they touch for ${pc(up(.3,n))} damage.`},
  relent:{n:'Relentless',ic:10,b:0,t:3,pas:{relent:.2},d:n=>`Each kill makes all your skills ready ${n==5?'1 second':pct2(.2*n)+' seconds'} sooner.`},
  smash:{n:'Shield Smash',ic:39,b:1,t:0,mp:14,cd:12,act:{t:'nova',r:2.8,m:1.3,fx:'smash',stun:1.2},d:n=>`Jump up and slam your shield into the ground for ${pc(up(1.3,n))} damage and stun nearby enemies for 1.2 seconds.`},
  iron:{n:'Iron Fortress',ic:4,b:1,t:1,pas0:{arm:.07,fort:1},pas:{arm:.08},d:n=>`Every ${KN.fort} seconds you are sure to block the next attack. Also gives +${7+8*n}% armor.`},
  parry:{n:'Perfect Guard',ic:17,b:1,t:1,pas:{parry:.04},d:n=>`${4*n}% chance to block a blow or shot completely. Whoever struck you up close takes ${pc(KN.parry)} damage back.`},
  ashield:{n:'Aura Shield',ic:15,b:1,t:2,mp:18,cd:15,act:{t:'buff',dur:5,durr:.5,armf:50,armfr:35,block:1},d:n=>`For ${pct2(5+.5*(n-1))} seconds a shield floats around you. It blocks every projectile and gives ${50+35*(n-1)} armor.`},
  steel:{n:'Steel Resolve',ix:19,b:1,t:2,max:1,pas:{steel:1},d:n=>`Every attack you block gives you a shield worth ${pct2(KN.ward*100)}% of your maximum life. It stacks up to ${KN.wards} times and lasts ${KN.wardT} seconds after the last block.`},
  throw:{n:'Shield Throw',ic:13,b:1,t:3,mp:22,cd:12,act:{t:'bounce',n:2,m:1.6,stun:.5},d:n=>`Throw your shield. It leaps between up to ${2+n} enemies for ${pc(up(1.6,n))} damage each, stuns them for half a second and flies back to you.`},
  unyield:{n:'Unyielding',ic:12,b:1,t:3,pas:{unyield:1},d:n=>`A blow that would kill you leaves you with 20% life instead, and nothing can hurt you for 2 seconds. Works once every ${KN.uny(n)} seconds.`},
  charge:{n:'Righteous Charge',ic:9,b:2,t:0,mp:14,cd:10,act:{t:'dash',dist:5,m:2},d:n=>`Charge up to 5 meters forward, straight through enemies, for ${pc(up(2,n))} damage to each one.`},
  thirst:{n:'Bloodthirst',ic:25,b:2,t:1,pas0:{kheal:.015},pas:{kheal:.005},d:n=>`Each kill restores ${pct2(1.5+.5*n)}% of your life.`},
  holy:{n:'Holy Ground',ic:19,b:2,t:1,mp:20,cd:18,act:{t:'holy',r:2.8,m:.4,dur:6},d:n=>`Bless the ground under you for 6 seconds. Each second it burns enemies on it for ${pc(up(.4,n))} damage and heals you ${pct2(100*KN.holy(n))}% of your life while you stand on it.`},
  divine:{n:'Divine Shield',ic:45,b:2,t:2,pas:{divine:1},d:n=>`Every 20 seconds you get a shield that takes ${GOLDF(DIV.hp(n))} damage for you. After 8 seconds, or when it breaks, it explodes for ${pc(DIV.m(n))} damage to nearby enemies and heals ${pc(DIV.heal)} of your life 1 second later.`},
  cross:{n:'Grand Cross',ic:20,b:2,t:3,mp:34,cd:22,act:{t:'cross',r:6,m:3},d:n=>`A cross of light bursts from the ground, 6 meters in four directions, for ${pc(up(3,n))} damage. Bosses take half as much again.`},
  wrath:{n:'Martyr’s Wrath',ic:31,b:2,t:3,pas0:{wrath:.125},pas:{wrath:.075,wrarm:10},d:n=>`The more life you have lost, the stronger you get: up to +${pct2(12.5+7.5*n)}% damage and +${10*n} armor near death.`},
  dawn:{n:'Sword of Dawn',ic:'u0',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'dawn'},d:n=>`A golden sword falls from heaven for ${pc(ug(8,n))} damage within 5 meters and stuns for 1 second. It floats there for 6 seconds: each second it burns enemies near it for ${pc(ug(.6,n))}, and beside it you heal 2% life and take a quarter less damage.`},
  ascend:{n:'Ascension',ix:21,b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'asc'},d:n=>`Wings of light carry you for ${pct2(UL.ascT(n))} seconds. Three swords of light float around you, and with each of your attacks they strike too, one after the other, each for ${pc(1)} of your damage.`,up:n=>`Lasts ${pct2(UL.ascT(n))} seconds, ready again after ${62-2*n} seconds.`}}},
 ranger:{n:'Ranger',main:'dex',arm:'ranger',wep:['shortbow','longbow','greatbow'],hp:1.04,dmg:1.02,ic:3,blurb:'Kills from across the room and is gone before the body falls.',start:{main:'longbow'},trees:['Marksman','Trickster','Wild'],sk:{
  // arrow: flies at the strongest enemy (or straight ahead); The numbers that are more than a single stat are in RA
  parrow:{n:'Charge Shot',ic:23,b:0,t:0,mp:12,cd:10,act:{t:'charge',fx:'arrows',sp:21,m:4.5,reach:12},d:n=>`Stand and draw your bow for ${pct2(RA.chg(n))} seconds. Drag the joystick to aim. The arrow goes through every enemy up to 12 meters away for ${pc(up(4.5,n))} damage and loses 30% of its force with each. Tap again to shoot early, for less.`},
  eagle:{n:'Cinder Arrows',ic:6,b:0,t:0,mp:15,cd:30,act:{t:'cinder'},d:n=>`Your next ${RA.cinN(n)} basic attacks set the target on fire. Each burns for ${pc(RA.cinD)} of your damage a second, for ${RA.cinT} seconds, and stacks up to ${RA.cinS} times.`},
  ffire:{n:'Focus Fire',ic:8,b:0,t:1,mp:25,cd:25,act:{t:'buff',dur:8,as:.5,asr:.1},d:n=>`Increases attack speed by ${40+10*n}% for 8 seconds.`},
  quiver:{n:'Siphoning Strike',ic:19,b:0,t:2,pas:{quiver:1},d:n=>`Every ${pct2(RA.snC(n))} seconds your next basic attack looses a snake of dark smoke. It strikes the first enemy for ${pc(RA.snA(n))} damage, then slithers on to as many as ${RA.snN-1} more for ${pc(RA.snB(n))} each. Every hit makes you run ${pc(RA.snV)} faster for ${RA.snT} seconds. The smoke then returns to you and heals you for ${pc(RA.snH)} of all the damage it dealt.`},
  heart:{n:'Heartseeker',ic:16,b:0,t:3,mp:35,cd:35,act:{t:'arrow',fx:'arrows',sp:20,m:3,dot:.2,big:1,seek:1},d:n=>`An arrow that seeks out the strongest enemy for ${pc(up(3,n))} damage, 30% more to bosses. It bleeds for ${pc(up(.2,n))} damage each second for 5 seconds.`},
  patient:{n:'Patient Hunter',ic:31,b:0,t:3,pas:{patient:1},d:n=>`After ${RA.wait(n)} seconds without attacking or being hit, your bow glows. Your next hit then deals double damage and is a sure critical hit.`},
  snare2:{n:'Smoke Bomb',ic:42,b:1,t:0,mp:15,cd:12,act:{t:'smoke',trap:1,r:3},d:n=>`Drop a smoke bomb at your feet. For ${pct2(RA.smkT(n))} seconds you have +${pct2(100*RA.smkD(n))}% dodge. Every enemy within 3 meters has a ${pct2(100*RA.smkC(n))}% chance to be confused for as long. It staggers around and strikes at nothing. Bosses recover in half the time.`},
  trapper:{n:'Trapper’s Instinct',ic:41,b:1,t:0,pas0:{trapper:.08},pas:{trapper:.02},d:n=>`+${8+2*n}% damage to confused enemies, and for 3 seconds after they recover.`},
  decoy:{n:'Hollow Decoy',ic:29,b:1,t:1,mp:25,cd:22,act:{t:'decoy',dist:2,r:2,m:1},d:n=>`Dash up to 2 meters. One mirage stays where you stood and one in the middle of your way. They shoot like your other mirages, and after ${pct2(RA.hdT(n))} seconds each explodes for ${pc(RA.hdD(n))} damage within 2 meters.`,up:n=>`Explode after ${pct2(RA.hdT(n))} seconds for ${pc(RA.hdD(n))} damage.`},
  qhands:{n:'Echoing Mirage',ic:17,b:1,t:2,pas:{mclone:1},d:n=>`Every shot of a mirage has a ${pct2(100*RA.mcC(n))}% chance to call another mirage. It shoots like the others, stays ${RA.mcT} seconds and calls no more.`},
  flick:{n:'Mirage Dance',ix:19,b:1,t:2,pas:{flick:1},d:n=>`After ${RA.flN} basic attacks you split into three flickering mirages for ${RA.flT} seconds. You gain +${pct2(100*RA.flS(n))}% attack speed and +${pct2(100*RA.flD)}% dodge. Ready again after ${RA.flC(n)} seconds.`},
  // the keys are the old names, so that learned ranks stay: deadfall is Mirage, hawk is Starfall
  deadfall:{n:'Mirage',ic:39,b:1,t:3,mp:35,cd:32,act:{t:'mirage',trap:1,m:.5,back:2,hide:2,dodge:.5,dodget:3,dur:4,reach:8},d:n=>`Jump back 2 meters and turn invisible for 2 seconds, or until you attack. After that you have +50% dodge for 3 seconds. Three blue mirages stay behind for 4 seconds and shoot nearby enemies, each for ${pc(up(.5,n))} damage a second.`},
  prep:{n:'Doppelganger',ic:45,b:1,t:3,pas:{prep:1},d:n=>`Every ${pct2(RA.dpC(n))} seconds one of your mirages becomes your double. Enemies take it for you, and whoever hits it is confused for ${RA.dpS} seconds. After ${RA.dpT} seconds, or when it falls, it bursts into a small smoke bomb of ${RA.dpR} meter.`},
  bear:{n:'Call Bear',ic:950,b:2,t:0,mp:30,cd:40,act:{t:'summon',pet:1,k:'bear',max:1,dur:12,durr:2,m:.45},d:n=>`A bear with ${250+50*(n-1)}% of your life fights for you for ${12+2*(n-1)} seconds, ${pc(up(.45,n))} damage every 1.5 seconds. It goes for the strongest enemy and draws all others within ${pct2(RA.taunt(n))} meters when it arrives. ${BEARGEAR[n]}`},
  hide2:{n:'Thick Hide',ic:4,b:2,t:0,pas0:{hp:.064,bearhp:.04},pas:{hp:.016,bearhp:.01},d:n=>`+${pct2(6.4+1.6*n)}% life. Your bear gains another ${4+n}% of your life.`},
  hawk:{n:'Starfall',ic:13,b:2,t:1,mp:20,cd:18,act:{t:'star',m:1,r:8},d:n=>`${RA.star(n)} arrows of light fall on enemies within 8 meters, spread at random, for ${pc(1)} damage each. Every arrow can strike critically.`},
  windrun:{n:'Windrun',ix:20,b:2,t:1,pas:{windrun:1},d:n=>`Each basic attack makes you run ${pct2t(100*RA.wrS(n))}% faster. Each stack lasts ${RA.wrT} seconds, and there is no limit to how many you can have.${n>4?' Every shot of your mirages adds a stack too.':n>3?' Every second shot of your mirages adds a stack too.':' From rank 4 on, the shots of your mirages count too.'}`},
  forager:{n:'Pinning Maul',ic:11,b:2,t:2,pas:{maul:1},d:n=>`Your bear attacks ${pct2(100*RA.maS(n))}% faster. Each of its blows has a ${pct2(100*RA.maC(n))}% chance to pin its target to the ground for ${RA.maT} seconds. A pinned enemy cannot move or attack. Bosses break free sooner.`},
  apex:{n:'Frenzied Bear',ic:34,b:2,t:3,mp:35,cd:35,act:{t:'frenzy'},d:n=>`Drive your bear into a frenzy for ${pct2(RA.frT(n))} seconds. It attacks ${pct2(100*RA.frS(n))}% faster, and its blows cleave for ${pct2(100*RA.frC(n))}% damage to every other enemy in front of it. You need a living bear.`},
  renewal:{n:'Wild Renewal',ic:25,b:2,t:3,pas:{renew:1},d:n=>`When you fall below 40% life you regain ${pct2(2.4+.6*n)}% each second for 4 seconds, and every hit in that time is critical. Once every 35 seconds.`},
  hunt:{n:'Rapid Firing',ic:'u3',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'rapid'},d:n=>`For ${pct2(RA.rapT(n))} seconds you attack ${pct2(100*RA.rapS(n))}% faster, and every shot sends an arrow at each enemy in sight at once.`,up:n=>`Lasts ${pct2(RA.rapT(n))} seconds, ${pct2(100*RA.rapS(n))}% attack speed, ready again after ${62-2*n} seconds.`},
  disrupt:{n:'Reality Disruption',ix:21,b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'dis'},d:n=>`Shakes you and your mirages within ${pct2(UL.rdR(n))} meters. Each of them is doubled, one more appears beside you, and ${['one of them becomes','two of them become','three of them become'][UL.rdD(n)-1]} your double. For ${pct2(UL.rdT(n))} seconds their shots have a ${pct2(100*UL.rdC(n))}% chance to pierce everyone in their path, and they burn while your Cinder Arrows are active. Your critical chance counts for them too.`,up:n=>`${pct2(UL.rdR(n))} meters, ${pct2(UL.rdT(n))} seconds, ${UL.rdD(n)} double${UL.rdD(n)>1?'s':''}, ${pct2(100*UL.rdC(n))}% chance to pierce, ready again after ${62-2*n} seconds.`}}},
 sorcerer:{n:'Sorcerer',main:'int',arm:'mage',wep:['wand','rod','staff','greatstaff'],hp:1,dmg:1.06,ic:2,blurb:'Fire, frost and storm. Very little armor, very few survivors.',start:{main:'staff'},trees:['Fire','Frost','Storm'],sk:{
  // The numbers that are more than a single stat are in SO
  fball:{n:'Fireball',ic:34,b:0,t:0,mp:12,cd:10,act:{t:'fball',m:1.5,r:2,dot:.2},d:n=>`Explodes on the first enemy for ${pc(up(1.5,n))} damage within 2 meters and sets everything there on fire for ${pc(up(.2,n))} each second for 5 seconds.`},
  wildf:{n:'Wildfire',ic:41,b:0,t:0,pas:{wildf:1},d:n=>`When a burning enemy dies, its fire leaps to the 2 nearest enemies and burns them for ${pc(up(.2,n))} each second for 4 seconds.`},
  serp:{n:'Fire Serpent',ic:37,b:0,t:1,mp:22,cd:20,act:{t:'serp',m:.6},d:n=>`A serpent of flame hunts from enemy to enemy and bites 6 times for ${pc(up(.6,n))} damage, setting each one on fire.`},
  bwill:{n:'Burning Will',ic:18,b:0,t:2,pas0:{bwill:.025},pas:{bwill:.005},d:n=>`+${pct2(2.5+.5*n)}% damage for every burning enemy near you, up to 5.`},
  meteor:{n:'Meteor',ic:45,b:0,t:3,mp:38,cd:35,act:{t:'meteor',m:4,r:3,dot:.3},d:n=>`A falling star strikes where enemies stand closest for ${pc(up(4,n))} damage within 3 meters. The ground burns for ${pc(up(.3,n))} each second for 4 seconds.`},
  comb:{n:'Combustion',ic:39,b:0,t:3,pas0:{comb:.08},pas:{comb:.02,combn:1},d:n=>`Your hits on burning enemies have a ${8+2*n}% chance to explode for ${pc(up(.6,n))} damage within 2 meters. At most once a second.`},
  lances:{n:'Ice Lances',ic:35,b:1,t:0,mp:12,cd:10,act:{t:'lance',m:.28,dur:5,rate:.125,sp:17,fz:2,chill:3},d:n=>`Stand still for 5 seconds and send lance after lance straight ahead, 8 every second. They pierce everything for ${pc(up(.28,n))} damage each and chill it. The first lance to hit an enemy freezes it for 2 seconds. Turn with the stick, or tap again to stop. Chilled enemies move and attack a third slower.`},
  fskin:{n:'Frozen Skin',ic:4,b:1,t:0,pas0:{fskin:.08},pas:{fskin:.02},d:n=>`Whoever strikes you is chilled for 3 seconds. Chilled enemies deal ${8+2*n}% less damage to you.`},
  wheart:{n:'Heart of Winter',ic:24,b:1,t:1,mp:24,cd:22,act:{t:'wheart',m:.3,r:3.2,dur:4},d:n=>`A crystal of ice hangs over your enemies for 4 seconds. Twice a second it cuts everything within 3 meters for ${pc(up(.3,n))} damage and chills it.`},
  shatter:{n:'Shatter',ic:14,b:1,t:2,pas:{shatter:1},d:n=>`Chilled and frozen enemies burst when they die, for ${pc(up(.6,n))} damage within 2.5 meters.`},
  tomb:{n:'Glacial Tomb',ic:23,b:1,t:3,mp:34,cd:32,act:{t:'tomb',m:2.5,r:4},d:n=>`Ice breaks from the ground within 4 meters of your enemies for ${pc(up(2.5,n))} damage and freezes them for ${pct2(2.5+.25*(n-1))} seconds. Bosses thaw sooner.`},
  barr:{n:'Ice Barrier',ic:15,b:1,t:3,pas:{barr:1},d:n=>`When you fall below 35% life, ice closes around you and takes ${pc(up(.2,n))} of your life in damage for up to 8 seconds. Once every 40 seconds.`},
  chain:{n:'Chain Lightning',ic:36,b:2,t:0,mp:12,cd:10,act:{t:'chain',m:1.1},d:n=>`Lightning leaps between up to ${3+n} enemies for ${pc(up(1.1,n))} damage each.`},
  static:{n:'Static Charge',ic:10,b:2,t:0,pas:{statc:1},d:n=>`Every fifth hit of your ordinary attack calls down a heavy lightning strike for ${pc(up(1,n))} damage. Sparks then run over the ground and hit other enemies within 2.5 meters for 20% of your damage.`},
  tstep:{n:'Thunderstep',ic:20,b:2,t:1,mp:16,cd:14,act:{t:'tstep',m:1.3,r:2.5,reach:6},d:n=>`Become lightning and appear up to 6 meters ahead. Thunder strikes within 2.5 meters of both places for ${pc(up(1.3,n))} damage.`},
  cond:{n:'Conductor',ic:26,b:2,t:2,pas0:{cond:.07},pas:{cond:.01},d:n=>`Each skill you use makes the next ones ${7+n}% stronger for 6 seconds. Stacks up to 3 times.`},
  seye:{n:'Eye of the Storm',ic:7,b:2,t:3,mp:38,cd:35,act:{t:'seye',m:.9,r:5},d:n=>`A thundercloud gathers over your enemies. For 5 seconds lightning strikes 10 times within 5 meters for ${pc(up(.9,n))} damage.`},
  circle:{n:'Perfect Circle',ic:29,b:2,t:3,pas0:{circle:.16},pas:{circle:.04},d:n=>`Every third skill costs no mana and is ready again ${16+4*n}% sooner.`},
  trine:{n:'Convergence',ic:'u4',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'trine'},d:n=>`Ice, storm and fire meet over your enemies within 5 meters. Frost strikes for ${pc(ug(2,n))} and freezes for 2 seconds, lightning falls 8 times for ${pc(ug(.6,n))}, and a star ends it for ${pc(ug(5,n))} damage.`}}},
 gravecaller:{n:'Gravecaller',main:'int',arm:'mage',wep:['wand','rod','staff','greatstaff'],hp:1.1,dmg:1.06,ic:27,blurb:'Never fights alone. The dead are patient, loyal and free.',start:{main:'wand'},trees:['Bone','Blood','Shade'],sk:{
  // Bone: an army. Blood: life as a weapon, taken from others and paid with her own. Shade: ghosts and curses. The numbers that are more than a single stat are in GR
  raise:{n:'Raise Skeleton',ic:12,b:0,t:0,mp:30,cd:20,act:{t:'summon',k:'skeleton',corpse:5,dur:15,durr:3,m:.9},d:n=>`Turn ${n>2?`up to ${1+(n>2)+(n>4)} nearby corpses`:'a nearby corpse'} into ${n>2?'skeletons that fight':'a skeleton that fights'} for ${15+3*(n-1)} seconds, ${pc(up(.9,n))} damage a hit. Each hit heals you for 10% of its damage.`},
  marrow:{n:'Marrow Plate',ic:4,b:0,t:0,pas:{revive:.05},d:n=>`When one of your dead is struck down, it has a ${5*n}% chance to rise again with full life. Each can rise again only once.`},
  shard:{n:'Bone Wall',ic:15,b:0,t:1,mp:18,cd:20,cdr:.75,act:{t:'wall',hp:100,dur:5,durr:1.5,hw:2.1},d:n=>`Raise a wall of bones with ${GOLDF(100*n)} life for ${pct2(5+1.5*(n-1))} seconds. It stops enemies and their shots until it is broken. Only your undead can walk through it.`},
  might:{n:'Grave Legion',ic:31,b:0,t:2,pas:{minion:.1,legion:1},d:n=>`Your dead have +${10*n}% life and damage. Each of them deals another +${pct2(100*GR.leg(n))}% for every other one that stands, up to 5.`},
  army:{n:'Army of the Dead',ic:27,b:0,t:3,mp:38,cd:35,act:{t:'summon',k:'zombie_ghost',max:4,all:1,dur:16,m:1,gate:1},d:n=>`Open the gate of the dead. Four shades step out and fight for 16 seconds, ${pc(up(1,n))} damage a hit.`},
  archer:{n:'Bone Archer',ic:3,b:0,t:3,pas:{archer:1},d:n=>`Whenever you raise skeletons, ${n>3?'two bone archers rise':'a bone archer rises'} with them and ${n>3?'shoot':'shoots'} for ${pc(up(.5,n))} damage until they are gone.`},
  drain:{n:'Blood Drain',ic:5,b:1,t:0,mp:12,cd:10,act:{t:'drain',m:2.4,dur:3,r:7,heal:.35},d:n=>`For 3 seconds streams of blood flow to you from up to ${2+(n>2)+(n>4)} enemies, ${pc(up(2.4,n))} damage each in all. You are healed for 35% of it. You can move and fight meanwhile.`},
  hemo:{n:'Open Wounds',ic:14,b:1,t:0,pas:{hemo:1},d:n=>`Your Blood skills and your critical hits make enemies bleed for ${pc(up(.12,n))} damage each second for 5 seconds.`},
  frenzy:{n:'Blood Frenzy',ic:11,b:1,t:1,mp:16,cd:25,act:{t:'buff',dur:8,as:.25,asr:.05,dmg:.15,dmgr:.05,cost:.1},d:n=>`Give 10% of the life you have left. For 8 seconds: +${25+5*(n-1)}% attack speed and +${15+5*(n-1)}% damage.`},
  pact:{n:'Crimson Tithe',ic:25,b:1,t:2,pas0:{ls:.006},pas:{ls:.004,hp:.02},d:n=>`Your hits heal you for ${pct2(.6+.4*n)}% of their damage. +${2*n}% life.`},
  boil:{n:'Blood Nova',ic:42,b:1,t:3,mp:34,cd:32,act:{t:'bnova',r:4,m:3.5,heal:.06},d:n=>`A circle of blood fills under you, then spikes of blood burst out within 4 meters for ${pc(up(3.5,n))} damage and heal you for 6% of it.`},
  price:{n:'Blood Price',ic:45,b:1,t:3,pas:{price:1},d:n=>`When you do not have enough mana, a skill costs ${13-n}% of your life instead and deals ${pct2(100*GR.price(n))}% more damage.`},
  hex:{n:'Haunting Skulls',ic:26,b:2,t:0,mp:12,cd:10,act:{t:'skulls',c:5,cr:2.5,m:.8,r:9},d:n=>`${Math.round(5+2.5*(n-1))} ghost skulls hunt down your enemies, ${pc(up(.8,n))} damage each.`},
  dusk:{n:'Soul Collector',ic:9,b:2,t:0,pas:{souls:1},d:n=>`Enemies that die within 8 meters leave you their souls. Each restores ${pct2(100*GR.soulm(n))}% mana. After 8 souls, your next attack skill deals ${pct2(100*GR.soul(n))}% more damage.`},
  curse:{n:'Dread Curse',ic:21,b:2,t:1,mp:22,cd:20,act:{t:'scream',r:5,m:.8,stun:1.6,curse:.25,curser:.05},d:n=>`A horned skull screams. Enemies within 5 meters take ${pc(up(.8,n))} damage, freeze in fear for 1.6 seconds and are cursed: +${25+5*(n-1)}% damage taken for 8 seconds.`},
  lore:{n:'Haunting Touch',ic:17,b:2,t:2,pas:{haunt:1},d:n=>`Enemies struck by your Shade skills are haunted for 4 seconds. They take ${pct2(100*GR.hin(n))}% more damage from you, and deal ${pct2(100*GR.hout(n))}% less.`},
  wraith:{n:'Wraith Form',ic:20,b:2,t:3,mp:26,cd:30,act:{t:'buff',dur:8,def:.3,defr:.05,dmg:.2,dmgr:.05,spd:.25,touch:.35},d:n=>`Become a wraith for 8 seconds: +${20+5*(n-1)}% damage, ${30+5*(n-1)}% less damage taken, +25% speed. Whoever you touch takes ${pc(up(.35,n))} damage twice a second.`},
  spread:{n:'Spreading Curse',ic:32,b:2,t:3,pas:{spread:1},d:n=>`When a cursed enemy dies, the curse leaps to the ${1+(n>1)+(n>3)} nearest within 5 meters and hits them for ${pc(up(.5,n))} damage.`},
  // ultimate: b 3 belongs to no branch, it opens once one branch is mastered. cdr = seconds off a rank
  yard:{n:'Night of the Dead',ic:'u4',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'yard'},d:n=>`For 10 seconds a graveyard rises within 5.5 meters. Its hands slow your enemies by 40%, hold up to four of them fast and deal ${pc(ug(.5,n))} damage each second. ${['Three','Four','Five','Six'][(n-1)/3|0]} skeletons climb out, and whoever dies there rises to fight for you, ${pc(ug(.8,n))} damage a hit.`,up:n=>`Hands ${pc(ug(.5,n))} damage each second, the risen ${pc(ug(.8,n))} a hit${(n-1)%3?'':', one more skeleton'}, ready again after ${62-2*n} seconds.`},
  brite:{n:'Blood Ritual',ix:21,b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'br'},d:n=>`Draws a circle of blood under your feet that moves with you and reaches ${pct2(UL.brR(n))} meters, for ${pct2(UL.brT(n))} seconds. It drains everyone in it for ${pc(UL.brM(n))} damage each second and heals you for ${pc(UL.brH)} of that, up to 6% of your life a second.`,up:n=>`${pct2(UL.brR(n))} meters, ${pct2(UL.brT(n))} seconds, ${pc(UL.brM(n))} damage each second, ready again after ${62-2*n} seconds.`}}}};

Object.assign(CLASSES,{
 assassin:{n:'Assassin',main:'dex',arm:'assassin',wep:['twin','fangs','reds'],hp:1.12,dmg:1.02,ic:5,blurb:'Two short blades and no patience. Gone before the second drop lands.',start:{main:'twin'},trees:['Blades','Shadow','Venom'],sk:{
  // sh marks the shadow skills. The numbers that are more than a single stat are in AS
  blades6:{n:'Blade Tempest',ic:23,b:0,t:0,mp:14,cd:15,act:{t:'tempest',r:4.4,m:.8},d:n=>`Six spinning blades fly out around you. Each cuts every enemy in its path for ${pc(up(.8,n))} damage.`},
  precise:{n:'Lethal Precision',ic:16,b:0,t:0,pas0:{crit:.06},pas:{crit:.02},d:n=>`+${6+2*n}% critical chance.`},
  sdag:{n:'Shadow Daggers',b:0,t:1,mp:20,cd:30,act:{t:'sdag',r:2.5,m:.4,sh:1},d:n=>`Throw ${AS.sdN(n)} shadow daggers around you. Each cuts what it passes for ${pc(up(.4,n))} damage and sticks in the ground ${AS.sdR} meters away. Use it again to call them back to you, wherever you are, for ${pc(up(.4,n)*AS.sdB)} damage each. After ${AS.sdT} seconds they return on their own.`},
  omen:{n:'Raven’s Omen',b:0,t:2,pas:{omen:1},d:n=>`Every ${AS.omC(n)} seconds a random enemy near you is marked. Your next hit on it is a sure critical hit.`},
  execute2:{n:'Execution',ic:33,b:0,t:3,mp:22,cd:18,act:{t:'execute',r:6,m:3},d:n=>`Leap out of the shadows at one enemy and strike for ${pc(up(3,n))} damage. Below 30% life it takes twice as much.`},
  merc:{n:'Merciless Executioner',ic:12,b:0,t:3,pas0:{merc:.19},pas:{merc:.06},d:n=>`Your skills and critical hits deal ${19+6*n}% more damage to enemies below 30% life.`},
  sdash:{n:'Shadow Dash',ic:9,b:1,t:0,mp:12,cd:12,act:{t:'dash',dist:5,m:1,back:1,sh:1},d:n=>`Dash up to 5 meters for ${pc(up(1,n))} damage and leave a shadow behind. Use it again within 4 seconds to return, for ${pc(up(1.8,n))} on the way. The return always strikes critically, or poisons instead while Venomous Blades is active.`},
  affin:{n:'Shadow Affinity',ic:13,b:1,t:0,pas0:{spd:.085,shadow:.09},pas:{spd:.015,shadow:.06},d:n=>`+${pct2(8.5+1.5*n)}% run speed, +${9+6*n}% damage with shadow skills.`},
  veil2:{n:'Shadow Veil',ic:29,b:1,t:1,mp:16,cd:20,act:{t:'veil',dur:4,durr:.5,sh:1},d:n=>`Enemies cannot see you for ${pct2(4+.5*(n-1))} seconds. Your next attack is a sure critical hit for ${pc(AS.veil(n))} damage or more, and ends the veil.`},
  silent:{n:'Silent Predator',ic:41,b:1,t:2,pas0:{fresh:.19,invis:.15},pas:{fresh:.06,invis:.05},d:n=>`+${19+6*n}% damage to enemies above 70% life, +${15+5*n}% damage while invisible.`},
  gdag:{n:'Spectral Daggers',ix:19,b:1,t:2,pas:{gdag:1},d:n=>`${AS.gdN(n)} ghostly daggers float above your head. When you attack, they fly at your target one after another, each for ${pc(AS.gdM)} damage. New ones appear ${AS.gdC(n)} seconds after the last one has struck.`},
  phantom:{n:'Phantom Strike',ic:20,b:1,t:3,mp:26,cd:25,act:{t:'clones',r:9,m:1,dur:4,sh:1},d:n=>`Two shadow clones attack your target together for 4 seconds, once each second, for ${pc(up(1,n))} damage each. They go for a marked enemy first.`},
  linger:{n:'Lingering Shadow',ic:27,b:1,t:3,pas:{linger:1},d:n=>`A shadow skill leaves a shadow that cuts nearby enemies for ${pc(up(.5,n))} damage each second for 3 seconds. Once every 8 seconds.`},
  venblade:{n:'Venomous Blades',ic:38,b:2,t:0,mp:14,cd:18,act:{t:'buff',dur:8,durr:.5,coat:.2,coatr:.03},d:n=>`For ${pct2(8+.5*(n-1))} seconds your attacks and skills poison enemies for ${20+3*(n-1)}% damage each second for 5 seconds. Stacks up to 5 times.`},
  venspec:{n:'Venom Specialist',ic:28,b:2,t:0,pas0:{vdmg:.17,vdur:1.5},pas:{vdmg:.08,vdur:.5},d:n=>`Your poisons deal ${17+8*n}% more damage and last ${pct2(1.5+.5*n)} seconds longer.`},
  bomb:{n:'Plague Bomb',ic:42,b:2,t:1,mp:24,cd:22,act:{t:'bomb',r:2.7,m:1.5,dot:.15},d:n=>`Throw a bomb for ${pc(up(1.5,n))} damage. Its toxic cloud stays for 5 seconds and poisons everything inside for ${pc(up(.15,n))} damage each second for 6 seconds.`},
  toxic:{n:'Toxic Harvest',ic:25,b:2,t:2,pas0:{harvH:.025,harvM:.04},pas:{harvH:.005,harvM:.01},d:n=>`When a poisoned enemy dies you regain ${pct2(2.5+.5*n)}% life and ${4+n}% mana.`},
  bloom:{n:'Assassin’s Blur',ic:14,b:2,t:3,mp:30,cd:30,cdr:2,act:{t:'blur',r:2.5,dur:3,sh:1},d:n=>`Smoke fills 2.5 meters around you for 3 seconds. Enemies inside cannot use skills. Inside the smoke you turn invisible after 0.4 seconds. Attacking shows you, and 0.4 seconds later you are gone again.`},
  embrace:{n:'Death’s Embrace',ic:10,b:2,t:3,pas0:{embrace:.15},pas:{embrace:.05},d:n=>`Five critical hits in a row give you +${15+5*n}% attack speed for 5 seconds. Once every 10 seconds.`},
  night:{n:'Nightfall',ic:'u1',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'night'},d:n=>`The light goes out and five shadows of you rise ${pct2(2.4+.1*n)} meters away in a ring. You dash between them at random, ${4+n} times, for ${pc(1.5)} damage to every enemy you cut through. Nothing can touch you until you are back.`},
  tcuts:{n:'Thousand Cuts',ix:21,b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'tc'},d:n=>`For ${pct2(UL.tcT(n))} seconds you flash from enemy to enemy and cut ${Math.round(1/UL.tcG)} times a second for ${pc(UL.tcM)} damage. Each cut has +${pct2(100*UL.tcC(n))}% critical chance. You take half damage meanwhile.`,up:n=>`Lasts ${pct2(UL.tcT(n))} seconds, +${pct2(100*UL.tcC(n))}% critical chance, ready again after ${62-2*n} seconds.`}}},
 warrior:{n:'Warrior',main:'str',arm:'warrior',wep:['gsword','zwei','claymore'],hp:1.3,dmg:1.02,ic:33,blurb:'One sword, both hands. Whatever it reaches does not get up.',start:{main:'gsword'},trees:['Fury','Might','Will'],sk:{
  // one = a skill for a single enemy. The numbers that are more than a single stat are in WA
  // the key is older than the skill: saved heroes keep their points in it
  bfrenzy:{n:'Savage Spin',ic:40,b:0,t:0,mp:14,cd:9,act:{t:'sspin',dist:4,r:1.9,m:1.8,kb:2.5},d:n=>`Spin forward up to 4 meters and hit every enemy you pass for ${pc(up(1.8,n))} damage. Those in front of you are knocked back.`},
  feast:{n:'Feast of Blood',ic:25,b:0,t:0,pas:{feast:1},d:n=>`Each kill restores ${pct2(100*WA.feast(n))}% life and gives +${pc(WA.feastas(n))} attack speed for 4 seconds. Stacks up to 5 times.`},
  brage:{n:'Blood Rage',ic:31,b:0,t:1,mp:10,cd:25,act:{t:'brage',cleave:.5,dur:8,durr:.5,dmg:.4,dmgr:.1,as:.5,asr:.125},d:n=>`For ${8+.5*(n-1)} seconds: +${40+10*(n-1)}% damage and +${50+12.5*(n-1)}% attack speed, and your weapon hits splash ${pc(.5)} damage to enemies next to the target. You lose 4% of your life each second.`},
  bersblood:{n:'Blood of the Berserker',ic:29,b:0,t:1,pas0:{bers:.045},pas:{bers:.005},d:n=>`+${pct2(4.5+.5*n)}% damage for every 10% of your life that is missing, up to +${pct2(9*(4.5+.5*n))}%.`},
  drinker:{n:'Blood Drinker',ic:5,b:0,t:2,pas0:{drink:.04},pas:{drink:.01},d:n=>`Heal ${4+n}% of the damage your hits deal. Half as much from bosses.`},
  unchain:{n:'Unchained Berserker',ic:18,b:0,t:3,mp:36,cd:60,act:{t:'buff',dur:10,dmg:.6,dmgr:.08,as:.4,asr:.05,ls:.15,lsr:.02},d:n=>`Pure rage for 10 seconds: +${60+8*(n-1)}% damage, +${40+5*(n-1)}% attack speed, and you heal ${15+2*(n-1)}% of the damage you deal. Each kill makes it last 1 second longer, up to 5 seconds more. It costs you 3% of your life each second.`},
  rupture:{n:'Rupture',ic:38,b:1,t:0,mp:12,cd:14,act:{t:'rupture',one:1,r:3.2,m:2,dot:.3,dur:6},d:n=>`Tear one enemy open for ${pc(up(2,n))} damage. It bleeds for ${pc(up(.3,n))} damage each second for 6 seconds. Half as much again if you are below 40% life.`},
  // the key is older than the skill: saved heroes keep their points in it
  ruthless:{n:'Savage Vigor',ic:1,b:1,t:0,pas:{hpF:20,vigor:1},d:n=>`+${20*n} life. For every 3% of your life that is missing, you regain ${pct2t(WA.vigor(n))} life a second.`},
  skull:{n:'Skull Crusher',ic:39,b:1,t:1,mp:16,cd:18,act:{t:'skull',one:1,r:3.2,m:2.8,stun:2},d:n=>`Smash one enemy for ${pc(up(2.8,n))} damage, break off its attack and stagger it for 2 seconds. Stunned enemies take 40% more. Bosses recover sooner.`},
  fury:{n:'Unyielding Rage',ic:37,b:1,t:1,pas:{fury:1},d:n=>`Every 1% of your life you lose gives 2 Rage. At 100 Rage your next attack skill deals +${pc(WA.fury(n))} damage. Rage fades after 5 seconds without a fight.`},
  ewrath:{n:'Executioner’s Wrath',ic:33,b:1,t:2,mp:22,cd:20,act:{t:'ewrath',one:1,r:3.2,m:3.5},d:n=>`A brutal strike at one enemy for ${pc(up(3.5,n))} damage. Below 30% life it takes twice as much. If it dies from the blow, you regain 15% life.`},
  cata:{n:'Cataclysm',ic:45,b:1,t:3,mp:34,cd:35,act:{t:'cata',r:5,m:4,kb:2},d:n=>`Leap up and crash down for ${pc(up(4,n))} damage within 5 meters, throwing enemies back 2 meters. Half as much again if you are below 30% life.`},
  wcry:{n:'War Cry',ic:10,b:2,t:0,mp:16,cd:25,act:{t:'cry',r:8,dur:8,dmg:.25,dmgr:.03,as:.2,asr:.03},d:n=>`For 8 seconds: +${25+3*(n-1)}% damage, +${20+3*(n-1)}% attack speed, and enemies within 8 meters deal ${pc(WA.weak(n))} less damage. Your next attack skill in that time deals ${pc(WA.next(n))} more.`},
  thick2:{n:'Thick Skin',ic:4,b:2,t:0,pas:{thick:1},d:n=>`Regain ${pct2(100*WA.thick(n))}% life every 5 seconds, and half as much again below 40% life.`},
  wind2:{n:'Second Wind',ic:11,b:2,t:1,mp:18,cd:35,act:{t:'wind',dur:5},d:n=>`Heal ${pc(WA.wind(n))} of your life at once and ${pct2(100*WA.windr(n))}% more each second for 5 seconds.`},
  primal:{n:'Primal Regeneration',ic:14,b:2,t:1,pas0:{primal:.42},pas:{primal:.08,primr:1},d:n=>`Regain ${pct2(100*WA.prim(n))}% life every 5 seconds, twice as much while you are not fighting. Your other healing over time is ${42+8*n}% stronger.`},
  titan:{n:'Titan’s Blood',ic:17,b:2,t:2,pas0:{hp:.2,titan:1},pas:{hp:.05},d:n=>`+${20+5*n}% life. When you fall below 30%, you gain another 10% until you have recovered.`},
  undying:{n:'Undying Fury',ic:12,b:2,t:3,pas:{undying:1},d:n=>`When you fall below 15% life you take ${pc(WA.undr(n))} less damage and regain 5% life each second for 5 seconds. Once every ${WA.und(n)} seconds.`},
  titanf:{n:'Barbarian’s Fury',ic:'u2',b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'fury'},d:n=>`For ${pct2(5+.334*(n-1))} seconds nothing can bring you below 1 life, and you attack 80% faster.`},
  wbreak:{n:'World Breaker',ix:21,b:3,t:4,ult:1,max:10,mp:45,cd:60,cdr:2,act:{t:'ult',u:'wb'},d:n=>`Leap up and break the ground ${UL.wbN(n)} times, once every ${UL.wbG} seconds. The first smash deals ${pc(UL.wbA(n))} damage within ${UL.wbR} meters, each one after it ${pc(UL.wbB(n))}. Every smash throws enemies into the air and stuns them for ${UL.wbS} seconds. You can steer while you leap.`,up:n=>`${UL.wbN(n)} smashes, ${pc(UL.wbA(n))} damage, then ${pc(UL.wbB(n))} each, ready again after ${62-2*n} seconds.`}}}});
const TREEC={knight:'#e6b64e',ranger:'#86cc70',sorcerer:'#74b0ff',gravecaller:'#cfcadb',assassin:'#e0626e',warrior:'#e09a58'};
const BEARGEAR=['','No armor yet.','Wears cloth and straps: 10% less damage taken.','Adds a steel plate: 20% less damage taken.','Full back armor: 30% less damage taken.','Warbear in full armor: 40% less damage taken, and every 5 seconds it slams the ground for 150% damage within 3 meters.'];
const topOf=k=>sksOf()[k].max||TOP,cdOf=(K,n)=>(K.cd-(K.cdr||0)*(Math.max(1,n)-1))*(K.act&&K.act.trap&&S&&S.tcd?1-S.tcd:1),TOP=5,TIERREQ=[0,3,8,14];
// every skill has its own picture: art/sk_<class>.webp, 6 across and 4 down, the 18 skills in the order they stand above, then the ultimate
for(const c in CLASSES){let n=0;for(const k in CLASSES[c].sk){const K=CLASSES[c].sk[k];K.ic='sk:'+c+':'+(K.ix??(K.ult?18:n++))}}
