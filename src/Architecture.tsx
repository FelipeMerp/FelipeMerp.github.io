import {useFootprint} from "./habitat"
import {useImpact} from "./Contact"
import {tr,useLanguage} from "./Language"
import { brick } from "./Surfaces";
import { useMemo } from "react";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Text } from "@react-three/drei";
type V = [number, number, number];
function facade(
  w: number,
  h: number,
  d: number,
  color: string,
  house: boolean,
  accent: string,
) {
  const trim: T.BufferGeometry[] = [];
  const masonry: T.BufferGeometry[] = [],
    glass: T.BufferGeometry[] = [];
  function box(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    tone: string,
    side = 0,
    isGlass = false,
    tilt = 0,
  ) {
    const g = new T.BoxGeometry(a, b, c)
      .rotateZ(tilt)
      .translate(x, y, z)
      .rotateY((side * Math.PI) / 2);
    const rgb = new T.Color(tone),
      colors = [];
    for (let i = 0; i < 24; i++) {
      const q = isGlass
        ? 0.47 + 0.65 * (g.attributes.position.getY(i) > y ? 1 : 0)
        : 1;
      colors.push(rgb.r * q, rgb.g * q, rgb.b * q);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    (isGlass ? glass : tone === color ? masonry : trim).push(g);
  }
  const stone = house ? "#ead9be" : "#d7d2bf",
    iron = "#273840",
    base = "#495254";
  box(0, h / 2, 0, w - 0.32, h, d - 0.32, color);
  // Split the front plinth around the threshold.
  box(0, 0.15, -0.13, w + 0.08, 0.3, d - 0.18, base);
  const flank = (w + 0.08 - 1.1) / 2;
  for (const s of [-1, 1])
    box(s * (0.55 + flank / 2), 0.15, d / 2 - 0.078, flank, 0.3, 0.236, base);
  const floors = h >= 4 ? 2 : 1,
    story = h / floors;
  for (let side = 0; side < 4; side++) {
    const width = side % 2 ? d : w,
      z = (side % 2 ? w : d) / 2;
    const bays = width > 10 ? 7 : width >= 7 ? 5 : 3,
      span = width / bays;
    for (let j = 0; j < floors; j++) {
      const y = j * story;
      for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * span,
          door = !side && !j && Math.abs(x) < 0.01;
        const a = door ? 1.06 : span * 0.59,
          b = door ? 1.86 : Math.min(1.48, story * 0.54),
          bottom = door ? 0.045 : y + story * 0.29;
        const piece = (
          dx: number,
          cy: number,
          dz: number,
          ww: number,
          hh: number,
          dd: number,
          c: string,
          pane = false,
        ) => box(x + dx, cy, z + dz, ww, hh, dd, c, side, pane);
        const gap = (span - a) / 2;
        for (const s of [-1, 1]) {
          piece(
            (s * (span - gap)) / 2,
            y + story / 2,
            -0.089,
            gap,
            story,
            0.18,
            color,
          );
          piece((s * a) / 2, bottom + b / 2, -0.044, 0.067, b, 0.19, stone);
        }
        if (!door)
          piece(0, (bottom + y) / 2, -0.09, a, bottom - y, 0.18, color);
        const ht = y + story - bottom - b;
        piece(0, y + story - ht / 2, -0.09, a, ht, 0.18, color);
        piece(
          0,
          bottom + b / 2,
          -0.123,
          a,
          b,
          0.055,
          door ? "#18333d" : house ? "#7395a1" : "#45778a",
          true,
        );
        piece(0, bottom + b, 0.012, a + 0.16, 0.088, 0.18, stone);
        piece(0, bottom, 0.026, a + 0.17, 0.085, 0.29, stone);
        piece(0, bottom + b * 0.68, -0.042, a, 0.045, 0.089, stone);
        if (door) {
          piece(
            0,
            0.38,
            -0.068,
            a - 0.068,
            0.6,
            0.065,
            house ? "#713e30" : iron,
          );
          for (const s of [-1, 1]) {
            piece(
              s * 0.218,
              0.38,
              -0.024,
              0.355,
              0.47,
              0.03,
              house ? "#98533d" : "#3f5962",
            );
            piece(s * 0.452, 0.981, -0.045, 0.074, 1.77, 0.116, iron);
          }
          piece(0, 0.695, -0.044, 0.93, 0.055, 0.116, iron);
          piece(0, 1.29, -0.06, 0.039, 1.17, 0.085, iron);
          piece(0.37, 0.945, -0.027, 0.091, 0.41, 0.035, iron);
          piece(0, 0.041, 0.15, a + 0.22, 0.076, 0.36, base);
          piece(0.37, 0.945, 0.032, 0.042, 0.32, 0.11, "#efb95f");
          piece(0, bottom + b + 0.1, 0.205, 1.36, 0.1, 0.56, iron);
        } else piece(0, bottom + b / 2, -0.046, 0.043, b, 0.09, stone);
      }
      if (j) box(0, y, z, width, 0.09, 0.13, stone, side);
    }
    for (const s of [-1, 1])
      box(
        s * (width / 2 - 0.078),
        h / 2,
        z + 0.01,
        0.155,
        h,
        0.11,
        stone,
        side,
      );
    box(0, h - 0.1, z, width + 0.08, 0.135, 0.17, stone, side);
  }
  if (house) {
    const shape = new T.Shape();
    shape.moveTo(-2.1, 0);
    shape.lineTo(2.1, 0);
    shape.lineTo(0, 1.12);
    shape.closePath();
    const g = new T.ExtrudeGeometry(shape, {
      depth: 4,
      bevelEnabled: false,
    }).translate(0, h, -2);
    const indexed = g.index
      ? g
      : g.setIndex(
          Array.from({ length: g.attributes.position.count }, (_, i) => i),
        );
    const rgb = new T.Color(color);
    indexed.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        Array.from({ length: g.attributes.position.count }, () =>
          rgb.toArray(),
        ).flat(),
        3,
      ),
    );
    masonry.push(indexed);
    for (const s of [-1, 1]) {
      const angle = -s * Math.atan(1.12 / 2.1);
      box(s * 1.09, h + 0.602, 0, 2.5, 0.161, 4.36, "#34414e", 0, false, angle);
      for (let j = 1; j <= 10; j++)
        box(
          s * j * 0.211,
          h + 1.285 - (j * 0.211 * 1.12) / 2.1,
          0,
          0.048,
          0.035,
          4.36,
          "#475461",
          0,
          false,
          angle,
        );
      box(s * 2.166, h - 0.028, 0, 0.067, 0.105, 4.4, iron);
    }
    box(0, h + 1.28, 0, 0.18, 0.13, 4.42, iron);
    box(1.19, h + 0.88, -0.73, 0.45, 1.31, 0.53, "#884936");
    box(1.19, h + 1.54, -0.73, 0.55, 0.105, 0.63, iron);
  } else {
    box(0, h + 0.075, 0, w + 0.4, 0.15, d + 0.4, iron);
    box(0, h + 0.23, 0, w + 0.29, 0.16, d + 0.29, accent);
    box(0, h + 0.345, 0, w + 0.44, 0.085, d + 0.44, stone);
    box(0, h + 0.41, 0, w + 0.08, 0.05, d + 0.08, base);
  }
  return [
    mergeGeometries(masonry),
    mergeGeometries(glass),
    mergeGeometries(trim),
  ];
}
export function Building({
  p, habitat=p,
  label = "",
  color = "#486c78",
  size = [4, 3, 4],
  house = false,
  accent = "#526673",
}: {
  p: V; habitat?: V;
  label?: string;
  color?: string;
  size?: V;
  house?: boolean;
  accent?: string;
}) {
  useLanguage();
  const {model,hit}=useImpact()
  const [w, h, d] = size;
  useFootprint(habitat[0],habitat[2],w,d)
  const [walls, windows, frames] = useMemo(
    () => facade(w, h, d, color, house, accent),
    [w, h, d, color, house, accent],
  );
  return (
    <group position={p}>
      <RigidBody onCollisionEnter={hit} userData={{building:true}} type="fixed" colliders={false} friction={0}>
        <CuboidCollider args={[w / 2, h / 2, d / 2]} position={[0, h / 2, 0]} />
        {house ? (
          <>
            {[-1, 1].map((s) => (
              <CuboidCollider
                key={s}
                args={[1.25, 0.081, 2.18]}
                position={[s * 1.09, h + 0.602, 0]}
                rotation={[0, 0, -s * Math.atan(1.12 / 2.1)]}
              />
            ))}
            <CuboidCollider
              args={[0.272, 0.68, 0.31]}
              position={[1.19, h + 0.91, -0.73]}
            />
          </>
        ) : (
          <CuboidCollider
            args={[w / 2 + 0.21, 0.2175, d / 2 + 0.21]}
            position={[0, h + 0.2175, 0]}
          />
        )}
      </RigidBody>
      <group ref={model}><mesh geometry={walls} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          onBeforeCompile={brick}
          roughness={0.82}
        />
      </mesh>
      <mesh geometry={frames} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.63} />
      </mesh>
      <mesh geometry={windows} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.19} metalness={0.21} />
      </mesh>
      </group>{label && (
        <Text
          font="/inter.woff"
          position={[0, h + 0.88, 0]}
          fontSize={Math.min(0.46, (w + 2) / (tr(label).length * 0.65))}
          color="#f4eee0"
          outlineWidth={0.032}
          outlineColor="#122531"
        >
          {tr(label)}
        </Text>
      )}
    </group>
  );
}
