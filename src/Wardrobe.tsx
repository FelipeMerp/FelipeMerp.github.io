import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import type { Motion } from "./Figure";

export function Spectacles() {
  const rim = useMemo(() => {
    const points = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const f = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.72);
      points.push(
        new T.Vector3(f(Math.cos(a)) * 0.049, f(Math.sin(a)) * 0.033, 0),
      );
    }
    return new T.TubeGeometry(
      new T.CatmullRomCurve3(points, true),
      48,
      0.005,
      7,
      true,
    );
  }, []);
  return (
    <group position={[0, 0.169, 0]}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            geometry={rim}
            position={[0.061 * side, 0, 0.151]}
            rotation-y={0.34 * side}
          >
            <meshStandardMaterial color="#16242b" roughness={0.29} />
          </mesh>
          <mesh
            position={[0.123 * side, 0.006, 0.062]}
            rotation-y={-0.23 * side}
          >
            <boxGeometry args={[0.009, 0.012, 0.157]} />
            <meshStandardMaterial color="#1e2529" />
          </mesh>
          <mesh position={[side * 0.107, 0.006, 0.137]}>
            <boxGeometry args={[0.014, 0.011, 0.01]} />
            <meshStandardMaterial color="#c19954" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.006, 0.17]}>
        <boxGeometry args={[0.034, 0.009, 0.01]} />
        <meshStandardMaterial color="#20252c" />
      </mesh>
    </group>
  );
}
export function Mantle({
  motion,
  sitting,
}: {
  motion?: RefObject<Motion>;
  sitting: boolean;
}) {
  const fabric = useMemo(() => {
    const geo = new T.PlaneGeometry(1, 1, 24, 28),
      uv = geo.attributes.uv,
      colors = [];
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      const edge = Math.min(u, 1 - u);
      const col = new T.Color(
        edge < 0.03 || v < 0.023
          ? "#ffd295"
          : Math.abs(v - 0.24 * Math.abs(u - 0.5) - 0.1) < 0.021
            ? "#fb885e"
            : "#ac234d",
      );
      colors.push(...col.multiplyScalar(0.72 + 0.28 * v).toArray());
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    (geo.attributes.position as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
    return geo;
  }, []);
  const phase = useRef(0),
    flow = useRef(0),
    seat = useRef(0);
  useFrame((_, dt) => {
    const m = motion?.current;
    const speed = (flow.current = T.MathUtils.damp(
      flow.current,
      m?.fly ? 1 : (m?.move || 0) * 0.35,
      6,
      dt,
    ));
    const fold = (seat.current = T.MathUtils.damp(
      seat.current,
      sitting ? 1 : 0,
      12,
      dt,
    ));
    phase.current += dt * (2 + 5 * speed);
    const { position: p, uv } = fabric.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i) * 2 - 1,
        t = 1 - uv.getY(i);
      const wave = Math.sin(t * 7 - phase.current + u * 1.6);
      const fan = 0.192 + t * (0.148 + 0.09 * speed);
      const drop =
        t * (1.145 - 0.72 * fold - 0.17 * speed - 0.115 * Math.abs(u) ** 2);
      p.setXYZ(
        i,
        u * fan + 0.045 * speed * t * wave,
        0.513 - drop + 0.054 * t * speed * wave,
        -0.14 +
          0.06 * Math.exp(-t * 18) -
          0.064 * Math.sin(t * 2.7) -
          t * (0.09 + 0.51 * speed) * (1 - fold) +
          0.018 * Math.cos(14 * u + t * 4) +
          0.065 * wave * t * (0.3 + speed),
      );
    }
    p.needsUpdate = true;
    fabric.computeVertexNormals();
  });
  return (
    <mesh
      name="flight-mantle"
      geometry={fabric}
      castShadow
      frustumCulled={false}
    >
      <meshStandardMaterial side={T.DoubleSide} vertexColors roughness={0.76} />
    </mesh>
  );
}
