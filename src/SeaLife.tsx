import {useFauna} from "./Contact"
import * as T from 'three'
import {useFrame} from '@react-three/fiber'
import {useRef,useMemo} from 'react'
import {RigidBody,CuboidCollider} from '@react-three/rapier'
import {coast} from './coast'
import {sculpt} from './MarineMesh'
const {cos,sin,PI}=Math
const black="#152537",ivory="#fff2c4",gold="#ffc24a"
function animal(kind:number){
 const {oval,tube,put,stem,build}=sculpt()
 if(kind===0){
 for(let k=-2;k<=2;k++)oval(k*.083,.35,-.24,.036,.035,.043,gold)
 for(let k=-4;k<=4;k++)oval(k*.072,.465-.008*k*k,.06,.025,.023,.042,"#ffad72")
 oval(0,.27,0,.43,.21,.33,"#eb4a30")
 for(const s of [-1,1]){
 for(let i=0;i<4;i++){
 const z=i*.14-.22
 oval(s*(.53+.04*i),.32,z*1.6,.049,.048,.045,"#a23425")
 stem([s*(.65+.04*i),.033,z*2],[s*(.73+.04*i),.003,z*2.15],.032,.004,"#963127")
 oval(s*(.06+i*.066),.476-i*.022,-.075,.046,.015,.041,"#ff9953")
 tube([[s*.28,.26,z],[s*(.53+.04*i),.32,z*1.6],[s*(.65+.04*i),.02,z*2]],.036,"#fd7040")
 }
 stem([s*.31,.26,.12],[s*.55,.48,.41],.06,.08,"#cf3922")
 for(let j=0;j<3;j++)oval(s*(.51+.045*j),.544+j*.025,.508,.016,.018,.012,ivory)
 oval(s*.56,.49,.42,.18,.12,.1,"#ff572a",s*.54)
 stem([s*.667,.548,.426],[s*.667,.692,.415],.077,.009,"#ffd799")
 oval(s*.146,.468,.282,.014,.017,.013,"#fffefa")
 oval(s*.52,.61,.41,.075,.11,.07,"#ff9461",s*.57)
 oval(s*.145,.44,.2,.067,.088,.068,ivory);oval(s*.145,.45,.253,.04,.05,.032,black)
 }
 }else if(kind===1){
 put(new T.SphereGeometry(.55,28,14,0,PI*2,0,PI*.56).scale(1,.86,1),"#be94ff",0,0,0)
 for(let i=0;i<12;i++){
 const a=i*PI/6,x=.39*cos(a),z=.39*sin(a)
 tube([[.015*x,.47,.015*z],[.89*x,.377,.89*z],[1.37*x,.11,1.37*z],[1.37*x,-.04,1.37*z]],.012,"#fce9ff")
 oval(x*.6,.41,z*.6,.045,.055,.045,"#ffefd8")
 oval(x*1.18,-.045,z*1.18,.114,.11,.114,"#ffd7fa")
 tube([[x,0,z],[x+.09,-.36,z],[x-.06,-.67,z+.08],[x+.1,-.95-.34*sin(i),z]],i%2?.022:.039,i%2?"#72e7ff":"#f2bbff")
 }
 }else if(kind===2){
 oval(0,0,0,.73,.32,.56,"#367464");oval(0,-.11,0,.71,.21,.56,"#ecdb86")
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
 const x=.235*i,z=.277*j
 oval(x,.305*Math.sqrt(1-x*x/.53-z*z/.32),z,.145,.05,.154,(i+j)%2?"#98a74a":"#7f963c")
 }
 oval(.78,.02,0,.26,.2,.21,"#a4c76c")
 for(const s of [-1,1]){
 oval(.945,-.036,.08*s,.072,.062,.105,"#f6d698")
 oval(.886,.104,.203*s,.014,.014,.013,ivory)
 for(let j=0;j<5;j++)oval(.34-j*.167,.02,.51*s,.09,.07,.05,"#d0b253")
 for(let i=0;i<4;i++)oval(.724+.05*i,.13,.124*s,.018,.018,.023,"#61773c")
 oval(.86,.08,.173*s,.053,.054,.04,black)
 for(const d of [-1,1])put(new T.SphereGeometry(1,20,10).scale(.18,.064,d===1?.49:.31).rotateY(-s*.5).rotateX(s*.3),"#77a85b",d*.44,-.13,s*.58)
 }
 }else{
 for(let k=0;k<14;k++)oval(.34*sin(k*2.4),.84+.07*sin(k),.34*cos(k*2.4),.041,.039,.041,"#f7959f")
 oval(0,.63,0,.4,.52,.39,"#cc547c")
 for(let i=0;i<8;i++){
 const a=i*PI/4,x=cos(a),z=sin(a)
 tube([[0,.44,0],[.36*x,.23,.36*z],[.61*x,.1,.61*z],[.79*x+.11*z,.13,.79*z-.11*x],[.83*x+.2*z,.23,.83*z-.2*x]],.088,"#e76082")
 for(let j=0;j<5;j++){
 const u=.41+.092*j,v=.084+.016*j
 put(new T.SphereGeometry(1,8,5).scale(.036,.024,.036),"#ffd0b6",u*x+v*z,.239-.128*sin(j*.7),u*z-v*x)
 }
 oval(.38*x,.745,.38*z,.024,.026,.026,"#ffbe89")
 oval(.343*x,.857,.343*z,.045,.057,.046,"#f69695")
 oval(.245*x,1.013,.245*z,.035,.038,.033,"#ffb19b")
 }
 for(const s of [-1,1]){oval(s*.17,.62,.34,.1,.116,.085,ivory);oval(s*.17,.618,.41,.069,.037,.036,black);oval(s*.16,.631,.441,.014,.015,.011,"white")}
 }
 return build()
}
function Pod({kind,count}:{kind:number;count:number}){
 const pool=useFauna()
 const ref=useRef<T.InstancedMesh>(null)
 const model=useMemo(()=>animal(kind),[kind]),o=useMemo(()=>new T.Object3D(),[])
 useFrame(({clock,camera},dt)=>{
 pool.begin()
 if(!ref.current?.parent?.visible)return pool.end()
 if(kind===1){ref.current.visible=camera.position.y<-.85;if(!ref.current.visible)return pool.end()}
 let shown=0;const t=clock.elapsedTime
 for(let i=0;i<count;i++){
 const a=i*2.39996+.2*kind,r=54+26*(i%7)/7
 const x=(i<5?[0,-43,43,65,-65][i]+(kind%2?4:-4):r*cos(a))+sin(t*.6+i)*(kind===2?3:1.24)
 const z=(i<5?[-62,-49,-48,-8,-8][i]-kind*.6:r*sin(a))+(kind===2?3*cos(t*.6+i):.84*cos(t*.6+i))
 if((x-camera.position.x)**2+(z-camera.position.z)**2>42**2)continue
 const y=coast(x,z).y
 o.position.set(x,kind===1?-5+1.23*sin(t+i):kind===2?-8+.51*sin(t*1.6+i):y+.02,z)
 o.rotation.set(0,kind===2?t*.6+i:t*.6+i+.15*sin(t+i),kind===2?.1*sin(t*3+i):0)
 o.rotation.z+=.08*sin(t*3+i)
 o.rotation.x+=kind===2?.19*cos(t*2+i):.04*sin(t*4+i)
 if(kind===3)o.position.y+=.26*Math.max(0,sin(t*1.6+i))**3
 const scale=.72+.12*(i%5);o.scale.set(scale,scale*(1+(kind===1?.17:.038)*sin(t*3+i)),scale)
 pool.place(o.position,[.43,.53,.62,.48][kind]*scale,i,dt)
 o.updateMatrix();ref.current.setMatrixAt(shown++,o.matrix)
 }
 pool.end()
 ref.current.count=shown;ref.current.instanceMatrix.needsUpdate=true
 })
 return <instancedMesh ref={ref} args={[model,undefined,count]} frustumCulled={false}><meshStandardMaterial vertexColors transparent={kind===1} opacity={kind===1?.68:1} depthWrite={kind!==1} emissive={kind===1?"#523590":"#000000"}/></instancedMesh>
}
export function SeaLife({low}:{low:boolean}){return <>{[0,1,2,3].map(i=><Pod key={i} kind={i} count={low?16:30}/>)}</>}
import {useGLTF} from '@react-three/drei'
import {useGame} from './store'
import {activities} from './Arcade'
import {Suspense} from 'react'
function chestParts(){
 const frame=sculpt(),lid=sculpt(),coins=sculpt()
 const {box,oval}=frame
 for(let i=0;i<5;i++)box(0,.1+i*.16,0,2.4,.15,1.35,i%2?"#71372a":"#9d5731")
 for(const x of [-1.12,-.78,.78,1.12]){
  box(x,.42,0,.12,.85,1.42,gold)
  lid.put(new T.TorusGeometry(.68,.054,8,32,PI).rotateY(PI/2),gold,x,0,.68)
  for(const y of [.14,.64])oval(x,y,.718,.046,.046,.03,black)
 }
 lid.put(new T.CylinderGeometry(.68,.68,2.4,32,1,false,0,PI).rotateZ(PI/2),"#844026",0,0,.68)
 lid.box(0,0,.68,2.36,.06,1.3,"#532d22")
 lid.box(0,.06,1.39,.4,.32,.08,gold)
 lid.oval(0,.06,1.44,.061,.064,.03,black)
 box(0,.784,0,2.15,.04,1.14,"#411c11")
 for(let i=0;i<32;i++)oval(1.38*cos(i*4),.045+.03*(i%3),1.08*sin(i*3),.115,.034,.115,gold)
 for(let i=0;i<75;i++){
  const x=.93*cos(i*2.39),z=.49*sin(i*5)
  coins.oval(x,.82+.16*(1-Math.abs(x))+.04*sin(i),z,.119,.037,.119,i%3?gold:"#ffe595")
 }
 for(const i of [-1,0,1])coins.put(new T.OctahedronGeometry(.15),["#41efec","#fc5077","#8eceff"][i+1],i*.59,.98,.14*i)
 return [frame.build(),lid.build(),coins.build()]
}
function Treasure(){
 const open=useGame(s=>s.unlocked.includes("ARCADE: "+activities[17][0]))
 const [base,lid,coins]=useMemo(chestParts,[])
 const top=useRef<T.Mesh>(null)
 const angle=useRef(open?-1.84:0)
 useFrame((_,dt)=>{
  angle.current=T.MathUtils.damp(angle.current,open?-1.84:0,6,dt)
  if(top.current)top.current.rotation.x=angle.current
 })
 return <RigidBody position={[65,coast(65,-11).y,-11]} type="fixed" colliders={false}>
 <CuboidCollider position={[0,.42,0]} args={[1.2,.42,.68]}/>
 {open?<CuboidCollider position={[0,1.5,-1.1]} args={[1.19,.67,.34]}/>:<CuboidCollider position={[0,1.12,0]} args={[1.16,.33,.54]}/>}
 <mesh geometry={base}><meshStandardMaterial vertexColors metalness={.24}/></mesh>
 <mesh ref={top} position={[0,.845,-.68]} geometry={lid}><meshStandardMaterial vertexColors side={T.DoubleSide} metalness={.2}/></mesh>
 {open&&<mesh geometry={coins}><meshStandardMaterial vertexColors metalness={.33} roughness={.27} emissive="#663600"/></mesh>}
 </RigidBody>
}
function Sailor(){
 const {scene}=useGLTF('/minecraft_fallen_dead_skeleton.glb')
 const model=useMemo(()=>scene.clone(),[scene])
 return <RigidBody position={[-65,coast(-65,-11).y+.024,-11]} type="fixed" colliders="trimesh" friction={0}>
 <primitive object={model} scale={1.24} dispose={null}/>
 </RigidBody>
}
export function Relics(){return <><Treasure/><Suspense fallback={null}><Sailor/></Suspense></>}
