import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../scoreboard/worker.mjs';

test('Classic and POV keep separate tickets, daily winners and personal bests', async t=>{
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 const sql=readFileSync(new URL('../scoreboard/schema.sql',import.meta.url),'utf8');
 db.exec(sql);
 const DB={
  batch:statements=>statements.map(s=>s.run()),
  prepare(query){
   const s=db.prepare(query);
   return {bind(...args){
    this.run=()=>({meta:s.run(...args)});
    this.first=field=>{const row=s.get(...args);return field?row?.[field]:row};
    this.all=()=>({results:s.all(...args)});
    return this
   }}.bind()
  }
 };
 const call=(mode,body)=>worker.fetch(new Request('https://example.org/api/wdr/'+mode,{
  headers:{Origin:'https://wzxu.pro','Content-Type':'application/json'},
  ...(body?{method:'POST',body:JSON.stringify(body)}:{})
 }),{DB});
 const get=async path=>(await call(path)).json();
 const {day}=await get('daily');
 for(const [mode,other,meters] of [['daily','pov',18],['pov','daily',29]]){
  const {ticket}=await (await call(mode+'?start',{})).json();
  const entry={ticket,day,meters,tag:'XYZ'};
  assert.equal((await call(other,entry)).status,400);
  assert.equal((await call(mode,{...entry,meters:99999})).status,400);
  assert.equal((await call(mode,{...entry,day:'2001-01-01'})).status,409);
  assert.equal((await call(mode,entry)).status,200);
  assert.equal((await call(mode,entry)).status,200);
  assert.equal((await call(mode,{...entry,tag:'ABC'})).status,400);
  if(mode==='daily')assert.deepEqual((await get('pov')).rows,[]);
 }
 db.exec(sql);
 for(const [mode,prefix,meters] of [['daily','',18],['pov','pov_',29]]){
  for(const suffix of ['','?history'])assert.deepEqual((await get(mode+suffix)).rows,[{tag:'XYZ',meters}]);
  db.exec("UPDATE "+prefix+"daily SET day='2020-01-01'");
  assert.equal((await get(mode+'?history')).champion.meters,meters);
  assert.deepEqual((await get(mode)).rows,[]);
 }
});
