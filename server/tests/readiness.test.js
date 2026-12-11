const test=require('node:test');
const assert=require('node:assert/strict');
const {app}=require('../index');
test('HTTP server remains available but rejects database operations when disconnected',async()=>{
 const server=app.listen(0,'127.0.0.1');
 try{
  await new Promise(resolve=>server.once('listening',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const root=await fetch(base+'/');assert.equal(root.status,200);assert.equal((await root.json()).database,'unavailable');
  for(const path of ['/api/health','/api/slots','/api/analytics']){
   const res=await fetch(base+path);assert.equal(res.status,503);
  }
  const res=await fetch(base+'/api/seed-slots',{method:'POST'});assert.equal(res.status,503);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
