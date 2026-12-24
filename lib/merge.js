(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MurekkepMerge=api;
})(globalThis,function(){
 function stable(value){
  if(Array.isArray(value))return value.map(stable);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
 }
 function content(entry){
  const {id,...rest}=entry;
  return JSON.stringify(stable(rest));
 }
 function additions(existing,incoming){
  const byId=new Map(existing.map(e=>[e.id,e]));
  const added=[];
  let next=Math.max(Date.now(),...byId.keys())+1;
  for(const entry of incoming){
   const current=byId.get(entry.id);
   if(current&&content(current)===content(entry))continue;
   if(current&&[...byId.values()].some(e=>content(e)===content(entry)))continue;
   const copy={...entry,id:current?next++:entry.id};
   while(byId.has(copy.id))copy.id=next++;
   byId.set(copy.id,copy);added.push(copy);
  }
  return added;
 }
 return {additions};
});
