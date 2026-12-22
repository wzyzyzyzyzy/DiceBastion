import assert from "node:assert/strict"
import * as E from "../engine.mjs"

function prepare(points=0){
 const s=E.newGame(714)
 s.wave=11
 s.gold=40
 s.phase="form"
 s.ritual.atk=points
 s.units=[E.makeUnit(s,1,"single",false,[],3,0)]
 return s
}
for(const [points,cost] of [[0,6],[3,7],[4,8],[7,6],[8,4],[10,4]]){
 const s=prepare(points)
 s.reserve={kind:"three",pop:1,units:[{role:2,marks:[],sub:false}]}
 const preview=E.reserveSacrificePreview(s)
 assert.equal(preview.cost,cost)
 assert.equal(preview.points,2)
 assert(!E.sacrificeReserve(s,"guard"))
 assert.equal(s.gold,40)
 assert(E.sacrificeReserve(s,"atk"))
 assert.equal(s.gold,40-cost)
 assert.equal(s.ritual.atk,points+2)
 assert.equal(E.ritualInfo(s).atkPct,+(E.ritualInfo(prepare(points)).atkPct+preview.gains.atk).toFixed(2))
 s.units[0].fought=true
 assert(!E.sacrifice(s,s.units[0].id,"hp"))
}
assert.equal(E.ritualInfo(prepare(8)).atkPct,24)
assert.equal(E.ritualInfo(prepare(10)).atkPct,27)
for(const [points,rank] of [[0,0],[2,0],[3,1],[5,1],[6,2],[9,2],[10,3],[18,3]]){
 const s=prepare(points)
 assert.equal(E.ritualInfo(s).rank,rank)
 assert.equal(E.setSoul(s,"reaper"),rank>0)
 assert(!E.setSoul(s,"broken"))
}
{
 const s=prepare(8)
 s.units[0].fought=true
 assert(E.sacrifice(s,s.units[0].id,"hp"))
 assert.equal(E.ritualInfo(s).points,9)
 assert.equal(s.gold,38)
}
function duel(key){
 const s=prepare(10)
 assert(E.setSoul(s,key))
 const b=E.startBattle(s)
 assert(!E.setSoul(s,"volley"))
 b.queue=[0,1].map(i=>({type:"wood",x:4.22+i*.1,y:.5,at:0}))
 E.step(s,b)
 for(const u of [...b.units,...b.enemies]){
  u.next=50
  u.engaged=true
  u.hp=u.max=1000
  u.atk=100
 }
 return [s,b,b.units[0],...b.enemies]
}
{
 const [s,b,a,x,y]=duel("volley")
 assert(!E.focusFire(b,"missing"))
 assert(E.focusFire(b,y.id))
 assert(!E.focusFire(b,x.id))
 a.next=0
 a.strikes=3
 E.step(s,b)
 assert.equal(a.attackTarget,y.id)
 assert.equal(x.hp,910)
 assert.equal(y.hp,900)
 assert.equal(b.procs,1)
 b.t=12.1
 assert(E.focusFire(b,x.id))
}
{
 const [s,b,a,x]=duel("refuge")
 a.hp=520
 x.next=0
 E.step(s,b)
 assert.equal(a.hp,520)
 assert.equal(a.shield,148)
 x.next=0
 E.step(s,b)
 assert.equal(b.procs,1)
 assert.equal(a.shield,56)
}
{
 const [s,b,a,x]=duel("reaper")
 x.hp=400
 a.next=0
 E.step(s,b)
 assert.equal(x.hp,262)
 assert.equal(b.procs,1)
}
console.log("PASS ritual costs, limits, tiers, focus, volley, refuge and reaper")
