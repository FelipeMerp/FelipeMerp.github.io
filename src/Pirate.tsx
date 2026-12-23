import {ParametricGeometry} from "three/examples/jsm/geometries/ParametricGeometry.js"
import {useMemo} from "react"
import * as T from "three"
import {sculpt} from "./MarineMesh"
const leather="#30202a",brass="#ffbf52",scarf="#ad243c",linen="#ffe8b6"
function headgear(){
 const {put,oval,stem,tube,build}=sculpt()
 oval(0,.29,-.012,.186,.078,.199,scarf)
 oval(0,.343,-.018,.195,.118,.207,leather)
 const brim=(t:number):[number,number,number]=>{
   const a=t*2*Math.PI,r=.274+.054*Math.cos(3*a)
   return [r*Math.sin(a),.366-.062*Math.cos(3*a),r*Math.cos(a)-.018]
 }
 const pts=Array.from({length:65},(_,i)=>brim(i/64))
 put(new ParametricGeometry((u,v,out)=>{const [x,y,z]=brim(u);out.set(x*(.53+.47*v),.292+(y-.292)*v*v,z*(.53+.47*v))},64,8),leather,0,0,0)
 put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),80,.009,7,false),brass,0,0,0)
 tube([[.15,.297,-.091],[.175,.233,-.162],[.144,.125,-.205],[.167,.04,-.209]],.024,scarf)
 oval(.066,.153,.149,.046,.039,.017,"#241c25")
 tube([[-.144,.211,.024],[-.086,.199,.135],[.064,.167,.157],[.149,.139,.034]],.006,leather)
 put(new T.TorusGeometry(.026,.005,7,18),brass,-.15,.101,.012)
 oval(0,.383,.192,.035,.038,.019,linen)
 for(const s of [-1,1]){
  oval(.014*s,.388,.209,.009,.011,.005,leather)
  stem([-.041,.329+.018*s,.215],[.041,.329-.018*s,.215],.005,.005,linen)
 }
 return build()
}
function waistcoat(){
 const {oval,stem,tube,build}=sculpt()
 oval(0,.086,0,.235,.055,.17,scarf)
 oval(0,.062,0,.236,.027,.175,leather)
 oval(0,.061,.174,.046,.034,.01,brass)
 oval(0,.061,.181,.031,.021,.006,leather)
 for(const s of [-1,1]){
  tube([[s*.19,.503,.046],[s*.14,.45,.144],[s*.076,.337,.168],[s*.053,.145,.154]],.015,brass)
  for(let i=0;i<4;i++)oval(s*.09,.158+i*.06,.155,.014,.014,.009,brass)
  stem([s*.07,.51,.128],[0,.416,.185],.044,.026,linen)
 }
 tube([[-.186,.48,-.064],[.016,.285,-.168],[.198,.099,-.078]],.034,"#925537")
 return build()
}
export function Pirate({hat=false}:{hat?:boolean}){
 const g=useMemo(()=>hat?headgear():waistcoat(),[hat])
 return <mesh geometry={g} castShadow><meshStandardMaterial side={T.DoubleSide} vertexColors roughness={.7}/></mesh>
}
