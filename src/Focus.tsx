import {
  useEffect,
  useMemo,
  useRef,
  useState,
  createContext,
  useContext,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Html } from "@react-three/drei";
import { useRapier } from "@react-three/rapier";
import { Object3D, Vector3 } from "three";
import { useGame } from "./store";

type Test = (dx: number, dy: number, dz: number) => boolean;
type Sensor = {
  test?: Test;
  p: number[];
  radius: number;
  show: (v: boolean) => void;
  run: () => void;
};
function makeRegistry() {
  const sensors = new Set<Sensor>();
  let current: Sensor | undefined;
  const choose = (x: number, y: number, z: number) => {
    let best: Sensor | undefined,
      score = Infinity;
    for (const s of sensors) {
      const dx = x - s.p[0],
        dz = z - s.p[2],
        dy = y - s.p[1];
      const d = dx * dx + dz * dz;
      if (s.test && !s.test(dx, dy, dz)) continue;
      if (d > s.radius * s.radius || (!s.test && (dy > 3.1 || dy < -2)))
        continue;
      const value = d + (s === current ? -0.35 : 0);
      if (value < score) {
        score = value;
        best = s;
      }
    }
    if (best !== current) {
      current?.show(false);
      current = best;
      best?.show(true);
    }
  };
  return {
    choose,
    add(s: Sensor) {
      sensors.add(s);
      return () => {
        sensors.delete(s);
        if (current === s) current = undefined;
      };
    },
    press(e: KeyboardEvent) {
      if(!useGame.getState().started)return
      const g = useGame.getState();
      if (
        e.code !== "KeyE" ||
        e.repeat ||
        g.awardDetail || g.pause || g.challenge || g.settings || g.ending ||
        g.mapOpen ||
        g.quickCv ||
        g.skillsOpen ||
        g.cinematic ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
      )
        return;
      if(current||g.driving||g.seat)e.preventDefault()
      if(g.driving){window.dispatchEvent(new Event("leave-car"));return}
      if (g.seat) {
        useGame.setState({ seat: null });
        return;
      }
      current?.run();
    },
  };
}
const Context = createContext<ReturnType<typeof makeRegistry> | null>(null);
export function FocusProvider({ children }: { children: ReactNode }) {
  const registry = useMemo(makeRegistry, []);
  useEffect(() => {
    const held=(e:KeyboardEvent)=>{if(e.code==="KeyE"&&e.repeat&&useGame.getState().challenge)e.preventDefault()}
    window.addEventListener("keydown",held,true)
    window.addEventListener("keydown", registry.press);
    return () => {window.removeEventListener("keydown",held,true);window.removeEventListener("keydown", registry.press)};
  }, [registry]);
  return <Context.Provider value={registry}>{children}</Context.Provider>;
}
export const useFocus = () => useContext(Context)!;
// Check both target selection and E. Space and E can arrive in the same frame.
export function useGroundSensor(p:number[],radius:number,run:()=>void,test:Test){
  const flying=useGame(s=>s.flying)
  const near=useSensor(p,radius,()=>{if(!useGame.getState().flying)run()},
    (dx,dy,dz)=>!useGame.getState().flying&&test(dx,dy,dz))
  return near&&!flying
}
export function useSensor(
  p: number[],
  radius: number,
  run: () => void,
  test?: Test,
) {
  const reg = useFocus(),
    [near, show] = useState(false),
    entry = useRef({ p, radius, run, test, show });
  useEffect(() => {
    Object.assign(entry.current, { p, radius, run, test });
  });
  useEffect(() => reg.add(entry.current), [reg]);
  return near;
}
// Drei accepts an occlusion proxy. Use the physics broad phase instead of
// testing every triangle of the terrain, costumes and scenery per label.
export function Label(props: ComponentProps<typeof Html>) {
  const { world, rapier } = useRapier();
  const proxy = useMemo(() => {
    const o = new Object3D(),
      ray = new rapier.Ray(new Vector3(), new Vector3());
    o.raycast = (caster, hits) => {
      ray.origin = caster.ray.origin;
      ray.dir = caster.ray.direction;
      const h = world.castRay(
        ray,
        100,
        true,
        rapier.QueryFilterFlags.ONLY_FIXED,
      );
      if (h)
        hits.push({
          distance: h.timeOfImpact,
          point: caster.ray.at(h.timeOfImpact, new Vector3()),
          object: o,
        });
    };
    return [{ current: o }];
  }, [world, rapier]);
  return <Html {...props} occlude={proxy} />;
}
