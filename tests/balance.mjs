const E=await import('../engine.mjs')
import {performance} from 'node:perf_hooks'
const length=Number(process.env.WAVES||15)
const N=+process.argv[2]||40, OFFSET=Number(process.env.SEED_OFFSET||48), strategies=process.env.STRATEGY?process.env.STRATEGY.split(','):['quick','reroll','balanced','mixedRitual','power','vitality','haste','guard','frost','fortress','straight','cannon','assassin','itemsOnly','badgesOnly','trainOnly','noShopDrill','ritualSpam','adaptive','decoy','veteran','frostTactical'];
const focus={bow:[2],ice:[3],cannon:[4],assassin:[6],shield:[1],priest:[5],straight:[7,8],cannonspam:[4],frost:[3,4],frostTactical:[3,4],fortress:[1,5]};let policy='balanced';const essenceGoal={power:"atk",vitality:"hp",haste:"haste",guard:"guard"},ritualPolicies=["mixedRitual","power","vitality","haste","guard","frost","frostTactical","fortress","straight","ritualSpam"];const noShop=["quick","reroll","noShopDrill"];
const rolePower={1:1.04,2:1.14,3:1.0,4:1.18,5:1.1,6:1.12,7:1.12,8:1.16};
function scoreUnit(s,u){let st=E.stats(s,u.role,u.hand,u.sub,u.marks);return (st.hp/13/(1-(st.guard||0))+st.atk*1.5*(1+(st.haste||0)))*(rolePower[u.role]||1)*(focus[policy]?.includes(u.role)?(policy==='cannonspam'?1.85:policy==='frostTactical'?1.16:1.40):1)+(u.group&&!u.sub?8:0)}
function composition(units,s){let front=units.filter(u=>[1,6,8].includes(u.role)).length,heal=units.filter(u=>u.role===5).length,ranged=units.filter(u=>[2,3,4,7].includes(u.role)).length;let n=units.length;let counter=0;if(s.wave%5===0){let plan=E.BOSS_PLANS[s.wave];for(let r of plan.roles)if(units.some(u=>r.ids.includes(u.role)))counter+=9}let focusCount=units.filter(u=>focus[policy]?.includes(u.role)).length,bonus=focus[policy]?Math.min(policy==='cannonspam'?7:3,focusCount)*(policy==='cannonspam'?22:12):0;
 if(policy==='frostTactical'){let ice=units.filter(u=>u.role===3).length,cannon=units.filter(u=>u.role===4).length,guard=units.filter(u=>[1,8].includes(u.role)).length;bonus=(ice?18:0)+(cannon?18:0)+(ice&&cannon?24:0)+(guard?20:-38)+(heal?12:n>=4?-25:0)-Math.max(0,ice-1)*15-Math.max(0,cannon-2)*13}
 return bonus+counter+(front?0:-30)+(front>=2&&n>=5?8:0)+(heal?16:0)-(heal>=2?12*(heal-1):0)+(ranged>=2?12:0)+(units.some(u=>u.role===4)&&s.wave>=4?9:0)+(units.some(u=>u.role===6)&&s.wave>=6?8:0)}
function evaluate(s,o,strategic=false){let raw=o.rank*5+o.cash*2+o.pop*3;if(o.kind==='cash')return strategic&&E.usedPop(s)>=s.pop&&s.wave>4?12:-20;if(o.facility){let f=E.facilities(s).find(f=>f.type===o.facility);return strategic?(f?.lv===2?18:(!f?44:38))+([3,4,5,2].includes(o.facility)?7:0):60}
 if(!strategic)return raw;
 let units=o.units.map(u=>({...u,hand:o.kind}));let existing=s.units.filter(u=>!u.sub),total=existing.concat(units);let inc=units.reduce((x,u)=>x+scoreUnit(s,u),0);
 let need=Math.max(0,E.usedPop(s)+o.pop-s.pop);if(need&&s.gold<(E.COSTS[s.pop+1]||100)){let bad=existing.sort((a,b)=>scoreUnit(s,a)-scoreUnit(s,b)).slice(0,need);inc-=bad.reduce((x,u)=>x+scoreUnit(s,u),0);total=total.filter(u=>!bad.includes(u))}
 return inc/3+raw*.55+composition(total,s)-composition(existing,s)}
function pick(s,str){let opts=E.options(s);if(str==='quick'||str==='reroll')return opts[0];return [...opts].sort((a,b)=>evaluate(s,b,true)-evaluate(s,a,true))[0]}
function rollSmart(s,str){if(!s.rolled)E.roll(s);if(str==='quick')return;while(s.rerolls){let o=pick(s,str),f=focus[str];if((o.kind==='five'||o.kind==='four'||o.kind==='full'||o.kind==='big')&&(!f||o.units.some(u=>f.includes(u.role))||o.kind==='five'))break;let frequency={};s.dice.forEach(d=>frequency[d.value]=(frequency[d.value]||0)+1);let top=+Object.keys(frequency).sort((a,b)=>frequency[b]-frequency[a])[0];
 if(str==='straight'){let best=[1,2].map(start=>{let vals=new Set(s.dice.map(d=>d.value).filter(v=>v>=start&&v<=start+4));return {start,vals}}).sort((a,b)=>b.vals.size-a.vals.size)[0];let kept=new Set;for(let d of s.dice){d.locked=best.vals.has(d.value)&&!kept.has(d.value);if(d.locked)kept.add(d.value)}}
 else if(f&&f[0]<=6&&f.some(r=>frequency[r]>=2||frequency[r]===1&&frequency[top]<3)){let want=[...f].sort((a,b)=>(frequency[b]||0)-(frequency[a]||0))[0];s.dice.forEach(d=>d.locked=d.value===want)}
 else if(o.kind==='big'||o.kind==='small'){let set=new Set(o.ids);s.dice.forEach((d,i)=>d.locked=set.has(i))}
 else s.dice.forEach(d=>d.locked=d.value===top&&frequency[top]>1);if(!E.roll(s))break;}}
function buyCraft(s,str){
 if(noShop.includes(str)||["trainOnly","supplyOnly","rescue"].includes(str))return;
 const reserve=s.pop<7?(E.COSTS[s.pop+1]||0):0,budget=s.gold-(s.wave===1?5:(s.wave<10?reserve:Math.floor(reserve*.85)));
 const desired=focus[str]?.find(r=>r<=6)||4,active=r=>s.units.some(u=>u.role===r),points=E.ritualInfo(s).points;
 let scores={I01:15,I02:20,I03:str==="straight"?36:18,I04:26,I05:24,I06:s.wave<=12?23:8,I07:0,E01:s.wave<10?28:3,E02:s.wave<7?25:2,E03:32,E04:s.wave<11?24:5,E05:ritualPolicies.includes(str)&&s.wave<11?37:0,E06:s.wave<=13?32:18,E07:33,T01:active(1)||s.units.some(u=>u.hand==="pair")?25:15,T02:s.units.some(u=>u.group)?34:16,T03:s.units.some(u=>u.hand==="four")?32:14,T04:active(3)&&active(4)||str==="frost"?48:active(3)||active(4)?19:0,T05:active(1)&&active(5)||str==="fortress"?43:active(1)||active(5)?17:0,T06:active(7)&&active(8)||str==="straight"?45:active(7)||active(8)?20:0};
 let picks=s.shop.map((id,i)=>({id,i,score:(scores[id]||0)})).filter(({id,score})=>id&&score>0&&E.price(s,id)<=budget&&(E.ITEMS[id].type!=="单次"||s.inventory.length<2)&&(str!=="itemsOnly"||E.ITEMS[id].type==="单次")&&(str!=="badgesOnly"||E.ITEMS[id].type==="纹章")&&(!["adaptive","frostTactical"].includes(str)||E.ITEMS[id].type!=="单次"||["I01","I06"].includes(id))).sort((a,b)=>b.score-a.score);
 for(let {id,i} of picks){
  if(E.ITEMS[id].type!=="刻印"){if(E.buy(s,i))return;continue}
  let targets=[];for(let di=0;di<5;di++)for(let fi=0;fi<6;fi++)if(E.canEngrave(s,di,fi,id)&&!(id==="E01"&&s.dice[di].faces[fi].value===desired)){let role=s.dice[di].faces[fi].value;let score=(id==="E05"&&essenceGoal[str]&&E.ROLE_ESSENCE?.[role]?.includes(essenceGoal[str])?7:0)+(role===desired?4:0)+(active(role)?1:0);if(id==="E01")score=(role===desired-1?4:0)+s.dice[di].faces.filter(f=>f.value===desired).length;targets.push({di,fi,score,mark:"atk",target:desired,delta:1})}
  targets.sort((a,b)=>b.score-a.score);if(targets.length&&E.buy(s,i,targets[0]))return
 }
}
function checkRewind(s,str){if(!E.canRewind||!E.canRewind(s)||s.gold<3+(s.pop<7?Math.floor((E.COSTS[s.pop+1]||0)*.5):0))return;let val=evaluate(s,pick(s,str),true),before=s.dice.map(d=>({...d}));s.undoRoll.forEach((d,j)=>Object.assign(s.dice[j],d));let after=evaluate(s,pick(s,str),true);s.dice=before;if(after>val+3)E.buyRewind(s)}
function smartItems(s,str){if(noShop.includes(str)||["trainOnly","badgesOnly","supplyOnly"].includes(str))return;
 for(let i=s.inventory.length-1;i>=0;i--){
  let id=s.inventory[i],curr=pick(s,str),val=evaluate(s,curr,true),best=null,bestVal=val+2;
  if(id==="I06"){let r=focus[str]?.find(x=>x<=6)||4,choices=s.dice.filter(d=>d.value===r&&E.itemTargets(s,id,d.id).length);if(!choices.length){let counts={};for(let d of s.dice)if(d.value>0)counts[d.value]=(counts[d.value]||0)+1;choices=s.dice.filter(d=>E.itemTargets(s,id,d.id).length).sort((a,b)=>counts[b.value]-counts[a.value])}if(choices.length&&s.wave<length)E.useItem(s,i,choices[0].id);continue}
  if(id==="I07"){if(E.itemTargets(s,id,0).length){let before=s.dice.map(d=>({...d}));s.undoRoll.forEach((d,j)=>Object.assign(s.dice[j],d));let newV=evaluate(s,pick(s,str),true);s.dice=before;if(newV>val+2)E.useItem(s,i,0)}continue}
  if(id==="I01"){if(curr.rank<4||curr.kind==="small"&&str==="straight"){if(E.useItem(s,i,0)){s.dice.forEach(d=>d.locked=false);rollSmart(s,str);checkRewind(s,str)}}continue}
  for(let d of s.dice){if(d.value===0)continue;let values=E.itemTargets?E.itemTargets(s,id,d.id).map(c=>({v:c.value,arg:c.arg})):id==='I02'?[-1,1].map(delta=>({v:(d.value-1+delta+6)%6+1,arg:delta})):id==='I04'?s.dice.filter(x=>x.id!==d.id&&x.value!==d.value&&x.value>0).map(x=>({v:x.value,arg:x.id})):id==='I05'?[{v:0,arg:null}]:id==='I03'?E.glueOptions(s,d.id).map(v=>({v,arg:v})):[];for(let {v,arg} of values){if(v===null)continue;let old=d.value;d.value=v;let sc=evaluate(s,pick(s,str),true);d.value=old;if(sc>bestVal){bestVal=sc;best={di:d.id,arg}}}}
  if(best)E.useItem(s,i,best.di,best.arg)
 }
}
function adaptiveBuy(s,str){
 if(!["adaptive","frostTactical","rescue"].includes(str)||s.inventory.length>=3)return;
 let val=evaluate(s,pick(s,str),true),best=null;
 let budget=s.gold-(s.pop<7?Math.floor((E.COSTS[s.pop+1]||0)*.5):0)-2;
 for(let [idx,id] of s.shop.entries()){
  if(!id||E.ITEMS[id].type!=="单次"||E.price(s,id)>budget||["I01","I06","I07"].includes(id))continue;
  let gain=0;for(let d of s.dice)for(let c of E.itemTargets(s,id,d.id)){if(c.value===null)continue;let old=d.value;d.value=c.value;gain=Math.max(gain,evaluate(s,pick(s,str),true)-val);d.value=old;}
  if(gain>5&&(!best||gain/E.price(s,id)>best.score))best={idx,id,score:gain/E.price(s,id)};
 }if(best)E.buy(s,best.idx)
}
function replaceIds(s,o,need,str){let list=s.units.filter(u=>!u.sub);if(['quick','reroll'].includes(str))return list.sort((a,b)=>scoreUnit(s,a)-scoreUnit(s,b)).slice(0,need).map(u=>u.id);let out=[];for(let i=0;i<need;i++){let best=null,score=-Infinity;for(let u of list){if(out.includes(u.id))continue;let after=list.filter(t=>!out.includes(t.id)&&t.id!==u.id).concat(o.units.map(u=>({...u,hand:o.kind})));let v=composition(after,s)-scoreUnit(s,u)/4;if(v>score){score=v;best=u}}if(best)out.push(best.id)}return out}
function trainAndSupply(s,str){if(noShop.includes(str)||str==='itemsOnly'||str==='badgesOnly')return;
 let roles=[...new Set(s.units.map(u=>u.role))];let reserved=s.pop<7?Math.floor((E.COSTS[s.pop+1]||0)*.6):0;
 // choose class-wide investments that support a developed roster, instead of endlessly replacing it
 let candidates=roles.map(r=>({r,c:E.trainingCost(s,r),n:s.units.filter(u=>u.role===r).length})).filter(t=>t.c&&t.c<=s.gold-reserved);candidates.sort((a,b)=>(b.n*4+([4,6,2,5,1].includes(b.r)?3:0))-(a.n*4+([4,6,2,5,1].includes(a.r)?3:0)));if(!["supplyOnly","rescue"].includes(str)&&candidates.length&&s.wave>=3&&s.wave!==5&&s.wave!==10){let {r}=candidates[0];E.train(s,r,r===1||r===8?'hp':'atk')}
 if(str!=='trainOnly'&&[4,5,7,8,10,13,14,15].includes(s.wave)&&s.supplies.length<1){let hasArmor=E.WAVES[s.wave-1].batches.some(a=>a.includes('armor')||a.includes('eliteArmor'));let gear=E.BOSS_PLANS[s.wave]?.supply||(hasArmor?'bomb':'ward');let threshold=["supplyOnly","rescue"].includes(str)?E.SUPPLIES[gear].cost+Math.min(3,reserved):4+Math.min(4,reserved);if(s.gold>=threshold)E.buySupply(s,gear)}
}
function position(s,str){if(['quick','reroll'].includes(str))return;let occupied=new Set();let ord=s.units.filter(u=>!u.sub).sort((a,b)=>Number([1,6,8].includes(b.role))-Number([1,6,8].includes(a.role)));for(let u of ord){let col=[1,8].includes(u.role)?5:u.role===6?4:u.role===5?1:2;let y=[1,2,0,3].find(y=>!occupied.has(col+','+y));if(y===undefined){col=3;y=[0,1,2,3].find(y=>!occupied.has(col+','+y))}occupied.add(col+','+y);let members=s.units.filter(x=>x.id===u.id||(u.group&&x.group===u.group));for(let m of members){m.x=col;m.y=y}}}
function run(seed,str){policy=str;let sacrifices=0,ritualPoints=0,drills=0,itemBought={},itemUsed={},compositionCounts=Array(9).fill(0);let s=E.newGame(seed,'standard',process.env.DIFFICULTY||(str==='veteran'?'veteran':'standard'),length),time=0,r=[];
 while(s.phase!=='end'){
  if(["frost","frostTactical","adaptive"].includes(str)&&E.canOrder&&s.wave>=3&&s.wave<=12&&(s.orderVouchers>0||s.gold>=9+Math.floor((E.COSTS[s.pop+1]||0)*.25))){
  const wanted=["frost","frostTactical"].includes(str)&&s.units.some(u=>u.role===3)&&s.units.some(u=>u.role===4)?"T04":s.units.some(u=>u.role===3)&&s.units.some(u=>u.role===4)?"T04":s.units.some(u=>u.role===1)&&s.units.some(u=>u.role===5)?"T05":s.units.some(u=>u.role===7)&&s.units.some(u=>u.role===8)?"T06":null;
  if(wanted&&!s.badges.includes(wanted)&&!s.shop.includes(wanted)&&E.canOrder(s,"badge")){const slots=E.orderSlots(s,"badge");let i=slots.find(i=>s.shop[i]&&E.ITEMS[s.shop[i]].type==="单次")??slots[0];E.refreshShop(s,false,"badge",i)}
 }
 if(s.orderVouchers>0&&!noShop.includes(str)&&!["trainOnly","supplyOnly","rescue"].includes(str)&&E.canOrder){let order=str==="itemsOnly"?"instant":str==="badgesOnly"?"badge":s.wave<10?"engrave":"badge";if(E.canOrder(s,order)){let slots=E.orderSlots(s,order);let i=slots.find(i=>!s.shop[i])??slots.find(i=>E.ITEMS[s.shop[i]]?.type==="单次")??slots[0];E.refreshShop(s,false,order,i)}}
 let beforeInv=[...s.inventory],beforeShop=s.shop.slice(),beforeBadges=s.badges.slice();buyCraft(s,str);for(let i=0;i<3;i++)if(beforeShop[i]&&!s.shop[i])itemBought[beforeShop[i]]=(itemBought[beforeShop[i]]||0)+1;rollSmart(s,str);if(!noShop.includes(str)&&!["trainOnly","badgesOnly","supplyOnly"].includes(str))checkRewind(s,str);let afterShop=s.shop.slice();adaptiveBuy(s,str);for(let i=0;i<3;i++)if(afterShop[i]&&!s.shop[i])itemBought[afterShop[i]]=(itemBought[afterShop[i]]||0)+1;let inv=[...s.inventory];smartItems(s,str);for(let id of inv.filter((id,i,a)=>a.slice(0,i+1).filter(x=>x===id).length>s.inventory.filter(x=>x===id).length))itemUsed[id]=(itemUsed[id]||0)+1;
  let o=pick(s,str);if(E.usedPop(s)+o.pop>s.pop)while(E.usedPop(s)+o.pop>s.pop&&E.expand(s)){}
  let need=Math.max(0,E.usedPop(s)+o.pop-s.pop),replace=replaceIds(s,o,need,str);
  if(!E.stageHand(s,o))throw Error('stage '+s.wave);
  if(s.reserve){
   const inc=o.units.reduce((v,u)=>v+scoreUnit(s,{...u,hand:o.kind}),0);
   const lost=s.units.filter(u=>replace.includes(u.id)||u.group&&s.units.some(a=>replace.includes(a.id)&&a.group===u.group)).reduce((v,u)=>v+scoreUnit(s,u),0);
   const full=need>0,selectDrill=!['quick','reroll'].includes(str)&&full&&inc<=lost+12;
   if(ritualPolicies.includes(str)&&full&&s.wave>=3&&s.gold>=4&&(inc<=lost+28||str==="ritualSpam")){
    let p=E.reserveSacrificePreview(s),choices=p.choices||["atk","hp"],desired=essenceGoal[str]||({frost:"haste",frostTactical:"haste",fortress:"guard",straight:"haste"})[str],stat;
    if(desired)stat=choices.includes(desired)?desired:null;
    else stat=[...choices].sort((a,b)=>(s.ritual[a]||0)-(s.ritual[b]||0))[0];
    if(stat&&p.eligible&&E.sacrificeReserve(s,stat)){sacrifices++;ritualPoints+=p.points}
   }
   if(s.reserve&&selectDrill&&E.drillReserve(s,s.wave%5===0&&s.units.filter(u=>[1,6,8].includes(u.role)).length<2?'hp':'atk'))drills++;
   if(s.reserve&&!E.deployReserve(s,replace))throw Error('deploy '+s.wave)
  }
  if(s.facOffer){let chosen=str==="decoy"&&s.facOffer.choices.includes(1)?1:s.facOffer.choices.find(t=>[4,5,2,3].includes(t))??s.facOffer.choices[0];if(!E.chooseFacility(s,chosen,0))throw Error('facility')}
  // Spend surplus earlier to avoid missing capacity, allow every policy to expand
  if(E.usedPop(s)===s.pop&&s.wave>=4&&s.gold>=(E.COSTS[s.pop+1]||Infinity)&&s.wave%2===0)E.expand(s)
  trainAndSupply(s,str);position(s,str);if(E.placeDecoy&&E.facilities(s).some(f=>f.type===1))E.placeDecoy(s,"front",1);for(let u of s.units)compositionCounts[u.role]++;
  if(process.env.FORGE==="1")for(const k of Object.keys(E.FORGE))E.forge(s,k);
  if(process.env.AMMO)E.setAmmo(s,process.env.AMMO);if(process.env.SOUL)E.setSoul(s,process.env.SOUL);let b=E.startBattle(s);if(!b)throw Error('start '+s.wave);b.auto=true;
  for(let j=0;j<2400&&!b.done;j++){E.step(s,b,.05)}
  if(!b.done)throw Error('no end '+s.wave);
  r.push({wave:s.wave,won:b.win,base:b.base,time:b.t,leaks:b.leaks,deaths:b.fallen,defended:b.killed,pop:s.pop,gold:s.gold,damage:b.damage,frostfire:b.counters.frostfire||0,ironward:b.counters.ironward||0,straightLink:b.counters.straightLink||0,carLeak:b.counters.carLeak||0,carIntercept:b.counters.carIntercept||0,carDisarm:b.counters.carDisarm||0,frostShatter:b.counters.frostShatter||0,frostCover:b.counters.frostCover||0,decoyAbsorb:b.counters.decoyAbsorb??(b.units.find(u=>u.decoy)?.taken||0),decoyPulled:b.counters.decoyPulled||0,decoyBombs:b.counters.decoyBombs||0,decoyPresent:b.units.some(u=>u.decoy)?1:0});E.finishBattle(s,b);time+=b.t;if(s.phase==='result')E.nextWave(s)
 }
 return {won:s.result.won,wave:s.wave,base:s.base,log:r,gold:s.gold,spent:s.shopSpend,engrave:s.dice.flatMap(d=>d.faces).filter(f=>f.modified).length,uses:s.shopUses,time,sacrifices,ritualPoints,drills,essence:s.ritual,itemBought,itemUsed,compositionCounts,orders:s.shopOrders||0,rewinds:s.rewindUses||0,recasts:s.recastUses||0}}
const start=performance.now(),avg=(a,f)=>Math.round(a.reduce((n,v)=>n+f(v),0)/Math.max(1,a.length)*10)/10;
for(let strategy of strategies){let runs=[];for(let i=1;i<=N;i++)runs.push(run(((i+OFFSET)*2654435761)>>>0,strategy));let wins=runs.filter(r=>r.won),sum=(key)=>runs.reduce((o,r)=>{for(let [k,v] of Object.entries(r[key]))o[k]=(o[k]||0)+v;return o},{}),summary={N,wins:wins.length,first48Wins:runs.slice(0,48).filter(r=>r.won).length,first48N:Math.min(N,48),winPct:avg(runs,r=>r.won?100:0),winningSeeds:runs.map((r,i)=>r.won?((i+1+OFFSET)*2654435761)>>>0:null).filter(Boolean).slice(0,4),reach5:runs.filter(r=>r.wave>=5).length,reach10:runs.filter(r=>r.wave>=10).length,reach15:runs.filter(r=>r.wave>=15).length,failureWaves:Object.fromEntries(Array.from({length},(_,i)=>[i+1,runs.filter(r=>!r.won&&r.wave===i+1).length])),avgWave:avg(runs,r=>r.wave),avgShopSpend:avg(runs,r=>r.spent),avgGold:avg(runs,r=>r.gold),avgEngrave:avg(runs,r=>r.engrave),shopUses:avg(runs,r=>r.uses),sacrifices:avg(runs,r=>r.sacrifices),ritualPoints:avg(runs,r=>r.ritualPoints),drills:avg(runs,r=>r.drills),essence:Object.fromEntries(["atk","hp","haste","guard"].map(k=>[k,avg(runs,r=>r.essence[k]||0)])),relics:Object.fromEntries(["frostfire","frostShatter","frostCover","ironward","straightLink"].map(k=>[k,avg(runs,r=>r.log.reduce((a,v)=>a+v[k],0))])),carLeak:avg(runs,r=>r.log.reduce((a,v)=>a+v.carLeak,0)),decoyWaves:runs.reduce((a,r)=>a+r.log.reduce((b,v)=>b+v.decoyPresent,0),0),decoyAbsorb:runs.reduce((a,r)=>a+r.log.reduce((b,v)=>b+v.decoyAbsorb,0),0),decoyPulled:runs.reduce((a,r)=>a+r.log.reduce((b,v)=>b+v.decoyPulled,0),0),decoyBombs:runs.reduce((a,r)=>a+r.log.reduce((b,v)=>b+v.decoyBombs,0),0),orders:avg(runs,r=>r.orders),rewinds:avg(runs,r=>r.rewinds),recasts:avg(runs,r=>r.recasts),itemsBought:sum('itemBought'),itemsUsed:sum('itemUsed'),roles:sum('compositionCounts'),avgCombatSec:avg(runs,r=>r.time),bosses:Array.from({length:length/5},(_,i)=>(i+1)*5).map(wave=>{let r=runs.flatMap(r=>r.log.filter(a=>a.wave===wave));return {wave,attempt:r.length,clear:r.filter(r=>r.won).length,base:avg(r,w=>w.base)}})};console.log(strategy,JSON.stringify(summary))}
console.log("elapsed sec",Math.round((performance.now()-start)/1000))
