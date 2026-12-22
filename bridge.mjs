// One local, offline rules process per game window. Framed UTF-8 responses.
import * as E from "./engine.mjs";
import {createInterface} from "node:readline";
import fs from "node:fs";
const file=process.argv[2];
let s,b,endHold=0;
const role=id=>E.ROLES[id].name;
const valid=()=>["form","roll"].includes(s.phase);
function persist(){
 if(b||s.trainingRun)return; // Quitting a fight resumes at the last formation.
 fs.writeFileSync(file+".tmp",JSON.stringify(s));
 fs.renameSync(file+".tmp",file);
}
function view(){
 if(b)return {combat:true,shells:b.shells||[],focus:b.focus||{},blessing:b.blessing,procs:b.procs,base:b.base,t:b.t,kills:b.killed,waiting:b.queue.length,
   actors:[...b.units,...b.enemies].filter(u=>!u.dead).sort((a,b)=>a.y-b.y).map(u=>({
   id:u.id,fought:u.fought,aim:u.attackTarget,name:u.name,healing:Math.round(u.healed||0),x:u.x,y:u.y,kind:u.kind,role:u.role,hand:u.hand,sub:u.sub,boss:u.boss,hp:u.hp,max:u.max,shield:u.shield,next:u.next,cd:u.period??u.cd,range:u.range,melee:u.range<1.3,
   chilled:u.slows?.shell?.until>b.t,frost:u.freezeUntil>b.t||u.shatterUntil>b.t, fuse:u.fuse,damage:Math.round(u.damage||0)})),
   effects:b.effects.filter(f=>!endHold||b.t+endHold-f.at<(f.dur||.75)),events:b.events.slice(-5),auto:b.auto,fac:b.facilities,witch:s.commander==="witch"&&!s.witchUsed&&!s.ritualUsed};
 const wave=E.waveFor(s),enemies={};
 for(const batch of wave.batches)for(let j=0;j<batch.length;j+=2)enemies[batch[j]]=(enemies[batch[j]]||0)+batch[j+1];
 const opts=E.options(s),seen=new Set();
 return {state:s,info:{forge:E.FORGE,ammo:E.AMMO,route:E.WAVES.slice(0,E.campaignLength(s)).map(w=>[w.name,w.hint]),souls:E.SOULS,omen:E.omen(s),wave,enemies,enemy:E.ENEMIES,cmd:E.COMMANDERS,roles:E.ROLES,fac:E.FAC,items:E.ITEMS,
 hands:E.HANDS,marks:E.MARK_NAMES,ess:E.ESSENCE,sup:E.SUPPLIES,ritual:E.ritualInfo(s),pop:E.usedPop(s),
 cost:E.COSTS[s.pop+1]||0,options:opts.map((o,i)=>({...o,i,title:o.units.map(u=>role(u.role)).join(" + "),mark:o.units.flatMap(u=>u.marks).map(m=>E.MARK_NAMES[m]).join(" ")})).filter(o=>{
 const k=[o.kind,o.title,o.mark,o.facility,o.units.map(u=>u.marks.join()).join("/")].join("|");if(seen.has(k))return false;seen.add(k);return true}),
 lineup:s.units.map(u=>({...u,...E.stats(s,u.role,u.hand,u.sub,u.marks),sac:E.sacrificePreview(s,u.id),train:E.trainingCost(s,u.role)})),
 facs:E.facilities(s),decoy:E.decoyPlacement(s),prices:s.shop.map(id=>id?E.price(s,id):0),
 targets:s.inventory.map(id=>s.dice.map((_,di)=>E.itemTargets(s,id,di))),
 orders:Object.entries(E.SHOP_ORDERS).map(([id,name])=>({id,name,cost:E.orderCost(id,s),ok:E.canOrder(s,id)})),
 reserve:s.reserve?E.reserveSacrificePreview(s):null,drill:E.drillPreview(s),rewind:E.canRewind(s,true)}};
}
function act([cmd,...a]){
 const [i,j,k]=a;
 if(cmd==="init"){
   b=null;endHold=0;
   try{s=JSON.parse(fs.readFileSync(file,"utf8"));if(s.version!==79||!s.units)throw Error()}catch{s=E.newGame();return {saved:false,...view()}}
   E.migrateProgress(s);return {saved:true,...view()};
 }
 if(cmd==="learn"){s=E.newGame(9);s.trainingRun=true;b=null;endHold=0;return view()}
 if(cmd==="new"){s=E.newGame(i||undefined,j,k,a[3]);b=null;persist();return view()}
 if(cmd==="battle"){if(!b){endHold=0;persist();b=E.startBattle(s)}return view()}
 if(cmd==="step"&&b){
   for(let n=0;n<Math.min(i,12)&&!b.done;n++)E.step(s,b);
   if(b.done){if(endHold<.68){endHold+=i*.05;return {...view(),t:b.t+endHold,ending:true}} E.finishBattle(s,b);b=null;persist()}
   return view();
 }
 if(cmd==="focus"&&b){const ok=E.focusFire(b,i);return {...view(),ok}}
 if(cmd==="witch"&&b){const ok=E.witchSacrifice(s,b,i,j);return {...view(),ok}}
 if(b)return view();
 let ok=false;
 if(cmd==="move"&&valid()){
   let u=s.units.find(u=>u.id===i&&!u.sub),other=s.units.find(u=>u.x===j&&u.y===k&&!u.sub);
   const place=(v,x,y)=>s.units.filter(t=>t===v||v.group&&t.group===v.group).forEach(t=>Object.assign(t,{x,y}));
   if(u&&j>=0&&j<6&&k>=0&&k<4){if(other)place(other,u.x,u.y);place(u,j,k);ok=true}
 }else if(cmd==="lock"&&s.phase==="roll"&&s.rolled){s.dice[i].locked=!s.dice[i].locked;ok=true}
 else if(cmd==="gamble"&&s.commander==="gambler"&&s.rolled&&s.phase==="roll"&&!s.gamblerUsed){E.rollDie(s,s.dice[i]);s.gamblerUsed=true;ok=true}
 else if(cmd==="hand")ok=E.stageHand(s,E.options(s)[i]);
 else if(["roll","paidReroll","buyRewind","deployReserve","drillReserve","sacrificeReserve","sacrifice","chooseFacility","placeDecoy","expand","buySupply","train","refreshShop","buy","useItem","sellItem","nextWave","setSupplyPlan","setStance","setSoul","setAmmo","forge"].includes(cmd))ok=E[cmd](s,...a);
 if(ok)persist();
 return {...view(),ok:!!ok};
}
for await(const line of createInterface({input:process.stdin})){
 let response;
 try{response=act(JSON.parse(line))}catch(error){response={error:String(error)}}
 const bytes=Buffer.from(JSON.stringify(response));
 const size=Buffer.alloc(4);size.writeUInt32LE(bytes.length);
 process.stdout.write(Buffer.concat([size,bytes]));
}