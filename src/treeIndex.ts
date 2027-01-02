export const treeBytes=336604
export function parseTree(buffer:ArrayBuffer,limits:Map<number,number>){
 if(buffer.byteLength!==treeBytes)throw Error('Unexpected tree data size')
 const data=new Uint32Array(buffer),out=new Map<number,Uint32Array>()
 for(let p=0;p<data.length;){
   const key=data[p++],size=data[p++],limit=limits.get(key)
   if(!limit||out.has(key)||!size||size%3||size>key||size>data.length-p)throw Error('Invalid tree record')
   const indices=data.subarray(p,p+size)
   if(indices.some(v=>v>=limit))throw Error('Tree index out of bounds')
   out.set(key,indices)
   p+=size
 }
 if(out.size!==limits.size)throw Error('Incomplete tree data')
 return out
}
export async function readTree(response:Response,limits:Map<number,number>){
 if(!response.ok||!response.body)throw Error('Missing tree data')
 const reader=response.body.getReader(),buffer=new Uint8Array(treeBytes)
 let offset=0
 try{
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   if(value.length>treeBytes-offset)throw Error('Tree data too large')
   buffer.set(value,offset);offset+=value.length
  }
  if(offset!==treeBytes)throw Error('Truncated tree data')
  return parseTree(buffer.buffer,limits)
 }finally{await reader.cancel()}
}
