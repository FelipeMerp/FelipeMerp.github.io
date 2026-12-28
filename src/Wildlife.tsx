import {den,outdoors} from "./habitat"
import {RigidBody,BallCollider,type RapierRigidBody} from "@react-three/rapier"
import {useGame} from './store'
import {useFrame} from '@react-three/fiber'
import {useGroundSensor} from './Focus'
import {useMemo,useRef,useEffect} from "react"
import {sculpt} from "./MarineMesh"
import {coast} from "./coast"
import * as T from "three"
const {sin,cos,PI}=Math
function shore(){
 const {put,oval,stem,build}=sculpt()
 for(let i=0;i<165;i++){
 const a=i*2.39996,r=30.5+2.35*sin(17*i),x=r*cos(a),z=r*sin(a),{y,sand}=coast(x,z)
 if(sand<.85||y<-.63)continue
 if(i%3)put(new T.DodecahedronGeometry(.075+.055*sin(i)).scale(1.6,.62,1).rotateY(a),i%2?'#736961':'#a58579',x,y,z)
 else for(let j=-4;j<=4;j++)stem([x,y+.016,z],[x+.151*sin(j*.21),y+.034,z+.15*cos(j*.21)],.01,.021,j%2?'#f6c797':'#ffefe0')
 }
 return build()
}
function gull(){
 const {put,oval,stem,build}=sculpt()
 const x=0,y=0,z=0
 {
 for(const s of [-1,1]){
 stem([x+s*.067,y-.05,z],[x+s*.062,y+.24,z],.011,.015,"#e69532")
 for(const toe of [-1,0,1])stem([x+s*.067,y+.009,z],[x+s*.067+.045*toe,y+.012,z+.09-.02*Math.abs(toe)],.012,.006,"#d97929")
 for(let k=0;k<5;k++){
  put(new T.SphereGeometry(1,9,5).scale(.027,.029,.16).rotateX(.23).rotateY(-s*.16),k%2?"#293f52":"#405165",x+s*(.09+.012*k),y+.302+k*.016,z-.195+k*.016)
 }
 for(let i=0;i<4;i++)oval(s*(.147+.004*i),.302+.023*i,-.107+.027*i,.02,.025,.112,i%2?"#a8bcd1":"#d6e0e9")
 oval(x+s*.06,y+.31,z,.096,.123,.23,"#d8e1e4")
 oval(x+s*.127,y+.33,z-.041,.049,.091,.239,"#748698")
 oval(x+s*.08,y+.509,z+.187,.006,.006,.006,"#ffffff")
 for(let i=0;i<5;i++)oval(s*.168,.32+i*.014,-.13+i*.04,.013,.024,.062,i%2?"#aabcca":"#c3d2db")
 oval(x+s*.076,y+.504,z+.178,.015,.017,.017,"#191525")
 }
 oval(x,y+.402,z+.119,.109,.138,.101,"#faf5ed")
 oval(x,y+.462,z+.316,.023,.013,.028,"#cf4422")
 oval(x,y+.498,z+.155,.09,.099,.098,"#fffaf1")
 stem([x,y+.482,z+.222],[x,y+.46,z+.37],.032,.006,"#ed9239")
 }
 return build()
}
function animals(b:number){
 const {oval,tube,put,stem,build}=sculpt()
 const x=0,z=0
 {
 const fur=b?"#e68c44":"#f2d5b6"
 const c=b?(x<0?'#ab4522':'#9a552d'):(x<0?'#b29179':'#a3988d')
 oval(x,.203,z,.174,.198,.242,c)
 oval(x,.36,z+.153,.148,.144,.139,c)
 oval(x,.22,z+.163,.118,.145,.111,"#fff0cf")
 for(const s of [-1,1]){
 for(let k=0;k<4;k++)oval(s*(.154+.005*k),.216-.021*k,-.015+.028*k,.014,.042,.018,fur,s*.21)
 oval(s*.094,.408,.233,.021,.012,.026,fur)
 oval(x+s*.05,.315,z+.274,.053,.041,.039,fur)
 oval(x+s*.09,.398,z+.28,.0065,.007,.006,"#fff9e2")
 oval(x+s*.139,.043,z+.025,.067,.039,.127,fur)
 oval(x+s*.061,.302,z+.312,.007,.006,.006,"#744c34")
 for(let j=0;j<3;j++)oval(x+s*(.126+j*.009),.218-j*.044,z-.108,.031,.067,.028,fur,s*.31)
 for(let j=-1;j<=1;j++){
  stem([x+s*.055,.324+j*.009,z+.306],[x+s*(.15+.01*j),.33+.033*j,z+.344],.0025,.001,"#654b42")
  oval(x+s*.084+j*.024,.042,z+.261,.015,.022,.031,fur)
 }
 if(b){
   oval(x+s*.096,.493,z+.116,.047,.075,.04,c,-s*.44)
   for(let j=0;j<4;j++)put(new T.SphereGeometry(1,10,6).scale(.073,.177,.07).rotateX(-.37+.24*j),j%2?fur:"#cb682c",x+s*.048,.311+j*.074,z-.343)
 }
 oval(x+s*.076,b?.483:.56,z+.111,.047,b?.082:.184,.052,c,-s*.2)
 oval(x+s*.085,b?.49:.575,z+.145,.022,b?.045:.139,.018,"#f1a697",-s*.2)
 for(let j=0;j<6;j++)oval(x+s*(.1+.005*j),.365-.007*j,z+.226,.006,.012,.013,fur)
 oval(x+s*.094,.396,z+.277,.006,.007,.006,"white")
 oval(x+s*.086,.389,z+.263,.021,.027,.02,"#241c18")
 oval(x+s*.083,.064,z+.161,.057,.061,.118,c)
 oval(x+s*.128,.123,z-.057,.072,.118,.132,c)
 }
 oval(x,.332,z+.293,.023,.017,.021,"#4d3533")
 if(b)tube([[x,.165,z-.16],[x,.29,z-.343],[x,.571,z-.35],[x,.612,z-.21]],.101,c)
 else oval(x,.22,z-.231,.08,.08,.08,'#fff5e0')
 }
 return build()
}
const spots=[[6,5,0],[-7,13,1],[6,1,1],[-5,-6,0],[6,-10,0],[9,13,1],[-10,16,0],[10,16,1],
 ...[.13,1.12,2.58,3.54,4.2,5.86].map(a=>[31*cos(a),31*sin(a),2])]
function Friend({index,geo}:{index:number,geo:T.BufferGeometry}){
 const [ox,oz,b]=spots[index],node=useRef<T.Group>(null),paw=useRef<T.Group>(null)
 const pos=useMemo(()=>[ox,coast(ox,oz).y,oz],[index]),home=useRef<number[]>([])
 const label=["PET RABBIT","PET SQUIRREL","PET SEAGULL"][b]
 const tail=useRef<T.Group>(null)
 const body=useRef<RapierRigidBody>(null)
 const last=useRef({x:0,z:0})
 const evade=useRef({time:0,x:0,z:0})
 const active=useRef(0)
 const near=useGroundSensor(pos,1.65,()=>{
   const g=useGame.getState()
   if(g.pet||g.driving||g.seat)return
   evade.current.time=0
   active.current=performance.now()
   useGame.setState({pet:{x:pos[0],z:pos[2],start:active.current},prompt:null})
 },(_,dy)=>Math.abs(dy)<.7)
 useEffect(()=>{
   if(!near)return
   useGame.setState({prompt:label})
   return ()=>{if(useGame.getState().prompt===label)useGame.setState({prompt:null})}
 },[near,label])
 useFrame(({clock},dt)=>{
   const o=node.current!,g=useGame.getState(),pet=g.pet?.start===active.current
   if(!home.current.length||(!pet&&!outdoors(pos[0],pos[2]))){
     home.current=den(ox,oz)
     pos[0]=home.current[0];pos[2]=home.current[1]
     body.current?.setTranslation({x:pos[0],y:coast(pos[0],pos[2]).y+.26,z:pos[2]},true)
   }
   const [x,z]=home.current
   const t=clock.elapsedTime+index*3.1,phase=t%10
   const [px,,pz]=g.playerPosition
   const ev=evade.current
   const distance=Math.hypot(pos[0]-px,pos[2]-pz)
   o.visible=distance<48
   if(!o.visible&&!pet&&ev.time<=0)return
   if(g.driving&&distance<5.4&&Math.abs(g.playerPosition[1]-pos[1])<1.6&&ev.time<=0){
    const ang=Math.atan2(pos[0]-px,pos[2]-pz)+(index%2?.86:-.86)
    ev.time=1.38
    // Clear the vehicle laterally, even on a head-on encounter.
    const vx=(px-last.current.x),vz=(pz-last.current.z),speed=Math.hypot(vx,vz)
    const side=(pos[0]-px)*vz-(pos[2]-pz)*vx<0?-1:1
    ev.x=3.7*(speed>.001?side*vz/speed:sin(ang))
    ev.z=3.7*(speed>.001?-side*vx/speed:cos(ang))
   }
   last.current.x=px;last.current.z=pz
   ev.time=Math.max(0,ev.time-dt)
   const jumping=ev.time>1
   const moving=!pet&&((!near&&phase<6)||ev.time>0)
   const step=1-Math.exp(-dt*3)
   let dx=0,dz=0
   if(ev.time>0){
    dx=x+ev.x-pos[0];dz=z+ev.z-pos[2]
   }else if(pet){
     // Keep the original paw placement throughout the gesture.
     dx=g.pet!.x-pos[0];dz=g.pet!.z-pos[2]
   }else if(moving){
     dx=x+.86*sin(phase*PI/3)-pos[0];dz=z+.62*cos(phase*PI/3)-pos[2]
   }
   const rate=jumping?1-Math.exp(-23*dt):Math.min(step,1.3*dt/Math.max(.001,Math.hypot(dx,dz)))
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*rate/.18))
   for(let j=0;j<n;j++){
     const nx=pos[0]+dx*rate/n,nz=pos[2]+dz*rate/n
     if(outdoors(nx,pos[2]))pos[0]=nx
     if(outdoors(pos[0],nz))pos[2]=nz
   }
   pos[1]=coast(pos[0],pos[2]).y
   const a=(near||pet?Math.atan2(px-pos[0],pz-pos[2]):Math.atan2(dx,dz))-o.rotation.y
   if(moving||near||pet)o.rotation.y+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*6)
   const scratch=!moving&&!pet&&phase>7&&phase<8.6
   const gait=Math.sin(t*(b===2?10:7))
   o.position.set(pos[0],pos[1]+(moving?(b===2?.023:.107)*Math.abs(gait):0),pos[2])
   if(jumping)o.position.y+=Math.sin((ev.time-1)/.38*PI)*.57
   if(body.current){
     for(let j=0;j<body.current.numColliders();j++){
       const collider=body.current.collider(j)
       if(collider.isSensor()!==g.driving)collider.setSensor(g.driving)
     }
     const next={x:pos[0],y:o.position.y+.26,z:pos[2]}
     const prev=body.current.translation()
     if(Math.hypot(next.x-prev.x,next.y-prev.y,next.z-prev.z)>.18)body.current.setTranslation(next,true)
     body.current.setNextKinematicTranslation(next)
   }
   o.rotation.x=pet?-.11+.065*sin(t*9):scratch?.24+.08*sin(t*16):moving?.09*gait:.03*sin(t*2)
   o.rotation.z=scratch?.12*sin(t*16):moving?.063*gait:0
   o.scale.y=1+.022*sin(t*3)
   if(!moving&&!pet&&!scratch){
    o.rotation.y+=Math.sin(t*2.7)*dt*.48
    o.rotation.x+=(b===2?.42:.14)*Math.pow(Math.max(0,Math.sin(t*4.8)),6)
   }
   if(b===2&&jumping)o.position.y+=.36*Math.sin((ev.time-1)/.38*PI)
   if(tail.current){
    tail.current.rotation.x=.22*sin(4*t)+.18*gait
    tail.current.rotation.z=.33*sin(t*3.2)
   }
   if(paw.current)paw.current.rotation.x=scratch?-1.6+.53*sin(t*17):moving?.62*gait:0
 })
 return <><RigidBody type="kinematicPosition" ref={body} position={[ox,coast(ox,oz).y+.26,oz]} userData={{animal:true}} colliders={false}>
 <BallCollider args={[b===2?.205:.239]} friction={0}/>
 <BallCollider args={[.124]} position={[0,.178,0]} friction={0}/>
 </RigidBody><group ref={node}>
 <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.91}/></mesh>
 {b===1&&<group ref={tail} position={[0,.53,-.34]}>
 {Array.from({length:8},(_,i)=><mesh key={i} position={[(i%2?1:-1)*.025,i*.022,.002*i*i]} rotation-x={i*.13} scale={[.078-i*.005,.106,.064]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={i<6?'#bc602e':'#f1bc86'} roughness={.96}/></mesh>)}</group>}
 {b!==2&&[-1,1].map(side=><group key={side} ref={side===1?paw:undefined} position={[side*.117,.263,.17]}>
 <mesh position={[0,-.076,.033]} scale={[.044,.102,.046]} rotation-x={-.32}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={b?'#ba602d':'#b09986'}/></mesh>
 <mesh position={[0,-.15,.072]}><sphereGeometry args={[.044,10,8]}/><meshStandardMaterial color="#f0d7b4"/></mesh>
 </group>)}
 </group></>
}
export function Wildlife(){
 const sand=useMemo(shore,[]),models=useMemo(()=>[animals(0),animals(1),gull()],[])
 return <><mesh geometry={sand} receiveShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
 {spots.map(([, ,b],i)=><Friend index={i} key={i} geo={models[b]}/>)}</>
}
