const {status}=require('../lib/gemini.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'Yöntem desteklenmiyor.'});
 return res.status(200).json(await status());
};
