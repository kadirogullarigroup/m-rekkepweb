const test=require('node:test');
const assert=require('node:assert/strict');
const gemini=require('../lib/gemini.cjs');

test('Gemini status and generation',async()=>{
 const keys=['GEMINI_API_KEY','GEMINI_REQUEST_LIMIT','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN','GEMINI_IMAGE_MODEL'];
 const old=Object.fromEntries(keys.map(k=>[k,process.env[k]])),original=global.fetch;
 try{
  for(const k of keys)delete process.env[k];
  assert.deepEqual(await gemini.status(),{available:false,remaining:0});
  assert.equal((await gemini.generate({})).code,503);
  Object.assign(process.env,{GEMINI_API_KEY:'test',GEMINI_REQUEST_LIMIT:'2',UPSTASH_REDIS_REST_URL:'https://counter.example',UPSTASH_REDIS_REST_TOKEN:'test'});
  let calls=0;
  global.fetch=async(url,options)=>{
   calls++;
   if(url==='https://counter.example'){
    assert.equal(JSON.parse(options.body)[1],'murekkep:gemini:requests');
    return {ok:true,json:async()=>({result:1})};
   }
   const body=JSON.parse(options.body);
   assert.equal(body.contents[0].parts[1].inlineData.data,'YQ==');
   return {ok:true,json:async()=>({candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:'YQ=='}}]}}]})};
  };
  assert.deepEqual(await gemini.status(),{available:true,remaining:1});
  const result=await gemini.generate({photo:'data:image/jpeg;base64,YQ==',style:'gogh'});
  assert.equal(result.image,'data:image/png;base64,YQ==');
  assert.equal(calls,3);
  global.fetch=async()=>({ok:true,json:async()=>({result:3})});
  assert.equal((await gemini.generate({photo:'data:image/jpeg;base64,YQ==',style:'gogh'})).code,429);
 }finally{
  global.fetch=original;
  for(const k of keys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}
 }
});
