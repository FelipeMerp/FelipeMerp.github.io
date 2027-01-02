import {useImpact} from "./Contact"
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {useGLTF} from '@react-three/drei'
import {RigidBody,CuboidCollider,CylinderCollider,BallCollider,TrimeshCollider} from '@react-three/rapier'
import {useMemo} from 'react'
import * as T from 'three'
import {useGame} from './store'

import {useFrame} from '@react-three/fiber'
import {useEffect,useState} from 'react'
let indices:Promise<Map<number,Uint32Array>>|undefined
import {readTree} from './treeIndex'
function distantTrees(scene:T.Object3D){
 const limits=new Map<number,number>()
 scene.traverse(o=>{if(o instanceof T.Mesh&&o.geometry.index)limits.set(o.geometry.index.count,o.geometry.attributes.position.count)})
 if(indices)return indices
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),12000)
 return indices=Promise.resolve().then(()=>fetch('/tree-lod.bin',{signal:controller.signal}))
   .then(response=>readTree(response,limits)).catch(()=>new Map<number,Uint32Array>()).finally(()=>clearTimeout(timer))
}
export function Forest({trees}:{trees:number[][]}){
 const {scene}=useGLTF('/stylized_tree.glb')
 const [lod,setLod]=useState<Map<number,Uint32Array>>()
 useEffect(()=>{let active=true;distantTrees(scene).then(v=>{if(active)setLod(v)});return()=>{active=false}},[])
 const pool=useMemo(()=>{
   scene.updateMatrixWorld(true)
   const batches:{owned:boolean,mesh:T.InstancedMesh,local:T.Matrix4,far:boolean}[]=[]
   const group=new T.Group()
   scene.traverse(o=>{
     if(!(o instanceof T.Mesh))return
     const short=lod?.get(o.geometry.index?.count)
     for(const far of [false,true]){
       const shape=far&&short?new T.BufferGeometry():o.geometry
       if(far&&short){
         for(const [key,attr] of Object.entries(o.geometry.attributes))shape.setAttribute(key,attr as T.BufferAttribute)
         shape.setIndex(new T.BufferAttribute(short,1))
       }
       const mesh=new T.InstancedMesh(shape,o.material,trees.length)
       mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=!far;mesh.receiveShadow=true
       group.add(mesh);batches.push({owned:shape!==o.geometry,mesh,local:o.matrixWorld.clone(),far})
     }
   })
   const roots=trees.map(([x,z,s])=>{const r=new T.Group();r.position.set(x,0,z);r.rotation.y=x*.36;r.scale.setScalar(9.8*s);r.updateMatrix();return r})
   const impacts=trees.map(()=>new T.Group())
   return {impacts,batches,group,roots,combo:new T.Matrix4(),flags:trees.map(()=>-1)}
 },[scene,trees.length,lod])
 useEffect(()=>()=>{for(const {mesh,owned} of pool.batches){mesh.dispose();if(owned)mesh.geometry.dispose()}},[pool,lod])
 useFrame(({camera,clock})=>{
   for(const {mesh} of pool.batches)mesh.count=0
   trees.forEach(([x,z,s],i)=>{
     const dist=Math.hypot(camera.position.x-x,camera.position.z-z,camera.position.y-2)
     if(dist>100)return
     const far=dist>(pool.flags[i]===1?17:20);pool.flags[i]=+far
     const r=pool.roots[i]
     r.position.set(x,0,z);r.scale.setScalar(9.8*s)
     r.rotation.set(.005*Math.sin(clock.elapsedTime+x),x*.36,.008*Math.sin(clock.elapsedTime*.85+z))
     r.rotateX(pool.impacts[i].rotation.x);r.rotateZ(pool.impacts[i].rotation.z);r.scale.y*=pool.impacts[i].scale.y
     r.updateMatrix()
     for(const {mesh,local,far:f} of pool.batches)if(f===far)mesh.setMatrixAt(mesh.count++,pool.combo.multiplyMatrices(r.matrix,local))
   })
   for(const {mesh} of pool.batches)mesh.instanceMatrix.needsUpdate=true
 })
 return <><primitive object={pool.group} dispose={null}/>{trees.map(([x,z,s],i)=><TreeBody key={x+','+z} x={x} z={z} s={s} root={pool.impacts[i]}/>)}</>
}
function TreeBody({x,z,s,root}:{x:number,z:number,s:number,root:T.Group}){
 const sway=useImpact(true)
 useEffect(()=>{sway.model.current=root;return()=>{sway.model.current=null}},[root])
 return <RigidBody position={[x,0,z]} onCollisionEnter={sway.hit} userData={{tree:true}} type="fixed" colliders={false}>
 <CylinderCollider args={[1.35*s,.37*s]} position={[0,1.13*s,0]}/>
 <BallCollider args={[1.65*s]} position={[0,3.54*s,0]}/>
 <BallCollider args={[1.13*s]} position={[0,4.35*s,0]}/>
 </RigidBody>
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
