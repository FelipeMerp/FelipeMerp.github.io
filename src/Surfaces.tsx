import { coast, landColor } from "./coast";
import * as T from "three";
import { useMemo } from "react";
import { RigidBody } from "@react-three/rapier";
const n = 256,
  data = new Uint8Array(n * n * 4);
let seed = 488;
for (let i = 0; i < n * n; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const v = 110 + (seed >>> 25);
  data.set([v, v, v, 255], i * 4);
}
const grain = new T.DataTexture(data, n, n);
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.magFilter = T.LinearFilter;
grain.minFilter = T.LinearMipMapLinearFilter;
grain.generateMipmaps = true;
grain.needsUpdate = true;
export function finish(shader: any) {
  shader.uniforms.grit = { value: grain };
  shader.vertexShader =
    "varying vec3 localPos;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nlocalPos=position;",
    );
  shader.fragmentShader =
    "uniform sampler2D grit;varying vec3 localPos;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 vec2 st=localPos.xz+localPos.y*vec2(.34,1.);
 float fleck=texture2D(grit,st*.28).r-.68;
 float mottle=texture2D(grit,st*.033).r-.68;
 diffuseColor.rgb*=1.+.62*fleck+.22*mottle;
 `,
    );
}
export function brick(shader: any) {
  finish(shader);
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <roughnessmap_fragment>",
    `
 #include <roughnessmap_fragment>
 vec2 tile=vec2((localPos.x+localPos.z)*2.65,localPos.y*6.4);
 tile.x+=.5*mod(floor(tile.y),2.);
 vec2 edge=abs(fract(tile)-.5);
 float joint=smoothstep(.435,.49,max(edge.y,edge.x-.025));
 float fade=1.-smoothstep(.2,.8,length(fwidth(tile)));
 float pattern=texture2D(grit,floor(tile)/256.).r-.68;
 if(abs(normalize(cross(dFdx(localPos),dFdy(localPos))).y)<.1)
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+fade*pattern*.5),vec3(.55,.53,.45),.23*fade*joint);
 `,
  );
}
export function Hill({ x, z, r }: { x: number; z: number; r: number }) {
  const g = useMemo(() => {
    const g = new T.PlaneGeometry(2 * r, 2 * r, 68, 68).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / r,
        b = p.getZ(i) / r,
        d = Math.hypot(a, b);
      const w =
        1 +
        0.13 * Math.cos(a * 11 + b * 3 + x) +
        0.11 * Math.sin(b * 10 + z) +
        0.065 * Math.cos(a * 19 - b * 14);
      const ridge = 1 - Math.abs(Math.sin(8 * a + 5 * b + Math.sin(8 * b + x)));
      const ledge =
        0.045 * Math.sin(27 * a - 16 * b + Math.sin(19 * b)) +
        0.021 * Math.cos(52 * b - 18 * a);
      const h =
        Math.pow(Math.max(0, 1 - d * d), 1.68) * (w + 0.24 * ridge + ledge);
      const wx = x + a * r,
        wz = z + b * r,
        local = coast(wx, wz);
      const lift = h * r * 0.53 - 0.32;
      const foot = T.MathUtils.smoothstep(lift, -0.06, 0.96 + local.sand * 0.7);
      p.setY(i, local.y + lift * (0.29 + 0.71 * foot));
      const mineral = 0.5 + 0.5 * Math.cos(36 * h + 8 * a + 3 * b + ridge);
      const col = new T.Color("#416046")
        .lerp(new T.Color("#879952"), 0.35 + ridge * 0.42)
        .lerp(
          new T.Color("#595966").lerp(
            new T.Color("#b5a48c"),
            0.21 + 0.53 * mineral,
          ),
          T.MathUtils.smoothstep(h + 0.24 * ridge + ledge, 0.36, 0.83),
        )
        .lerp(
          new T.Color("#ded8c4"),
          T.MathUtils.smoothstep(h + ledge, 1.03, 1.47),
        );
      c.push(...landColor(wx, wz).lerp(col.multiplyScalar(w), foot).toArray());
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, [x, z, r]);
  return (
    <RigidBody
      type="fixed"
      userData={{hill:true}} position={[x, 0, z]}
      colliders="trimesh"
      friction={0}
    >
      <mesh castShadow receiveShadow geometry={g}>
        <meshStandardMaterial
          onBeforeCompile={finish}
          vertexColors
          roughness={0.95}
        />
      </mesh>
    </RigidBody>
  );
}
export function Road() {
  const g = useMemo(() => {
    const verts = [],
      colors = [],
      ix = [];
    const bands = [
      -3.68, -3.59, -3.48, -3.41, -2.5, -1.7, -0.054, 0.054, 1.7, 2.5, 3.41,
      3.48, 3.59, 3.68,
    ];
    const tones = [
      "#958a74",
      "#414a4d",
      "#c2baa4",
      "#424d50",
      "#3b4448",
      "#414a4d",
      "#cfa955",
      "#414a4d",
      "#3b4448",
      "#424d50",
      "#c2baa4",
      "#414a4d",
      "#958a74",
    ];
    for (let b = 0; b < tones.length; b++)
      for (let i = -3; i <= 159; i++) {
        const z = 28 - i / 3,
          t = (28 - z) * 0.12,
          x = Math.sin(t) * 2.2,
          slope = -0.264 * Math.cos(t),
          l = Math.hypot(slope, 1),
          k = verts.length / 3;
        const color = new T.Color(b === 6 && (z > 25.4 || z < -22) ? "#414a4d" : tones[b]);
        for (const offset of [bands[b], bands[b + 1]]) {
          verts.push(x + offset / l, 0.022, z - (offset * slope) / l);
          colors.push(...color.toArray());
        }
        if (i > -3) ix.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    // Sweep each band around the terminal tangent, sharing the strip endpoints.
    const cx=2.2*Math.sin(53*.12), m=-.264*Math.cos(53*.12), L=Math.hypot(1,m)
    for(let b=7;b<=12;b++){
      const c=new T.Color(tones[b])
      for(let j=0;j<=64;j++){
        const a=Math.PI*j/64,k=verts.length/3
        for(const r of [b===7?0:bands[b],bands[b+1]]){
          verts.push(cx+r*(Math.cos(a)-m*Math.sin(a))/L,.022,-25-r*(m*Math.cos(a)+Math.sin(a))/L)
          colors.push(...c.toArray())
        }
        if(j)ix.push(k-2,k-1,k,k,k-1,k+1)
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={g} receiveShadow>
      <meshStandardMaterial
        vertexColors
        onBeforeCompile={finish}
        roughness={0.95}
      />
    </mesh>
  );
}
