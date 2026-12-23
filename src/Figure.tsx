import {Sans} from "./Sans"
import {Suspense} from "react"
import {Pirate} from "./Pirate"
import { Spectacles, Mantle } from "./Wardrobe";
import { useGame } from "./store";
import { head, haircut, pattern } from "./Portrait";
import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useEffect,useMemo, useRef, type RefObject } from "react";

type Ring = [number, number, number, number?];
function loft(rows: Ring[]) {
  const g = new T.BufferGeometry(),
    v: number[] = [],
    ix: number[] = [],
    uv: number[] = [];
  // Shape-preserving Hermite sections keep sharp seams at hems and soles.
  const rings:Ring[]=[]
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j],dy=b[0]-a[0]
    const slope=(i:number,k:number)=>{
      const u=rows[i-1],v=rows[i],w=rows[i+1]
      if(!u||!w||u[0]===v[0]||v[0]===w[0])return 0
      const l=((v[k]??0)-(u[k]??0))/(v[0]-u[0]),r=((w[k]??0)-(v[k]??0))/(w[0]-v[0])
      return l*r>0?2*l*r/(l+r):0
    }
    const steps=dy<.02?1:4
    for(let i=0;i<steps;i++){
      const t=i/steps
      const sample=(k:number)=>T.MathUtils.lerp(a[k]??0,b[k]??0,t*t*(3-2*t))+
        dy*t*(1-t)*((1-t)*slope(j-1,k)-t*slope(j,k))
      rings.push([a[0]+dy*t,sample(1),sample(2),sample(3)])
    }
  }
  rings.push(rows[rows.length-1])
  rings.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i <= 48; i++) {
      const a = (i / 24 - 1) * Math.PI,
        k = v.length / 3;
      v.push(w * Math.sin(a), y, z + d * Math.cos(a));
      uv.push(i / 48, (y - rows[0][0]) / (rows.at(-1)![0] - rows[0][0]));
      if (j && i) ix.push(k - 50, k - 49, k, k - 50, k, k - 1);
    }
  });
  g.setIndex(ix);
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const normals=g.attributes.normal
  for(let i=0;i<normals.count;i+=49){
    const n=new T.Vector3().fromBufferAttribute(normals,i).add(new T.Vector3().fromBufferAttribute(normals,i+48)).normalize()
    normals.setXYZ(i,n.x,n.y,n.z);normals.setXYZ(i+48,n.x,n.y,n.z)
  }
  return g;
}
const buildInitial=()=>new T.TubeGeometry(new T.CatmullRomCurve3([[.034,.041],[.012,.052],[-.027,.049],[-.039,.028],[-.028,.01],[.027,-.005],[.038,-.023],[.025,-.046],[-.015,-.05],[-.04,-.037]].map(([x,y])=>new T.Vector3(x,y,0))),40,.011,10,false)
const tailoring = [-1, 1].map((side) => [
  pattern(side, false),
  pattern(side, true),
]);
const profile: Ring[] = [
  [-0.05, 0, 0],
  [-0.045, 0.234, 0.158],
  [0.014, 0.233, 0.162],
  [0.18, 0.192, 0.136],
  [0.38, 0.235, 0.159],
  [0.49, 0.258, 0.139],
  [0.533, 0.205, 0.117],
  [0.57, 0.097, 0.097],
  [0.57, 0, 0],
];

const jacket = loft(profile);
// Fit each vertex of the embroidered stroke directly onto the jacket surface.
const initialS=(()=>{
 const mark=buildInitial(),attr=mark.attributes.position
 const mesh=new T.Mesh(jacket,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster()
 for(let i=0;i<attr.count;i++){
   const x=attr.getX(i)*1.34,y=.422+attr.getY(i)*1.34
   ray.ray.origin.set(x,y,1);ray.ray.direction.set(0,0,-1)
   const z=ray.intersectObject(mesh,false)[0]?.point.z??.15
   attr.setXYZ(i,x,y,z+.004+attr.getZ(i)*.67)
 }
 mark.computeVertexNormals();mesh.material.dispose()
 return mark
})()
// Follow each chest ring, including the curvature across the front.
function shirtFront() {
  const vertices: number[] = [],
    indices: number[] = [];
  const rows = [
    [0.29, 0.003, 0.149, 0.213],
    [0.38, 0.036, 0.159, 0.235],
    [0.49, 0.082, 0.139, 0.258],
    [0.533, 0.09, 0.117, 0.205],
  ];
  rows.forEach(([y, width, d, r], j) => {
    for (let i = 0; i <= 8; i++) {
      const x = (i / 4 - 1) * width,
        k = vertices.length / 3;
      vertices.push(x, y, d * Math.sqrt(1 - (x / r) ** 2) + 0.0045);
      if (j && i) indices.push(k - 10, k - 9, k, k - 10, k, k - 1);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const shirt = shirtFront();
const thigh = loft([
  [-0.46, 0, 0],
  [-0.415, 0.087, 0.09],
  [-0.37, 0.084, 0.09, 0.006],
  [-0.29, 0.096, 0.107, 0.005],
  [-0.175, 0.109, 0.128, 0.009],
  [0.0, 0.118, 0.138],
  [0.055, 0.096, 0.1],
  [0.08, 0, 0],
]);
const calf = loft([
  [-0.41, 0, 0],
  [-0.397, 0.076, 0.085],
  [-0.316, 0.061, 0.066, -0.003],
  [-0.235, 0.078, 0.09, -0.014],
  [-0.16, 0.083, 0.098, -0.021],
  [-0.09, 0.088, 0.107, -0.014],
  [0, 0.087, 0.09],
  [0.04, 0, 0],
]);
const sleeve = loft([
  [-0.33, 0, 0],
  [-0.313, 0.073, 0.075],
  [-0.263, 0.072, 0.077],
  [-0.185, 0.079, 0.09, 0.009],
  [-0.114, 0.081, 0.095, 0.004],
  [-0.047,0.094,0.098,-0.002],
  [0.007, 0.093, 0.091],
  [0.061, 0.069, 0.075],
  [0.08, 0, 0],
]);
const cuff = loft([
  [-0.286, 0, 0],
  [-0.28, 0.059, 0.057],
  [-0.224, 0.058, 0.061],
  [-0.153, 0.064, 0.071, 0.006],
  [-0.084, 0.078, 0.081],
  [0.01, 0.07, 0.07],
  [0.04, 0, 0],
]);
const palm=loft([
 [-.408,0,0],[-.394,.021,.043,.005],[-.372,.031,.053,.004],
 [-.341,.034,.051,.009],[-.31,.031,.042,.005],[-.285,.037,.039],[-.269,0,0]
])
const shoe = loft([
  [-0.105, 0, 0],
  [-0.103, 0.087, 0.164, 0.062],
  [-0.061, 0.088, 0.164, 0.062],
  [-0.035, 0.083, 0.15, 0.051],
  [0.024, 0.071, 0.089],
  [0.05, 0, 0],
]);
const sole = loft([
  [-0.12, 0, 0, 0.063],
  [-0.118, 0.09, 0.167, 0.063],
  [-0.092, 0.09, 0.167, 0.063],
  [-0.091, 0, 0],
]);
const ball = new T.SphereGeometry(1, 28, 20);
const styles = [
  ["#19536a", "#243041", "#241c20", "#d79b73", "#72e9c1"],
  ["#5b4856", "#222737", "#b0aaa1", "#dda880", "#f0c893"],
  ["#b15933", "#243650", "#372724", "#b97855", "#f9d793"],
  ["#3b5860", "#282f32", "#17161b", "#88533e", "#97c7cb"],
  ["#7a344c", "#372e39", "#723a22", "#e5ad87", "#ffcf9c"],
  ["#405f96", "#36363a", "#2e1e16", "#daa078", "#aacdf1"],
  ["#a97430", "#263743", "#18161c", "#b87959", "#ffe1ae"],
  ["#557563", "#46374b", "#dcd5c9", "#e7ac83", "#ffc9a9"],
];
function paint(id: number,blink=false) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const p = c.getContext("2d")!,
    [, , hair, skin] = styles[id];
  const grad = p.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#744332");
  grad.addColorStop(0.34, skin);
  grad.addColorStop(0.62, skin);
  grad.addColorStop(1, "#59372e");
  p.fillStyle = grad;
  p.fillRect(0, 0, 1024, 512);
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    a = 0,
  ) {
    p.beginPath();
    p.ellipse(x, y, w, h, a, 0, 7);
    p.fillStyle = color;
    p.fill();
  }
  for (const s of [-1, 1]) {
    const x = 512 + [68, 62, 70, 60, 67, 66, 72, 61][id] * s;
    const blush = p.createRadialGradient(x, 307, 3, x, 307, 67);
    blush.addColorStop(0, "#ab352631");
    blush.addColorStop(1, "#ab352600");
    p.fillStyle = blush;
    p.fillRect(x - 68, 238, 136, 136);
    oval(x, 252, 44, 21, "#48272319");
    oval(512 + s * 17, 338, 7, 3, "#79362d9c", s * -0.18);
    oval(x, 287, 26, 2, "#62201b22");
    const eye = [15, 10, 15, 12, 14, 11, 15, 10][id];
    if(blink){
      p.beginPath();p.strokeStyle="#4a2824";p.lineWidth=5
      p.moveTo(x-33,263);p.quadraticCurveTo(x,277,x+33,263);p.stroke()
    }else{
    oval(x, 263, 36, eye + 3, "#482723");
    oval(x, 267, 34, eye, "#fff1dc");
    oval(
      x - s * 3,
      266,
      16,
      eye + 1,
      [
        "#536450",
        "#5d6259",
        "#3c271e",
        "#2e2119",
        "#477368",
        "#875329",
        "#3d5059",
        "#624121",
      ][id],
    );
    oval(x - s * 3, 266, 9, 10, "#16161a");
    oval(x - 7, 261, 4, 4, "white");
    }
    p.fillStyle = hair;
    p.beginPath();
    p.moveTo(x - s * 34, 228);
    p.quadraticCurveTo(
      x,
      [212, 224, 205, 218, 202, 214, 209, 221][id],
      x + s * 47,
      232,
    );
    p.quadraticCurveTo(
      x,
      [226, 238, 216, 237, 214, 225, 222, 230][id],
      x - s * 34,
      236,
    );
    p.fill();
    if (id === 4 || id === 5)
      for (let k = 0; k < 12; k++)
        oval(
          x + s * (12 + 4 * k),
          307 + Math.sin(k * 17) * 11,
          2,
          2,
          "#7334277d",
        );
    if (id === 7 || id === 1) {
      oval(x, 293, 33, 2, "#57271755");
      oval(x + s * 40, 283, 15, 2, "#57271744", s * 0.55);
    }
    if (id === 1 || id === 7) {
      p.strokeStyle = "#373037";
      p.lineWidth = 6;
      p.beginPath();
      p.roundRect(x - 53, 239, 106, 65, 21);
      p.stroke();
      p.fillStyle = "#373037";
      p.fillRect(498, 256, 28, 5);
    }
  }
  if(id===0){
    const shade=p.createLinearGradient(0,365,0,486)
    shade.addColorStop(0,"#38283700");shade.addColorStop(1,"#28233466")
    p.fillStyle=shade;p.fillRect(0,365,1024,147)
    for(let i=0;i<1800;i++){
      const x=(((i*97)%431)-215), y=415-.003*x*x+((i*71)%99)
      oval(512+x,y,1,1.8,"#231b2433",x*.002)
    }
  }
  if(id===1)for(const d of [-1,1])oval(512+d*26,363,33,10,"#8d7f76",d*.19)
  if (id === 3) {
    p.fillStyle = "#241820b0";
    p.beginPath();
    p.moveTo(270, 211);
    p.lineTo(451, 410);
    p.lineTo(512, 424);
    p.lineTo(573, 410);
    p.lineTo(754, 211);
    p.lineTo(754, 512);
    p.lineTo(270, 512);
    p.fill();
  }
  p.lineCap="round"
  oval(512, 394, 28, 5, "#ac4f445c");
  p.strokeStyle = "#763f37";
  p.lineWidth = 7;
  p.beginPath();
  const smile = [51, 40, 52, 48, 54, 39, 47, 45][id];
  p.moveTo(512 - smile, 376);
  p.quadraticCurveTo(
    512,
    [406, 381, 410, 387, 401, 391, 403, 395][id],
    512 + smile,
    375,
  );
  p.stroke();
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  return m;
}
export type Motion = { swim?:boolean;vertical?:number;
  pitch?: number;
  move: number;
  fly: boolean;
  fall: boolean;
  land: number;
};
export function Figure(props:Parameters<typeof BaseFigure>[0]){
 const sans=useGame(s=>!props.id&&s.outfit==="Skeleton")
 return sans?<Suspense fallback={<BaseFigure {...props}/>}><Sans {...props}/></Suspense>:<BaseFigure {...props}/>
}
function BaseFigure({
  driver=false, boat, id = 0,
  motion,
}: {
  driver?:boolean; boat?:RefObject<boolean>; id?: number;
  motion?: RefObject<Motion>;
}) {
  const root = useRef<T.Group>(null),
    phase = useRef(0),
    stride = useRef(0),
    skull = useMemo(() => head(id), [id]),
    hairMesh = useMemo(() => haircut(id), [id]),
    face = useMemo(() => paint(id), [id]),
    eyesClosed=useMemo(()=>paint(id,true),[id]),
    portrait=useRef<T.MeshStandardMaterial>(null)
  useEffect(()=>()=>{face.dispose();eyesClosed.dispose();hairMesh.dispose();skull.dispose()},[face,eyesClosed,hairMesh,skull])
  const costume=useGame(s=>id?"Normal":s.outfit)
  const marble=costume==="Statue",bones=costume==="Skeleton",alien=costume==="Alien",special=bones||alien
  const rest=useRef(0)
  const pirate=useGame(s=>!id&&s.outfit==="Pirate")
  const suited = useGame(
    (s) => !id && s.outfit==="Hero"&&s.wearSuit && s.unlocked.includes("BRISTOL: Telephone box"),
  );
  const blend=useRef(0)
  const sitting = useGame((s) => driver || (!id && !!s.seat));
  const sit = useRef(driver?1:0);
  const [coat, pants, hair, skin, trim] = suited
      ? ["#313575", "#191d48", styles[id][2], styles[id][3], "#ffca70"]
      : marble?["#bbc4be","#909f9f","#e7e5d7","#e0e1d7","#b39152"]:bones?["#182331","#121927","#eef3e0","#e6e2ce","#ede9d3"]:alien?["#273356","#162449","#68efba","#78e7ae","#85f8f2"]:pirate?["#702335","#362438",styles[id][2],styles[id][3],"#e6aa50"]:styles[id],
    height = [1, 1.03, 0.96, 1.04, 0.99, 0.92, 1.01, 0.89][id],
    width = [1, 1.13, 0.91, 1.09, 0.92, 0.89, 1.05, 1.07][id];
  useFrame(({ clock }, dt) => {
    const r = root.current!,
      t = clock.elapsedTime + id * 3,
      m = motion?.current,
      move = m?.move || 0,
      fly = m?.fly,
      fall = m?.fall,
      land = m?.land || 0;
    if(marble){
      // A single contrapposto pose. No breathing, gait, swim or landing cycle.
      const torso=r.children[0]
      r.position.set(0,sitting?.746:.931,0)
      r.rotation.set(0,0,0)
      torso.rotation.set(0,-.09,.035)
      torso.children[0].rotation.set(-.14,.36,-.07)
      for(let i=0;i<2;i++){
        const s=i*2-1,arm=torso.children[i+1],elbow=arm.children[0]
        const leg=r.children[i+1],shin=leg.children[0]
        arm.rotation.set(driver?-1.1:i?-1.02:.12,0,driver?-s*.11:s*(i?.46:.19))
        elbow.rotation.set(driver?-.6:i?-1.24:-.32,0,i?-.19:0)
        for(let j=3;j<7;j++)elbow.children[j].rotation.set(driver?-.96:0,0,-s*.18)
        leg.rotation.set(sitting?(driver?-1.85:-1.49):i?-.2:0,0,s*.035)
        shin.rotation.set(sitting?(driver?1.04:1.49):i?.32:0,0,0)
        shin.children[0].rotation.set(-leg.rotation.x-shin.rotation.x,0,0)
      }
      blend.current=0;rest.current=0;stride.current=0
      return
    }
    if(portrait.current)portrait.current.map=t%(3.9+.17*id)<.14?eyesClosed:face
    const ease = (a: number, b: number) => T.MathUtils.damp(a, b, 15, dt);
    sit.current = ease(sit.current, sitting ? 1 : 0);
    const seated = sit.current;
    const walk = T.MathUtils.clamp(move, 0, 1),
      run = T.MathUtils.clamp(move - 1, 0, 1);
    phase.current += Math.min(0.06, dt) * (walk * 9 + run * 4);
    stride.current = ease(
      stride.current,
      fly || fall ? 0 : walk * 0.46 + run * 0.39,
    );
    const gait = stride.current;
    const torso = r.children[0],
      head = torso.children[0];
    const action=motion?useGame.getState().pet:null
    rest.current=move>.01||m?.swim||seated>.01||fly||fall||action?0:(rest.current+dt)%12
    const stretch=motion&&rest.current>9?Math.sin((rest.current-9)*Math.PI/3)**2:0
    const pet=action?Math.min(1,Math.max(0,Math.min(performance.now()-action.start-(action.paused||0),2500-performance.now()+action.start+(action.paused||0))/440)):0
    const wet=blend.current=bones?0:T.MathUtils.damp(blend.current,m?.swim?1:0,8,dt)
    const mix=T.MathUtils.lerp
    r.rotation.x = mix(m?.pitch??0,1.17-T.MathUtils.clamp((m?.vertical||0)*.115,-.45,.95),wet);
    torso.rotation.x = ease(
      torso.rotation.x,
      fly ? 0 : move * 0.068 + run * 0.12 + land * 0.23 + (id === 7 ? 0.13 : 0),
    );
    torso.rotation.y =
      Math.sin(phase.current) * gait * 0.15 + 0.034 * Math.sin(t * 0.89);
    torso.rotation.z = 0.034 * Math.sin(phase.current) * gait;
    head.rotation.x =
      0.021 * Math.sin(t * 1.41) - torso.rotation.x * 0.6 - r.rotation.x * 0.74;
    head.rotation.z = 0.027 * Math.cos(t * 0.79);
    head.rotation.y=ease(head.rotation.y,(1-walk)*(1-seated)*(fly||fall?0:.1*Math.sin(t*.61+id)),);
    torso.scale.y = 1 + 0.006 * Math.sin(t * 2);
    head.rotation.y = 0.095 * Math.sin(t * 0.85);
    torso.rotation.x=mix(torso.rotation.x,.94,pet)
    head.rotation.x=mix(head.rotation.x,-.77,wet)
    let reach = 0;
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1,
        arm = torso.children[i + 1],
        leg = r.children[i + 1],
        shin = leg.children[0],
        elbow = arm.children[0];
      const wave = s * Math.sin(phase.current),
        bend = Math.max(0, s * Math.cos(phase.current));
      arm.rotation.x = ease(
        arm.rotation.x,
        sitting
          ? driver?-1.03:-0.32
          : fly
            ? i === 1
              ? -3.08
              : 0.29
            : fall
              ? 0.16
              : wave * gait * 0.93 + 0.08 + run * 0.19 + 0.035 * Math.sin(t),
      );
      arm.rotation.z = ease(
        arm.rotation.z,
        s * (fall ? 0.65 : fly ? (i === 1 ? 0.035 : 0.14) : 0.115),
      );
      elbow.rotation.x = ease(
        elbow.rotation.x,
        sitting
          ? driver?-.49:-0.96
          : fly
            ? -0.055
            : -0.21 - move * 0.32 - run * 0.56 - (id % 3) * 0.12,
      );
      leg.rotation.x = ease(
        leg.rotation.x,
        sitting
          ? driver ? -1.85 : -1.49
          : fly
            ? i === 1
              ? 0.07
              : -0.16
            : fall
              ? s * 0.13
              : -wave * gait - 0.28 * land - 0.19 * bend * gait,
      );
      shin.rotation.x = ease(
        shin.rotation.x,
        sitting
          ? driver ? 1.04 : 1.38
          : fly
            ? i === 1
              ? 0.08
              : 0.36
            : fall
              ? 0.32
              : land * 0.56 + bend * gait * (1.28 + 0.57 * run),
      );
      shin.children[0].rotation.x = ease(
        shin.children[0].rotation.x,
        fly
          ? 0.93
          : -(leg.rotation.x + shin.rotation.x) * 0.93 + run * bend * 0.54,
      );
      for (let n = 3; n < 7; n++) {
        const finger = elbow.children[n];
        finger.rotation.z = ease(
          finger.rotation.z,
          -s * (fly ? 1.28 : 0.17 + run * 0.82 + (n-3)*.035 + .035*Math.sin(t*1.6+i)),
        );
      }
      const stroke=t*4.4+i*Math.PI
      if(wet>.001){
        arm.rotation.x=mix(arm.rotation.x,-1.34+1.53*Math.cos(stroke),wet)
        arm.rotation.z=mix(arm.rotation.z,s*(.42+.37*Math.sin(stroke)),wet)
        elbow.rotation.x=mix(elbow.rotation.x,-.47-.43*Math.sin(stroke),wet)
        leg.rotation.x=mix(leg.rotation.x,.28*Math.sin(2*t*4.4+i*Math.PI),wet)
        shin.rotation.x=mix(shin.rotation.x,.31+.29*Math.cos(t*8.8+i*Math.PI),wet)
        shin.children[0].rotation.x=mix(shin.children[0].rotation.x,.72,wet)
      }
      if(stretch){
        arm.rotation.z=mix(arm.rotation.z,(i?1:-1)*2.68,stretch)
        arm.rotation.x=mix(arm.rotation.x,-.16,stretch)
        elbow.rotation.x=mix(elbow.rotation.x,-.35,stretch)
      }
      if(pet){
        leg.rotation.x=mix(leg.rotation.x,-1.18,pet)
        shin.rotation.x=mix(shin.rotation.x,1.94,pet)
        shin.children[0].rotation.x=mix(shin.children[0].rotation.x,-.76,pet)
        arm.rotation.x=mix(arm.rotation.x,i?-1.17:-.64,pet)
        arm.rotation.z=mix(arm.rotation.z,i?-.27+.26*Math.sin(8*t):-.24,pet)
        elbow.rotation.x=mix(elbow.rotation.x,i?-.29:-.63,pet)
      }
      if(driver){
        if(boat?.current){
          arm.rotation.set(-1.11,0,-s*.095)
          elbow.rotation.set(-.6,0,-s*.075)
          for(let n=3;n<7;n++)elbow.children[n].rotation.x=-.96
        }else for(let n=3;n<7;n++)elbow.children[n].rotation.x=0
        leg.rotation.x=-1.85;shin.rotation.x=1.04;shin.children[0].rotation.x=.64
      }
      reach = Math.max(
        reach,
        0.42 * Math.cos(leg.rotation.x) +
          0.39 * Math.cos(leg.rotation.x + shin.rotation.x) +
          0.12,
      );
    }
    r.position.y =
      height *
      (reach +
        0.002 +
        run *
          (fly || fall
            ? 0
            : Math.pow(Math.sin(phase.current), 2) * (0.99 - reach)));
    r.position.y = T.MathUtils.lerp(r.position.y, 0.746, seated);
    r.position.y=mix(r.position.y,.88+.035*Math.sin(t*4.4),wet)
    r.position.x =
      0.036 * Math.cos(phase.current) * gait + 0.006 * Math.sin(t * 0.9);
  });
  function part(g: T.BufferGeometry, color: string) {
    return (
      <mesh castShadow receiveShadow geometry={g}>
        <meshStandardMaterial
          color={color}
          roughness={color === skin ? 0.72 : 0.91}
        />
      </mesh>
    );
  }
  function oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    a = 0,
  ) {
    return (
      <mesh
        geometry={ball}
        scale={[w, h, d]}
        position={[x, y, z]}
        rotation-z={a}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.74} />
      </mesh>
    );
  }
  return (
    <group
      ref={root}
      position-y={0.932 * height}
      scale={[width, height, width]}
    >
      <group>
        <group position={[0, 0.62, 0]} scale={[[.97,1.025,1],[.96,1.05,1],[1.09,.94,1],[1,1,1],[1.04,.98,1],[1.06,1.05,1],[.95,.94,1],[1,1.04,1]][id] as [number,number,number]}>
          {special?<group>
          {oval(0,.176,0,alien?.186:.155,alien?.213:.157,.157,skin)}
          {oval(0,.065,.044,.102,.08,.102,skin)}
          {[-1,1].map(s=><group key={s}>
          {oval(s*.068,.14,.133,.05,alien?.076:.049,.026,"#11192a",-.44*s)}
          {oval(s*.067,.15,.158,.012,.014,.006,alien?"#abfff1":"#748492")}
          </group>)}
          {bones&&oval(0,.091,.143,.016,.023,.012,"#22273b")}
          {oval(0,.048,.143,.065,.009,.006,"#202335")}
          {bones&&[-2,-1,0,1,2].map(n=><group key={n}>{oval(n*.022,.048,.147,.008,.015,.006,skin)}</group>)}
          </group>:<>
          {pirate&&!driver?<Pirate hat/>:!marble && !id && !suited && <Spectacles />}
          <mesh geometry={skull} castShadow>
            <meshStandardMaterial ref={portrait} map={face} color={marble?"#e1e9e5":"#fff"} roughness={marble?.91:.67}
             onBeforeCompile={shader=>{if(marble)shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
             float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
             diffuseColor.rgb=vec3(.87,.91,.89)*smoothstep(.0,.32,lum);`)}}
             key={String(marble)} customProgramCacheKey={()=>marble?"stone":"skin"}/>
          </mesh>

          {[-1, 1].map((s) => (
            <group key={s}>
              {oval(s * 0.14, 0.143, 0, 0.024, 0.044, 0.026, skin)}
              {oval(s * 0.138, 0.144, 0.019, 0.015, 0.029, 0.012, "#aa634c")}
            </group>
          ))}
          <mesh castShadow geometry={hairMesh}>
            <meshStandardMaterial
              side={T.DoubleSide}
              color={hair}
              roughness={0.63}
            />
          </mesh>
          {marble&&Array.from({length:18},(_,i)=><group key={i} position-y={.25} rotation-y={i*Math.PI/9}>
            {oval(0,0,.159,.024,.056,.014,i%2?"#b49554":"#dbbe77",i<9?.77:-.77)}
          </group>)}
          {(id === 4 || id === 7) &&
            oval(0, 0.238, -0.166, 0.109, 0.108, 0.096, hair)}</>}
        </group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.248, 0.463, 0]}>
            <group position={[0, -0.309, 0]}>
              {part(cuff, coat)}
              {oval(0, -0.265, 0, 0.061, 0.022, 0.06, trim)}
              {part(palm,suited ? "#28254f" : skin)}
              {[0, 1, 2, 3].map((i) => (
                <group key={i} position-y={-0.38} rotation-z={-s*.17}>
                  {oval(
                    0,
                    -0.025 + 0.005 * Math.abs(i - 2),
                    -0.031 + i * 0.024,
                    0.015,
                    [0.031, 0.039, 0.043, 0.038][i],
                    0.013,
                    suited ? "#35355d" : skin,
                  )}
                </group>
              ))}
              {s === -1 && !suited && (
                <group>
                  {oval(0, -0.282, 0, 0.062, 0.015, 0.062, "#323842")}
                  {oval(-0.058, -0.282, 0, 0.009, 0.027, 0.027, trim)}
                </group>
              )}
              {oval(
                -s * 0.018,
                -0.348,
                0.034,
                0.017,
                0.045,
                0.022,
                suited ? "#35355d" : skin,
                s * 0.39,
              )}
              {oval(
                0,
                -0.294,
                0,
                0.045,
                0.048,
                0.045,
                suited ? "#28254f" : skin,
              )}
              {suited && (
                <>
                  {oval(0, -0.218, 0, 0.068, 0.067, 0.067, "#4a426f")}
                  {oval(0, -0.183, 0, 0.071, 0.012, 0.073, trim)}
                </>
              )}
            </group>
            {part(sleeve, coat)}
            {suited && (
              <group>
                {oval(0, -0.028, 0, 0.101, 0.092, 0.105, "#314e82")}
                {oval(0, -0.062, 0, 0.102, 0.017, 0.106, trim)}
              </group>
            )}
            {oval(s * 0.076, -0.126, 0, 0.012, 0.05, 0.043, trim)}
            {oval(0, -0.298, -0.004, 0.074, 0.026, 0.076, coat)}
          </group>
        ))}
        {marble&&<group>
          {Array.from({length:5},(_,i)=><group key={i}>{oval(0,.295+i*.03,.144,.239,.023,.024,"#e1e3d6",.72)}</group>)}
          {oval(.16,.52,.133,.05,.05,.022,"#c6a463")}
        </group>}
        {bones&&<group>{oval(0,.285,.157,.018,.201,.015,skin)}{[-1,1].map(s=><group key={s}>{[0,1,2,3,4].map(n=><group key={n}>{oval(s*.084,.45-n*.068,.148,.108-n*.009,.019,.018,skin,-s*.2)}</group>)}</group>)}</group>}
        {alien&&<group>{oval(0,.355,.155,.095,.102,.024,"#132033")}{oval(0,.355,.179,.046,.069,.015,"#74ffe5")}</group>}
        {pirate&&<Pirate/>}
        {suited && !driver && <Mantle motion={motion} sitting={sitting} />}
        {part(jacket, coat)}
        {oval(0, 0.044, 0, 0.223, 0.022, 0.155, "#24313c")}
        {oval(0, 0.043, 0.154, 0.038, 0.019, 0.005, "#bb9767")}
        {!marble && !suited && !special && !pirate &&
          [0.08, 0.175, 0.257].map((y, i) => (
            <group key={i}>
              {oval(
                0.012,
                y,
                [0.158, 0.14, 0.15][i],
                0.012,
                0.012,
                0.007,
                "#bca677",
              )}
            </group>
          ))}
        {oval(0, 0.586, 0, 0.084, 0.126, 0.083, skin)}
        {oval(0, 0.548, 0, 0.113, 0.028, 0.102, "#eae4da")}
        {suited
          ? null
          : id === 2 || id === 5 || id === 6
            ? oval(0, 0.438, -0.112, 0.192, 0.134, 0.109, coat)
            : part(shirt, "#ede7d7")}
        {!marble && !suited && !special && !pirate &&
          ![2, 5, 6].includes(id) &&
          tailoring.map((pieces, i) => (
            <group key={i}>
              {pieces.map((geo, j) => (
                <mesh key={j} geometry={geo}>
                  <meshStandardMaterial
                    color={
                      j ? "#fffae9" : new T.Color(coat).multiplyScalar(0.62)
                    }
                    side={T.DoubleSide}
                  />
                </mesh>
              ))}
            </group>
          ))}
        {suited ? (
          <group>
            <mesh geometry={initialS}><meshStandardMaterial color="#ffdc83" emissive="#854421" metalness={.3}/></mesh>
            {[-1].map((side) => (
              <group key={side}>
                {side<0 && [-1, 1].map((sign) => (
                  <mesh
                    key={sign}
                    position={[sign * 0.076, 0.413, side * 0.155]}
                    rotation={[0, sign * side * 0.4, sign * 0.55]}
                  >
                    <boxGeometry args={[0.184, 0.033, 0.016]} />
                    <meshStandardMaterial color={trim} emissive="#8a4817" />
                  </mesh>
                ))}
                <mesh
                  position={[0, 0.42, side * 0.164]} scale={[1.85,1.93,.48]}
                  rotation-z={Math.PI / 4}
                >
                  <octahedronGeometry args={[0.053]} />
                  <meshStandardMaterial color="#382767" emissive="#211435" />
                </mesh>
              </group>
            ))}
          </group>
        ) : !special&&!pirate&&(id === 1 || id === 0) ? (
          <group>
            {oval(0, 0.504, 0.158, 0.024, 0.021, 0.014, trim)}
            {oval(0, 0.414, 0.167, 0.019, 0.079, 0.009, trim)}
          </group>
        ) : null}
        {!marble && !suited && !special && !pirate && (
          <mesh position={[0.14, 0.383, 0.137]} rotation-y={0.45}>
            <boxGeometry args={[0.092, 0.014, 0.017]} />
            <meshStandardMaterial color={trim} />
          </mesh>
        )}
        {!id && !marble && !suited && !special && !pirate && (
          <group>
            {oval(0, 0.46, -0.124, 0.174, 0.071, 0.034, "#103d50")}
            {oval(0, 0.46, -0.157, 0.068, 0.011, 0.008, trim)}
          </group>
        )}
      </group>
      {[-1, 1].map((s) => (
        <group position={[s * 0.113, 0, 0]} key={s}>
          <group position={[0, -0.42, 0]}>
            <group position={[0, -0.39, 0]}>
              {part(shoe, suited ? "#373463" : "#302b2d")}
              {part(sole, suited ? "#bb833d" : "#d7cdb5")}
              {!marble && !suited && !special && !pirate &&
                [0, 1, 2].map((i) => (
                  <group key={i}>
                    {oval(
                      0,
                      0.019 - i * 0.013,
                      0.084 + i * 0.025,
                      0.053,
                      0.006,
                      0.008,
                      "#92846f",
                    )}
                  </group>
                ))}
            </group>
            {part(calf, pants)}
            {suited && (
              <group>
                {oval(0, -0.17, -0.017, 0.09, 0.16, 0.104, "#293a67")}
                {oval(0, -0.11, -0.014, 0.092, 0.019, 0.106, trim)}
              </group>
            )}
            {oval(0, -0.337, 0, 0.074, 0.022, 0.079, pants)}
            {oval(0, -0.017, 0.043, 0.069, 0.071, 0.05, pants)}
          </group>
          {part(thigh, pants)}
          {oval(s * 0.092, -0.126, 0, 0.018, 0.087, 0.068, pants)}
        </group>
      ))}
    </group>
  );
}
