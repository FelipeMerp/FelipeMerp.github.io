import {useEffect,useRef} from 'react'
import {useRapier,type RapierRigidBody,type CollisionEnterPayload} from '@react-three/rapier'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {useGame} from './store'

// Local collision pool for animated flocks. Only the neighbours of the
// player need physics. Recycle their bodies as schools pass out of range.
import {newSites} from "./Ocean"
const underwaterBuildings=newSites.filter(site=>[21,23,24,25,26].includes(site[4]))
export const observer=new T.Vector3()
export function useFauna(){
 const offsets=useRef(new Map<number,T.Vector3>())
 const {world,rapier}=useRapier()
 const pool=useRef<RapierRigidBody[]>([])
 const n=useRef(0)
 useEffect(()=>()=>{for(const b of pool.current)if(b.isValid())world.removeRigidBody(b);pool.current=[]},[world])
 function begin(){n.current=0}
 function place(p:T.Vector3,r:number,id=-1,dt=1/60){
   const {driving}=useGame.getState()
   const dx=p.x-observer.x,dy=p.y-observer.y-1,dz=p.z-observer.z
   const d=Math.hypot(dx,dy,dz)
   const safe=(driving?5.8:1.55)+r
   const u=Math.max(0,1-d/safe)
   if(id>=0){
     let offset=offsets.current.get(id)
     if(!offset&&d>11&&(p.y>=0||Math.hypot(p.x,p.z)<70))return
     if(!offset){offset=new T.Vector3();offsets.current.set(id,offset)}
     const a=1-Math.exp(-Math.min(.075,dt)*(u>0?7:3.7))
     const side=u*(driving?2.45:1)/(d+.45)
     offset.x+=(side*dx-offset.x)*a;offset.z+=(side*dz-offset.z)*a
     offset.y+=(Math.min(-1.3-p.y,u*u*safe*.85)-offset.y)*a
     p.add(offset)
   }else if(d<safe){
     p.y+=u*u*safe*1.35
     p.x+=u*dx/(d+.02);p.z+=u*dz/(d+.02)
   }
   if(p.y<0)for(const [,x,z,size] of underwaterBuildings){
     const xz=p.x-x,zz=p.z-z,dist=Math.hypot(xz,zz),limit=(x>65&&z>0?size*.41:size*.66)+r
     if(dist<limit){
       const angle=Math.atan2(zz,xz)
       p.x=x+limit*Math.cos(angle);p.z=z+limit*Math.sin(angle)
     }
   }
   if(d>11)return
   const i=n.current++
   let b=pool.current[i]
   if(!b){
    b=pool.current[i]=world.createRigidBody(rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x,p.y,p.z))
    b.userData={animal:true}
    world.createCollider(rapier.ColliderDesc.ball(r).setFriction(0),b)
   }
   if(!b.isEnabled())b.setEnabled(true)
   const prev=b.translation()
   if(Math.hypot(prev.x-p.x,prev.y-p.y,prev.z-p.z)>.22)b.setTranslation(p,true)
   const c=b.collider(0)
   if(c.isSensor()!==driving)c.setSensor(driving)
   if(Math.abs(c.radius()-r)>.001)c.setRadius(r)
   b.setNextKinematicTranslation(p)
 }
 function end(){for(let i=n.current;i<pool.current.length;i++)if(pool.current[i].isEnabled())pool.current[i].setEnabled(false)}
 return {begin,place,end}
}

export function useImpact(tree=false){
 const model=useRef<T.Group>(null),response=useRef({t:2,x:0,z:0})
 function hit({other}:CollisionEnterPayload){
   if(!useGame.getState().driving||!(other.rigidBody?.userData as any)?.mustang)return
   const v=other.rigidBody!.linvel(),speed=Math.hypot(v.x,v.z)
   if(response.current.t<.65||speed<.4)return
   const amp=(tree?.63:.047)*Math.min(1,.34+speed/13)
   response.current={t:0,x:amp*v.x/speed,z:amp*v.z/speed}
 }
 useFrame((_,dt)=>{
   const a=response.current,o=model.current
   if(!o||a.t>=1.5)return
   a.t+=dt
   const f=a.t>=1.5?0:Math.sin(a.t*11)*Math.exp(-a.t*3.1)
   o.rotation.set(f*a.z,0,-f*a.x)
   o.scale.y=1-Math.abs(f)*(tree?.09:.048)
 })
 return {model,hit}
}
