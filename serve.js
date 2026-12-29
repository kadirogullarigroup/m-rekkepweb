const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const gemini=require('./lib/gemini.cjs');
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js'};
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const key=process.env.BYTEPLUS_API_KEY||'';
// Set this to the remaining trial allowance shown in your BytePlus account.
const limit=Math.max(0,Math.min(200,Math.floor(Number(process.env.BYTEPLUS_REQUEST_LIMIT)||0)));
const usageFile=path.join(__dirname,'.seedream-usage.json');
function used(){
 try{return Math.max(0,Number(JSON.parse(fs.readFileSync(usageFile,'utf8')).requests)||0)}
 catch(e){if(e.code==='ENOENT')return 0;throw new Error('Yerel kullanım sayacı okunamadı.')}
}
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function reserve(){
 const n=used();if(n>=limit)throw new Error('Yerel istek sınırına ulaşıldı.');
 fs.writeFileSync(usageFile,JSON.stringify({requests:n+1})); 
}
const prompts={
 baski:'a hand-pulled letterpress ink print, fine dark linework, cross-hatching on warm cream paper',
 kalem:'a colored-pencil field sketch, visible pencil strokes and subtle paper grain',
 gogh:'an oil painting in the manner of Vincent van Gogh, expressive swirling brushstrokes, rich blue and ochre colors, textured impasto',
 sanguin:'an Italian Renaissance red-chalk study on aged paper, delicate hatching',
 suluboya:'a soft watercolor painting on cold-pressed paper, translucent washes, gently bleeding edges and light pastel colors',
 karakalem:'a black and white charcoal drawing on textured paper, expressive strokes and soft smudged shading'
};
async function readBody(req){
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>8*1024*1024)throw new Error('Fotoğraf çok büyük.');chunks.push(chunk)}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
http.createServer(async(req,res)=>{
 const route=req.url.split('?')[0];
 try{
  if(route==='/api/gemini-status'&&req.method==='GET')return json(res,200,await gemini.status());
  if(route==='/api/gemini'&&req.method==='POST'){
   const result=await gemini.generate(await readBody(req));
   return json(res,result.code,result.image?{image:result.image}:{error:result.error});
  }
  if(route==='/api/status'&&req.method==='GET'){
   const remaining=Math.max(0,limit-used());return json(res,200,{available:Boolean(key&&remaining>0),remaining})
  }
  if(route==='/api/seedream'&&req.method==='POST'){
   if(!key||!limit)return json(res,503,{error:'BytePlus sunucuda yapılandırılmadı.'});
   const {photo,style}=await readBody(req);
   if(typeof photo!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)||!Object.hasOwn(prompts,style))
    return json(res,400,{error:'Fotoğraf veya stil geçersiz.'});
   // Count attempts conservatively, including failed upstream requests.
   reserve();
   const response=await fetch('https://ark.ap-southeast.bytepluses.com/api/v3/images/generations',{
    method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
    body:JSON.stringify({model:'seedream-4-5-251128',image:photo,
     prompt:'Redraw the reference photograph as '+prompts[style]+'. Preserve the composition, faces, poses and main objects. No text, lettering or border.',
     size:'2K',response_format:'b64_json',sequential_image_generation:'disabled'})
   });
   const data=await response.json();
   if(!response.ok)return json(res,response.status,{error:data.error?.message||'BytePlus isteği başarısız oldu.'});
   const image=data.data?.[0]?.b64_json;
   if(!image)return json(res,502,{error:'BytePlus görsel döndürmedi.'});
   return json(res,200,{image:'data:image/jpeg;base64,'+image})
  }
  const file=files[route];
  if(req.method!=='GET'||!file){res.writeHead(404);return res.end()}
  const data=fs.readFileSync(path.join(__dirname,file));
  res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(data)
 }catch(e){if(!res.headersSent)json(res,500,{error:e.message||'İşlem tamamlanamadı.'})}
}).listen(Number(process.env.PORT)||8765,process.env.HOST||'127.0.0.1',()=>console.log('Mürekkep çalışıyor.'))
