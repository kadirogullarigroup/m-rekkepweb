const {settings,configured,counter}=require('../lib/seedream.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'Yöntem desteklenmiyor.'});
 const s=settings();
 if(!configured(s))return res.status(200).json({available:false,remaining:0});
 try{
  const used=await counter(s,'GET');
  const remaining=Math.max(0,s.limit-used);
  return res.status(200).json({available:remaining>0,remaining});
 }catch{return res.status(200).json({available:false,remaining:0})}
};
