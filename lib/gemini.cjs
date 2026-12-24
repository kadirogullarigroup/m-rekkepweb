const {prompts,validPhoto,counter}=require('./seedream.cjs');

function settings(){
 return {
  key:process.env.GEMINI_API_KEY||'',
  model:'gemini-3.5-flash-lite',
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
  return {code:400,error:'Fotoğraf veya stil geçersiz.'};
 try{
  if(await usage(s,'INCR')>s.limit)return {code:429,error:'Gemini istek sınırına ulaşıldı.'};
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+s.model+':generateContent',{
   method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':s.key},
   body:JSON.stringify({contents:[{role:'user',parts:[
    {text:'Analyze this photo for a local artistic filter in the style of '+prompts[body.style]+'. Return only JSON with numeric saturation (0.6 to 1.6), contrast (0.8 to 1.4), warmth (-15 to 15). Suggest subtle values suited to the photo.'},
    {inlineData:{mimeType:'image/jpeg',data:body.photo.split(',')[1]}}
   ]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{
    saturation:{type:'NUMBER'},contrast:{type:'NUMBER'},warmth:{type:'NUMBER'}
   },required:['saturation','contrast','warmth']}}}),
   signal:AbortSignal.timeout(45000)
  });
  if(!r.ok)return {code:r.status>=400&&r.status<500?r.status:502,error:r.status===429?'Gemini kotasına ulaşıldı.':'Gemini analizi başarısız ('+r.status+').'};
  const data=await r.json();
  const p=JSON.parse(data.candidates?.[0]?.content?.parts?.filter(x=>!x.thought).map(x=>x.text||'').join('')||'{}');
  const clamp=(v,min,max,fallback)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
  return {code:200,settings:{saturation:clamp(p.saturation,.6,1.6,1),contrast:clamp(p.contrast,.8,1.4,1),warmth:clamp(p.warmth,-15,15,0)}};
 }catch{return {code:502,error:'Gemini analizi veya kullanım sayacı yanıt vermedi.'}}
}
module.exports={settings,configured,status,generate};
