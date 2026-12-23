import {useGLTF} from '@react-three/drei'
import {useFrame} from '@react-three/fiber'
import {useMemo,useRef,type RefObject} from 'react'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import * as T from 'three'
import {useGame} from './store'
import type {Motion} from './Figure'

// Imported rig has a different rest basis for every joint, including mirrored arms.
function bind(source:T.Object3D){
  const scene=clone(source)
  scene.updateMatrixWorld(true)
  // Jacket panels belong to the chest, not to the swinging sleeves.
  for(const name of ["Bone003_L022_74","Bone003_R022_102"]){
    const panel=scene.getObjectByName(name)!
    scene.getObjectByName("Bone003_105")!.attach(panel)
  }
  scene.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.frustumCulled=false}})
  function joint(name:string){
    const bone=scene.getObjectByName(name)!
    const rest=bone.quaternion.clone(),basis=bone.getWorldQuaternion(new T.Quaternion())
    const inverse=basis.clone().invert(),q=new T.Quaternion(),angles=new T.Euler()
    return (x:number,y=0,z=0)=>{
      q.setFromEuler(angles.set(x,y,z,'YXZ'))
      bone.quaternion.copy(rest).multiply(inverse).multiply(q).multiply(basis)
    }
  }
  return {scene,neck:joint('Bone005_46'),body:joint('Bone001_107'),
    limbs:[{s:-1,arm:joint('Bone003_L001_75'),elbow:joint('Bone003_L003_70'),hip:joint('Bone_L_151'),knee:joint('Bone_L002_149')},
           {s:1,arm:joint('Bone003_R001_103'),elbow:joint('Bone003_R003_98'),hip:joint('Bone_R_156'),knee:joint('Bone_R002_154')}]}
}

export function Sans({motion,driver=false,boat}:{motion?:RefObject<Motion>,driver?:boolean,boat?:RefObject<boolean>}){
  const {scene}=useGLTF('/sans.glb')
  const rig=useMemo(()=>bind(scene),[scene])
  const root=useRef<T.Group>(null),step=useRef(0),seat=useRef(driver?1:0)
  useFrame(({clock},delta)=>{
    const g=useGame.getState(),m=motion?.current,t=clock.elapsedTime,dt=Math.min(.06,delta)
    const sit=seat.current=T.MathUtils.damp(seat.current,driver||g.seat?1:0,16,dt)
    const age=g.pet?(performance.now()-g.pet.start-(g.pet.paused||0))/1000:3
    const pet=driver?0:T.MathUtils.clamp(Math.min(age,2.5-age)*3,0,1)
    const moving=Math.min(1,m?.move??0)*(1-sit)*(1-pet)
    step.current+=dt*(6+4*moving)
    const mustang=driver&&!boat?.current
    const swing=Math.sin(step.current)*moving, crouch=pet*.58+(m?.land??0)*.25
    root.current!.position.y=.034*Math.abs(swing)-crouch*.18+sit*(mustang?.158:driver?.105:.102)
    rig.neck(-pet*.25+.035*Math.sin(t*2),driver?0:.1*Math.sin(t*.85))
    rig.body(.08*moving+.54*pet+.018*Math.sin(2*t),.06*swing)
    for(const {s,hip,knee,arm,elbow} of rig.limbs){
      const stride=s*swing
      hip(mustang?-1.84:-sit*1.35-crouch+stride*.52)
      knee(mustang?.96:sit*1.23+crouch*1.8+Math.max(0,stride)*.36)
      arm(-stride*.41-(driver?(boat?.current?1.27:1.04):sit*.56)-pet*.94,0,-s*(1.26+sit*.23)+pet*.18*Math.sin(t*9))
      elbow(-.22-.19*moving,-s*(.14+sit*.36))
    }
  })
  return <group ref={root} scale={driver?.335:.355}><primitive object={rig.scene} dispose={null}/></group>
}
