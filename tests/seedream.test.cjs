const test=require('node:test');
const assert=require('node:assert/strict');
const status=require('../api/status.js');
const generate=require('../api/seedream.js');

function response(){
 return {code:200,headers:{},body:'',data:null,headersSent:false,
  setHeader(k,v){this.headers[k]=v;return this},
  status(n){this.code=n;return this},
  json(v){this.data=v;return this},
  write(v){this.headersSent=true;this.body+=v;return true},
  end(v=''){this.body+=v;return this}
 };
}
const vars=['BYTEPLUS_API_KEY','BYTEPLUS_REQUEST_LIMIT','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN'];
async function withConfig(fn){
 const old=Object.fromEntries(vars.map(k=>[k,process.env[k]])),fetchOld=global.fetch;
 Object.assign(process.env,{BYTEPLUS_API_KEY:'test',BYTEPLUS_REQUEST_LIMIT:'2',
  UPSTASH_REDIS_REST_URL:'https://counter.example',UPSTASH_REDIS_REST_TOKEN:'test'});
 try{await fn()}finally{
  global.fetch=fetchOld;
  for(const k of vars){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}
 }
}
test('configuration missing keeps generation disabled',()=>withConfig(async()=>{
 delete process.env.BYTEPLUS_API_KEY;
 const s=response();await status({method:'GET'},s);
 assert.equal(s.data.available,false);
 const g=response();await generate({method:'POST',body:{}},g);assert.equal(g.code,503);
}));
test('status reports remaining local limit',()=>withConfig(async()=>{
 global.fetch=async()=>({ok:true,json:async()=>({result:'1'})});
 const s=response();await status({method:'GET'},s);
 assert.deepEqual(s.data,{available:true,remaining:1});
}));
test('generation stops before provider when limit is exceeded',()=>withConfig(async()=>{
 let calls=0;global.fetch=async()=>{calls++;return {ok:true,json:async()=>({result:3})}};
 const g=response();await generate({method:'POST',body:{photo:'data:image/jpeg;base64,YQ==',style:'gogh'}},g);
 assert.equal(g.code,429);assert.equal(calls,1);
}));
test('generation returns the provider image',()=>withConfig(async()=>{
 let calls=0;global.fetch=async()=>({ok:true,json:async()=>++calls===1?{result:1}:{data:[{b64_json:'YQ=='}]}});
 const g=response();await generate({method:'POST',body:{photo:'data:image/jpeg;base64,YQ==',style:'gogh'}},g);
 assert.equal(calls,2);assert.equal(JSON.parse(g.body).image,'data:image/jpeg;base64,YQ==');
}));
