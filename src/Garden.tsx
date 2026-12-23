import { useGame } from "./store";
import * as T from "three";
import {useFrame} from "@react-three/fiber"
import { useMemo } from "react";
import { coast } from "./coast";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Static, batched vegetation: no per-blade components, shadows or physics.
export function Garden({ quality }: { quality: string }) {
  const wind=useMemo(()=>({value:0}),[])
  useFrame(({clock})=>{wind.value=clock.elapsedTime})
  const zone = useGame((s) =>
    s.zone === "developer-city" ? "developer-city" : "other",
  );
  const geometry = useMemo(() => {
    let seed = 8127;
    const rand = () =>
      ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
    // Packed buffers instead of constructing a scene node or a colour per blade.
    const spacing = quality === "LOW" ? 0.3 : quality === "HIGH" ? 0.155 : 0.21;
    const capacity = Math.ceil(60 / spacing) ** 2 * 27;
    const pos = new Float32Array(capacity),
      colors = new Float32Array(capacity),
      normals = new Float32Array(capacity);
    let offset = 0;
    function vertex(x: number, y: number, z: number, c: T.Color, f: number) {
      pos[offset] = x;
      pos[offset + 1] = y;
      pos[offset + 2] = z;
      colors[offset] = c.r * f;
      colors[offset + 1] = c.g * f;
      colors[offset + 2] = c.b * f;
      normals[offset + 1] = 1;
      offset += 3;
    }
    const light = new T.Color("#a8c665");
    for (let gx = -30; gx < 30; gx += spacing)
      for (let gz = -30; gz < 30; gz += spacing) {
        const x = gx + rand() * spacing,
          z = gz + rand() * spacing;
        if (
          Math.hypot(x-.17,z+25)<3.9 || Math.abs(x - Math.sin((28 - z) * 0.12) * 2.2) < 4.03 ||
          Math.hypot(x, z - 31) < 5.2
        )
          continue;
        if (
          zone === "developer-city" &&
          Math.abs(x - 19) < 4.3 &&
          Math.abs(z) < 3.3
        )
          continue;
        const ground = coast(x, z);
        if (ground.sand > 0) continue;
        const tuft =
          0.5 +
          0.24 * Math.cos(x * 1.3 + Math.sin(z * 1.7)) +
          0.2 * Math.sin(z * 0.75 + x * 0.4);
        const h = 0.065 + 0.105 * tuft + 0.09 * rand(),
          w = 0.021 + 0.021 * rand();
        const color = new T.Color("#37643c").lerp(
          light,
          0.35 * tuft + rand() * 0.45,
        );
        const angle = rand() * Math.PI;
        for (let j = 0; j < 3; j++) {
          const a = angle + j * 2.0944,
            dx = Math.cos(a),
            dz = Math.sin(a);
          const u = x + 0.036 * dx,
            v = z + 0.036 * dz;
          vertex(u - w * dz, -0.005, v + w * dx, color, 0.63);
          vertex(u + w * dz, -0.005, v - w * dx, color, 0.76);
          vertex(
            u + dx * 0.055 + 0.031,
            h * (0.78 + 0.38 * rand()),
            v + dz * 0.055,
            color,
            1.28,
          );
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos.slice(0, offset), 3));
    g.setAttribute("color", new T.BufferAttribute(colors.slice(0, offset), 3));
    g.setAttribute(
      "normal",
      new T.BufferAttribute(normals.slice(0, offset), 3),
    );
    return g;
  }, [quality, zone]);
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial
        vertexColors
        side={T.DoubleSide}
        onBeforeCompile={(shader) => {
          shader.uniforms.uWind=wind
          shader.vertexShader='uniform float uWind;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += .026*smoothstep(.03,.20,position.y)*sin(1.7*uWind+position.x*.8+position.z*.4);')
          shader.vertexShader = shader.vertexShader.replace(
            "#include <defaultnormal_vertex>",
            "#include <defaultnormal_vertex>\n#ifdef FLIP_SIDED\ntransformedNormal *= -1.;\n#endif",
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <normal_fragment_begin>",
            "#include <normal_fragment_begin>\nnormal *= faceDirection;",
          );
        }}
      />
    </mesh>
  );
}
export function FlowerBed({
  x,
  z,
  index,
}: {
  x: number;
  z: number;
  index: number;
}) {
  const geometry = useMemo(() => {
    const pieces: T.BufferGeometry[] = [];
    const add = (g: T.BufferGeometry, color: string) => {
      if (g.index) g = g.toNonIndexed();
      const c = new T.Color(color);
      const rgb = [];
      for (let i = 0; i < g.attributes.position.count; i++)
        rgb.push(...c.toArray());
      g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
      pieces.push(g);
    };
    const palette = [
      "#f5d477",
      "#f4e9dc",
      "#ed6688",
      "#9b86e7",
      "#ed8350",
      "#a4d5ff",
    ];
    for (let i = 0; i < 25; i++) {
      const a = i * 2.39996,
        r = 0.18 + Math.sqrt(i / 25) * 1.12,
        px = Math.cos(a) * r,
        pz = Math.sin(a) * r * 0.72,
        h = 0.22 + 0.14 * (0.5 + 0.5 * Math.sin(i * 7 + index));
      add(
        new T.CylinderGeometry(0.009, 0.014, h, 5).translate(px, h / 2, pz),
        "#416b36",
      );
      for (const s of [-1, 1])
        add(
          new T.IcosahedronGeometry(1, 0)
            .scale(0.075, 0.014, 0.028)
            .rotateZ(s * 0.48)
            .translate(px + s * 0.055, h * 0.48, pz),
          "#648d42",
        );
      for (let j = 0; j < 5; j++) {
        const b = (j * Math.PI * 2) / 5;
        add(
          new T.IcosahedronGeometry(1, 0)
            .scale(0.062, 0.019, 0.032)
            .rotateY(-b)
            .translate(px + Math.cos(b) * 0.05, h, pz + Math.sin(b) * 0.05),
          palette[((i % 3) + index) % palette.length],
        );
      }
      add(
        new T.IcosahedronGeometry(0.035, 0)
          .scale(1, 0.65, 1)
          .translate(px, h + 0.013, pz),
        "#dca43e",
      );
    }
    const g = mergeGeometries(pieces);
    pieces.forEach((p) => p.dispose());
    return g;
  }, [index]);
  return (
    <mesh position={[x, 0, z]} geometry={geometry}>
      <meshStandardMaterial vertexColors roughness={0.92} />
    </mesh>
  );
}
