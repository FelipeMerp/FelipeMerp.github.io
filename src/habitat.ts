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

// Search the verges on both sides before considering a spot farther away.
export function sidestep(x:number,z:number,cx:number,cz:number,yaw:number,clear:(x:number,z:number)=>boolean){
 const sx=Math.cos(yaw),sz=-Math.sin(yaw)
 const side=(x-cx)*sx+(z-cz)*sz>=0?1:-1
 for(const radius of [3.7,4.8,6,8])for(const turn of [0,.45,-.45,.9,-.9,1.3,-1.3]){
  for(const sign of [side,-side]){
   const u=x+sign*radius*Math.cos(yaw+turn),v=z-sign*radius*Math.sin(yaw+turn)
   if(Math.hypot(u-cx,v-cz)<4.4||Math.abs((u-cx)*sx+(v-cz)*sz)<3.15)continue
   if(Math.hypot(u,v)>27||!outdoors(u,v)||!clear(u,v))continue
   return [u,0,v] as [number,number,number]
  }
 }
}
