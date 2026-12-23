import {tr,useLanguage} from "./Language"
import { useMemo } from "react";
import { RigidBody } from "@react-three/rapier";
import { Text } from "@react-three/drei";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
type Kind =
  | "degree"
  | "award"
  | "lecture"
  | "case"
  | "books"
  | "globe"
  | "class"
  | "cyber"
  | "tutor"
  | "terminal";
const ink = "#152936",
  brass = "#d5a252",
  ivory = "#fff1cd",
  wood = "#87482e",
  teal = "#286667",
  red = "#bf4942";
function model(kind: Kind, accent: string) {
  const parts: T.BufferGeometry[] = [];
  function put(
    shape: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape,
      c = new T.Color(color),
      rgb = [];
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    for (let i = 0; i < g.attributes.position.count; i++)
      rgb.push(c.r, c.g, c.b);
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    g.deleteAttribute("uv");
    parts.push(g);
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    r = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    put(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function tube(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: string,
    rx = 0,
    rz = 0,
  ) {
    put(new T.CylinderGeometry(r, r, h, 24), c, x, y, z, rx, 0, rz);
  }
  function egg(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) {
    put(new T.SphereGeometry(1, 18, 12).scale(w, h, d), c, x, y, z);
  }
  function book(x: number, y: number, z: number, w: number, c: string) {
    box(x, y, z, w, 0.135, w * 0.65, ivory);
    for (const s of [-1, 1])
      box(x, y + s * 0.076, z, w + 0.045, 0.024, w * 0.68, c);
    box(x, y, z + w * 0.33, w + 0.04, 0.169, 0.045, c, 0.02);
    for (const s of [-1, 1])
      box(x + s * w * 0.37, y, z + w * 0.356, 0.024, 0.15, 0.016, brass);
  }
  if (kind === "degree") {
    tube(0, 0.08, 0, 0.91, 0.16, ink);
    tube(0, 0.18, 0, 0.82, 0.055, accent);
    put(new T.CylinderGeometry(0.42, 0.64, 0.59, 12), teal, 0, 0.49, 0);
    tube(0, 0.82, 0, 0.79, 0.09, brass);
  }
  if (kind === "degree") {
    book(0, 0.956, 0, 1.44, red);
    book(-0.05, 1.14, 0, 1.26, teal);
    tube(0, 1.38, -0.08, 0.46, 0.32, ink);
    box(0, 1.575, -0.08, 1.23, 0.09, 1.23, ink, 0.028, 0, 0.54);
    tube(0, 1.63, -0.08, 0.067, 0.044, brass);
    box(0.401, 1.625, -0.08, 0.802, 0.023, 0.027, brass);
    tube(0.8, 1.44, -0.08, 0.019, 0.39, brass);
    put(
      new T.CylinderGeometry(0.032, 0.068, 0.206, 10),
      brass,
      0.8,
      1.18,
      -0.08,
    );
    tube(0.06, 1.328, 0.46, 0.103, 1.03, ivory, 0, Math.PI / 2);
    tube(0.06, 1.328, 0.46, 0.112, 0.12, red, 0, Math.PI / 2);
  }
  if (kind === "award") {
    for (const s of [-1, 1]) {
      box(s * 0.99, 0.28, 0, 0.142, 0.56, 0.14, wood);
      box(s * 0.99, 0.05, 0, 0.44, 0.1, 0.56, ink);
    }
    box(0, 1.29, 0, 2.95, 1.74, 0.19, wood, 0.06);
    box(0, 1.29, 0.1, 2.82, 1.59, 0.05, brass);
    box(0, 1.29, 0.134, 2.74, 1.51, 0.036, ivory);
    for (let j = 0; j < 3; j++)
      box(
        -0.15,
        0.975 - j * 0.092,
        0.156,
        1.24 - j * 0.17,
        0.018,
        0.01,
        "#967c58",
      );
    for (const s of [-1, 1])
      box(
        0.934 + 0.056 * s,
        0.76,
        0.17,
        0.109,
        0.31,
        0.025,
        red,
        0,
        0,
        0,
        s * 0.23,
      );
    tube(0.934, 0.947, 0.2, 0.17, 0.057, accent, Math.PI / 2);
    tube(0.934, 0.947, 0.239, 0.119, 0.047, brass, Math.PI / 2);
  }
  if (kind === "lecture") {
    box(0, 0.075, 0, 1.48, 0.15, 0.92, ink, 0.04);
    box(0, 0.7, 0, 1.13, 1.2, 0.69, wood, 0.036);
    for (let i = -5; i <= 5; i++)
      box(i * 0.093, 0.73, 0.356, 0.049, 1.1, 0.051, "#ae6944");
    box(0, 1.35, 0, 1.68, 0.125, 1.08, wood, 0.042, -0.16);
    box(0, 0.94, 0.399, 0.81, 0.41, 0.068, ink, 0.03);
    for (const s of [-1, 1])
      box(
        s * 0.272,
        1.495,
        0.07,
        0.55,
        0.09,
        0.63,
        ivory,
        0.024,
        -0.16,
        0,
        s * 0.09,
      );
    tube(0.55, 1.64, 0.282, 0.022, 0.44, ink, -0.31);
    egg(0.55, 1.855, 0.21, 0.057, 0.061, 0.092, ink);
  }
  if (kind === "case") {
    box(0, 0.695, 0, 1.58, 1.18, 0.59, "#a85932", 0.108);
    for (const s of [-1, 1]) {
      box(s * 0.48, 0.695, 0, 0.112, 1.19, 0.603, "#542f28", 0.036);
      box(s * 0.48, 0.89, 0.316, 0.145, 0.16, 0.058, brass, 0.024);
      box(s * 0.26, 1.364, 0, 0.079, 0.226, 0.103, brass);
      tube(s * 0.56, 0.093, 0, 0.088, 0.32, ink, Math.PI / 2);
    }
    box(0, 1.47, 0, 0.602, 0.103, 0.114, ink, 0.044);
    box(0, 0.69, 0.32, 0.61, 0.32, 0.038, ivory, 0.021);
  }
  if (kind === "books") {
    for (let j = 0; j < 5; j++)
      book(
        0.045 * (j % 2),
        0.09 + 0.18 * j,
        0,
        1.52 - 0.052 * j,
        [ink, red, teal, wood, accent][j],
      );
    for (const s of [-1, 1])
      box(
        s * 0.386,
        1.047,
        0,
        0.795,
        0.14,
        0.867,
        ivory,
        0.035,
        0,
        0,
        s * 0.21,
      );
    box(0.44, 0.968, 0.45, 0.104, 0.284, 0.042, red);
  }
  if (kind === "globe") {
    egg(0, 1.424, 0, 0.52, 0.52, 0.52, "#276884");
    for (let j = -2; j <= 2; j++)
      put(
        new T.TorusGeometry(
          Math.sqrt(0.521 ** 2 - (j * 0.16) ** 2),
          0.006,
          5,
          32,
        ),
        ivory,
        0,
        1.424 + j * 0.16,
        0,
        Math.PI / 2,
      );
    for (let j = 0; j < 6; j++)
      put(
        new T.TorusGeometry(0.521, 0.006, 5, 36),
        ivory,
        0,
        1.424,
        0,
        0,
        (j * Math.PI) / 6,
      );
    put(new T.TorusGeometry(0.604, 0.032, 8, 36), accent, 0, 1.424, 0, 0, 0.26);
    for (const [x, y, a, b] of [
      [-0.25, 0.22, 0.18, 0.13],
      [-0.15, -0.13, 0.098, 0.181],
      [0.189, 0.137, 0.214, 0.121],
      [0.108, -0.07, 0.116, 0.156],
      [0.31, -0.23, 0.084, 0.05],
    ])
      egg(
        x,
        1.424 + y,
        Math.sqrt(0.49 ** 2 - x * x - y * y),
        a,
        b,
        0.092,
        "#9cc078",
      );
  }
  if (["class", "cyber", "tutor", "terminal"].includes(kind)) {
    const kiosk = kind === "terminal";
    if (kiosk) {
      box(0, 0.1, 0, 1.3, 0.2, 0.87, ink, 0.07);
      box(0, 0.68, -0.1, 0.78, 1.12, 0.52, teal, 0.052);
    } else {
      for (const s of [-1, 1]) {
        box(1.05 * s, 0.426, 0, 0.142, 0.854, 0.86, ink, 0.025);
        box(1.05 * s, 0.05, 0, 0.31, 0.1, 1.15, ink);
      }
      box(0, 0.58, -0.34, 2.1, 0.526, 0.1, teal);
      book(-0.88, 1.036, 0.1, 0.56, red);
      book(-0.85, 1.214, 0.1, 0.5, accent);
    }
    box(
      0,
      0.897,
      0,
      kiosk ? 1.38 : 2.68,
      0.117,
      1.23,
      kiosk ? ink : wood,
      0.028,
    );
    box(0, 1.14, -0.27, 0.23, 0.42, 0.144, ink);
    box(0, 1.5, -0.177, 1.36, 0.887, 0.148, ink, 0.065);
    box(0, 1.5, -0.094, 1.231, 0.737, 0.027, "#11212c");
    box(0, 1.003, 0.285, 1.021, 0.078, 0.367, "#394e5a", 0.023);
    for (let i = -5; i <= 5; i++)
      for (let j = 0; j < 3; j++)
        box(i * 0.084, 1.046, 0.18 + j * 0.09, 0.071, 0.016, 0.069, "#9eb1b9");
    if (kind === "cyber") {
      put(new T.TorusGeometry(0.134, 0.035, 8, 24), accent, 0, 1.57, -0.06);
      box(0, 1.423, -0.041, 0.41, 0.258, 0.062, accent, 0.035);
      tube(0, 1.43, 0.004, 0.046, 0.023, ink, Math.PI / 2);
    }
  }
  return mergeGeometries(parts);
}
export function Exhibit({
  kind,
  active = true,
  title = "",
}: {
  kind: Kind;
  active?: boolean;
  title?: string;
}) {
  useLanguage();
  const accent = active ? "#e4b65b" : "#819495";
  const g = useMemo(() => model(kind, accent), [kind, accent]);
  const label =
    kind === "terminal"
      ? (
          { DATA: "SQL", PROGRAMMING: "{ C# }", WEB: "</>" } as Record<
            string,
            string
          >
        )[title]
      : (
          {
            class: "A B C",
            tutor: "</>",
            award: "ENGLISH   ·   B2",
            lecture: "ITEC",
            case: "BRS",
          } as Record<string, string>
        )[kind];
  
  return (
    <group>
      <RigidBody userData={{roadBlock:true}} type="fixed" colliders="trimesh" friction={0}>
        <mesh geometry={g} receiveShadow castShadow>
          <meshStandardMaterial vertexColors roughness={0.63} />
        </mesh>
      </RigidBody>
      {label && (
        <Text
          font="/inter.woff"
          position={
            kind === "award"
              ? [0, 1.436, 0.161]
              : kind === "lecture"
                ? [0, 0.943, 0.439]
                : kind === "case"
                  ? [0, 0.69, 0.346]
                  : [0, 1.5, -0.065]
          }
          fontSize={kind === "lecture" || kind === "case" ? 0.162 : 0.235}
          color={kind === "award" || kind === "case" ? ink : "#86ebca"}
        >
          {tr(label)}
        </Text>
      )}
    </group>
  );
}
