const {prompts,validPhoto,counter}=require('./seedream.cjs');
const models={ '9b':'@cf/black-forest-labs/flux-2-klein-9b', '4b':'@cf/black-forest-labs/flux-2-klein-4b' };
// Conservative estimates for a <=480px reference and a <=1 MP output.
const limit9=5,limit4=Math.min(79,Math.floor((10000-limit9*1410)/110));
function referenceSize(photo){
 const b=Buffer.from(photo.split(',')[1],'base64');
 if(b[0]!==0xff||b[1]!==0xd8)return null;
 let p=2;
 while(p+3<b.length){
  if(b[p++]!==0xff)return null;
  while(p<b.length&&b[p]===0xff)p++;
  if(p+2>b.length)return null;
  const marker=b[p++];
  if(marker===0xda||marker===0xd9)return null;
  const len=b.readUInt16BE(p);
  if(len<2||p+len>b.length)return null;
  if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
   if(len<8)return null;
   return {height:b.readUInt16BE(p+3),width:b.readUInt16BE(p+5)};
  }
  p+=len;
 }
 return null;
}
function settings(){
 return {
  account:process.env.CLOUDFLARE_ACCOUNT_ID||'',
  token:process.env.CLOUDFLARE_API_TOKEN||'',
  free:process.env.CLOUDFLARE_FREE_ONLY==='1',
  redisUrl:process.env.UPSTASH_REDIS_REST_URL||'',
  redisToken:process.env.UPSTASH_REDIS_REST_TOKEN||''
 };
}
function configured(s){return Boolean(s.account&&s.token&&s.free&&s.redisUrl&&s.redisToken)}
function usage(s,command,model='9b'){
 const day=new Date().toISOString().slice(0,10);
 return counter(s,command,model==='9b'?'murekkep:flux:'+day:'murekkep:flux4b:'+day);
}
async function status(){
 const s=settings();
 if(!configured(s))return {available:false,remaining:0};
 try{
  const [used9,used4]=await Promise.all([usage(s,'GET','9b'),usage(s,'GET','4b')]);
  const remaining9=Math.max(0,limit9-used9),remaining4=Math.max(0,limit4-used4);
  return {available:remaining9+remaining4>0,remaining:remaining9+remaining4,remaining9,remaining4,nextModel:remaining9?'9b':remaining4?'4b':null};
 }
 catch{return {available:false,remaining:0}}
}
async function generate(body){
 const s=settings();
 if(!configured(s))return {code:503,error:'FLUX ücretsiz plan ayarları eksik.'};
 if(!body||!validPhoto(body.photo)||!Object.hasOwn(prompts,body.style))
  return {code:400,error:'Fotoğraf veya stil geçersiz.'};
 const size=referenceSize(body.photo);
 if(!size||!size.width||!size.height||size.width>480||size.height>480)
  return {code:400,error:'Referans fotoğrafın boyutu geçersiz.'};
 try{
  let model='9b';
  if(await usage(s,'GET','9b')>=limit9||await usage(s,'INCR','9b')>limit9){
   model='4b';
   if(await usage(s,'INCR','4b')>limit4)return {code:429,error:'Günlük FLUX deneme sınırına ulaşıldı.'};
  }
  const form=new FormData();
  form.append('prompt','Redraw the reference photograph as '+prompts[body.style]+'. Preserve the composition, faces, poses and main objects. No text, lettering or borders.');
  form.append('input_image_0',new Blob([Buffer.from(body.photo.split(',')[1],'base64')],{type:'image/jpeg'}),'reference.jpg');
  form.append('width',String(body.portrait?768:1024));
  form.append('height',String(body.portrait?1024:768));
  const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(s.account)+'/ai/run/'+models[model],{
   method:'POST',headers:{Authorization:'Bearer '+s.token},body:form,signal:AbortSignal.timeout(110000)
  });
  if(!r.ok)return {code:r.status>=400&&r.status<500?r.status:502,error:r.status===429?'Cloudflare kotasına ulaşıldı.':'Cloudflare isteği başarısız ('+r.status+').'};
  const type=r.headers.get('content-type')||'';
  if(type.startsWith('image/')){
   const mime=type.split(';')[0];
   if(!['image/png','image/jpeg','image/webp'].includes(mime))return {code:502,error:'Desteklenmeyen görsel biçimi.'};
   return {code:200,image:'data:'+mime+';base64,'+Buffer.from(await r.arrayBuffer()).toString('base64')};
  }
  const data=await r.json(),image=data.result?.image||data.image;
  if(!data.success||typeof image!=='string'||!/^([A-Za-z0-9+/]+={0,2})$/.test(image))
   return {code:502,error:'Cloudflare görsel döndürmedi.'};
  const bytes=Buffer.from(image,'base64');
  const mime=bytes[0]===0x89?'image/png':bytes[0]===0xff?'image/jpeg':'image/webp';
  return {code:200,image:'data:'+mime+';base64,'+image};
 }catch{return {code:502,error:'Cloudflare veya kullanım sayacına ulaşılamadı.'}}
}
module.exports={settings,configured,status,generate};
