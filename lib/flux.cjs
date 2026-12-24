const {prompts,validPhoto,counter}=require('./seedream.cjs');
const model='@cf/black-forest-labs/flux-2-klein-9b';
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
function usage(s,command){
 return counter(s,command,'murekkep:flux:'+new Date().toISOString().slice(0,10));
}
async function status(){
 const s=settings();
 if(!configured(s))return {available:false,remaining:0};
 try{const remaining=Math.max(0,5-await usage(s,'GET'));return {available:remaining>0,remaining}}
 catch{return {available:false,remaining:0}}
}
async function generate(body){
 const s=settings();
 if(!configured(s))return {code:503,error:'FLUX ücretsiz plan ayarları eksik.'};
 if(!body||!validPhoto(body.photo)||!Object.hasOwn(prompts,body.style))
  return {code:400,error:'Fotoğraf veya stil geçersiz.'};
 try{
  if(await usage(s,'INCR')>5)return {code:429,error:'Günlük 5 deneme sınırına ulaşıldı.'};
  const form=new FormData();
  form.append('prompt','Redraw the reference photograph as '+prompts[body.style]+'. Preserve the composition, faces, poses and main objects. No text, lettering or borders.');
  form.append('input_image_0',new Blob([Buffer.from(body.photo.split(',')[1],'base64')],{type:'image/jpeg'}),'reference.jpg');
  form.append('width',String(body.portrait?768:1024));
  form.append('height',String(body.portrait?1024:768));
  const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(s.account)+'/ai/run/'+model,{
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
