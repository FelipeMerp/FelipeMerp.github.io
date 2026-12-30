import {Suspense} from 'react'
import {observer} from './Contact'
import {CylinderCollider} from '@react-three/rapier'
import {newSites} from './Ocean'
import {useFauna} from "./Contact"
import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {RigidBody,TrimeshCollider,BallCollider,CuboidCollider} from '@react-three/rapier'
import {Sparkles,useGLTF} from '@react-three/drei'
import * as T from 'three'
import {useSensor} from './Focus'
import {useGame,type Zone} from './store'
import {coast} from './coast'
import {launch} from './Arcade'

const {sin,cos,PI}=Math
function bed(x:number,z:number){return coast(x,z).y}
type V=[number,number,number]
import {batch,sculpt} from "./MarineMesh"
function Shoal({low}:{low:boolean}){
 const pool=useFauna()
 const count=low?140:252,mesh=useRef<T.InstancedMesh>(null)
 const tide=useMemo(()=>({value:0}),[])
 const fish=useMemo(()=>{
 const {put,build}=batch()
 put(new T.SphereGeometry(1,12,8).scale(.39,.18,.105),"#fff0c1",0,0,0)
 put(new T.SphereGeometry(1,10,6).scale(.164,.068,.025).rotateZ(-.35),"#ed7627",-.032,.142,0)
 put(new T.SphereGeometry(1,9,5).scale(.057,.018,.036),"#c96136",.358,-.022,0)
 for(const s of [-1,1]){
 put(new T.SphereGeometry(1,9,5).scale(.151,.049,.025).rotateZ(-s*.65),"#fb9757",-.423,s*.069,0)
 put(new T.SphereGeometry(1,8,5).scale(.088,.043,.027).rotateZ(.37),"#f3a332",.071,-.046,s*.105)
 for(let row=0;row<3;row++)for(let j=0;j<5;j++){
 const x=-.19+.062*j+.024*(row%2),y=.054*row-.058
 put(new T.SphereGeometry(1,6,4).scale(.025,.017,.007),row%2?'#ecc581':'#edb469',x,y,s*.105*Math.sqrt(1-x*x/.152-y*y/.032))
 }
 for(let j=0;j<4;j++)put(new T.SphereGeometry(.016,6,4),"#f89532",-.17+.079*j,.092,s*.084)
 put(new T.SphereGeometry(.046,8,5),"#eb9528",.22,.04,s*.078)
 put(new T.SphereGeometry(.011,6,4),"#ffffff",.231,.051,s*.116)
 put(new T.SphereGeometry(1,7,5).scale(.033,.126,.024),"#167d87",-.225,0,s*.074)
 put(new T.SphereGeometry(.035,6,5),"#122536",.22,.04,s*.085)
 put(new T.SphereGeometry(1,7,5).scale(.064,.174,.022),"#196073",-.08,0,s*.088)
 }
 return build()
 },[])
 const obj=useMemo(()=>new T.Object3D(),[])
 useFrame(({clock,camera},dt)=>{
 pool.begin()
 if(!mesh.current?.parent?.visible)return pool.end()
 let shown=0
 function emit(i:number){
   if(obj.position.distanceToSquared(camera.position)>48**2)return
   pool.place(obj.position,.21*obj.scale.x,i,dt)
   obj.updateMatrix();mesh.current!.setMatrixAt(shown++,obj.matrix)
 }
 const t=clock.elapsedTime;tide.value=t
 for(let i=0;i<count;i++){
 if(i<42){
   const b=i%14,k=Math.floor(i/14),a=t*.34+b*.18
   obj.position.set((k-1)*43+7*sin(a),-8.5+1.6*cos(a+b)+.3*sin(3*t+i),(k===1?-63:-49)+4*cos(a)+.72*sin(i))
   obj.rotation.set(0,a+.16*sin(i+t*6),.07*sin(i+t))
   obj.scale.setScalar(.54+.14*(i%4));emit(i);continue
 }
 const j=i%14,k=Math.floor(i/14),a=j*PI/7+t*.055,r=57+10*sin(k*2+j)+k*.65
 const x=cos(a)*r+2*sin(i*8+t),z=sin(a)*r+2*cos(i*3+t)
 obj.position.set(x,-2.5-(i%6)*.72+.65*sin(i+t),z)
 obj.rotation.set(0,-a-PI/2+.24*sin(i+6*t),.1*cos(t+i))
 obj.scale.setScalar(.52+(i%5)*.16);emit(i)
 }
 pool.end()
 mesh.current.count=shown;mesh.current.instanceMatrix.needsUpdate=true
 })
 return <instancedMesh ref={mesh} args={[fish,undefined,count]} frustumCulled={false}><meshStandardMaterial vertexColors roughness={.5} onBeforeCompile={shader=>{
   shader.uniforms.swimTime=tide
   shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float tailWeight = smoothstep(0.0,0.54,-position.x);
   transformed.z += tailWeight * 0.116 * sin(swimTime*10.0+position.x*5.0+instanceMatrix[3].x);
   `)
 }}/></instancedMesh>
}
function Point({x,y,z,r,label,run}:{x:number;y:number;z:number;r:number;label:string;run:()=>void}){
 const near=useSensor([x,y,z],r,run,(dx,dy,dz)=>Math.hypot(dx,dy+.9,dz)<=r)
 useEffect(()=>{if(!near)return;useGame.setState({prompt:label});return()=>{if(useGame.getState().prompt===label)useGame.setState({prompt:null})}},[near,label])
 return null
}
// Activate individual sites on approach. Every asset has its own suspense
// boundary so a texture download never replaces the entire world.
// Back the fine triangle shell with continuous solid sections along each arm.
// Sampling triangle interiors includes broad faces as well as thin tips.
export function armVolumes(v:Float32Array,idx:Uint32Array){
 const cells=new Map<string,number[]>(),side=.37
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<idx.length;i+=3){
   a.fromArray(v,idx[i]*3);b.fromArray(v,idx[i+1]*3);c.fromArray(v,idx[i+2]*3)
   const steps=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))/.16))
   for(let j=0;j<=steps;j++)for(let k=0;k<=steps-j;k++){
     q.copy(a).multiplyScalar(1-(j+k)/steps).addScaledVector(b,j/steps).addScaledVector(c,k/steps)
     const x=Math.round(q.x/side),z=Math.round(q.z/side),key=x+","+z
     const cell=cells.get(key)
     if(!cell)cells.set(key,[x*side,q.y,z*side,q.y])
     else{cell[1]=Math.min(cell[1],q.y);cell[3]=Math.max(cell[3],q.y)}
   }
 }
 return [...cells.values()].map(([x,lo,z,hi])=>{
   const base=lo<.95?0:lo-.07,top=Math.max(hi+.09,lo<.95?1.16:0)
   return [x,(base+top)/2,z,(top-base)/2]
 })
}
function Landmark({site}:{site:typeof newSites[number]}){
 const [name,x,z,size,id]=site
 const {scene}=useGLTF('/'+name+'.glb')
 const model=useMemo(()=>{
   const root=scene.clone(true)
   const bounds=new T.Box3().setFromObject(root,true)
   const c=bounds.getCenter(new T.Vector3()),d=bounds.getSize(new T.Vector3())
   const scale=size/Math.max(d.x,d.y,d.z)
   const pivot=new T.Group()
   pivot.add(root)
   pivot.scale.setScalar(scale)
   pivot.position.set(-c.x*scale,-bounds.min.y*scale,-c.z*scale)
   pivot.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=true})
   return pivot
 },[scene,size])
 const surface=useMemo(()=>{
   if(name!=="kraken"&&name!=="ufo"&&name!=="moai"&&id<23)return null
   const vertices:number[]=[],triangles:number[]=[],p=new T.Vector3()
   model.updateMatrixWorld(true)
   model.traverse(o=>{
     if(!(o instanceof T.Mesh))return
     const offset=vertices.length/3,geo=o.geometry,n=geo.attributes.position.count
     for(let i=0;i<n;i++){o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);vertices.push(p.x,p.y,p.z)}
     for(let i=0;i<(geo.index?.count??n);i++)triangles.push(offset+(geo.index?geo.index.getX(i):i))
   })
   return [new Float32Array(vertices),new Uint32Array(triangles)] as [Float32Array,Uint32Array]
 },[model,name,id])
 const arms=useMemo(()=>name==="kraken"&&surface?armVolumes(surface[0],surface[1]):[],[name,surface])
 const y=bed(x,z)
 return <>
 <RigidBody type="fixed" position={[x,y-(size>7?.28:.055),z]} userData={{roadBlock:true}} rotation={[0,([21,23,24].includes(id)?Math.atan2(-74,-43):Math.atan2(-x,-z))+(name==='thalia'?Math.PI/2:0),0]} colliders={false}>
   <primitive name={name} object={model} dispose={null}/>
   {arms.map(([x,y,z,h],i)=><CuboidCollider key={i} position={[x,y,z]} args={[.21,h,.21]} friction={0}/>)}
   {surface?<TrimeshCollider args={surface}/>:
    name==='trident'?<CylinderCollider args={[2.49,.14]} position={[0,2.49,0]}/>:
    name==='thalia'?<CylinderCollider args={[2.39,.92]} position={[0,2.39,0]}/>:
    <CylinderCollider args={[1.75,3.1]} position={[0,1.75,0]}/>}
 </RigidBody>
 <Point label={name} x={x} y={y+2} z={z} r={id>=23?Math.max(5.5,size*.72):name==='ufo'||name==='kraken'?8:5.7} run={()=>launch(id)}/>
 </>
}
function DiveSite({site}:{site:typeof newSites[number]}){
 const [loaded,set]=useState(false)
 useFrame(()=>{if(!loaded){
   const {x,z}=observer
   if(Math.hypot(site[1]-x,site[2]-z)<51)set(true)
 }})
 return loaded?<Suspense fallback={null}><Landmark site={site}/></Suspense>:null
}
function Ship(){
 const hull=useMemo(()=>{
 const {put,stem,box,tube,build}=sculpt()
 for(let j=0;j<7;j++){
 const r=1+j*.16
 for(const s of [-1,1]){
 const path=new T.CatmullRomCurve3([[-4.8,1,.05],[-3.6,.32,.78],[-.6,0,1],[2.4,.15,.97],[4.2,.53,.52],[5,1.05,0]].map(([x,y,z])=>new T.Vector3(x,y+j*.33,s*z*r)))
 put(new T.TubeGeometry(path,24,.185,7,false),j%2?"#764431":"#985b42",0,0,0)
 }
 }
 for(let i=-4;i<=4;i++)put(new T.BoxGeometry(.94,.12,3.54-.068*i*i),"#86573b",i,2.08,0)
 for(let i=-3;i<=3;i++){
 const y=2.12+.05*i*i
 stem([i,y,1.92-i*i*.046],[i,y+.66,1.92-i*i*.046],.07,.06,"#85543c")
 stem([i,1.49+.046*i*i,1.32-.031*i*i],[i,1.49+.046*i*i,2.10-.026*i*i],.24,.24,"#735036")
 put(new T.TorusGeometry(.23,.044,7,20),"#ffc46c",i,1.49+.046*i*i,2.108-.026*i*i)
 put(new T.CircleGeometry(.21,18),"#112a32",i,1.49+.046*i*i,2.11-.026*i*i)
 }
 // Brass helm, iron anchor, rigging, cabin lights and broken bulwarks
 for(const s of [-1,1]){
 tube([[-3,3.21,s*1.51],[-2,2.98,s*1.81],[0,2.78,s*1.94],[2,2.98,s*1.81],[3,3.21,s*1.51]],.072,"#4a2d24")
 for(let j=0;j<7;j++){
 const x=-2.61+j*.86
 stem([x,2.1+.05*x*x,-1.7],[x,2.1+.05*x*x,1.7],.047,.047,"#694535")
 }
 stem([s*2.6,7,0],[s*3.95,2.72,1.3],.025,.025,"#50382a")
 }
 for(let i=0;i<3;i++){
 box(-3.55+i*.54,2.74,1.17,.43,.48,.06,"#d49852")
 box(-3.55+i*.54,2.74,1.21,.34,.39,.04,"#203547")
 box(-3.55+i*.54,2.74,1.24,.037,.39,.03,"#ad7951")
 }
 put(new T.TorusGeometry(.35,.053,7,24),"#ca844c",1.3,3.02,1)
 stem([1.3,2.1,.92],[1.3,3.04,.92],.08,.07,"#392e24")
 for(let j=0;j<8;j++){
 const a=j*PI/4
 stem([1.3,3.02,1],[1.3+.47*cos(a),3.02+.47*sin(a),1],.027,.04,"#c18a51")
 }
 const iron="#31404b"
 put(new T.TorusGeometry(.164,.045,7,20),iron,-2.62,2.74,2.21)
 stem([-2.62,2.6,2.21],[-2.62,1.29,2.21],.07,.08,iron)
 stem([-3.03,2.43,2.21],[-2.21,2.43,2.21],.058,.058,iron)
 tube([[-3.23,1.72,2.21],[-3,1.4,2.21],[-2.62,1.28,2.21],[-2.24,1.4,2.21],[-2.01,1.72,2.21]],.074,iron)
 for(let i=0;i<14;i++){
 const y=2.6+i*.29,x=-.58+.125*(y-2)
 stem([x-.38,y,.23],[x+.38,y,.23],.038,.038,"#b58c61")
 }
 for(const s of [-1,1])stem([-.96+.38*(1+s),2.52,.23],[-.44+.38*(1+s),6.52,.23],.029,.029,"#553826")
 stem([-.65,2,0],[.15,8.2,0],.204,.108,"#653922")
 stem([-2.7,7,0],[2.5,7,0],.09,.09,"#8a6142")
 for(const s of [-1,1])stem([s*4,2.55,0],[0,7.8,0],.033,.035,"#5a4228")
 const sail=new T.PlaneGeometry(4.35,2.65,20,12),p=sail.attributes.position
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),v=(1.325-p.getY(i))/2.65
 p.setXYZ(i,x-.36*v,p.getY(i)+Math.pow(v,6)*(.25+.26*sin(i*1.6)+.5*cos(i*4)),.43*sin(v*PI)+.12*sin(5*x))
 }
 sail.computeVertexNormals();put(sail,"#eac48b",-.15,5.62,.08)
 put(new T.BoxGeometry(1.8,1.13,2.28),"#593728",-3,2.67,0)
 put(new T.BoxGeometry(2.1,.16,2.55),"#49362d",-3,3.29,0)
 return build()
 },[])
 return <RigidBody type="fixed" position={[0,bed(0,-89)-.18,-89]} rotation={[0,.22,-.11]} colliders="trimesh"><mesh geometry={hull}><meshStandardMaterial side={T.DoubleSide} vertexColors roughness={.86}/></mesh></RigidBody>
}
// Uploaded rig by Cyrone™. Original mesh, bones and texture stay together.
useGLTF.preload('/laboon.glb')
function Whale(){
 const {scene}=useGLTF('/laboon.glb')
 const fit=useMemo(()=>{
 scene.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(scene,true),size=box.getSize(new T.Vector3())
 const offset=box.getCenter(new T.Vector3()).negate(),scale=9/Math.max(size.x,size.y,size.z),angle=size.z>size.x?-1.12:.35
 const vertices:number[]=[],indices:number[]=[],point=new T.Vector3()
 scene.traverse(obj=>{
 if(!(obj instanceof T.Mesh))return
 const base=vertices.length/3,geo=obj.geometry
 for(let i=0;i<geo.attributes.position.count;i++){
 obj.getVertexPosition(i,point).applyMatrix4(obj.matrixWorld).add(offset).multiplyScalar(scale).applyAxisAngle(new T.Vector3(0,1,0),angle)
 vertices.push(...point.toArray())
 }
 for(let i=0;i<(geo.index?.count??geo.attributes.position.count);i++)indices.push(base+(geo.index?.getX(i)??i))
 })
 return {offset,scale,angle,vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
 },[scene])
 const whale=useRef<import('@react-three/rapier').RapierRigidBody>(null)
 useFrame(({clock})=>{
   const t=clock.elapsedTime
   whale.current?.setNextKinematicTranslation({x:56+1.5*Math.sin(.28*t),y:-8.6+.44*Math.sin(.68*t),z:-67+.71*Math.cos(.28*t)})
 })
 return <RigidBody ref={whale} type="kinematicPosition" colliders={false} position={[56,-8.6,-67]}>
 <TrimeshCollider args={[fit.vertices,fit.indices]}/>
 <group scale={fit.scale} rotation-y={fit.angle}><group position={fit.offset}><primitive object={scene} dispose={null}/></group></group>
 </RigidBody>
}
import {SeaLife,Relics} from "./SeaLife"
import {plants} from './MarinePlants'
import {useState} from 'react'
// The reef is decorative. Never delay first paint or the physics step for it.
let cache:{low:boolean,job:Promise<T.BufferGeometry>}|undefined
export function prepareReef(low:boolean){
 if(cache?.low===low)return cache.job
 const count=low?280:480
 const job=new Promise<T.BufferGeometry>(resolve=>{
   let worker:Worker
   let finished=false
   const timeout=setTimeout(fallback,15000)
   function stop(){finished=true;clearTimeout(timeout);worker?.terminate()}
   function fallback(){
     if(finished)return
     stop()
     try{resolve(plants(Math.min(count,100)))}catch{resolve(new T.BufferGeometry())}
   }
   try{
     worker=new Worker(new URL('./reef.worker.ts',import.meta.url),{type:'module'})
     worker.onmessage=({data})=>{
       if(finished)return
       const attrs=['position','normal','color']
       if(!attrs.every(k=>data?.[k] instanceof Float32Array&&data[k].length===data.position?.length&&data[k].length%3===0))return fallback()
       const geo=new T.BufferGeometry()
       for(const name of ['position','normal','color'])geo.setAttribute(name,new T.BufferAttribute(data[name],3))
       stop()
       resolve(geo)
     }
     worker.onmessageerror=fallback
     worker.onerror=fallback
     worker.postMessage(count)
   }catch{fallback()}
 })
 cache={low,job}
 return job
}
function Coral({low}:{low:boolean}){
 const [geo,set]=useState<T.BufferGeometry>()
 useEffect(()=>{
   let active=true
   prepareReef(low).then(g=>{if(active)set(g)})
   return ()=>{active=false}
 },[low])
 return geo?<mesh geometry={geo}><meshStandardMaterial side={T.DoubleSide} vertexColors/></mesh>:null
}
export function Reef({zone,quality,onWhale}:{zone:Zone;quality:string;onWhale:()=>void}){
 const low=quality==="LOW"

 const shell=useRef<T.Mesh>(null),lamp=useRef<T.HemisphereLight>(null),reef=useRef<T.Group>(null)
 const base=useMemo(()=>new T.Color(({beginning:"#131862",university:"#FD7203",bristol:"#738695",academy:"#00ddff","developer-city":"#00ddff"})[zone]),[zone])
 const water=useMemo(()=>new T.Color("#08667b"),[])
 const blend=useRef(0)
 useFrame(({scene,camera},dt)=>{
 const pos=observer
 const k=blend.current=useGame.getState().cinematic||pos.y>=-1.71?0:T.MathUtils.damp(blend.current,T.MathUtils.smoothstep(-pos.y,1.75,3.8),8,dt)
 const cover=shell.current!
 cover.position.copy(camera.position);cover.visible=k>.005
 ;(cover.material as T.MeshBasicMaterial).opacity=k
 lamp.current!.intensity=1.68*k
 if(scene.fog instanceof T.Fog){
 const fog=scene.fog
 fog.color.copy(base).lerp(water,k)
 fog.near=T.MathUtils.lerp(zone==="bristol"?34:zone==="beginning"?40:58,5,k)
 fog.far=T.MathUtils.lerp(zone==="bristol"?92:zone==="beginning"?100:135,42,k)
 }
 // Present from startup. Warm GPU buffers on approach, before reaching the water.
 reef.current!.visible=pos.y<-.76||camera.position.y<-.76||Math.hypot(pos.x,pos.z)>23||k>.005
 })
 return <>
 <mesh ref={shell} name="water-fog" visible={false} renderOrder={-2} raycast={()=>null}><sphereGeometry args={[45,28,20]}/><meshBasicMaterial transparent fog={false} color="#08667b" side={T.BackSide} depthWrite={false}/></mesh>
 <hemisphereLight ref={lamp} color="#9bffff" groundColor="#5195ad" intensity={0}/>
 <group name="reef" ref={reef}>
 <Coral low={low}/>
 <Shoal low={low}/><SeaLife low={low}/><Relics/>
 <Sparkles count={low?130:440} size={3} scale={[80,11,45]} position={[0,-6,-54]} color="#d4fff8" speed={.5}/>
 <Whale/>{newSites.map(site=><DiveSite key={site[0]} site={site}/>)}<Ship/>
 <Point label="THE SHIPWRECK" x={0} y={bed(0,-89)+2.5} z={-89} r={7.1} run={()=>launch(16)}/>
 <Point label="LABOON" x={56} y={-8.6} z={-67} r={7.5} run={onWhale}/>
 <Point label="TREASURE CHEST" x={65} y={bed(65,-11)+.65} z={-11} r={5} run={()=>launch(17)}/>
 <Point label="LOST SAILOR" x={-65} y={bed(-65,-11)+.5} z={-11} r={5} run={()=>launch(18)}/>
 </group></>
}
