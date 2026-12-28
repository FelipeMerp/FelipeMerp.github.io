import * as T from 'three'

// Index ranges in the original boat.glb, before its FBX centimetre conversion.
// The three blades are separate islands. Leave the strut and axle on the hull.
const parts = [
  {name:'RearLeft', z:-132.01581, cuts:[[0,120],[597,1437]]},
  {name:'RearRight',z:-132.01581, cuts:[[120,240],[1437,2277]]},
  {name:'Front',z:67.86866,cuts:[[348,468],[3897,4737]]},
  {name:'Propeller',z:-189.56,cuts:[[8337,8643]]}
]
export const boatScale=1.47
export const tyreRadius=12.639*0.01*boatScale
const tau=2*Math.PI

export function rigBoat(source:T.Group) {
  // Never modify the useGLTF cache, including on island changes.
  const boat=source.clone(true)
  const hull=boat.getObjectByProperty('isMesh',true) as T.Mesh
  const original=hull.geometry
  const indices=original.getIndex()!
  const keep=new Uint8Array(indices.count).fill(1)
  function section(ids:number[]){
    const g=new T.BufferGeometry()
    for(const [name,attr] of Object.entries(original.attributes))g.setAttribute(name,attr)
    g.setIndex(ids)
    g.computeBoundingSphere()
    return g
  }
  // The plain tyre texture has no visible reference for rolling. Shade
  // alternating tread sections without changing the source material or UVs.
  const tyreMaterial=(hull.material as T.MeshStandardMaterial).clone()
  tyreMaterial.vertexColors=true
  const pivots=parts.map(({name,z,cuts},i)=>{
    const ids:number[]=[]
    for(const [from,to] of cuts)for(let k=from;k<to;k++){
      keep[k]=0
      ids.push(indices.getX(k))
    }
    const mesh=new T.Mesh(section(ids),hull.material)
    const hub=new T.Group(), rotor=new T.Group()
    rotor.name=name
    hub.position.set(0,i===3?33.98:11.953948,z)
    mesh.position.copy(hub.position).negate()
    if(i!==3){
      // Undo the artist's elliptical tyre stretch before spinning, then restore
      // it in vehicle space. The contact patch stays at the same height.
      const ratio=11.677/12.639
      const position=mesh.geometry.getAttribute('position')
      const colours=new T.BufferAttribute(new Float32Array(position.count*3).fill(1),3)
      for(const id of ids){
        const y=position.getY(id)-hub.position.y
        const depth=(position.getZ(id)-z)/ratio
        const edge=T.MathUtils.smoothstep(Math.hypot(y,depth),4,10)
        const angle=Math.atan2(y,depth)
        const shade=1+edge*(.28*Math.cos(6*angle)+.18*Math.cos(angle))
        colours.setXYZ(id,shade,shade,shade)
      }
      mesh.geometry.setAttribute('color',colours)
      mesh.material=tyreMaterial
      hub.scale.z=ratio
      // Scaling must happen inside the rotation, around the hub.
      const round=new T.Group()
      round.scale.z=1/ratio
      rotor.add(round)
      round.add(mesh)
    }else rotor.add(mesh)
    hub.add(rotor)
    hull.add(hub)
    return rotor
  })
  const stationary:number[]=[]
  for(let k=0;k<indices.count;k++)if(keep[k])stationary.push(indices.getX(k))
  hull.geometry=section(stationary)
  let spin=0,prop=0
  function move(metres:number,dt:number){
    if(dt<=0||Math.abs(metres)<1e-5)return
    // Forward is local +Z. One wheel revolution covers one circumference.
    spin=(spin+metres/tyreRadius)%tau
    for(let i=0;i<3;i++)pivots[i].rotation.x=spin
    // Saturate under boost so three identical blades stay readable in motion.
    prop=(prop+dt*26*Math.tanh(metres/(dt*10)))%tau
    pivots[3].rotation.z=prop
  }
  return {boat,move}
}
