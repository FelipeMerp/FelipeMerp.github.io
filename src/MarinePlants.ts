import * as T from 'three'
import {sites} from './Ocean'
import {coast} from './coast'
import {batch} from './MarineMesh'
type V=[number,number,number]
const {sin,cos}=Math
function bed(x:number,z:number){return coast(x,z).y}
export function plants(count:number){
 const {put,stem,build}=batch()
 let n=391
 function rand(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 for(let i=0;i<count;i++){
 const a=i*2.39996,r=43+rand()*53,x=cos(a)*r,z=sin(a)*r,y=bed(x,z)-.13
 if(sites.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+1))continue
 put(new T.IcosahedronGeometry(.38+rand()*.65,0).scale(1.45,.65,1),i%2?"#415f65":"#446e70",x,y,z)
 for(let k=0;k<4;k++){
 const bx=x+cos(k*2)*.7,bz=z+sin(k*2)*.7,t=bed(bx,bz)-.1
 if(i%3){
 const h=.55+rand()*1.7
 const blade=new T.PlaneGeometry(.2,h,1,7),p=blade.attributes.position
 for(let j=0;j<p.count;j++){
 const u=p.getY(j)/h+.5
 p.setXYZ(j,p.getX(j)*(1-u*.86)+sin(6*u+k)*.15,u*h,u*u*.4)
 }
 blade.computeVertexNormals()
 put(blade.rotateY(k+a),["#39976f","#54b78c","#86b964","#246756"][k],bx,t,bz)
 }else{
 const col=["#fb795b","#e092d1","#ecac4e","#ff9075"][i%4],h=.6+rand()*.65
 if(k===2){
 for(let f=0;f<6;f++){
 const a=f*1.07
 put(new T.CylinderGeometry(.24,.065,.09,10).scale(1.3,1,.85).rotateZ(.33*cos(a)),f%2?col:"#ffac80",bx+.16*sin(a),t+.24+f*.102,bz+.19*cos(a))
 }
 continue
 }
 const mid:V=[bx+.12,t+h*.55,bz]
 stem([bx,t,bz],mid,.095,.07,col)
 for(let j=-1;j<2;j++){
 const end:V=[mid[0]+.28*j,t+h+.14*rand(),mid[2]+j*.14]
 stem(mid,end,.066,.038,col)
 for(const side of [-1,1]){
 const tip:V=[end[0]+side*.105,end[1]+.125+rand()*.16,end[2]+side*.045]
 stem(end,tip,.043,.023,k%2?col:"#ffa99b")
 put(new T.IcosahedronGeometry(.041), "#ffdfad",...tip)
 }
 }
 }
 }
 }
 return build()
}
