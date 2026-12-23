import {tr,useLanguage} from "./Language"
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import { BallCollider, RigidBody } from "@react-three/rapier";
import * as T from "three";
import { useGame } from "./store";
import { finish } from "./Surfaces";

export function Boulder({ seed }: { seed: number }) {
  const geo = useMemo(() => {
    const g = new T.IcosahedronGeometry(1, 10),
      p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const f =
        1 +
        0.09 * Math.sin(x * 5 + z * 2 + seed) * Math.cos(6 * y) +
        0.035 * Math.sin(z * 12 + x * 9 + y * 7);
      const h = Math.min(y * f, 0.79 + 0.13 * x - 0.09 * z);
      p.setXYZ(i, 1.8 * x * f, h, 1.36 * z * f);
      const vein = Math.sin(h * 21 + x * 6 + Math.cos(5 * z));
      const col = new T.Color("#495360")
        .lerp(new T.Color("#9e9a86"), 0.5 + 0.22 * vein + 0.21 * h)
        .lerp(
          new T.Color("#576b39"),
          T.MathUtils.smoothstep(y + 0.17 * vein, 0.48, 1),
        );
      c.push(...col.toArray());
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, [seed]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial
        vertexColors
        roughness={0.96}
        onBeforeCompile={finish}
      />
    </mesh>
  );
}
export function HiddenPlanet() {
  useLanguage();
  const ref = useRef<T.Group>(null),
    orb = useRef<T.Mesh>(null);
  const visible = useGame(
    (s) =>
      s.playerPosition[1] > 20 &&
      s.wearSuit && s.unlocked.includes("BRISTOL: Telephone box") &&
      !s.cinematic,
  );
  useFrame(({ clock, camera }) => {
    if (orb.current && ref.current) {
      orb.current.rotation.y = 0.055 * clock.elapsedTime;
      ref.current.quaternion.copy(camera.quaternion);
    }
  });
  const geo = useMemo(() => {
    const g = new T.SphereGeometry(6, 84, 54),
      p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const f =
        Math.sin(x * 0.98 + Math.sin(z * 1.6) + y) +
        Math.sin(z * 0.82 + y * 0.95) +
        0.28 * Math.cos(4 * x - 2 * y + Math.sin(z * 4));
      const col = new T.Color("#08265a")
        .lerp(new T.Color("#087992"), T.MathUtils.smoothstep(f, -2, 0))
        .lerp(new T.Color("#49e0ac"), T.MathUtils.smoothstep(f, 0.05, 0.22))
        .lerp(new T.Color("#174849"), T.MathUtils.smoothstep(f, 0.25, 1.7))
        .lerp(
          new T.Color("#e3fff4"),
          T.MathUtils.smoothstep(Math.abs(y) + f * 0.35, 4.6, 5.9),
        );
      c.push(...col.toArray());
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    return g;
  }, []);
  if (!visible) return null;
  return (
    <group position={[0, 40, -24]}>
      <RigidBody type="fixed" colliders={false}>
        <BallCollider args={[6]} />
      </RigidBody>
      <mesh ref={orb} geometry={geo}>
        <meshStandardMaterial
          vertexColors
          roughness={0.61}
          emissive="#083344"
        />
      </mesh>
      <group rotation={[1.3, -0.24, 0.31]}>
        {[7.25, 7.62, 8.2].map((r, i) => (
          <mesh key={r}>
            <ringGeometry args={[r, r + (i === 1 ? 0.44 : 0.09), 120]} />
            <meshBasicMaterial
              side={T.DoubleSide}
              transparent
              opacity={0.55}
              color="#92fdd6"
            />
          </mesh>
        ))}
      </group>
      <group ref={ref}>
        <mesh>
          <ringGeometry args={[5.98, 6.09, 128]} />
          <meshBasicMaterial color="#a6ffed" />
        </mesh>
      </group>
      <Billboard>
        <Text
          font="/inter.woff"
          position={[0, 0, 6.12]}
          letterSpacing={0.15}
          fontSize={1.04}
          outlineWidth={0.046}
          outlineColor="#081d32"
          color="#f0fffa"
        >{tr("Krypton")}</Text>
      </Billboard>
    </group>
  );
}
