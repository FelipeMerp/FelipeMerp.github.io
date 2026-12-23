import {useLayoutEffect} from 'react'
const footprints=new Set<number[]>()
export function useFootprint(x:number,z:number,width:number,depth:number){
 useLayoutEffect(()=>{
   const box=[x,z,width/2+1,depth/2+1]
   footprints.add(box)
   return ()=>{footprints.delete(box)}
 },[x,z,width,depth])
}
export function outdoors(x:number,z:number){
 for(const [cx,cz,w,d] of footprints)if(Math.abs(cx-x)<w&&Math.abs(cz-z)<d)return false
 return true
}
export function den(x:number,z:number){
 if(outdoors(x,z))return [x,z]
 for(let r=.5;r<=20;r+=.5)for(let i=0;i<24;i++){
   const a=i*Math.PI/12,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
   if(outdoors(u,v)&&Math.hypot(u,v)<27)return [u,v]
 }
 return [27,0]
}
