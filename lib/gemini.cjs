const {prompts,validPhoto,counter}=require('./seedream.cjs');

function settings(){
 return {
  key:process.env.GEMINI_API_KEY||'',
  model:process.env.GEMINI_IMAGE_MODEL||'gemini-3.1-flash-lite-image',
  redisUrl:process.env.UPSTASH_REDIS_REST_URL||'',
  redisToken:process.env.UPSTASH_REDIS_REST_TOKEN||'',
  limit:Math.max(0,Math.min(200,Math.floor(Number(process.env.GEMINI_REQUEST_LIMIT)||0)))
 };
}
function configured(s){return Boolean(s.key&&s.redisUrl&&s.redisToken&&s.limit>0)}
function usage(s,command){return counter(s,command,'murekkep:gemini:requests')}
async function status(){
 const s=settings();
 if(!configured(s))return {available:false,remaining:0};
 try{const remaining=Math.max(0,s.limit-await usage(s,'GET'));return {available:remaining>0,remaining}}
 catch{return {available:false,remaining:0}}
}
async function generate(body){
 const s=settings();
 if(!configured(s))return {code:503,error:'Gemini ve kullanım sınırı henüz yapılandırılmadı.'};
 if(!body||!validPhoto(body.photo)||!Object.hasOwn(prompts,body.style))
  return {code:400,error:'Fotoğraf veya stil geçersiz. Daha küçük bir fotoğraf dene.'};
 try{
  const used=await usage(s,'INCR');
  if(used>s.limit)return {code:429,error:'Tanımlanan Gemini istek sınırına ulaşıldı.'};
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(s.model)+':generateContent',{
   method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':s.key},
   body:JSON.stringify({contents:[{role:'user',parts:[
    {text:'Redraw this reference photograph as '+prompts[body.style]+'. Preserve the composition, faces, poses and main objects. No text, lettering or border.'},
    {inlineData:{mimeType:'image/jpeg',data:body.photo.split(',')[1]}}
   ]}],generationConfig:{responseModalities:['TEXT','IMAGE']}}),
   signal:AbortSignal.timeout(110000)
  });
  const data=await r.json();
  if(!r.ok)return {code:r.status>=400&&r.status<500?r.status:502,error:r.status===429?'Gemini kullanım sınırına ulaşıldı.':'Gemini isteği başarısız oldu ('+r.status+'). Model erişimini ve kotanı kontrol et.'};
  const image=data.candidates?.flatMap(c=>c.content?.parts||[]).find(p=>!p.thought&&p.inlineData?.data&&/^image\/(png|jpeg|webp)$/.test(p.inlineData.mimeType||''))?.inlineData;
  if(!image)return {code:502,error:'Gemini görsel döndürmedi. Başka bir fotoğraf veya stil dene.'};
  return {code:200,image:'data:'+image.mimeType+';base64,'+image.data};
 }catch(e){return {code:502,error:e.name==='TimeoutError'?'Çizim zaman aşımına uğradı.':'Gemini veya kullanım sayacına ulaşılamadı.'}}
}
module.exports={settings,configured,status,generate};
