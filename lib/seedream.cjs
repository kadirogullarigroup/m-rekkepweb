const prompts={
 baski:'a hand-pulled letterpress ink print, fine dark linework and cross-hatching on warm cream paper',
 kalem:'a colored-pencil field sketch with visible pencil strokes and subtle paper grain',
 gogh:'an oil painting in the manner of Vincent van Gogh, expressive swirling brushstrokes, rich blue and ochre colors, textured impasto',
 sanguin:'an Italian Renaissance red-chalk study on aged paper, delicate hatching',
 suluboya:'a soft watercolor painting on cold-pressed paper, translucent washes, gently bleeding edges and light pastel colors',
 karakalem:'a black and white charcoal drawing on textured paper, expressive strokes and soft smudged shading'
};

function settings(){
 return {
  key:process.env.BYTEPLUS_API_KEY||'',
  redisUrl:process.env.UPSTASH_REDIS_REST_URL||'',
  redisToken:process.env.UPSTASH_REDIS_REST_TOKEN||'',
  limit:Math.max(0,Math.min(200,Math.floor(Number(process.env.BYTEPLUS_REQUEST_LIMIT)||0)))
 };
}
function configured(s){return Boolean(s.key&&s.redisUrl&&s.redisToken&&s.limit>0)}
async function counter(s,command,key='murekkep:seedream:requests'){
 const r=await fetch(s.redisUrl,{method:'POST',headers:{
  'Authorization':'Bearer '+s.redisToken,'Content-Type':'application/json'
 },body:JSON.stringify([command,key])});
 const data=await r.json();
 if(!r.ok||data.error||data.result===undefined)throw new Error('Kullanım sayacı çalışmıyor.');
 return Math.max(0,Number(data.result)||0);
}
function validPhoto(photo){
 return typeof photo==='string'&&photo.length<4100000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo);
}
module.exports={prompts,settings,configured,counter,validPhoto};
