const {generate}=require('../lib/gemini.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Yöntem desteklenmiyor.'});
 const result=await generate(req.body);
 if(result.code!==200)return res.status(result.code).json({error:result.error});
 return res.status(200).json({settings:result.settings});
};
