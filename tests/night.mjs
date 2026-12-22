import assert from 'node:assert/strict'
import * as E from '../engine.mjs'

const s=E.newGame(34,'standard','night')
assert.equal(E.setStance(s,'rush'),false)
assert.equal(E.omen(s),'疾行')
assert.equal(E.enemyStats(s,'wood').speed,E.ENEMIES.wood.speed*1.25)
s.phase='form'
assert.equal(E.setStance(s,'bogus'),false)
assert(E.setStance(s,'guard'))
assert.equal(JSON.parse(JSON.stringify(s)).stance,'guard')
s.phase='result'
assert(E.nextWave(s))
assert.equal(s.stance,'normal')
assert.equal(E.omen(s),'铁甲')
s.wave=3
assert.equal(E.omen(s),'狂怒')
function fight(order,diff,wave,time){
 const state=E.newGame(741,'standard',diff)
 state.wave=wave
 state.units=[E.makeUnit(state,1,"single",false,[],3,0)]
 state.phase='form'
 assert(E.setStance(state,order))
 const b=E.startBattle(state)
 b.queue=[{type:'wood',x:4.25,y:.5,at:0}]
 E.step(state,b)
 const a=b.units[0],e=b.enemies[0]
 for(const f of [a,e]){
  f.engaged=true
  f.next=0
  f.hp=f.max=2000
  f.atk=100
 }
 b.t=time
 E.step(state,b)
 return [e.max-e.hp,a.max-a.hp]
}
const normal=fight('normal','standard',2,1)
assert(normal.every(v=>v>0))
for(const [name,dir] of [['rush',1],['guard',-1]]){
 const hits=fight(name,'standard',2,1)
 assert(hits.every((v,i)=>(v-normal[i])*dir>0))
 assert.deepEqual(fight(name,'standard',2,11),normal)
}
assert(fight('normal','night',2,1)[0]<normal[0])
assert.deepEqual(fight('normal','night',2,13),normal)
assert(fight('normal','night',3,11)[1]>normal[1])
console.log('PASS orders, expiry, reset and three night modifiers')
