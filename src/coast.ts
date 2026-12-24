import * as T from "three";
export const sea = -0.76;
const { sin, cos, hypot } = Math;
const smooth = T.MathUtils.smoothstep;
const basins=[[-65,-11],[65,-11],[-57,33],[23,62],[-23,-80],[27,-81]]
export function coast(x: number, z: number) {
  const a = Math.atan2(z, x),
    r = hypot(x, z);
  const dune = 27.8 + 1.4 * sin(5 * a) + 0.85 * cos(8 * a) + 0.41 * sin(13 * a);
  const edge =
    36.4 + 1.72 * cos(3 * a) + 1.16 * sin(7 * a) + 0.54 * sin(12 * a);
  const u = Math.max(0, (r - 29) / (edge - 29));
  const slope=-.76*(u<=1?u*u:1+2*(u-1))
  const ripple=.58*sin(.18*x)*cos(.24*z)+.27*sin(.32*x+.14*z)
  let y=T.MathUtils.lerp(slope,-12.6+ripple-3.2*smooth(r,70,102),smooth(r,40,59))
  if(r>45)for(const [cx,cz] of basins)y-=5.1*(1-smooth(hypot(x-cx,z-cz),7,17))
  // A level footprint plus a soft apron beyond the restaurant's corners.
  const pad=Math.hypot(x+23,z+80)
  if(pad<14)y=T.MathUtils.lerp(-19.1,y,smooth(pad,9,14))
  // One level seabed along the line of all three homes, including the
  // outermost terrain triangles. Blend only beyond the building footprints.
  if(x>54 && z>19 && z<67){
    const t=T.MathUtils.clamp(((x-74)*5-(z-43)*9)/106,-1,1)
    const distance=hypot(x-74-5*t,z-43+9*t)
    if(distance<14)y=T.MathUtils.lerp(-14.55,y,smooth(distance,9,14))
  }
  return {
    y,
    sand: smooth(r, dune - 1, dune + 0.5),
    wet: smooth(y, -0.72, -0.34),
  };
}

export function landColor(x: number, z: number) {
  const { sand, wet } = coast(x, z);
  const noise =
    0.45 +
    0.17 * sin(x * 0.28 + 1.7 * cos(z * 0.27 + x * 0.11)) +
    0.13 * cos(z * 0.37 + x * 0.3 + sin(x * 0.72)) +
    0.06 * sin(17 * x + z * 13);
  const col = new T.Color("#477655").lerp(new T.Color("#85a85b"), noise);
  col
    .lerp(new T.Color("#b08d61").lerp(new T.Color("#f4d18c"), wet), sand)
    .multiplyScalar(0.92 + 0.15 * noise);
  return col.lerp(new T.Color("#769698").lerp(new T.Color("#edd299"),noise),smooth(-coast(x,z).y,1,7));
}

// Sample the actual scalloped shoreline, then try the closest safe point first.
export function nearestShore(px:number,pz:number,clear:(x:number,y:number,z:number)=>boolean){
 const candidates=[]
 for(let i=0;i<720;i++){
   const a=i*Math.PI/360,c=cos(a),s=sin(a)
   let lo=28,hi=42
   for(let j=0;j<10;j++){
     const mid=(lo+hi)*.5
     if(coast(mid*c,mid*s).y>sea+.2)lo=mid
     else hi=mid
   }
   for(const margin of [0,.8,2,4,7]){
     const x=c*(lo-margin),z=s*(lo-margin),y=coast(x,z).y+.1
     candidates.push({x,y,z,d:(px-x)**2+(pz-z)**2})
   }
 }
 const {x,y,z}=candidates.sort((a,b)=>a.d-b.d).find(p=>clear(p.x,p.y,p.z))??{x:0,y:.11,z:27}
 return {x,y,z}
}
