import assert from "node:assert/strict"
import * as E from "../engine.mjs"

const old=E.newGame(12)
delete old.total
delete old.ammo
delete old.gear
delete old.legacy
E.migrateProgress(old)
assert.equal(old.total,15)
assert.equal(old.ammo,"he")
assert.equal(E.newGame(1,"smith","standard",31).total,15)
assert.equal(E.MAX_WAVE,E.WAVES.length)
assert.deepEqual(E.LENGTHS,[5,10,15,20,25,30])
for(const [i,w] of E.WAVES.entries()){
 const types=w.batches.flatMap(batch=>batch.filter((v,j)=>j%2===0))
 for(const id of types) assert(E.ENEMIES[id])
 assert.equal(types.some(k=>!!E.ENEMIES[k].boss),(i+1)%5===0)
}
for(const total of E.LENGTHS){
 const s=E.newGame(9,"smith","standard",total)
 s.wave=total-1
 assert(E.itemAvailable(s,"I06"))
 s.phase="result"
 assert(E.nextWave(s))
 assert(!E.itemAvailable(s,"I06"))
 s.phase="form"
 const b=E.startBattle(s)
 assert(b.queue.some(o=>E.ENEMIES[o.type].boss))
 b.done=b.win=true
 E.finishBattle(s,b)
 assert.equal(s.phase,"end")
 assert(!E.nextWave(s))
}
{
 const s=E.newGame(19,"smith","standard",30)
 s.phase="result"
 s.wave=15
 s.gold=100
 assert(!E.nextWave(s,"bogus"))
 assert(E.nextWave(s,"armor"))
 assert.equal(s.legacy.armor,1)
 assert(E.forge(s,"shield"))
 assert(!E.forge(s,"shield"))
 assert(!E.forge(s,"signal"))
 s.wave=21
 assert(E.forge(s,"signal"))
 s.wave=26
 assert(E.forge(s,"breach"))
 assert.equal(s.gold,4)
 s.phase="form"
 const b=E.startBattle(s)
 assert.equal(b.units[0].shield,Math.round(b.units[0].max*.20))
 E.step(s,b)
 assert(E.focusFire(b,b.enemies[0].id))
 assert.equal(b.focus.ready,8.05)
}
function artillery(ammo){
 const s=E.newGame(901)
 s.phase="form"
 s.units=[E.makeUnit(s,4,"single",false,[],2,1)]
 assert(E.setAmmo(s,ammo))
 const b=E.startBattle(s)
 b.queue=[{at:0,type:"wood",x:4.6,y:1.5}]
 E.step(s,b)
 const u=b.units[0]
 u.atk=100
 u.next=0
 u.engaged=true
 const e=b.enemies[0]
 e.speed=0
 e.max=e.hp=2000
 E.step(s,b)
 assert.equal(b.shells.length,1)
 assert.equal(e.hp,2000)
 assert(!E.setAmmo(s,"he"))
 // Keep each target at a known radius until the damage tick.
 for(const [i,r] of [.2,.4,.6,.9,1.28,1.31,1.5].entries()){
   b.enemies.push({...e,slows:{},x:e.x+r,id:"extra"+i})
 }
 return {s,b}
}
function resolve({s,b}){
 const launch=b.shells[0]
 const center=b.enemies[0].x
 for(let i=0;i<15&&b.shells.length;i++){
  b.enemies.forEach((e,j)=>{e.x=center+[0,.2,.4,.6,.9,1.28,1.31,1.5][j];e.y=1.5})
  E.step(s,b)
  if(b.t+1e-7<launch.at+launch.dur)assert(b.enemies.every(e=>e.hp===2000))
 }
 assert.equal(b.shells.length,0)
 assert.equal(b.effects.filter(f=>f.type==="impact").length,1)
 return b.enemies.map(e=>2000-e.hp)
}
{
 const run=artillery("he")
 const saved=E.deserializeBattle(JSON.parse(JSON.stringify(E.serializeBattle(run.b))))
 const damage=resolve(run)
 assert.deepEqual(damage,resolve({s:run.s,b:saved}))
 assert.equal(damage[0],100)
 assert.equal(run.b.counters.bestBlast,6)
 assert.equal(damage[6],0)
 assert.equal(damage[7],0)
 assert(damage[1]>damage[2]&&damage[2]>damage[3]&&damage[3]>damage[4]&&damage[4]>damage[5])
}
{
 const dmg=resolve(artillery("ap"))
 assert.equal(dmg[0],135)
 assert.equal(dmg[4],0)
 const run=artillery("frost")
 const d=resolve(run)
 assert.equal(d[0],82)
 assert(d[6]>0&&d[7]===0)
 assert.equal(run.b.enemies[1].slows.shell.amount,.30)
 assert(!run.b.enemies[7].slows.shell)
}
{
 const run=artillery("he")
 run.b.enemies[0].dead=true
 run.b.units[0].dead=true
 const damage=resolve(run)
 assert(damage[1]>0)
}
console.log("PASS 6 campaign lengths, legacy defaults, forge, shell timing, splash falloff, edge, ammo and restoration")

for(const total of E.LENGTHS){
 const s=E.newGame(7,"smith","standard",total)
 for(let wave=1;wave<=total;wave++){
  assert.equal(s.wave,wave)
  E.roll(s)
  for(let i=0;i<2&&E.options(s)[0].rank<4;i++){
   const values=s.dice.map(d=>d.value)
   for(const die of s.dice)die.locked=values.filter(v=>v===die.value).length>=2
   E.roll(s)
  }
  assert(E.stageHand(s,E.options(s)[0]))
  if(s.facOffer)assert(E.chooseFacility(s,s.facOffer.choices[0],0))
  if(s.reserve){
   if(s.reserve.pop+E.usedPop(s)>s.pop)E.expand(s)
   if(!E.deployReserve(s))assert(E.drillReserve(s,"atk"))
  }
  const b=E.startBattle(s)
  assert(b)
  for(let i=0;i<2500&&!b.done;i++)E.step(s,b)
  assert(E.finishBattle(s,b))
  assert(s.result.won,`battle ${wave} of ${total}`)
  if(wave!==total)assert(E.nextWave(s))
 }
 assert.equal(s.phase,"end")
 assert.equal(s.log.length,total)
 console.log("PASS campaign",total,"waves, base",s.base)
}
