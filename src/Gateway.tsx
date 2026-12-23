import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import { Sparkles } from "@react-three/drei";
import * as T from "three";

import {useGame} from "./store"
export function Gateway({ on }: { on: boolean }) {
  const ring = useRef<T.Group>(null),
    veil = useRef<T.ShaderMaterial>(null);
  const pane=useRef<T.Mesh>(null),center=useRef(new T.Vector3())
  useFrame(({ clock,camera }) => {
    if (!on) return;
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.21;
    if(veil.current&&pane.current){
      const z=pane.current.getWorldPosition(center.current).z
      const between=(camera.position.z-z)*(useGame.getState().playerPosition[2]-z)<0
      veil.current.uniforms.opacity.value=between?.22:1
      veil.current.uniforms.time.value=clock.elapsedTime
    }
  });
  const glow = on ? "#7affef" : "#b27b49";
  return (
    <group position={[0, 1.52, 0]}>
      <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12;
          return Math.sin(a) < -0.54 ? null : (
            <CuboidCollider
              key={i}
              position={[3.18 * Math.cos(a), 3.18 * Math.sin(a), 0]}
              rotation={[0, 0, a]}
              args={[0.29, 0.43, 0.32]}
            />
          );
        })}
        {[-1, 1].map((s) => (
          <CuboidCollider
            key={s}
            position={[s * 2.99, -1.15, 0]}
            args={[0.56, 0.37, 0.69]}
          />
        ))}
      </RigidBody>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 2.99, -1.15, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.62, 0.8, 0.76, 8]} />
            <meshStandardMaterial color="#354254" metalness={0.5} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.69, 0.71, 0.085, 8]} />
            <meshBasicMaterial color={glow} />
          </mesh>
        </group>
      ))}
      <mesh castShadow>
        <torusGeometry args={[3.2, 0.31, 12, 100]} />
        <meshStandardMaterial
          color="#36586a"
          roughness={0.35}
          metalness={0.48}
        />
      </mesh>
      {[2.9, 3.38, 3.54].map((r, i) => (
        <mesh key={r} position-z={i === 2 ? 0 : 0.28}>
          <torusGeometry args={[r, i === 0 ? 0.054 : 0.024, 8, 128]} />
          <meshBasicMaterial
            color={i === 1 ? "#ffbf6a" : glow}
            toneMapped={false}
          />
        </mesh>
      ))}
      <group ref={ring}>
        {Array.from({ length: 32 }, (_, i) => (
          <group key={i} rotation-z={(i * Math.PI) / 16}>
            <mesh position={[0, 3.16, 0]}>
              <boxGeometry args={[0.5, 0.4, 0.68]} />
              <meshStandardMaterial color="#192a40" metalness={0.42} />
            </mesh>
            {[-0.35, 0.35].map((side) => (
              <mesh
                key={side}
                position={[0, 3.16, side]}
                rotation-z={Math.PI / 4}
              >
                <boxGeometry
                  args={i % 4 ? [0.085, 0.085, 0.03] : [0.22, 0.22, 0.03]}
                />
                <meshBasicMaterial color={i % 4 ? glow : "#ffca80"} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {on && (
        <>
          <mesh ref={pane} renderOrder={3}>
            <circleGeometry args={[2.91, 120]} />
            <shaderMaterial
              ref={veil}
              side={T.DoubleSide}
              transparent depthWrite={false}
              uniforms={{ opacity:{value:1},time: { value: 0 } }}
              vertexShader="varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
              fragmentShader={`varying vec2 v;uniform float time;uniform float opacity;
 void main(){float r=length(v);float a=atan(v.y,v.x+.00001);
 float spiral=sin(5.*a-3.*time+15.*r+1.6*sin(time+3.*a+9.*r));
 float ripple=pow(.5+.5*cos(r*44.-time*3.+spiral*2.),5.);
 float f=pow(r,6.)+.24*ripple+.14*spiral;
 gl_FragColor=vec4(mix(vec3(.021,.052,.21)+.026*sin(12.*v.y+spiral+time),vec3(.17,1.,.82),clamp(f,0.,1.)),mix(opacity,1.,smoothstep(.72,1.,r)));
 #include <colorspace_fragment>
 }`}
            />
          </mesh>
          <Sparkles
            count={85}
            size={5}
            scale={[5.4, 5.3, 1.4]}
            speed={0.8}
            color="#95ffed"
          />
        </>
      )}
    </group>
  );
}
