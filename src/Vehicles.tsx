import {useGLTF} from '@react-three/drei'
import {useFrame} from '@react-three/fiber'
import {RigidBody,BallCollider,RoundCuboidCollider,type RapierRigidBody} from '@react-three/rapier'
import {useEffect,useMemo,useRef,type RefObject} from 'react'
import * as T from 'three'
import {rigBoat,boatScale} from './BoatDrive'
import {Figure} from './Figure'
import {useSensor} from './Focus'
import {useGame,type Zone} from './store'
import {coast,sea} from './coast'
export function parking(zone:Zone){return {pitch:0,roll:0,x:zone==="beginning"?-1.68:-2.65,y:.02,z:zone==='beginning'?7:zone==='developer-city'?14:zone==='university'?9:12,yaw:0}}
export function attitude(p:{x:number,z:number},a:number,sample=(x:number,z:number)=>coast(x,z).y){
 const h=(dx:number,dz:number)=>sample(p.x+dx*Math.cos(a)+dz*Math.sin(a),p.z-dx*Math.sin(a)+dz*Math.cos(a))
 const fl=h(-.88,-1.39),fr=h(.88,-1.39),rl=h(-.88,1.61),rr=h(.88,1.61)
 return new T.Euler(Math.atan((fl+fr-rl-rr)/6),a,Math.atan((fr+rr-fl-rl)/3.52),'YXZ')
}
export function CarColliders(){
 return <>
 <RoundCuboidCollider friction={0} position={[0,.59,.05]} args={[.97,.337,2.43,.09]}/>
 <RoundCuboidCollider friction={0} position={[0,1.15,.42]} args={[.77,.2,1.03,.1]}/>
 {[-1,1].map(s=>[-1.39,1.61].map(z=><BallCollider key={s+':'+z} friction={0} args={[.34]} position={[s*.73,.345,z]}/>))}
 </>
}
export function Earth(){
 const {scene}=useGLTF('/earth.glb'),r=useRef<T.Group>(null)
 useFrame((_,d)=>{if(r.current)r.current.rotation.y+=d*.24})
 return <group position-y={1.04}><RigidBody type="fixed" colliders={false}><BallCollider args={[1.02]}/></RigidBody><group ref={r} rotation-z={.41}><primitive object={scene} scale={1.02/42.72} dispose={null}/></group></group>
}
const burstCount=11520
function makeSpray(){
 const particles=new Float32Array(burstCount*3),paths=new Float32Array(burstCount*6)
 // Low rolling mist, radial splash and high droplets, batched in one draw.
 for(let j=0;j<burstCount;j++){
   const k=j*6,a=j*2.399963,layer=j%4,u=Math.random(),v=Math.random()
   paths[k]=Math.cos(a);paths[k+1]=Math.sin(a)
   paths[k+2]=.23+1.25*u
   paths[k+3]=layer===0?1+v:layer===1?2+v*3:3+v*2
   paths[k+4]=layer===0?4.7+u*2:layer===1?1+u*1.6:2+u*2
   paths[k+5]=j%5===0?0:Math.random()*.32
 }
 return {particles,paths}
}
export function Mustang({park,enter,body,driving,car,anchor}:{anchor:RefObject<T.Group|null>;park:ReturnType<typeof parking>;enter:()=>void;body:RefObject<RapierRigidBody|null>;driving:boolean;car:RefObject<{yaw:number;speed:number}>}){
 const {scene}=useGLTF('/mustang.glb')
 const {scene:boatSource}=useGLTF('/boat.glb')
 const {boat,move}=useMemo(()=>rigBoat(boatSource),[boatSource])
 const burst=useRef({t:2,wet:false,first:true})
 const spray=useRef<T.Points<T.BufferGeometry,T.PointsMaterial>>(null)
 const {particles,paths}=useMemo(makeSpray,[])
 const boatMode=useRef(false),driver=useRef<T.Group>(null)
 const ref=useRef<T.Group>(null)
 const near=useSensor([park.x,park.y,park.z],3.7,enter,(_,y)=>!driving&&Math.abs(y)<2.1)
 useEffect(()=>{
 if(!near||driving)return
 useGame.setState({prompt:'ENTER MUSTANG'})
 return ()=>{if(useGame.getState().prompt==='ENTER MUSTANG')useGame.setState({prompt:null})}
 },[near,driving])
 const wheels=useMemo(()=>{
 const wheels:T.Bone[]=[]
 scene.traverse(o=>{
 if(o instanceof T.Bone&&/^wheel_(Front|Rear)/.test(o.name))wheels.push(o)
 if(!(o instanceof T.Mesh))return
 const m=o.material
 if(m.name==='TransparentGlass'||m.name==='refract_glass'){
 m.transmission=0;m.opacity=.14;m.transparent=true;m.depthWrite=false;m.color.set('#84cadb')
 }else {o.castShadow=true;m.metalness=Math.min(.38,m.metalness);m.roughness=Math.max(.31,m.roughness)
 if(m.name==='CarPrimaryColor')m.color.set('#167566')}
 })
 scene.updateWorldMatrix(true,true)
 const base=scene.getWorldQuaternion(new T.Quaternion())
 return wheels.map(w=>({
   w,rest:w.quaternion.clone(),
   axis:new T.Vector3(1,0,0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion()).invert().multiply(base)).normalize()
 }))
 },[scene])
 const carPos=useMemo(()=>new T.Vector3(),[])
 const ride=useRef<number|null>(null)
 const last=useRef<T.Vector3|null>(null),turn=useRef(0),q=useMemo(()=>new T.Quaternion(),[])
 useFrame((_,dt)=>{
 if(!ref.current)return
 const p=driving?anchor.current?.getWorldPosition(carPos):park
 if(!p)return
 const a=driving?car.current.yaw:park.yaw
 const wet=p.y<(boatMode.current?sea+.035:sea-.12)
 const cloud=spray.current!,effect=burst.current
 if(!effect.first&&driving&&wet!==boatMode.current){
   effect.t=0;effect.wet=wet;cloud.position.set(p.x,p.y+.35,p.z)
   cloud.rotation.y=a
   cloud.material.color.set(wet?"#bbfeff":"#ffdeb1")
 }
 effect.first=false
 cloud.visible=driving&&effect.t<1.3
 if(cloud.visible){
   const t=effect.t
   for(let j=0;j<burstCount;j++){
     const k=6*j,u=t-paths[k+5]
     if(u<0){particles[3*j+1]=-1000;continue}
     const r=paths[k+2]+paths[k+3]*u*(1-.32*u)
     particles[3*j]=paths[k]*r
     particles[3*j+1]=paths[k+5]*2-.23+u*paths[k+4]-u*u*(effect.wet?2.45:4.8)
     particles[3*j+2]=paths[k+1]*(r+1.25)
   }
   cloud.geometry.attributes.position.needsUpdate=true
   const age=t/1.3
   cloud.material.opacity=.72*(1-age*age);cloud.material.size=.116*(1-.58*age)
   effect.t+=Math.min(.08,dt)
 }
 boatMode.current=wet
 scene.visible=!wet;boat.visible=wet
 if(driver.current){
    driver.current.position.set(wet?-.38:-.42,wet?.57:-.017,wet?.427:.22)
    if(wet&&!useGame.getState().unlocked.includes('AMPHIBIOUS'))useGame.getState().unlock('AMPHIBIOUS')
 }
 // Dampen the vertical suspension only. No lateral drift away from the collider.
 ride.current=driving&&ride.current!==null&&Math.abs(ride.current-p.y)<3?p.y+T.MathUtils.clamp((ride.current-p.y)*Math.exp(-30*dt),-.075,.075):p.y
 ref.current.position.set(p.x,ride.current-.08,p.z)
 if(driving&&anchor.current)anchor.current.getWorldQuaternion(ref.current.quaternion)
 else ref.current.rotation.set(park.pitch,a,park.roll,'YXZ')
 if(!driving){last.current=null;return}
 const prev=last.current
 if(prev){
   const dx=p.x-prev.x,dz=p.z-prev.z
   const back=dx*Math.sin(a)+dz*Math.cos(a)
   if(Math.hypot(dx,dz)<3)turn.current+=back/.34
   if(wet&&Math.hypot(dx,dz)<=Math.min(4,dt*40+.15))move(-back,dt)
   prev.set(p.x,p.y,p.z)
 }else last.current=new T.Vector3(p.x,p.y,p.z)
 for(const {w,rest,axis} of wheels)w.quaternion.copy(rest).multiply(q.setFromAxisAngle(axis,turn.current))
 })
 return <>
 <points ref={spray} visible={false} frustumCulled={false} renderOrder={4}>
 <bufferGeometry><bufferAttribute attach="attributes-position" args={[particles,3]}/></bufferGeometry>
 <pointsMaterial transparent depthWrite={false} onBeforeCompile={s=>{s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`
 diffuseColor.a*=1.-smoothstep(.23,.5,length(gl_PointCoord-.5));
 #include <opaque_fragment>`)}}/>
 </points>
 {!driving&&<RigidBody type="fixed" colliders={false} position={[park.x,park.y,park.z]} quaternion={new T.Quaternion().setFromEuler(new T.Euler(park.pitch,park.yaw,park.roll,'YXZ'))}>
 <CarColliders/></RigidBody>}
 <group ref={ref}><primitive name="boatmobile" object={boat} rotation-y={Math.PI} scale={boatScale} position-y={.09} visible={false} dispose={null}/><primitive object={scene} scale={.89} dispose={null}/>
 {driving&&<group ref={driver} name="driver" position={[-.42,-.017,.22]} rotation-y={Math.PI} scale={.78}><Figure driver boat={boatMode}/></group>}</group></>
}
