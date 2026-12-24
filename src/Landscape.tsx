import {observer} from "./Contact"
import { finish } from "./Surfaces";
import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { useMemo } from "react";
import { useGame } from "./store";

import { coast, sea, landColor } from "./coast";
export { sea };
const { sin, cos } = Math;
function groundMesh() {
  const g = new T.PlaneGeometry(228, 228, 264, 264).rotateX(-Math.PI / 2),
    p = g.attributes.position,
    c = [];
  for (let i = 0; i < p.count; i++) {
    const warp=(n:number)=>Math.abs(n)<70?n*.7:Math.sign(n)*(49+(Math.abs(n)-70)*65/44)
    const x=warp(p.getX(i)),z=warp(p.getZ(i)),
      { y, sand, wet } = coast(x, z);
    p.setXYZ(i,x,y,z);
    const col = landColor(x, z);
    c.push(col.r, col.g, col.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}
let terrain:T.BufferGeometry
export function prepareTerrain(){return terrain??=groundMesh()}
export function Landscape() {
  const zone = useGame((s) => s.zone);
  const g = useMemo(prepareTerrain, []);
  const ocean = useMemo(() => {
    const g = new T.PlaneGeometry(280, 280, 152, 152).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      d = [];
    for (let i = 0; i < p.count; i++) {
      const warp = (v: number) =>
        Math.abs(v) < 95
          ? v * 0.54
          : Math.sign(v) * (51.3 + (Math.abs(v) - 95) * 4.7);
      p.setXYZ(i, warp(p.getX(i)), 0, warp(p.getZ(i)));
      d.push(sea - coast(p.getX(i), p.getZ(i)).y);
    }
    g.setAttribute("depth", new T.Float32BufferAttribute(d, 1));
    return g;
  }, []);
  const u = useMemo(
    () => ({
      submerged:{value:0}, time: { value: 0 },
      horizon: {
        value: new T.Color(
          (
            {
              beginning: "#525a99",
              university: "#ffd291",
              bristol: "#d9e0df",
              academy: "#ffeac6",
              "developer-city": "#cfedff",
            } as Record<string, string>
          )[zone],
        ),
      },
      light: {
        value: zone === "beginning" ? 0.15 : zone === "bristol" ? 0.61 : 1,
      },
      tint: {
        value: new T.Color(
          zone === "university"
            ? "#ffbf90"
            : zone === "beginning"
              ? "#7489e6"
              : "#c3efff",
        ),
      },
    }),
    [zone],
  );
  useFrame(({clock,camera})=>{u.time.value=clock.elapsedTime;u.submerged.value=T.MathUtils.smoothstep(-observer.y,1.75,3.8)})
  return (
    <>
      <RigidBody type="fixed" colliders={false} userData={{ground:true}}>
        <TrimeshCollider
          args={[
            g.attributes.position.array as Float32Array,
            g.index!.array as Uint32Array,
          ]}
          friction={0}
        />
      </RigidBody>
      <mesh receiveShadow geometry={g}>
        <meshStandardMaterial
          vertexColors
          onBeforeCompile={shader=>{
            finish(shader)
            shader.uniforms.oceanTime=u.time
            shader.fragmentShader="uniform float oceanTime;\n"+shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
              #include <roughnessmap_fragment>
              if(localPos.y<-.78){
                vec2 pt=localPos.xz;
                float t=oceanTime*.72;
                float ripple=sin(pt.x*3.1+sin(pt.y*4.+t)+t)+cos(pt.y*3.7+sin(pt.x*4.2-t));
                float line=exp(-6.*abs(ripple));
                float sand=sin(14.*pt.x+sin(2.4*pt.y)+2.*cos(pt.x*2.));
                vec3 tint=mix(vec3(.39,.68,.71),vec3(.95,.94,.79),smoothstep(-1.3,1.1,sin(pt.x*.54)+cos(pt.y*.66)));
                diffuseColor.rgb*=mix(vec3(1.),tint*(1.+.045*sand+.42*line+.12*mottle),smoothstep(1.,6.,-localPos.y));
              }
            `)
          }}
          roughness={0.99}
        />
      </mesh>
      <mesh geometry={ocean} position-y={sea} raycast={() => null}>
        <shaderMaterial
          side={T.DoubleSide} transparent
          depthWrite={false}
          uniforms={u}
          vertexShader={`
 attribute float depth;uniform float time;varying float h;varying vec2 q;
 void main(){q=position.xz;vec3 p=position;
 p.y+=.045*sin(q.x*1.6+time*1.5+sin(q.y))+.03*cos(q.y*2.+time);
 h=depth+p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`}
          fragmentShader={`
 uniform float time,light,submerged;uniform vec3 tint,horizon;varying vec2 q;varying float h;
 void main(){
 float wave=sin(q.x*4.+time*1.6+sin(q.y*5.))+cos(q.y*7.+time*2.+sin(q.x*3.));
 float f=pow(1.-abs(normalize(cameraPosition-vec3(q.x,-.76,q.y)).y),3.);
 vec3 col=mix(vec3(.045,.59,.56),vec3(.012,.115,.23),smoothstep(.0,3.8,h+.07*wave));
 col=mix(col,tint,.28*clamp(f,0.,1.)+.14*smoothstep(1.58,2.,wave)*(1.-smoothstep(20.,55.,distance(cameraPosition.xz,q))));
 float foam=(1.-smoothstep(.01,.115,abs(h-.058+.042*wave+.022*sin(1.7*time+q.x*.64))))*(.48+.25*sin(q.x*3.+q.y*2.+time));
 float haze=smoothstep(45.,125.,distance(cameraPosition.xz,q));
 vec3 surface=mix(mix(col,vec3(.95),foam)*light,horizon,haze);
 float alpha=clamp(.36+.62*smoothstep(.0,1.6,h)+foam,0.,1.);
 if(!gl_FrontFacing){float ripples=sin(q.x*.68+time+sin(q.y*1.6))*.12+sin(q.y*.92-time*.5+cos(q.x*1.3))*.11;
 float shimmer=.045*wave*(1.-smoothstep(8.,34.,distance(cameraPosition.xz,q)));
 surface=mix(vec3(.012,.14,.21),vec3(.11,.64,.65),.49+ripples+shimmer);
 surface=mix(surface,vec3(.003,.128,.198),smoothstep(15.,43.,distance(cameraPosition.xz,q)));alpha=1.;}
 else alpha*=1.-submerged;
 gl_FragColor=vec4(surface,alpha);
 #include <colorspace_fragment>
 }`}
        />
      </mesh>
    </>
  );
}
export function Atmosphere({ zone }: { zone: string }) {
  const [top, horizon] = (
    {
      beginning: ["#090e39", "#525a99"],
      university: ["#FD7203", "#ffd291"],
      bristol: ["#60778b", "#d9e0df"],
      academy: ["#289bd7", "#ffeac6"],
      "developer-city": ["#00ddff", "#cfedff"],
    } as Record<string, string[]>
  )[zone];
  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[260, 48, 32]} />
      <shaderMaterial
        side={T.BackSide}
        depthWrite={false}
        uniforms={{
          topColor: { value: new T.Color(top) },
          fogColor2: { value: new T.Color(horizon) },
          night: { value: zone === "beginning" ? 1 : 0 },
        }}
        vertexShader={`varying vec3 dir;void main(){dir=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec3 dir;uniform vec3 topColor,fogColor2;uniform float night;
 void main(){vec3 n=normalize(dir);float y=smoothstep(-.075,.59,n.y);
 vec3 c=mix(fogColor2,topColor,sqrt(y));
 vec2 cell=n.xy*290.;float star=step(.994,fract(sin(dot(floor(cell),vec2(23.4,64.7)))*1573.))*(1.-smoothstep(.02,.31,length(fract(cell)-.5)));
 gl_FragColor=vec4(c+night*star*y,1.);
 #include <colorspace_fragment>
 }`}
      />
    </mesh>
  );
}
