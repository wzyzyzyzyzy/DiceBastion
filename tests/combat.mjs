import assert from "node:assert/strict"
import * as E from "../engine.mjs"

function prepare(roles,kinds){
 const s=E.newGame(741)
 s.wave=5
 s.units=roles.map((role,i)=>E.makeUnit(s,role,"single",false,[],3,i))
 s.phase="form"
 const b=E.startBattle(s)
 b.queue=kinds.map((type,i)=>({type,x:4.45,y:.5+i*.4,at:0}))
 E.step(s,b)
 for(const f of [...b.units,...b.enemies]){
  f.engaged=true
  f.next=20
 }
 return {s,b}
}
function damageOnBoss(aim){
 const {s,b}=prepare([6,2],["boss"])
 const [assassin,archer]=b.units
 const boss=b.enemies[0]
 boss.attackTarget=aim?archer.id:assassin.id
 assassin.next=0
 E.step(s,b)
 return boss.max-boss.hp
}
assert.equal(damageOnBoss(false),18)
assert.equal(damageOnBoss(true),29)
{
 const {s,b}=prepare([6,2],["boss"])
 const thief=b.units[0],boss=b.enemies[0]
 boss.next=0
 E.step(s,b)
 assert.equal(thief.max-thief.hp,25)
 boss.next=0
 E.step(s,b)
 assert.equal(thief.max-thief.hp,75)
}
for(const [roles,prior,extra] of [[[1,5],2,true],[[1,5],1,false],[[1,2],2,false]]){
 const {s,b}=prepare(roles,["wood","wood"])
 b.units[0].next=0
 b.units[0].strikes=prior
 E.step(s,b)
 assert.equal(b.enemies.filter(e=>e.hp<e.max).length,extra?2:1)
}
console.log("PASS flank, first boss hit, shield burst and negative controls")
