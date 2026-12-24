const {generate}=require('../lib/gemini.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Yöntem desteklenmiyor.'});
 const result=await generate(req.body);
 if(result.code!==200)return res.status(result.code).json({error:result.error});
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.statusCode=200;
 const data=JSON.stringify({image:result.image});
 for(let i=0;i<data.length;i+=65536)res.write(data.slice(i,i+65536));
 res.end();
};
