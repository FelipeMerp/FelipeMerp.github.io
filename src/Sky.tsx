import {useFauna} from "./Contact"
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as T from "three";
import { useGame } from "./store";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Bake soft density and self-shadowing once. Each bank uses two offset layers.
const cloudMaps = new Map<number, T.DataTexture>();
function vapour(seed: number) {
  const stored = cloudMaps.get(seed);
  if (stored) return stored;
  let k = seed + 47;
  const rand = () =>
    (k = (Math.imul(k, 1664525) + 1013904223) >>> 0) / 4294967296;
  const r = Float32Array.from({ length: 65536 }, rand);
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      a = x - i,
      b = y - j;
    const m = (j * 256 + i) & 65535;
    return (
      (r[m] * (1 - a) + r[(m + 1) & 65535] * a) * (1 - b) +
      (r[(m + 256) & 65535] * (1 - a) + r[(m + 257) & 65535] * a) * b
    );
  }
  const w = 384,
    h = 160,
    field = new Float32Array(w * h),
    pixel = new Uint8Array(w * h * 4);
  for (let i = 0; i < 36; i++) {
    const u = rand() * 2 - 1,
      rad = 12 + (1 - u * u) * rand() * 31,
      cx = w / 2 + u * 137,
      cy = 53 + (1 - u * u) * rand() * 39;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const d = 1 - (((x - cx) * 0.79) ** 2 + (y - cy) ** 2) / (rad * rad);
        if (d > 0) field[y * w + x] += d * d;
      }
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        n =
          noise(x / 24, y / 24) * 0.54 +
          noise(x / 8, y / 8) * 0.25 +
          noise(x / 3, y / 3) * 0.14 +
          rand() * 0.07;
      const j = Math.min(
        w * h - 1,
        Math.max(
          0,
          i +
            Math.round((n - 0.5) * 35) * w +
            Math.round((noise(x / 10, y / 10) - 0.5) * 15),
        ),
      );
      const a = field[j],
        gradient = (field[j + w * 4] || 0) - a;
      const l = T.MathUtils.clamp(
        0.56 + y * 0.003 + n * 0.16 - gradient * 0.23,
        0.47,
        1,
      );
      pixel.set(
        [
          l * 251,
          l * 252,
          Math.min(255, l * 224 + 36),
          Math.min(1, a * 2.8) * 241,
        ],
        4 * i,
      );
    }
  const map = new T.DataTexture(pixel, w, h);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  cloudMaps.set(seed, map);
  return map;
}
export function Cloud({
  p,
  s = 1,
}: {
  p: [number, number, number];
  s?: number;
}) {
  const ref = useRef<T.Group>(null),
    zone = useGame((a) => a.zone);
  const maps = useMemo(() => [vapour(p[1]), vapour(p[1] + 4)], [p[1]]);
  useFrame(({ clock }) => {
    ref.current!.position.x =
      p[0] + Math.sin(clock.elapsedTime * 0.027 + p[1]) * 3.6;
  });
  const tint =
    zone === "beginning"
      ? "#777fb4"
      : zone === "university"
        ? "#ffdab4"
        : zone === "bristol"
          ? "#ced6de"
          : "#fffdfa";
  return (
    <group position={p} ref={ref} scale={s * (zone === "bristol" ? 1.7 : 1)}>
      {maps.map((map, i) => (
        <sprite
          key={i}
          position={[i * 0.45, i * 0.27, i * 0.9]}
          scale={[8 - i * 2.1, 3.35 - i * 0.9, 1]}
          raycast={() => null}
        >
          <spriteMaterial
            map={map}
            transparent
            color={tint}
            opacity={i ? 0.79 : 0.94}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  );
}
function gull() {
  const parts: T.BufferGeometry[] = [];
  const add = (g: T.BufferGeometry, color: string) => {
    const o = g.index ? g.toNonIndexed() : g,
      colors = [];
    const c = new T.Color(color);
    for (let i = 0; i < o.attributes.position.count; i++)
      colors.push(c.r, c.g, c.b);
    o.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    o.deleteAttribute("uv");
    parts.push(o);
  };
  const oval = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    tone: string,
  ) =>
    add(new T.SphereGeometry(1, 10, 7).scale(a, b, c).translate(x, y, z), tone);
  oval(0, 0, 0, 0.088, 0.083, 0.234, "#e1e6e9");
  oval(0, 0.06, 0.182, 0.072, 0.076, 0.084, "#fff7e6");
  add(
    new T.ConeGeometry(0.029, 0.119, 6)
      .rotateX(Math.PI / 2)
      .translate(0, 0.046, 0.296),
    "#edae39",
  );
  for (const s of [-1, 1]) {
    oval(0.062 * s, 0.074, 0.21, 0.012, 0.013, 0.012, "#16202a");
    oval(s*.05,-.012,-.215,.034,.014,.11,"#bcccdc")
    const sections = [
      [0.032, 0, -0.116, 0.102],
      [0.225, 0.083, -0.104, 0.135],
      [0.41, 0.138, -0.111, 0.108],
      [0.55, 0.105, -0.162, 0.034],
      [0.69, 0.06, -0.216, -0.078],
      [0.788, 0.012, -0.24, -0.238],
    ];
    for (let j = 1; j < sections.length; j++) {
      const [a, b, c, d] = sections[j - 1],
        [x, y, z, t] = sections[j];
      const g = new T.BufferGeometry();
      g.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          [
            s * a,
            b,
            c,
            s * x,
            y,
            z,
            s * x,
            y,
            t,
            s * a,
            b,
            c,
            s * x,
            y,
            t,
            s * a,
            b,
            d,
          ],
          3,
        ),
      );
      g.computeVertexNormals();
      add(g, j >= 4 ? "#26394e" : j === 1 ? "#e6eced" : "#adbcc9");
    }
    oval(s * 0.033, -0.006, -0.221, 0.064, 0.021, 0.134, "#c7cfd5");
  }
  return mergeGeometries(parts);
}
const bird = gull();
export function Birds() {
  const pool=useFauna()
  const group = useRef<T.Group>(null);
  const time = useMemo(() => ({ value: 0 }), []);
  const material = useMemo(() => {
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.88,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.flight = time;
      shader.vertexShader =
        "uniform float flight;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
 #include <begin_vertex>
 float phase=modelMatrix[3].x*.76+modelMatrix[3].z*.18;
 float beat=sin(flight*6.4+phase)*smoothstep(-.4,.65,sin(flight*.89+phase));
 transformed.y+=smoothstep(.085,.81,abs(position.x))*(beat*.34+.04);
 `,
        );
    };
    return m;
  }, [time]);
  useFrame(({ clock }) => {
    const t = (time.value = clock.elapsedTime);
    pool.begin()
    group.current!.children.forEach((g, i) => {
      const a = i * 2.4 + t * (0.095 + i * 0.003),
        r = 18 + 3 * (i % 3);
      g.position.set(
        Math.cos(a) * r,
        11 + i * 0.55 + Math.sin(t * 0.66 + i) * 0.67,
        Math.sin(a) * r,
      );
      pool.place(g.position,.18)
      g.rotation.set(
        0.05 * Math.cos(t * 0.66 + i),
        -a,
        0.18 + 0.14 * Math.sin(t * 0.48 + i),
        "YXZ",
      );
    });
    pool.end()
  });
  return (
    <group ref={group}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh
          key={i}
          geometry={bird}
          material={material}
          scale={0.79 + i * 0.043}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
