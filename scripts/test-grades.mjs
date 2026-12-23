import assert from 'node:assert/strict'
import {permitted,valid,scores} from '../shared/grades.ts'
for(let i=0;i<16;i++){
 const done=[1,2,4,8].map(x=>Boolean(i&x))
 for(const presented of [null,false,true]){
  const g={mid:18,final:19,done,presented}
  assert(valid(g))
  const result=scores(g)
  assert.equal(result.prep,12+2*done.filter(Boolean).length)
  assert.equal(result.missing.length,done.filter(x=>!x).length)
  assert.equal(result.talk,presented===null?null:presented?20:0)
  assert(!valid({...g,mid:21}))
 }
}
const record={uid:'userA',id:'0000000000',published:true}
const email=record.id+'@example.org'
assert(permitted('userA',email,'example.org',record))
assert(!permitted('userB',email,'example.org',record))
assert(!permitted('userA','1111111111@example.org','example.org',record))
assert(!permitted('userA',email,'example.org',{...record,published:false}))
console.log('Grade and access checks passed')
const full={mid:20,final:20,done:[true,true,true,true],presented:true}
assert.equal(scores(full).total,null)
assert.equal(scores({...full,absences:[]}).total,100)
assert.equal(scores({...full,absences:['9/15','11/3']}).total,96)
assert(!valid({...full,absences:['9/15','9/15']}))
assert.equal(scores({...full,absences:['9/15'],done:[false,true,false,true]}).total,94)
