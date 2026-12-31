"use strict";
// ===================== PEOPLE OF HEARTHSTEAD AND THEIR STORIES =====================
// A chapter: {t:title, f:deepest floor needed, say:offer, o:objective, end:thanks, r:reward}
// Objectives: floor n | boss i | kill n (th: theme) | champ n | mat i,n | craft n | up n | gem n | socket n | find f,what
const NPCS=[
 {id:'aldric',k:'knight',name:'Sir Aldric',role:'The Ninth Lantern',x:18,y:12,d:6,
  idle:'Keep your lamp trimmed and your back to a wall. That is all I know that still works.',
  end:'I put out the ninth lantern last night. First time in thirty years I slept in the dark.',
  q:[
  {t:'A light going down',f:1,say:'Thirty years ago nine of us carried lanterns into that hole. I am the one who came back. The king who dug it is still digging, and lately I can hear him at night. Go down to the third floor. If you turn around there, I will think no less of you.',o:{t:'floor',n:3},end:'You came back with your lamp lit. That is one more than I expected. All right. Let us do this properly.',r:{g:60,xp:6,pots:3}},
  {t:'The King of Crumbs',f:4,say:'Goblins took the cellars after we fell. Their king wears a crown of kitchen forks and calls himself Grubnak. Laugh if you like. He killed our cook, and our cook was the best swordsman we had. Tenth floor.',o:{t:'boss',n:0},end:'Forks. You brought me a dented fork. I am going to frame it.',r:{g:200,xp:14,gem:['ruby',1]}},
  {t:'Those we left',f:11,say:'The next ten floors were our town crypt once. Then the king dug up through the floor of it, and everyone buried there got up to see what the noise was. Something calls them now. Put it down, on the twentieth.',o:{t:'boss',n:1},end:'My mother was buried there. You did not know. I should have said. Thank you for not saying anything now.',r:{g:450,xp:14,gem:['amethyst',1]}},
  {t:'Teeth in the walls',f:21,say:'Lantern Three, that was Osric, swore the walls were moving. We told him to drink less. Then the walls opened. There is a queen under all that chitin, floor thirty.',o:{t:'boss',n:2},end:'Osric was right. I owe him a drink and an apology. I will pour both on his marker.',r:{g:900,xp:14,gem:['emerald',1]}},
  {t:'Where I turned back',f:31,say:'Now the part I leave out when I tell it in the tavern. Floor forty. Ice, and wings over it. Captain Maren told us to hold the stair, and I ran up it. Rimewing is still there. I want it gone before I die.',o:{t:'boss',n:3},end:'Did you see a lantern in the ice? Number One, brass, with a dent on the left side? No. No, I suppose it is deeper. She would have gone deeper.',r:{g:1600,xp:15,gem:['sapphire',2]}},
  {t:'Hall of Lanterns',f:41,say:'If Maren went on without me, she reached the halls below the ice. They say a warden stands on the fiftieth floor and lets nobody pass, living or dead. Whoever it is, they are good at holding a stair.',o:{t:'boss',n:4},end:'Lantern Number One. You found it on the Warden. So she held it. Thirty years, dead, and still holding the stair I ran from. Give me a moment.',r:{g:2600,xp:15,gem:['diamond',2]}},
  {t:'What she was guarding',f:51,say:'I had it wrong. I thought Maren was keeping people out. She was keeping something in. With her gone it will start climbing. There is fire on sixty. Put it out before it reaches the stairs.',o:{t:'boss',n:5},end:'The well water stopped steaming this morning. People noticed. I told them it was you. They are arguing about a statue.',r:{g:3800,xp:15,gem:['ruby',2]}},
  {t:'The garden',f:61,say:'The king had a garden once. He wanted to see green on his way down. Nobody has watered it in four hundred years, and it is not green because it is healthy. Rotmaw, floor seventy.',o:{t:'boss',n:6},end:'You smell terrible. Sit down anyway. You are the first person I have wanted to share a table with since the Ninth.',r:{g:5200,xp:16,gem:['emerald',2]}},
  {t:'The man who opened the door',f:71,say:'A scholar broke the seal that kept the king quiet. Vesper knows more than Vesper is telling. The scholar is on eighty. He used to be a person, and that is the part to be careful of.',o:{t:'boss',n:7},end:'Go and speak to Vesper. Be gentler than I would be.',r:{g:7000,xp:16,gem:['topaz',2]}},
  {t:'The bull at the gate',f:81,say:'Every king needs a door and every door needs a bull. Asterion was a prisoner first. Did you know that? The labyrinth was built to keep him in. Floor ninety.',o:{t:'boss',n:8},end:'Ten floors left. I would come with you. I have been practicing on the stairs behind the chapel. Eleven steps, then my knee goes.',r:{g:9500,xp:17,gem:['diamond',3]}},
  {t:'The Digging King',f:91,say:'Valroth wanted to find the bottom of the world. That is the whole story. There was no curse and no bargain. He started digging and could not bear to stop. Floor one hundred. Take Maren’s lantern. She would want to see it finished.',o:{t:'boss',n:9},end:'It is quiet. Listen. No, listen. It is quiet.',r:{g:25000,xp:30,gem:['ruby',3],sp:2}}]},
 {id:'bram',k:'peasant_man1',name:'Old Bram',role:'Smith',x:7,y:19,d:4,shop:'forge',
  idle:'Bring me what falls off the things you hit. I will turn it into something to hit them with.',
  end:'There is nothing left I can teach that hammer. Come by anyway. I talk while I work.',
  q:[
  {t:'Bring me the bad iron',f:1,say:'Goblins make iron the way they make soup, but it melts. Get me eight lumps and I will show you what a forge is for. My daughter Ilse used to run the bellows. You will have to do.',o:{t:'mat',i:0,n:8},end:'Awful stuff. Lovely. You can order anything from the forge now. Weapons, armor, the lot.',r:{g:50,xp:5,mat:[0,12]}},
  {t:'First of many',f:2,say:'Now use it. Order a piece from my forge. I do not care what. The first one is always ugly and you always keep it.',o:{t:'craft',n:1},end:'See? Ugly. Do not ever sell it.',r:{g:80,xp:5,mat:[0,8]}},
  {t:'Fold it again',f:8,say:'Ilse said a blade is never finished, only put down for a while. Bring your gear back and let me work it again. Five times, any pieces.',o:{t:'up',n:5},end:'She was nineteen when she went below to find better ore. I told her what we had was good enough. That was the wrong thing to say.',r:{g:300,xp:8,mat:[1,14]}},
  {t:'A place for a stone',f:15,say:'Ilse drew this. A setting in the grip, so the stone sits against your palm and wakes up when you swing. Put a gem in your gear and tell me what it feels like.',o:{t:'socket',n:1},end:'Warm? She wrote warm. Here in the margin. Look.',r:{g:500,xp:8,gem:['topaz',1]}},
  {t:'The ore she wanted',f:41,say:'Warden steel. That is what she was looking for, there is a page of it. It only forms where someone has stood a long time refusing to leave. Bring me thirty.',o:{t:'mat',i:4,n:30},end:'This is it. This is exactly how she drew it. There were hammer marks on some of these, you know. Small hammer.',r:{g:3000,xp:12,gem:['diamond',2]}},
  {t:'Small hammer',f:58,say:'I keep looking at those marks. Somebody was working ore on the fiftieth floor. If she got as far as the Ember Forge she would have lit it. Find me anything. Floor sixty-two, that is where I would go if I were stubborn.',o:{t:'find',f:62,what:'Ilse’s hammer'},end:'Her hammer. And the handle is worn smooth. That takes years. She had years down there. She lived, she worked. I can stand that. I can stand that.',r:{g:5000,xp:14,gem:['ruby',2]}},
  {t:'The last page',f:91,say:'The last page of her book is one weapon. No name. It wants Abyss glass, forty pieces, and a smith with nothing left to prove. I have one of those things.',o:{t:'mat',i:9,n:40},end:'Done. I called it Ilse. She would hate that. Take it where she was going.',r:{xp:20,item:'ilse'}}]},
 {id:'harl',k:'harl',name:'Harl',role:'Smeltmaster',x:10,y:6,d:6,shop:'smelt',q:[],
  end:'Everything melts if you are patient. Bring me scrap and whatever ore you have too much of. I keep the fire, you keep the metal.'},
 {id:'mira',k:'peasant_woman2',name:'Mira',role:'Healer',x:9,y:10,d:5,shop:'heal',
  idle:'Sit. Breathe. You are not as badly hurt as you are pretending to be.',
  end:'Every bed in this house is empty. I washed all the sheets today and cried like an idiot.',
  q:[
  {t:'The grey sleep',f:5,say:'Three children did not wake up this week. They breathe, they are warm, they do not wake. My books call it the grey sleep and say it rises from deep places. First I need bone ash from the catacombs. Ten pieces.',o:{t:'mat',i:1,n:10},end:'It slows it. Look, her color is better. It does not cure it. I need to know what they are breathing.',r:{g:250,xp:8,pots:6}},
  {t:'A bitter shell',f:22,say:'Eleven now. The antlions live in that air and never sleep, so the answer is in the shell. Fourteen plates. Please hurry. I do not say that often.',o:{t:'mat',i:2,n:14},end:'Little Wen opened her eyes and asked for bread. Then she went under again. But she asked for bread.',r:{g:800,xp:10,gem:['emerald',1]}},
  {t:'Cold keeps',f:33,say:'Frost shard, ground fine, under the tongue. It keeps them from sliding deeper while I work. Eighteen. Wrap your hands.',o:{t:'mat',i:3,n:18},end:'They are holding. All of them are holding. You look like you should be lying down too.',r:{g:1500,xp:11,pots:10}},
  {t:'The root of it',f:63,say:'I found it. The sleep is pollen. It comes from that rotten garden on the seventieth floor, up through every crack. Bring me the sap it feeds on. Twenty-two.',o:{t:'mat',i:6,n:22},end:'This is the cure. This is actually the cure. I have to boil it for two days. Talk to me while I do or I will fall asleep, and that would be embarrassing.',r:{g:4500,xp:13,gem:['amethyst',2]}},
  {t:'So it never comes back',f:71,say:'Wen is awake. They are all awake and extremely loud. Now burn that garden out so I never have to do this again. Sixty of whatever still walks in it.',o:{t:'kill',th:6,n:60},end:'Wen drew you a picture. You are the big one. The small one is a goblin. I think you are friends.',r:{g:6000,xp:16,gem:['sapphire',3]}}]},
 {id:'snig',k:'peddler_goblin',name:'Snig',role:'Gemcutter',x:16,y:17,d:6,shop:'gems',
  idle:'Three small shinies make one good shiny. This is all of goblin wisdom.',
  end:'Snig is king now. Very small kingdom. One chair. You may sit in it.',
  q:[
  {t:'Snig is not that kind',f:3,say:'Town people look at Snig and count spoons. Snig ran from Grubnak because Snig likes cutting stones, not throats. You want proof? Hit twenty-five cellar goblins. Snig will not even be sad. A little sad.',o:{t:'kill',th:0,n:25},end:'Snig was a little sad. Here. Snig cut this one for you.',r:{g:120,xp:6,gem:['ruby',1]}},
  {t:'Ten into one',f:12,say:'Now Snig teaches. Put ten poor stones on Snig’s wheel, any ten, get one better stone. Wheel picks which. Snig only pedals. Do it once. Do not lick the wheel.',o:{t:'gem',n:1},end:'You licked the wheel. Snig can tell.',r:{g:400,xp:8,gem:['sapphire',1]}},
  {t:'Brother',f:24,say:'Snig did not say before. Grubnak was Snig’s brother. Big brother. He carried Snig when Snig had the bad foot. Then he found the crown. There are champions still wearing his mark. Ten. Then it is finished.',o:{t:'champ',n:10},end:'Good. Finished. He carried Snig two whole days, you know. In the rain.',r:{g:1200,xp:10,gem:['topaz',2]}},
  {t:'Cousins in the maze',f:82,say:'Hobgoblins in the labyrinth are cousins who went down and forgot up. Snig wants to bring them home. You must knock them over first, they are like that. Fifty.',o:{t:'kill',th:8,n:50},end:'Four came up! Four! One already stole a spoon. Snig made him put it back. Snig is a good king.',r:{g:9000,xp:15,gem:['diamond',3]}}]},
 {id:'elsbeth',k:'peasant_woman1',name:'Elsbeth',role:'Tam’s sister',x:18,y:21,d:0,
  idle:'If you see a green scarf down there, it is his. I knitted it too long. He never complained.',
  end:'I hung the scarf by the door. It is too long for the hook. It touches the floor.',
  q:[
  {t:'Too long a scarf',f:3,say:'My brother Tam followed the lantern stories down. He leaves notes, he always has, since he was small. He would have left one near the top so I would not worry. Floor four, I think. He could never wait.',o:{t:'find',f:4,what:'Tam’s first note'},end:'“Els. It is not so bad. I met a goblin who cuts gems. Do not wait supper.” That idiot. That idiot, he was fine.',r:{g:120,xp:6,pots:3}},
  {t:'Second note',f:15,say:'He would leave another when he got frightened. He writes when he is frightened. Try floor seventeen.',o:{t:'find',f:17,what:'Tam’s second note'},end:'“Els. The dead here are only confused. I have been telling them what year it is. Some of them lie back down.” He has been talking to them. Of course he has.',r:{g:500,xp:9,gem:['amethyst',1]}},
  {t:'Third note',f:34,say:'It has been cold in his room. I know that means nothing. Floor thirty-six?',o:{t:'find',f:36,what:'Tam’s third note'},end:'“Els. The scarf is a very good scarf. I take back everything.” He never told me he hated it. I knew he hated it.',r:{g:1500,xp:11,gem:['sapphire',2]}},
  {t:'Fourth note',f:52,say:'I dream he is standing in front of a door. Would you look, around floor fifty-four? I will make you a scarf. A shorter one.',o:{t:'find',f:54,what:'Tam’s fourth note'},end:'“Els. I met a lady with a lantern. She has been holding a door a very long time and she is so tired. I said I would find her someone to take a turn.” Oh, Tam. No.',r:{g:3500,xp:13,gem:['emerald',2]}},
  {t:'The door',f:86,say:'I think I know what he did. I still need someone to go and see. Floor eighty-eight. Whatever you find, tell me the truth.',o:{t:'find',f:88,what:'A long green scarf'},end:'He was holding it shut. All this time the deep things came up slowly, one by one, and we thought we were lucky. We were not lucky. It was Tam. Thank you for telling me. Thank you for bringing it up.',r:{g:9000,xp:18,gem:['diamond',3],sp:1}}]},
 {id:'vesper',k:'guild_man',name:'Vesper',role:'Keeper of the Guild',x:16,y:7,d:6,shop:'respec',
  idle:'Every skill is a habit, and habits can be broken. I can help you forget, if you chose badly.',
  end:'I have started teaching again. Two pupils. They ask terrible questions. I am very happy.',
  q:[
  {t:'Professional interest',f:9,say:'I study what lives below. Quite harmless. Would you put down eight champions and tell me whether they hesitated first? I am collecting hesitations.',o:{t:'champ',n:8},end:'Three of them hesitated? You are certain? No, nothing. It is only that somebody taught them to do that.',r:{g:500,xp:9,gem:['topaz',1]}},
  {t:'A borrowed book',f:44,say:'There is a book in the lantern halls with my name in the front. I should like it back before you read it. Floor forty-six.',o:{t:'find',f:46,what:'Vesper’s book'},end:'You read it. Yes. He was my teacher. Master Oriel. We found the seal together. I said we should copy it down. He said we should open it.',r:{g:3000,xp:12,gem:['diamond',2]}},
  {t:'Dust and ink',f:71,say:'If I can write the seal again, it can be closed again. I need rune dust from the vault, twenty-five measures. He will know I am asking. Good. Let him.',o:{t:'mat',i:7,n:25},end:'My hands are shaking. Ignore them. The first line is right. I remember the first line.',r:{g:6000,xp:13,gem:['sapphire',3]}},
  {t:'Office hours',f:78,say:'Master Oriel sits on the eightieth floor. He is hollow now, there is only the curiosity left. End his lesson for him. And tell him I finished the copy.',o:{t:'boss',n:7},end:'Did he say anything? He asked if it was legible? Yes. That was him. That was really him.',r:{g:8000,xp:16,gem:['sapphire',3],sp:1}},
  {t:'The last line',f:95,say:'The seal needs a final line, written after the king is dead. I have left the page open on my desk. Come back, and we will write it together.',o:{t:'boss',n:9},end:'There. It says: “Closed by a friend of this house.” I hope that is all right. I was not sure what to call you.',r:{g:20000,xp:25,gem:['topaz',3]}}]},
 {id:'tobias',k:'wandering_trader',name:'Tobias',role:'Trader',x:20,y:16,d:7,shop:'store',
  idle:'Everything has a price. Mine are on the little cards.',
  end:'The museum opens at noon. You are on the poster. I made you taller.',
  q:[
  {t:'Souvenirs',f:6,say:'I owe money to a duke. Quite a large duke. But visitors will pay for anything with a grim story attached. Fetch me fifteen lumps of goblin iron and I shall call them “fragments of a crown”.',o:{t:'mat',i:0,n:15},end:'Sold out by lunch. A woman wept. I feel dreadful. Here is your share.',r:{g:450,xp:7}},
  {t:'Genuine antlion hat',f:26,say:'Hats. The duke’s wife saw a hat. Twenty chitin plates and nobody needs to know what a mandible is.',o:{t:'mat',i:2,n:20},end:'She wore it to a wedding. It hatched. The marriage is stronger than ever, apparently.',r:{g:2000,xp:10,gem:['ruby',2]}},
  {t:'Warm hands',f:53,say:'Pocket stoves! An ember core in a tin. I have tested them on myself. My eyebrows were a bit much anyway. Twenty-five cores.',o:{t:'mat',i:5,n:25},end:'The duke’s cellar is somewhat on fire. But he says we are even, because he cannot find the ledger.',r:{g:7000,xp:12,gem:['ruby',2]}},
  {t:'An honest exhibit',f:84,say:'I have been thinking. No more fragments of nothing. I want a museum. Real things, true labels, their names on the wall. Maren. Ilse. Tam. Bring me twenty horns for the door, and I will charge what people can pay.',o:{t:'mat',i:8,n:20},end:'I wrote the labels myself. I did not make anything up. It was surprisingly hard and I should like to do it again.',r:{g:12000,xp:15,gem:['amethyst',3]}}]},
 {id:'corin',k:'peasant_man2',name:'Corin',role:'Bounty board',x:12,y:18,d:1,shop:'bounty',
  idle:'More of them crawl up every day.',q:[]}];

// Corin's bounty asks for 20 more monsters each time it is paid, up to 200. The pay stays the same
const bountyN=st=>Math.min(200,40+20*st.c);
// ===================== CORIN SHOWS A NEW HERO AROUND =====================
// One after another, only for heroes who start fresh. P.tu: {c:chapter, s:started, n:count}, gone when it is over. The other stories wait until then.
// say: the offer, go: what to do now, at: where the arrow points, give: what Corin hands over (worked out in tutNeed)
const TUT=[
 {t:'A new face',say:'A new face! Welcome to Hearthstead. I am Corin, and I look after the bounty board. Names go up, people go down, and I like it best when they come back. So let me show you around first.',yes:'Good to meet you, Corin',o:{t:'meet'},end:'Good to meet you too. Now, I could not help noticing that your hands are empty. We should fix that.',r:{xp:2}},
 {t:'Empty hands',say:()=>`Nobody should walk into that hole without a weapon. I have some iron and a little coin put aside, enough for ${tutArm()}. Old Bram can make it for you.`,go:()=>`Take this to Old Bram at the smithy and have him make ${tutArm()}. Hold it in your hand when you come back, I want to see it.`,at:'bram',o:{t:'craft'},goal:()=>P.tu.n<tutMax()?`Craft ${tutArm()} at Old Bram’s forge`:'Equip your new weapon',end:'That will do nicely. Bram pretends not to care, but look at that edge.',r:{xp:3}},
 {t:'Three ferns',say:'Next, something for the bad days. Mira makes potions out of ferns, and I happen to have three. You will find more of them in the dungeon.',go:'Three ferns, and the coin for her trouble. Ask Mira to make you a potion.',at:'mira',o:{t:'brew'},goal:()=>'Make a potion with Mira',end:'Keep it close. The people who come back are the ones who drink before they need to.',r:{xp:3}},
 {t:'Bad iron, good ore',say:'Goblin iron is poor stuff, but Harl has a fire that can make something better of it. Scrap and iron go in, copper ore comes out. Try it once and you will know how.',go:'Here is the scrap and the goblin iron. Harl stands by the smelter. Ask him to make copper ore.',at:'harl',o:{t:'smelt'},goal:()=>'Smelt copper ore with Harl',end:'Copper ore! Bram will ask you for that one day, when he makes you something better.',r:{xp:3}},
 {t:'Somewhere safe',say:'You do not need that copper ore right now, and if you fall in the dungeon you might drop it down there. Put it in the bank. What lies in the bank stays yours.',go:'Put the copper ore in the bank. You can always come and get it when you need it.',at:'bank',o:{t:'stash'},goal:()=>'Store the copper ore in the bank',end:'Good. That is everything I can teach you. Go and explore the rest on your own now. Talk to people, look into every corner, and when you are ready for the dungeon, my board always has work.',r:{xp:3}}];
const tutMax=()=>{const o=TUT[P.tu.c].o.t;return o=='craft'?isBlade({s:'main',b:forgeW(P.cls)[0]})?2:1:o=='stash'?SMELTN:1},
 tutArm=()=>{const n=WEAPONS[forgeW(P.cls)[0]].n.toLowerCase();return tutMax()>1?'two '+n+'s':(/^[aeiou]/.test(n)?'an ':'a ')+n},
 tutSay=v=>typeof v=='function'?v():v;
// what the hero needs for the step that is still open
function tutNeed(){const t=TUT[P.tu.c].o.t,k=Math.max(0,tutMax()-P.tu.n);return!k?[]:t=='craft'?makeCost('main',forgeW(P.cls)[0],0,0).map(([a,n])=>[a,n*k]):t=='brew'?brewCost(1):t=='smelt'?SMELT.find(([a])=>a=='cu')[1]:t=='stash'?[['cu',SMELTN]]:[]}
// hands it over; with top only what is missing, so nobody gets stuck after losing it
function tutGive(top){const got=[],B=P.bank||{};for(const[k,n]of tutNeed()){const m=top?n-(k=='g'?P.gold+(B.gold||0):(P.mats[k]||0)+((B.mats||{})[k]||0)):n;if(m<=0)continue;if(k=='g'){P.gold+=m;got.push(m+' gold')}else{mat(k,m);got.push(m+' '+matName(k,m).toLowerCase())}}if(TUT[P.tu.c].o.t=='smelt')(P.fnd||(P.fnd={})).cu=1;return got}
function tutQuest(n){const st=P.tu,q=TUT[st.c],max=tutMax(),cur=Math.min(max,st.n),ok=q.o.t=='meet'||cur>=max&&(q.o.t!='craft'||wepIn(Object.values(P.eq)));return{npc:n,st,q,t:q.t,o:q.o,cur,max,on:st.s==1,done:st.s==1&&ok,ready:1,tut:1}}
// the copper counts as stored as soon as it lies in the bank
function tutStash(){const T=P&&P.tu;if(!T||!T.s||TUT[T.c].o.t!='stash'||T.n>=SMELTN)return;if(((P.bank.mats||{}).cu||0)>=SMELTN){T.n=SMELTN;say('Quest ready: '+TUT[T.c].t);snd('level',.4)}}
// where to go next: Corin, the one he sent you to, or the bank
function tutAt(){if(!P||!P.tu||fl||trip)return null;const q=tutQuest(),id=q.on&&!q.done&&(q.o.t!='craft'||q.cur<q.max)?q.q.at:'corin';if(q.on&&!q.done&&id=='corin')return null;if(id=='bank')return{x:BANK.x,y:BANK.y};const n=NPCS.find(n=>n.id==id);return{x:n.wx,y:n.wy,n}}
// once Corin is done, the way to the dungeon is shown until the first monster has fallen
const toCave=()=>!!P&&!P.tu&&!fl&&!trip&&P.deep<2&&!P.kills&&!!exit;
const tutGoal=()=>{const q=tutQuest();return!q.on?'Talk to Corin':q.done?'Return to Corin':q.q.goal()};
// ===================== THE DAILY QUEST BOARD =====================
// Three quests a day for each hero, new ones at midnight on the player's own clock: one hunt, one harder fight, one errand.
// P.dq: {d:day, r:how often refreshed today, s:looked at, q:[{k:kind, n:needed, c:done so far, o:reward taken, th:area, g:gold, x:XP, e:extra: m material, g gem, b blood stones}]}
const nice=n=>{const p=10**Math.max(0,Math.floor(Math.log10(n))-1);return Math.max(1,Math.round(n/p)*p)},someOf=(...a)=>a[Math.random()*a.length|0];
const DAILY={
 kill:{s:0,t:q=>`Defeat ${q.n} monsters in the dungeon`,n:()=>someOf(60,75,90)},
 area:{s:0,t:q=>`Defeat ${q.n} monsters in the ${THEMES[q.th].name}`,n:()=>someOf(40,50,60)},
 champ:{s:1,t:q=>`Defeat ${q.n} champions`,n:()=>someOf(3,4,5)},
 boss:{s:1,t:q=>`Defeat ${q.n} bosses or mini bosses`,n:()=>2,ok:()=>P.deep>=6},
 down:{s:1,t:q=>`Descend ${q.n} times`,n:()=>someOf(3,4,5),ok:()=>P.deep<96},
 trip:{s:1,t:q=>`Defeat ${q.n} monsters on expeditions`,n:()=>someOf(100,120,150),ok:()=>P.level>=12},
 gold:{s:2,t:q=>`Pick up ${GOLDF(q.n)} gold`,n:()=>Math.ceil(nice(BAL.gold(P.deep)*someOf(35,45,55))/10)*10},
 mat:{s:2,t:q=>`Pick up ${q.n} materials`,n:()=>someOf(20,25,30)},
 craft:{s:2,t:q=>`Craft ${q.n} pieces of gear`,n:()=>2,ok:()=>P.deep>=4},
 up:{s:2,t:q=>`Enhance your gear ${q.n} times`,n:()=>3,ok:()=>P.deep>=6}};
const DAILYPAY=[[60,24],[80,30],[45,16]]; // gold and XP of the three places on the board, counted in ordinary monsters of the hero's deepest floor
const today=()=>{const d=new Date;return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const dailyLeft=()=>{const d=new Date,e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1),m=Math.max(1,Math.ceil((e-d)/6e4));return m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60} min`};
function rollDaily(old=[]){return[0,1,2].map(s=>{const all=Object.keys(DAILY).filter(k=>DAILY[k].s==s&&(!DAILY[k].ok||DAILY[k].ok())),L=all.filter(k=>!old.some(q=>q.k==k)),k=someOf(...(L.length?L:all)),f=P.deep,t=themeOf(f),q={k,c:0,o:0,th:k=='area'?Math.max(0,t-someOf(0,0,1)):t,g:nice(BAL.gold(f)*DAILYPAY[s][0]*(.9+Math.random()*.2)),x:nice(BAL.xp(f)*DAILYPAY[s][1])};q.n=DAILY[k].n();
 q.e=s==0?['m',t,someOf(6,8,10)]:s==1?(k=='boss'||k=='trip'?['b','',2]:someOf(['b','',1],['g',anyGem(),gemQ(f)])):someOf(['m','rs',1],['m','f',4],['b','',1]);return q})}
function dailyPay(q){q.o=1;passXp(PASSKILL.daily);P.gold+=q.g;gainXp(q.x);if(q.e[0]=='b')P.bs=(P.bs||0)+q.e[2];else if(q.e[0]=='g')gem(q.e[1],q.e[2],1);else mat(q.e[1],q.e[2])}
// called while the hero is in town: a new day brings new quests, and pays what was finished but not collected
function daily(){const d=today(),D=P.dq;if(D&&D.d>=d&&D.d-d<2)return D;if(D){const L=D.q.filter(q=>q.c>=q.n&&!q.o);L.forEach(dailyPay);if(L.length)say('Yesterday’s quest rewards are in your bag',4200)}P.dq={d,r:0,s:0,q:rollDaily()};return P.dq}
function dqTick(k,n=1,th){const D=P&&P.dq;if(!D)return;for(const q of D.q)if(q.k==k&&!q.o&&q.c<q.n&&(k!='area'||q.th==th)){q.c=Math.min(q.n,q.c+n);if(q.c>=q.n){say('Daily quest done: '+DAILY[k].t(q),3600,'#ffd34a');snd('level',.45)}}}
const dailyCost=()=>nice(BAL.gold(P.deep)*60)*2**Math.min(12,P.dq.r);
// ===================== THE SEASON PASS =====================
// 60 levels, a new season every 90 days, on the same day for everybody (Manila date). The ranked season runs on the same days (private.season_no on the server). Defeated monsters and daily quests fill it. Every hero has an own pass.
// P.sp: {s:season, x:points, c:[levels whose reward was collected]}
const SEASON0=Math.floor(Date.UTC(2026,11,28)/864e5),SEASOND=90,PASSTOP=60,FRAMEPASS=5;
// rewards: g gold, p potions [healing or mana, grade 1 to 3, how many], bs blood stones, gem [grade, how many], m random materials of the hero's deepest floor,
// fr a portrait frame: the first season's own. Later seasons pay 8 blood stones there until they have a frame too
const PASSFREE=[[1,'g',500],[5,'p','h',3,3],[10,'fr',1],[15,'bs',6],[20,'gem',3,1],[25,'g',2000],[30,'m',10],[35,'bs',9],[40,'g',3000],[45,'bs',10],[50,'gem',3,2],[55,'m',15],[60,'fr',FRAMEPASS]];
const PASSKILL={mob:1,champ:4,mini:20,boss:60,daily:100},PASSTRIP=.1, // expeditions give a tenth of the points
 passNeed=l=>300+10*l;
const seasDay=()=>Math.floor((Date.now()+288e5)/864e5),seasonNow=()=>Math.max(1,Math.floor((seasDay()-SEASON0)/SEASOND)+1),seasonLeft=()=>Math.max(1,SEASON0+seasonNow()*SEASOND-seasDay());
function passAt(x){let l=1;while(l<PASSTOP&&x>=passNeed(l)){x-=passNeed(l);l++}return{l,x:l<PASSTOP?x:0,n:l<PASSTOP?passNeed(l):0}}
// the premium pass, every level between the free ones (whose rewards show in both rows but are given once): [level, reward, reward ...]. it: a material by its key, fa: a portrait, co: a costume
const PASSPAID=[[2,['it','rs',1]],[3,['g',1000]],[4,['bs',6]],[6,['p','m',3,3],['p','h',2,3]],[7,['it','s',10],['m',10]],[8,['it','xb',1]],[9,['co','ember']],
 [11,['g',1500]],[12,['p','h',3,5]],[13,['gem',3,1]],[14,['bs',6]],[16,['m',10]],[17,['it','rs',2]],[18,['it','co',2]],[19,['it','xb',2]],
 [21,['g',2000]],[22,['p','m',3,5]],[23,['it','f',20]],[24,['bs',7]],[26,['m',15]],[27,['it','co',5]],[28,['gem',3,1]],[29,['g',1500]],
 [31,['g',2500]],[32,['p','h',3,5]],[33,['it','s',30]],[34,['bs',7]],[36,['fa',16]],[37,['m',15]],[38,['it','rs',3]],[39,['it','co',5]],
 [41,['g',3000]],[42,['p','m',3,5]],[43,['gem',3,2]],[44,['bs',7]],[46,['m',20]],[47,['it','co',5]],[48,['g',2000]],[49,['m',20]],
 [51,['g',4000]],[52,['p','h',3,10]],[53,['gem',3,2]],[54,['bs',8]],[56,['g',5000]],[57,['it','co',5]],[58,['bs',10]],[59,['co','guard']]];
const PASSALL=[...PASSFREE.map(([l,...r])=>[l,r]),...PASSPAID].sort((a,b)=>a[0]-b[0]),passPaid=l=>PASSPAID.some(r=>r[0]==l);
const passList=()=>P.sp&&P.sp.s>1?PASSALL.map(([l,...R])=>[l,...R.map(r=>/^(fr|fa|co)$/.test(r[0])?['bs',8]:r)]):PASSALL;
const passReady=()=>{if(!P.sp)return[];const l=passAt(P.sp.x).l;return passList().filter(r=>r[0]<=l&&!P.sp.c.includes(r[0])&&(P.sp.p||!passPaid(r[0])))};
function passGive([k,a,b,n],got){if(k=='g'){P.gold+=a;got.push(GOLDF(a)+' gold')}else if(k=='bs'){P.bs=(P.bs||0)+a;got.push(a>1?a+' blood stones':'1 blood stone')}else if(k=='p'){addPot(a,b,n);got.push(n+' '+potName(a,b).toLowerCase()+'s')}
 else if(k=='fr'){if(P.frs.includes(a)&&a<FRAMEPASS)return passGive(['bs',FRAMEBS],got);if(!P.frs.includes(a))P.frs.push(a);P.fr=a;got.push('the '+FRAMES[a].toLowerCase()+' frame')}
 else if(k=='fa'){if(!P.faces.includes(a))P.faces.push(a);P.face=a;got.push('the '+FACES[a].n+' portrait')}
 else if(k=='co'){if(!P.cos.includes(a))P.cos.push(a);P.cw[COSTUMES[a].s]=a;got.push(COSTUMES[a].n)}
 else if(k=='it'){mat(a,b);got.push(b+' '+matName(a,b).toLowerCase())}
 else if(k=='gem')for(let i=0;i<b;i++){const j=anyGem();gem(j,a,1);got.push('1 '+GRADE[a].toLowerCase()+' '+GEMS[j].n.toLowerCase())}
 else{const all=[themeOf(P.deep),...rawsAt(P.deep)],M={};for(let i=0;i<a;i++){const j=someOf(...all);M[j]=(M[j]||0)+1}for(const j in M){mat(j,M[j]);got.push(M[j]+' '+matName(j,M[j]).toLowerCase())}}}
function passPay([l,...R]){const got=[];P.sp.c.push(l);for(const r of R)passGive(r,got);return got.join(', ')}
// collects everything that is ready and says it short
function passAll(){const c=()=>[P.gold,P.bs||0,npot('h')+npot('m'),Object.values(P.gems).reduce((a,g)=>a+g[3],0),Object.entries(P.mats).reduce((a,[k,b])=>k=='rs'||k=='xb'?a:a+b,0),P.mats.rs||0,P.mats.xb||0,P.frs.length+P.faces.length+P.cos.length],a=c(),L=passReady();L.forEach(passPay);
 return c().map((v,i)=>[v-a[i],i]).filter(([n])=>n>0).map(([n,i])=>i==7?n>1?n+' new looks':'a new look':GOLDF(n)+' '+['gold','blood stone','potion','polished gem','material','return scroll','exp boost potion'][i]+(i&&n>1?'s':'')).join(', ')}
// a new season starts empty. What was earned but not collected in the old one is paid first
function season(){const s=seasonNow(),D=P.sp;if(D&&D.s>=s)return D;if(D){const L=passReady();L.forEach(passPay);if(L.length)say('Last season’s rewards are in your bag',4200)}return P.sp={s,x:0,c:[]}}
function passXp(n){if(!P)return;const D=P.sp||season(),a=passAt(D.x).l;D.x+=n;const b=passAt(D.x).l;if(b>a){const r=PASSALL.some(r=>r[0]>a&&r[0]<=b&&(D.p||!passPaid(r[0])));say(`Season pass level ${b}${r?': reward ready':''}`,3200,'#ffd34a')}}
