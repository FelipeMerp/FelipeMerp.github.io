import * as T from "three"
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js"
type V=[number,number,number]
export function batch(){
 const parts:T.BufferGeometry[]=[]
 function put(shape:T.BufferGeometry,tint:string,x:number,y:number,z:number){
 const g=shape.index?shape.toNonIndexed():shape
 g.deleteAttribute('uv')
 const col=new T.Color(tint),c=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<c.length;i+=3)col.toArray(c,i)
 g.setAttribute('color',new T.BufferAttribute(c,3));parts.push(g.translate(x,y,z))
 }
 function stem(a:V,b:V,r:number,tip:number,col:string){
 const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
 const g=new T.CylinderGeometry(tip,r,dir.length(),7)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
 put(g,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
 }
 return {put,stem,build:()=>mergeGeometries(parts)}
}
export function sculpt(){
 const b=batch()
 function oval(x:number,y:number,z:number,w:number,h:number,d:number,c:string,a=0){
 b.put(new T.SphereGeometry(1,16,10).scale(w,h,d).rotateZ(a),c,x,y,z)
 }
 function tube(points:V[],r:number,c:string){
 b.put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,7,false),c,0,0,0)
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
 b.put(new T.BoxGeometry(w,h,d),c,x,y,z)
 }
 return {...b,oval,tube,box}
}
