import assert from 'node:assert/strict';
 const call=(suffix='',body)=>fetch('http://127.0.0.1:4192/api/wdr/daily'+suffix,{
  headers:{origin:'https://wzxu.pro','content-type':'application/json'},
  ...(body?{method:'POST',body:JSON.stringify(body)}:{})
 });
 const {day}=await (await call()).json();
 const {ticket}=await (await call('?start',{})).json();
 const entry={ticket,day,meters:12,tag:'XYZ'};
 assert.equal((await call('',{...entry,meters:999999})).status,400);
 assert.equal((await call('',{...entry,day:'2000-01-01'})).status,409);
 assert.equal((await call('',entry)).status,200);
 assert.equal((await call('',entry)).status,200);
 assert.equal((await call('',{...entry,tag:'ZXX'})).status,400);
 for(const path of ['','?history'])assert.deepEqual((await (await call(path)).json()).rows,[{tag:'XYZ',meters:12}]);
 console.log('Worker and D1 checks passed');
