const {prompts,settings,configured,counter,validPhoto}=require('../lib/seedream.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Yöntem desteklenmiyor.'});
 const s=settings();
 if(!configured(s))return res.status(503).json({error:'BytePlus ve kullanım sayacı henüz yapılandırılmadı.'});
 const body=req.body;
 if(!body||!validPhoto(body.photo)||!Object.hasOwn(prompts,body.style))
  return res.status(400).json({error:'Fotoğraf veya stil geçersiz. Daha küçük bir fotoğraf dene.'});
 try{
  // Count every upstream attempt, including failures, against the configured limit.
  const used=await counter(s,'INCR');
  if(used>s.limit)return res.status(429).json({error:'Tanımlanan istek sınırına ulaşıldı.'});
  const r=await fetch('https://ark.ap-southeast.bytepluses.com/api/v3/images/generations',{
   method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.key},
   body:JSON.stringify({
    model:'seedream-4-5-251128',image:body.photo,
    prompt:'Redraw the reference photograph as '+prompts[body.style]+'. Preserve the composition, faces, poses and main objects. No text, lettering or border.',
    size:'2K',response_format:'b64_json',sequential_image_generation:'disabled'
   }),
   signal:AbortSignal.timeout(110000)
  });
  const data=await r.json();
  if(!r.ok)return res.status(r.status>=400&&r.status<500?r.status:502).json({error:data.error?.message||'BytePlus isteği başarısız oldu.'});
  const image=data.data?.[0]?.b64_json;
  if(!image)return res.status(502).json({error:'BytePlus görsel döndürmedi.'});
  // Stream the JSON so large image results can be delivered by Vercel Functions.
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.statusCode=200;res.write('{"image":"data:image/jpeg;base64,');
  for(let i=0;i<image.length;i+=65536)res.write(image.slice(i,i+65536));
  res.end('"}');
 }catch(e){
  if(!res.headersSent)return res.status(502).json({error:e.name==='TimeoutError'?'Çizim zaman aşımına uğradı.':'BytePlus veya kullanım sayacına ulaşılamadı.'});
  res.end();
 }
};
