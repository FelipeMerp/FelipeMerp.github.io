import {useImpact} from "./Contact"
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {useGLTF} from '@react-three/drei'
import {RigidBody,CuboidCollider,CylinderCollider,BallCollider,TrimeshCollider} from '@react-three/rapier'
import {useMemo} from 'react'
import * as T from 'three'
import {useGame} from './store'

export function Tree({x,z,s=1}:{x:number,z:number,s?:number}){
 const sway=useImpact(true)
 const {scene}=useGLTF('/stylized_tree.glb')
 const model=useMemo(()=>{
  const t=scene.clone()
  t.traverse(o=>{if(o instanceof T.Mesh){o.receiveShadow=true;o.castShadow=true}})
  return t
 },[scene])
 return <group><group position={[x,0,z]} rotation-y={x*.36}>
 <group ref={sway.model}><primitive object={model} scale={9.8*s} dispose={null}/></group>
 </group><RigidBody position={[x,0,z]} onCollisionEnter={sway.hit} userData={{tree:true}} type="fixed" colliders={false}>
 <CylinderCollider args={[1.35*s,.37*s]} position={[0,1.13*s,0]}/>
 <BallCollider args={[1.65*s]} position={[0,3.54*s,0]}/>
 <BallCollider args={[1.13*s]} position={[0,4.35*s,0]}/>
 </RigidBody></group>
}
export function Booth(){
 const {scene}=useGLTF('/london_phone_booth.glb')
 return <>
 <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
 <CuboidCollider args={[.53,1.52,.53]} position={[0,1.52,0]} friction={0}/>
 <CuboidCollider args={[.4,.08,.4]} position={[0,3.12,0]}/>
 </RigidBody>
 <primitive object={scene} position-y={1.6} scale={1.6} dispose={null}/>
 </>
}
export function Lamp({x,z}:{x:number,z:number}){
 const {scene}=useGLTF('/streetlamp.glb'),on=useGame(s=>s.powerOn)
 const model=useMemo(()=>{
  const t=scene.clone()
  t.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const mat=new T.MeshBasicMaterial({map:o.material.map,side:T.DoubleSide})
   o.material=mat
  })
  return t
 },[scene])
 useMemo(()=>model.traverse(o=>{
   if(o instanceof T.Mesh){
    const m=o.material
    m.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms)=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float glass=smoothstep(.012,.065,diffuseColor.r-diffuseColor.b)*step(.23,vMapUv.x)*step(vMapUv.x,.47)*step(.565,vMapUv.y)*step(vMapUv.y,.748);
      diffuseColor.rgb=mix(diffuseColor.rgb,${on?'vec3(3.2,1.65,.43)':'vec3(.009,.021,.029)'},glass);`)
    }
    m.customProgramCacheKey=()=>on?'street-on':'street-off';m.needsUpdate=true
   }
 }),[model,on])
 return <group position={[x,0,z]}>
 <primitive object={model} scale={.18} position-y={.872} dispose={null}/>
 <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
 <CylinderCollider args={[.105,.47]} position={[0,.105,0]}/>
 <CylinderCollider args={[.55,.27]} position={[0,.69,0]}/>
 <CylinderCollider args={[1.13,.14]} position={[0,2.2,0]}/>
 <CylinderCollider args={[.51,.35]} position={[0,3.82,0]}/>
 </RigidBody>
 {on&&<mesh position={[0,.025,0]} rotation-x={-Math.PI/2}><circleGeometry args={[2.38,36]}/><shaderMaterial transparent depthWrite={false} vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 v;void main(){gl_FragColor=vec4(1.,.68,.22,.21*(1.-smoothstep(.02,.5,length(v-.5))));}"/></mesh>}
 </group>
}
export function Aircraft({reverse=false}:{reverse?:boolean}){
 const source=useGLTF('/fortnite_plane.glb').scene
 // Keep each airport's transform out of the cached rig and collision vertices.
 const scene=useMemo(()=>clone(source),[source])
 const hull=useMemo(()=>{
  scene.updateMatrixWorld(true)
  const verts:number[]=[],faces:number[]=[],pt=new T.Vector3()
  scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   o.castShadow=true;o.receiveShadow=true
   const g=o.geometry,k=verts.length/3
   for(let i=0;i<g.attributes.position.count;i++){
    o.getVertexPosition(i,pt).applyMatrix4(o.matrixWorld)
    verts.push(pt.x+1.33,pt.y+.009,pt.z)
   }
   for(let i=0;i<(g.index?.count??g.attributes.position.count);i++)faces.push(k+(g.index?g.index.getX(i):i))
  })
  return [new Float32Array(verts),new Uint32Array(faces)] as [Float32Array,Uint32Array]
 },[scene])
 // Rotate the full assembly about its main gear, keeping the collider aligned.
 return <group rotation-y={reverse?Math.PI:0}><group position={[1.33,-.0228,0]} rotation-z={.275}><group position={[-1.33,-.009,0]}>
 <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}><TrimeshCollider args={hull} friction={0}/></RigidBody>
 <primitive object={scene} position={[1.33,.009,0]} dispose={null}/>
 </group></group></group>
}
