import {axis} from './touch'
import {driveStep,suspension,steer,traction} from './drive'
import {useFootprint,sidestep,outdoors} from "./habitat"
import {ascent,swimPitch} from './swim'
import {observer} from './Contact'
import {draw} from "./challenges"
import {tr,useLanguage} from "./Language"
import {Aircraft,Lamp,Forest,Booth} from "./Models"
import {Suspense as Asset} from "react"
import {Mustang,Earth,parking,CarColliders,attitude} from "./Vehicles"
import {Wildlife} from "./Wildlife"
import {coast} from "./coast"
import {Reef} from "./Reef"
import {whaleQuiz} from "./challenges"
import { activities, launch } from "./Arcade";
import type { Zone } from "./store";
import { Boulder, HiddenPlanet } from "./Highlands";
import {
  wiring,
  labs,
  bristol as trip,
  phone,
  offices,
  lessons,
  type Task,
} from "./challenges";
import { Gateway } from "./Gateway";
import {nav} from "./Release"
function play(task: Task, award: string, review?: () => void) {
  const g = useGame.getState();
  useGame.setState({
    dialogue: null,
    challenge: {
      ...draw(task),
      ...(task===phone&&g.unlocked.includes(award)?{note:"Challenge complete. You can play again at any time."}:{}),
      complete: () => {
        g.unlock(award);
        review?.();
      },
    },
  });
}
function usePrompt(near: boolean, label: string) {
  useEffect(() => {
    if (!near) return;
    useGame.setState({ prompt: label });
    return () => {
      if (useGame.getState().prompt === label)
        useGame.setState({ prompt: null });
    };
  }, [near, label]);
}
import { Garden, FlowerBed } from "./Garden";
import { finish } from "./Surfaces";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Exhibit } from "./Exhibits";
import { Cloud, Birds } from "./Sky";
import { FocusProvider, Label, useFocus, useSensor, useGroundSensor } from "./Focus";
import { useRapier, useBeforePhysicsStep } from "@react-three/rapier";
import { Hill, Road } from "./Surfaces";
import { Figure, type Motion } from "./Figure";
import { Building } from "./Architecture";
import { Atmosphere, Landscape, sea } from "./Landscape";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Html,
  useKeyboardControls,
  Sparkles,
  Text,
  ContactShadows,
} from "@react-three/drei";
import {
  BallCollider,
  CapsuleCollider,
  CuboidCollider,
  CylinderCollider,
  RigidBody,
  RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { useGame } from "./store";

const C = {
  green: "#67ffc2",
  road: "#343f43",
  grass: "#5d9162",
  dark: "#14252a",
};
function Sign({
  p,
  title,
  sub,
}: {
  p: [number, number, number];
  title: string;
  sub: string;
}) {
  useLanguage();
  return (
    <group position={p}>
      <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
        <CuboidCollider args={[1.58, 1.28, 0.2]} position={[0, 1.3, 0]} />
      </RigidBody>
      <mesh position={[0, 1.03, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.105, 2.06, 14]} />
        <meshStandardMaterial color="#4b3325" roughness={0.86} />
      </mesh>
      <mesh position={[0, 2, 0]} castShadow>
        <boxGeometry args={[3.08, 1.02, 0.18]} />
        <meshStandardMaterial color="#dccb9e" roughness={0.74} />
      </mesh>
      <mesh position={[0, 2, 0.105]}>
        <boxGeometry args={[2.88, 0.82, 0.025]} />
        <meshStandardMaterial color="#eadbb1" roughness={0.68} />
      </mesh>
      <Text
        font="/inter.woff"
        position={[0, 2.16, 0.13]}
        fontSize={Math.min(.25,4.35/tr(title).length)}
        color="#263238"
        anchorX="center"
        anchorY="middle"
        maxWidth={2.8}
        whiteSpace="nowrap"
      >
        {tr(title)}
      </Text>
      <Text
        font="/inter.woff"
        position={[0, 1.84, 0.132]}
        fontSize={0.13}
        color="#3e4547"
        anchorX="center"
        anchorY="middle"
        maxWidth={2.7}
      >
        {tr(sub)}
      </Text>
    </group>
  );
}

function BeginningRoadLights() {
  const on = useGame((s) => s.powerOn);
  return (
    <>
      {[-12, 0, 12].map((z, i) => (
        <pointLight
          key={i}
          position={[i === 1 ? 0 : i === 0 ? -3.7 : 3.7, 4.1, z]}
          intensity={on ? 28 : 0}
          distance={16}
          decay={2}
          color="#ffd27a"
        />
      ))}
    </>
  );
}

function Interactable({
  position,
  label,
  range = 4.25,
  onInteract,
  children,
  solid = true,
  collider = [1.18, 1.35, 1.18],
  colliderY = 1.35,
}: InteractableProps) {
  useLanguage();
  const near = useSensor(position, range, () => {
    if (!label.startsWith("LOCKED")) onInteract();
  });
  usePrompt(near, label);
  return (
    <group position={position}>
      {solid && (
        <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
          <CuboidCollider
            args={collider}
            position={[0, colliderY, 0]}
            friction={0.2}
          />
        </RigidBody>
      )}
      {tr(children)}
    </group>
  );
}
function Generator() {
  const on = useGame((s) => s.powerOn),
    talk = useGame((s) => s.setDialogue);
  return (
    <Interactable
      position={[-7, 0, 1]}
      solid={false}
      label={on ? "REPLAY · RESTORE POWER" : "RESTORE POWER"}
      onInteract={() =>
        play(wiring, "FIRST SPARK", () =>
          talk({
            speaker: "Felipe's Archipelago",
            lines: [
              "My professional story started around electrical systems, maintenance and security installations.",
            ],
          }),
        )
      }
    >
      <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
        <CuboidCollider args={[1.25, 1, 0.9]} position={[0, 1, 0]} />
      </RigidBody>
      <group>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[1.253, 0.51 + i * 0.171, 0]}>
            <boxGeometry args={[0.044, 0.098, 1.28]} />
            <meshStandardMaterial color="#242d30" />
          </mesh>
        ))}
        {[0.12, 1.88].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <boxGeometry args={[2.62, 0.16, 1.92]} />
            <meshStandardMaterial color="#34414a" metalness={0.36} />
          </mesh>
        ))}
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[2.5, 2, 1.8]} />
          <meshStandardMaterial
            color={on ? "#c98b24" : "#a84e35"}
            metalness={0.28}
            roughness={0.48}
            emissive={on ? "#382100" : "#000"}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh position={[0, 1, 0.94]} castShadow>
          <boxGeometry args={[1.7, 1.05, 0.1]} />
          <meshStandardMaterial
            color="#172329"
            metalness={0.45}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[-0.48, 1.2, 1.01]}>
          <cylinderGeometry args={[0.14, 0.14, 0.08, 18]} />
          <meshStandardMaterial
            color={on ? "#64f5a7" : "#7d3838"}
            emissive={on ? "#1f7a50" : "#260000"}
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[0.12, 1.2, 1.01]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 18]} />
          <meshStandardMaterial color="#e2bd51" metalness={0.4} />
        </mesh>
        <mesh position={[0.52, 1.2, 1.01]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 18]} />
          <meshStandardMaterial color="#d7d9d7" metalness={0.6} />
        </mesh>
        {[-0.72, -0.24, 0.24, 0.72].map((x) => (
          <mesh key={x} position={[x, 0.62, 1.01]}>
            <boxGeometry args={[0.28, 0.42, 0.08]} />
            <meshStandardMaterial color="#303d42" metalness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 2.08, 0]} castShadow>
          <boxGeometry args={[2.62, 0.12, 1.92]} />
          <meshStandardMaterial
            color="#39474b"
            metalness={0.58}
            roughness={0.28}
          />
        </mesh>
      </group>
    </Interactable>
  );
}

const pedestrians=new Set<(x:number,y:number,z:number,yaw:number)=>void>()
const reserved=new Set<[number,number,number]>()
function NPC({
  position,
  name,
  lines,
}: {
  position: [number, number, number];
  name: string;
  lines: string[];
}) {
  const talk = useGame((s) => s.setDialogue);
  const id = [
    "",
    "PROFESSOR",
    "DEV GUIDE",
    "LOCAL DEV",
    "ENGLISH TEACHER",
    "Student Don Pepito",
    "Student Don José",
    "Student Grandma",
  ].indexOf(name);
  const {world,rapier}=useRapier()
  const [hx,hy,hz]=position
  const [spot,setSpot]=useState(position)
  useEffect(()=>{
    let here:[number,number,number]=[hx,hy,hz]
    reserved.add(here)
    const shape=new rapier.Cuboid(.49,.9,.49)
    const clear=(x:number,z:number)=>{
      for(const other of reserved)if(other!==here&&Math.hypot(other[0]-x,other[2]-z)<1.5)return false
      return world.intersectionWithShape({x,y:1.13,z},{x:0,y:0,z:0,w:1},shape)==null
    }
    const relocate=(target:[number,number,number])=>{
      reserved.delete(here);here=target;reserved.add(here);setSpot(here)
    }
    const avoid=(cx:number,cy:number,cz:number,yaw:number)=>{
      const dx=here[0]-cx,dz=here[2]-cz
      if(Math.abs(cy-hy)>2.3)return
      if(Math.hypot(dx,dz)<4.2&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<2.1){
        const safe=sidestep(here[0],here[2],cx,cz,yaw,clear)
        if(safe)relocate(safe)
      }else if((here[0]!==hx||here[2]!==hz)&&Math.hypot(cx-hx,cz-hz)>9&&outdoors(hx,hz)&&clear(hx,hz)){
        relocate([hx,hy,hz])
      }
    }
    pedestrians.add(avoid)
    return ()=>{pedestrians.delete(avoid);reserved.delete(here)}
  },[world,rapier,hx,hy,hz])
  return (
    <Interactable
      key={spot.join(',')}
      position={spot}
      collider={[0.33, 1, 0.23]}
      colliderY={1}
      label={`TALK · ${name}`}
      range={1.85}
      onInteract={() => {
        if(name==="PROFESSOR")useGame.getState().unlock("Java / Python")
        if(name==="DEV GUIDE")useGame.getState().unlock("REST / Microservices")
        talk({ speaker:name,lines })
      }}
    >
      <Figure id={Math.max(1, id)} />
    </Interactable>
  );
}
function SkillTerminal({
  position,
  title,
  skills,
}: {
  position: [number, number, number];
  title: string;
  skills: string[];
}) {
  useLanguage();
  const talk = useGame((s) => s.setDialogue);
  return (
    <Interactable
      position={position}
      solid={false}
      label={title + " · OPEN TERMINAL"}
      onInteract={() => {
        play(labs[title], `SKILL: ${title}`, () =>
          talk({
            speaker: `SKILL TREE / ${title}`,
            lines: [skills.join("  ·  "), "Skill node synchronized."],
          }),
        );
      }}
    >
      <Exhibit kind="terminal" title={title} />
      <Label occlude zIndexRange={[5, 0]} position={[0, 2.35, 0]} center>
        <div className="terminal-label">{tr(title)}</div>
      </Label>
    </Interactable>
  );
}
type Gate = {
  p: [number, number, number];
  to: Zone;
  scale: number;
  on: boolean;
};
function gates(g: ReturnType<typeof useGame.getState>): Gate[] {
  const back: Partial<Record<Zone, Zone>> = {
    university: "beginning",
    "developer-city": "university",

    academy: "bristol",
  };
  const result: Gate[] = [];
  const to = back[g.zone];
  if (to) result.push({ p: [0, 0.101, 31], scale: 0.68, to, on: true });
  if (g.zone === "beginning")
    result.push({ p: [0, 0, -24], scale: 1, to: "university", on: g.powerOn });
  if (g.zone === "university" && g.unlocked.includes("HELLO, ENGINEER"))
    result.push({
      p: [4.35, 0, -12.6],
      scale: 0.61,
      to: "developer-city",
      on: true,
    });
  if (g.zone === "bristol" && g.unlocked.includes("ENGLISH MODE ACTIVATED"))
    result.push({ p: [4.35, 0, -12.6], scale: 0.61, to: "academy", on: true });
  return result;
}
function Crossing({ gate }: { gate: Gate }) {
  const portal=useRef<THREE.Group>(null)
  const near = useSensor(gate.p, 3.8, () => {},(_,dy)=>dy>=-2&&dy<=3.1);
  usePrompt(
    near,
    gate.on
      ? "WALK THROUGH · FIND OUT WHERE IT LEADS"
      : "LOCKED · RESTORE POWER",
  );
  return (
    <group ref={portal} position={gate.p} scale={gate.scale}>
      <Gateway on={gate.on} />
    </group>
  );
}
function Activity({
  id,
  at,
  r = 2.3,
}: {
  id: number;
  at: [number, number, number];
  r?: number;
}) {
  const near = useSensor(
    at,
    r,
    () => launch(id),
    (_, y) => y > -2 && y < 1.6,
  );
  usePrompt(near, activities[id][0].toUpperCase());
  return null;
}
function Seat({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  const seat = useGame((s) => s.seat);
  const near = useGroundSensor(
    [x, 0, z],
    1.85,
    () => useGame.setState({ seat: { x, z, yaw } }),
    (dx, y, dz) =>
      Math.abs(y) < 0.21 &&
      dx * Math.sin(yaw) + dz * Math.cos(yaw) < -0.43 &&
      Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < 1.03,
  );
  usePrompt(near, seat ? "STAND UP" : "SIT DOWN");
  return null;
}
function Beginning() {
  useLanguage();
  const on = useGame((s) => s.powerOn);
  return (
    <>
      <BeginningRoadLights />
      <Generator />

      <Activity id={0} at={[-11, 0, -14.5]} />
      <Building p={[-11, 0, -17]} label="ELECTRICAL WORKSHOP" color="#75533f" />
      <Sign p={[6.3, 0, 6]} title="CAREER ROAD" sub="Follow the yellow line" />
      <Sign
        p={[-6.3, 0, -5]}
        title="THE BEGINNING"
        sub="2017 · Electricity & systems"
      />
      {[-16, -8, 0, 8, 16].map((z, i) => (
        <Lamp key={i} x={2.2*Math.sin((28-z)*.12)-4.45} z={z} />
      ))}
      {[-16, -8, 0, 8, 16].map((z, i) => (
        <Lamp key={"r" + i} x={2.2*Math.sin((28-z)*.12)+4.45} z={z} />
      ))}
      <Label occlude zIndexRange={[5, 0]} position={[0, 6, -18]} center>
        <div className="chapter">{tr("⚡ CHAPTER 01")}<br />
          <b>{tr("THE BEGINNING")}</b>
          <small>{tr(on ? "POWER ONLINE" : "POWER OFFLINE")}</small>
        </div>
      </Label>
    </>
  );
}
function University() {
  useLanguage();
  const setZone = useGame((s) => s.setZone),
    talk = useGame((s) => s.setDialogue),
    unlock = useGame((s) => s.unlock),
    unlocked = useGame((s) => s.unlocked);

  return (
    <>
      <Activity id={3} at={[0, 0, -14]} />
      <Building
        p={[0, 0, -17]}
        label="UNIVERSITY OF CÓRDOBA"
        color="#7a6248"
        size={[11, 5, 5]}
      />
      <Activity id={1} at={[-10, 0, -5.5]} />
      <Building p={[-10, 0, -8]} label="ALGORITHMS LAB" color="#3f6170" />
      <Activity id={2} at={[10, 0, -5.5]} />
      <Building p={[10, 0, -8]} label="DATABASE LAB" color="#4b6b61" />
      <Sign
        p={[0, 0, 7]}
        title="COMPUTER ENGINEERING"
        sub="2017 — 2021 · Computer Science"
      />
      <SkillTerminal
        position={[-9, 0, 2]}
        title="PROGRAMMING"
        skills={["C#", "Java", "Python", "Clean Code"]}
      />
      <SkillTerminal
        position={[0, 0, 2]}
        title="WEB"
        skills={["HTML", "CSS", "JavaScript", "AJAX"]}
      />
      <SkillTerminal
        position={[9, 0, 2]}
        title="DATA"
        skills={["SQL", "T-SQL", "Entity Framework", "MySQL"]}
      />
      <NPC
        position={[-6, 0, -13]}
        name="PROFESSOR"
        lines={[
          "Try the same algorithm in Java and Python. What changes?",
          "Explore the terminals to synchronize Felipe’s foundations.",
        ]}
      />
      <Interactable
        solid={false}
        position={[0, 0, -12]}
        label={
          unlocked.filter((a) => a.startsWith("SKILL: ")).length === 3
            ? "GRADUATE"
            : "LOCKED · SOLVE ALL 3 TERMINALS"
        }
        onInteract={() => {
          unlock("HELLO, ENGINEER");
          talk({
            speaker: "SYSTEM",
            lines: [
              "Degree completed: Computer Engineering · Computer Science specialization.",
              "Developer City unlocked. Enter through the career portal.",
            ],
          });
        }}
      >
        <Exhibit kind="degree" />
      </Interactable>

      <Label occlude zIndexRange={[5, 0]} position={[0, 8.95, -17]} center>
        <div className="chapter">{tr("🎓 CHAPTER 02")}<br />
          <b>{tr("UNIVERSITY")}</b>
          <small>{tr("BUILD THE FOUNDATIONS")}</small>
        </div>
      </Label>
    </>
  );
}
function CareerStop({
  position,
  step,
  company,
  role,
  years,
  tech,
}: {
  position: [number, number, number];
  step: number;
  company: string;
  role: string;
  years: string;
  tech: string[];
}) {
  useLanguage();
  const award = `CAREER: ${company}`,
    done = useGame((s) => s.unlocked.includes(award));
  return (
    <Interactable
      position={position}
      solid={false}
      range={7.8}
      label={`EXPLORE ${company.toUpperCase()}`}
      onInteract={() =>
        play(offices[step - 1], award, () =>
          useGame.getState().setDialogue({
            speaker: company.toUpperCase(),
            lines: [role + " · " + years, tech.join(" · ")],
          }),
        )
      }
    >
      <Building
        p={[0, 0, 0]}
        habitat={position} size={[5, 3.6, 4]}
        color={"#416370"}
        accent={done ? "#50b29a" : "#d18a42"}
      />

      <Label occlude zIndexRange={[5, 0]} position={[0, 4.72, 0]} center>
        <div className="world-label">
          {tr(done ? "OK · " : "")}
          {tr(company)}
          <small style={{ display: "block", opacity: 0.65 }}>{tr(years)}</small>
        </div>
      </Label>
    </Interactable>
  );
}
function DevInterior() {
  useFootprint(19,0,8,6)
  useLanguage();
  return (
    <group position={[19, 0, 0]}>
      <RigidBody userData={{building:true}} type="fixed" colliders={false}>
        <CuboidCollider args={[4, 0.1, 3]} position={[0, 0.08, 0]} />
        <CuboidCollider args={[4, 2.2, 0.12]} position={[0, 2.2, -3]} />
        <CuboidCollider args={[0.12, 2.2, 3]} position={[-4, 2.2, 0]} />
      </RigidBody>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[8, 0.16, 6]} />
        <meshStandardMaterial color="#c8bfa9" />
      </mesh>
      <mesh position={[0, 2.2, -3]} castShadow>
        <boxGeometry args={[8, 4.4, 0.2]} />
        <meshStandardMaterial color="#e2ded2" />
      </mesh>
      <mesh position={[-4, 2.2, 0]} castShadow>
        <boxGeometry args={[0.2, 4.4, 6]} />
        <meshStandardMaterial color="#d6d0c3" />
      </mesh>
      {[-2, 0, 2].map((x, i) => (
        <group key={i} position={[x, 0.8, 0]}>
          <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
            <CuboidCollider args={[0.75, 0.38, 0.5]} position={[0, -0.32, 0]} />
            <CuboidCollider
              args={[0.58, 0.42, 0.12]}
              position={[0, 0.65, -0.25]}
            />
          </RigidBody>
          {[-0.62, 0.62].map((dx) => (
            <mesh key={dx} position={[dx, -0.35, 0]} castShadow>
              <boxGeometry args={[0.075, 0.59, 0.84]} />
              <meshStandardMaterial color="#273442" metalness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.18, -0.25]}>
            <boxGeometry args={[0.11, 0.25, 0.085]} />
            <meshStandardMaterial color="#283343" />
          </mesh>
          <mesh position={[0, 0.08, -0.24]}>
            <boxGeometry args={[0.43, 0.04, 0.26]} />
            <meshStandardMaterial color="#304758" />
          </mesh>
          <mesh position={[0, 0.082, 0.23]}>
            <boxGeometry args={[0.65, 0.044, 0.21]} />
            <meshStandardMaterial color="#272e34" />
          </mesh>
          {[0.8, 0.72, 0.64, 0.56, 0.48].map((y, j) => (
            <mesh key={j} position={[-0.19 + 0.04 * j, y, -0.204]}>
              <boxGeometry args={[0.45 - 0.05 * j, 0.02, 0.012]} />
              <meshBasicMaterial color={j % 2 ? "#78d8c5" : "#e6b278"} />
            </mesh>
          ))}
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.12, 1]} />
            <meshStandardMaterial color="#765a45" />
          </mesh>
          <mesh position={[0, 0.65, -0.25]}>
            <boxGeometry args={[1.1, 0.75, 0.08]} />
            <meshStandardMaterial color="#16292f" emissive="#0b3940" />
          </mesh>
        </group>
      ))}
      <Text
        font="/inter.woff"
        position={[0, 3.4, -2.88]}
        fontSize={0.35}
        color="#e9f6f4"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.025}
        outlineColor="#14252a"
      >{tr("DEV STUDIO · WALK-IN INTERIOR")}</Text>
    </group>
  );
}
function DeveloperCity() {
  useLanguage();
  const setZone = useGame((s) => s.setZone),
    travel = useGame((s) => s.travelTo),
    career = useGame((s) => s.careerStep),
    talk = useGame((s) => s.setDialogue),
    unlock = useGame((s) => s.unlock);
  const stops = [
    {
      p: [-10, 0, 9] as [number, number, number],
      company: "CTI",
      role: "Software internship",
      years: "2021",
      tech: [".NET", "Visual Basic", "HTML5", "JavaScript", "SQL Server"],
    },
    {
      p: [10, 0, 3] as [number, number, number],
      company: "SPAI innova",
      role: "Java Developer",
      years: "2021",
      tech: ["Java EE", "EKON KARAT"],
    },
    {
      p: [-10, 0, -5] as [number, number, number],
      company: "innovAhead",
      role: "Full Stack Developer",
      years: "2021 — 2023",
      tech: [".NET", "C#", "MVC", "Microservices", "Azure", "Python"],
    },
    {
      p: [10, 0, -13] as [number, number, number],
      company: "Altia",
      role: "Full Stack Developer",
      years: "2023 — 2024",
      tech: [".NET", "C#", "XAML", "Xamarin", ".NET MAUI", "REST APIs"],
    },
    {
      p: [-10, 0, -21] as [number, number, number],
      company: "Balidea",
      role: "Full Stack Developer",
      years: "2024 — 2025",
      tech: ["ASP.NET", "C#", "SQL Server", "NUnit", "xUnit", "Git"],
    },
  ];
  return (
    <>
      <DevInterior />
      {[17, 19, 21].map((x, i) => (
        <Activity key={x} id={9 + i} at={[x, 0.16, 0.9]} r={1.5} />
      ))}
      {stops.map((x, i) => (
        <CareerStop
          key={x.company}
          position={x.p}
          step={i + 1}
          company={x.company}
          role={x.role}
          years={x.years}
          tech={x.tech}
        />
      ))}
      <Sign
        p={[0, 0, 13]}
        title="DEVELOPER CITY"
        sub="Follow the career route"
      />
      <NPC
        position={[5, 0, 12]}
        name="DEV GUIDE"
        lines={[
          "REST lets our microservices exchange data through HTTP.",
          "Answer the five office questions to unlock Felipe’s professional stack.",
        ]}
      />
      {career>=5 && <Interactable
        solid={false}
        position={[0, 0, -27]}
        range={7.2}
        collider={[1.9, 0.85, 1.9]}
        colliderY={0.85}
        label={
          career >= 5 ? "TRAVEL TO BRISTOL" : "COMPLETE ALL 5 CAREER STOPS"
        }
        onInteract={() => {
          if (career < 5)
            talk({
              speaker: "CAREER SYSTEM",
              lines: [`Progress: ${career}/5. Complete every company first.`],
            });
          else {
            unlock("FULL STACK JOURNEY");
            travel(
              "bristol",
              "NEXT STOP: BRISTOL",
              "3 months · Intensive English · 2023",
            );
          }
        }}
      >
        <Asset fallback={null}><Aircraft/></Asset>
      </Interactable>}

      <Label occlude zIndexRange={[5, 0]} position={[0, 9, -18]} center>
        <div className="chapter">{tr("🏙 CHAPTER 03")}<br />
          <b>{tr("DEVELOPER CITY")}</b>
          <small>{tr("CAREER PROGRESS ")}{tr(career)}/5</small>
        </div>
      </Label>
    </>
  );
}
function UKHouse({
  position,
  color = "#9d5b49",
}: {
  position: [number, number, number];
  color?: string;
}) {
  const [x,,z]=position
  const talk=useGame(s=>s.setDialogue)
  return <>
    <Building p={position} size={[4.2, 4, 4]} color={color} house />
    <Interactable solid={false} position={[x,0,z+2.25]} range={2.25} label="KNOCK ON THE DOOR" onInteract={()=>talk({
      speaker:"BRISTOL NEIGHBOUR",lines:[x===-12?"Oi! Get off my doorstep! You’re letting the cold in.":x<0?"This isn’t the English pub! Try the other side of the road.":"No visitors today! The cat has already claimed your chair."]
    })}>{null}</Interactable>
  </>;
}
function PhoneBox({ position }: { position: [number, number, number] }) {
  useLanguage();
  return (
    <Interactable
      position={position}
      solid={false}
      label="TELEPHONE BOX"
      onInteract={() => play(phone, "BRISTOL: Telephone box")}
    >
      <Asset fallback={null}><Booth/></Asset>
    </Interactable>
  )
}
function BristolStop({
  position,
  step,
  title,
  subtitle,
  lines,
}: {
  position: [number, number, number];
  step: number;
  title: string;
  subtitle: string;
  lines: string[];
}) {
  useLanguage();
  const award = `BRISTOL: ${title}`,
    done = useGame((s) => s.unlocked.includes(award));
  return (
    <Interactable
      position={position}
      solid={false}
      range={4.55}
      label={`EXPLORE ${title.toUpperCase()}`}
      onInteract={() =>
        play(trip[step - 1], award, () =>
          useGame
            .getState()
            .setDialogue({ speaker: title, lines: [subtitle, ...lines] }),
        )
      }
    >
      {step===3?<Asset fallback={null}><Earth/></Asset>:<Exhibit kind={step===1?"case":"books"} active={done}/>}
      <Text
        font="/inter.woff"
        position={[0, 2.74, 0]}
        fontSize={0.3}
        color="#e9f6f4"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.025}
        outlineColor="#14252a"
      >{tr(`${done ? "OK · " : ""}${title}`)}</Text>
      <Text
        font="/inter.woff"
        position={[0, 2.39, 0]}
        fontSize={0.15}
        color="#c6d6d4"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#14252a"
      >
        {tr(subtitle)}
      </Text>
    </Interactable>
  );
}
function Bristol() {
  useLanguage();
  const travel = useGame((s) => s.travelTo),
    talk = useGame((s) => s.setDialogue),
    unlock = useGame((s) => s.unlock),
    step = useGame((s) => s.bristolStep);
  return (
    <>
      <Interactable solid={false} position={[0,.101,31.9]} range={7.2} label="FLY BACK TO DEVELOPER CITY" onInteract={()=>travel("developer-city")}>
        <Asset fallback={null}><Aircraft reverse/></Asset>
      </Interactable>
      <UKHouse position={[-12, 0, -12]} color="#9f594b" />
      <UKHouse position={[-7.6, 0, -12]} color="#b06a55" />
      <UKHouse position={[9, 0, -15]} color="#8b584c" />
      <Activity id={5} at={[0, 0, -15]} />
      <Building
        p={[0, 0, -18]}
        label="INTERNATIONAL HOUSE BRISTOL"
        color="#556f80"
        size={[9, 5, 5]}
      />
      <Activity id={4} at={[12, 0, 0]} />
      <Building
        p={[12, 0, -3]}
        label="THE ENGLISH PUB"
        color="#6f493d"
        size={[6, 3.5, 5]}
      />
      <PhoneBox position={[-7, 0, 6]} />
      <Sign p={[4, 0, 10]} title="BRISTOL" sub="May — July 2023 · 3 months" />
      <BristolStop
        position={[-10, 0, 1]}
        step={1}
        title="Arrival"
        subtitle="New city · new language"
        lines={[
          "Living abroad turns English from a subject into a daily tool.",
        ]}
      />
      <BristolStop
        position={[5.7, 0, -5]}
        step={2}
        title="Intensive English"
        subtitle="Mornings + afternoons"
        lines={[
          "General English mornings and Intensive English afternoons.",
          "English immersion at International House Bristol.",
        ]}
      />
      <BristolStop
        position={[10, 0, 2]}
        step={3}
        title="International Mode"
        subtitle="Communication unlocked"
        lines={[
          "The experience strengthened communication in multicultural environments.",
          "That skill later became useful with English-speaking clients and teams.",
        ]}
      />
      <NPC
        position={[-3, 0, -14]}
        name="ENGLISH TEACHER"
        lines={[
          "Welcome to Bristol, Felipe!",
          "Mistakes are part of learning. Speak first, refine later.",
        ]}
      />
      <NPC
        position={[8, 0, 8]}
        name="LOCAL DEV"
        lines={[
          "So you build software?",
          "Perfect. Now explain your pull request in English. 😄",
        ]}
      />
      <Interactable
        solid={false}
        position={[0, 0, -12]}
        collider={[1.7, 1, 0.22]}
        colliderY={1}
        label={
          step === 4
            ? "CLAIM ENGLISH B2"
            : "LOCKED · COMPLETE ALL 4 BRISTOL TASKS"
        }
        onInteract={() => {
          unlock("ENGLISH MODE ACTIVATED");
          talk({
            speaker: "SYSTEM",
            lines: [
              "International experience synchronized.",
              "English B2 achieved · Trinity College London · 2024.",
              "Next chapter: The Academy — where code becomes knowledge.",
            ],
          });
        }}
      >
        <Exhibit kind="award" active={step === 4} />
      </Interactable>

      <Label occlude zIndexRange={[5, 0]} position={[0, 9, -18]} center>
        <div className="chapter">{tr("🇬🇧 CHAPTER 04")}<br />
          <b>{tr("BRISTOL")}</b>
          <small>{tr("LANGUAGE · CULTURE · CONFIDENCE")}</small>
        </div>
      </Label>
    </>
  );
}
function Student({
  position,
  name,
  lines,
}: {
  position: [number, number, number];
  name: string;
  lines: string[];
}) {
  return <NPC position={position} name={name} lines={lines} />;
}
function AcademyExperience({
  position,
  step,
  title,
  subject,
  lines,
}: {
  position: [number, number, number];
  step: number;
  title: string;
  subject: string;
  lines: string[];
}) {
  useLanguage();
  const award = `TEACHING: ${title}`,
    done = useGame((s) => s.unlocked.includes(award));
  return (
    <Interactable
      position={position}
      solid={false}
      range={4.55}
      label={`START · ${title.toUpperCase()}`}
      onInteract={() =>
        play(lessons[step - 1], award, () =>
          useGame
            .getState()
            .setDialogue({ speaker: title, lines: [subject, ...lines] }),
        )
      }
    >
      <Exhibit
        kind={step === 1 ? "class" : step === 2 ? "cyber" : "tutor"}
        active={done}
      />
      <Label occlude zIndexRange={[5, 0]} position={[0, 2.3, 0]} center>
        <div className="world-label">
          {tr(done ? "OK · " : "")}
          {tr(title)}
          <small style={{ display: "block", opacity: 0.65 }}>{tr(subject)}</small>
        </div>
      </Label>
    </Interactable>
  );
}
function CodeBoard() {
  useLanguage();
  const talk = useGame((s) => s.setDialogue),
    unlock = useGame((s) => s.unlock);
  return (
    <Interactable
      position={[0, 0, -17]}
      solid={false}
      range={5.2}
      label="SMART BOARD · RUN CODE"
      onInteract={() => {
        unlock("HELLO, CLASS");
        talk({
          speaker: "SMART BOARD",
          lines: [
            "public void Teach(Student student) {",
            "    student.Knowledge++;  student.Motivation++;",
            "}",
            "Build. Learn. Teach.",
          ],
        });
      }}
    >
      <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
        <CuboidCollider args={[3.55, 1.95, 0.24]} position={[0, 2.5, 0]} />
        {[-1, 1].map((s) => (
          <CuboidCollider
            key={s}
            args={[0.088, 0.36, 0.15]}
            position={[s * 2.7, 0.36, 0]}
          />
        ))}
      </RigidBody>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 2.7, 0.36, 0]} castShadow>
            <boxGeometry args={[0.17, 0.72, 0.26]} />
            <meshStandardMaterial color="#304146" />
          </mesh>
          <mesh position={[s * 2.7, 0.07, 0]} castShadow>
            <boxGeometry args={[0.24, 0.14, 1.22]} />
            <meshStandardMaterial color="#253641" />
          </mesh>
          <mesh position={[s * 3.51, 2.5, 0]}>
            <boxGeometry args={[0.11, 3.98, 0.44]} />
            <meshStandardMaterial color="#59686c" />
          </mesh>
          <mesh position={[0, 2.5 + s * 1.94, 0]}>
            <boxGeometry args={[7.11, 0.12, 0.43]} />
            <meshStandardMaterial color="#53646b" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.5, 0]} castShadow>
        <boxGeometry args={[7, 3.8, 0.35]} />
        <meshStandardMaterial color="#10272a" emissive="#092126" />
      </mesh>
      <Text
        font="/inter.woff"
        position={[-2.9, 3.55, 0.19]}
        fontSize={0.18}
        color="#6d8f8b"
        anchorX="left"
      >{tr("// TODAY: C# + CLEAN CODE")}</Text>
      <Text
        font="/inter.woff"
        position={[-2.9, 3.05, 0.19]}
        fontSize={0.2}
        color="#67ffc2"
        anchorX="left"
      >{tr("public void Teach(Student s)")}</Text>
      <Text
        font="/inter.woff"
        position={[-2.9, 2.58, 0.19]}
        fontSize={0.2}
        color="#67ffc2"
        anchorX="left"
      >
        {tr("{")}{tr(" s.Knowledge++; ")}{tr("}")}
      </Text>
      <Text
        font="/inter.woff"
        position={[-2.9, 1.65, 0.19]}
        fontSize={0.17}
        color="#e5b64d"
        anchorX="left"
      >{tr("PRESS E TO RUN_")}</Text>
    </Interactable>
  );
}
function Academy() {
  useLanguage();
  const travel = useGame((s) => s.travelTo),
    talk = useGame((s) => s.setDialogue),
    unlock = useGame((s) => s.unlock),
    step = useGame((s) => s.academyStep);
  return (
    <>
      <Activity id={6} at={[-12, 0, -9]} />
      <Building
        p={[-12, 0, -12]}
        label="IES JUAN DE LA CIERVA"
        color="#5c7182"
        size={[7, 4.5, 5]}
      />
      <Activity id={7} at={[12, 0, -9]} />
      <Building
        p={[12, 0, -12]}
        label="DABO · CYBER LAB"
        color="#384e5d"
        size={[7, 4.5, 5]}
      />
      <Activity id={8} at={[0, 0, -21.5]} />
      <Building
        p={[0, 0, -25]}
        label="ITEC · DAW CAMPUS"
        color="#755d45"
        size={[14, 6, 6]}
      />
      <Sign p={[0, 0, 11]} title="THE ACADEMY" sub="Developer to Teacher" />
      <AcademyExperience
        position={[-11, 0, 2]}
        step={1}
        title="Classroom"
        subject="IES Juan de la Cierva · MAES · 11/2024–02/2025"
        lines={[
          "During my MAES placement I supported lessons, prepared assessments and used Séneca.",
        ]}
      />
      <AcademyExperience
        position={[0, 0, 1]}
        step={2}
        title="Cyber Mentor"
        subject="Dabo · Basic Digital Security · 60h"
        lines={[
          "Systems protection · risk management · data protection · safe digital services.",
        ]}
      />
      <AcademyExperience
        position={[11, 0, 2]}
        step={3}
        title="DAW Tutor"
        subject="ITEC · 2025—Present"
        lines={[
          "Programming · Databases · Development Environments · Markup Languages.",
          "Web Client Development · Web Interface Design · Digitalization · Sustainability · Employability.",
        ]}
      />
      <CodeBoard />
      <Student
        position={[-5, 0, -8]}
        name="Student Don Pepito"
        lines={[
          "Teacher, it compiled on the first try. Does that count as a miracle?",
          "Today I came prepared: code, coffee and a willingness to learn.",
        ]}
      />
      <Student
        position={[5, 0, -8]}
        name="Student Don José"
        lines={[
          "Can we refactor this before it turns into legacy code?",
          "I promise to use variable names better than x, y and z.",
        ]}
      />
      <NPC
        position={[8, 0, -20]}
        name="Student Grandma"
        lines={[
          "Felipe, why do we use Git if I can just send you the ZIP?",
          "All right, all right... I will commit before touching production. 😄",
        ]}
      />
      <Interactable
        solid={false}
        position={[0, 0, -12.5]}
        collider={[1.9, 0.8, 1.9]}
        colliderY={0.8}
        label={
          step >= 3
            ? "COMPLETE TEACHER MODE"
            : "LOCKED · COMPLETE THE 3 TEACHING STOPS"
        }
        onInteract={() => {
          if (step < 3) return;
          if (!useGame.getState().unlocked.includes("TEACHER MODE")) {
            unlock("TEACHER MODE");
          }
          const burst=Date.now()
          useGame.setState({burst})
          setTimeout(()=>{if(useGame.getState().burst===burst)useGame.setState({burst:0,ending:true,dialogue:null})},5200)
          talk({
            speaker: "SYSTEM",
            lines: [
              "Developer to Teacher transition completed.",
              "You learned how to build systems. Now you teach others how to build them.",
              "Felipe's Archipelago · BUILD. LEARN. TEACH.",
            ],
          });
        }}
      >
        <Exhibit kind="lecture" active={step >= 3} />
      </Interactable>

      <Label occlude zIndexRange={[5, 0]} position={[0, 10.6, -24]} center>
        <div className="chapter">{tr("👨‍🏫 CHAPTER 05")}<br />
          <b>{tr("THE ACADEMY")}</b>
          <small>{tr("TEACHING PROGRESS ")}{tr(step)}/3</small>
        </div>
      </Label>
    </>
  );
}

function SkyGame({
  at,
  radius,
  id,
}: {
  at: [number, number, number];
  radius: number;
  id: number;
}) {
  const near = useSensor(
    at,
    radius + 2.25,
    () => launch(id),
    (x, y, z) => Math.hypot(x, y + 0.9, z) < radius + 2.25,
  );
  usePrompt(near, activities[id][0].toUpperCase());
  return null;
}
function SkyLife({ bristol }: { bristol: boolean }) {
  return (
    <>
      <Cloud p={[-18, 17, -28]} s={2.2} />
      <Cloud p={[20, 20, -18]} s={1.7} />
      <Cloud p={[4, 23, 22]} s={2.5} />
      <Birds />
      <SkyGame at={[22, 18, -34]} radius={2.2} id={12} />
      <SkyGame at={[-31, 22, -45]} radius={1.25} id={13} />
      <SkyGame at={[0, 40, -24]} radius={6} id={14} />
      <group position={[22, 18, -34]}>
        <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
          <BallCollider args={[2.2]} />
        </RigidBody>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[2.2, 64, 48]} />
          <meshPhysicalMaterial
            color="#fff0b0"
            emissive="#ffd86a"
            emissiveIntensity={1.4}
            roughness={0.34}
            clearcoat={0.3}
          />
        </mesh>
      </group>
      <group position={[-31, 22, -45]}>
        <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
          <BallCollider args={[1.25]} />
        </RigidBody>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1.25, 64, 48]} />
          <meshStandardMaterial
            color="#e9edf2"
            emissive="#cfd8e6"
            emissiveIntensity={0.45}
            roughness={0.78}
          />
        </mesh>
      </group>
      {bristol && <Cloud p={[0, 16, -18]} s={2.8} />}
    </>
  );
}
function Ground() {
  const zone = useGame((s) => s.zone);
  const trees = [
    [-15, -15, 1],
    [-14, -4, 0.9],
    [-14, 10, 1.1],
    [14, -14, 1],
    [15, -3, 0.8],
    [13, 10, 1.1],
    [-17, 18, 0.9],
    [17, 18, 1],
  ];
  return (
    <>
      <Landscape />

      {[
        [-22, -16, 7],
        [22, -18, 8],
        [-23, 17, 9],
        [23, 18, 7],
      ].map(([x, z, r]) => (
        <Hill key={x} x={x} z={z} r={r} />
      ))}
      <Road />
      <Forest trees={trees
        .filter((a) => {
          if (zone === "developer-city" && a[0] === 15 && a[1] === -3)
            return false;
          if (
            zone === "academy" &&
            ((a[0] === -15 && a[1] === -15) || (a[0] === 14 && a[1] === -14))
          )
            return false;
          if (zone === "university" && a[0] === -15 && a[1] === -15)
            return false;
          if (zone === "bristol" && a[0] === 15) return false;
          if (
            zone === "bristol" &&
            ((a[0] === -15 && a[1] === -15) || (a[0] === 14 && a[1] === -14))
          )
            return false;
          const hills = [
            [-22, -16, 7],
            [22, -18, 8],
            [-23, 17, 9],
            [23, 18, 7],
          ];
          return !hills.some(
            (h) => Math.hypot(a[0] - h[0], a[1] - h[1]) < h[2] * 0.9,
          );
        })
      }/>
      <Sparkles
        userData={{ ignoreCameraCollision: true }}
        count={34}
        scale={[55, 8, 55]}
        size={1}
        speed={0.18}
        opacity={0.18}
      />
    </>
  );
}
const UP=new THREE.Vector3(0,1,0)
function LandingDust({impact}:{impact:{current:{stamp:number,x:number,y:number,z:number,power?:number}}}){
  const cloud=useRef<THREE.InstancedMesh>(null)
  const tmp=useMemo(()=>new THREE.Object3D(),[])
  useFrame(()=>{
    const group=cloud.current,d=impact.current
    if(!group)return
    const age=(performance.now()-d.stamp)/740
    group.visible=d.stamp>0&&age<1
    if(!group.visible)return
    group.position.set(d.x,d.y,d.z)
    const power=d.power??.6
    for(let i=0;i<28;i++){
      const a=i*2.4,r=(.25+power*(1-(1-age)**3))*(.62+.09*(i%7))
      const size=(.07+.15*age)*power*(1+.13*(i%5))
      tmp.position.set(Math.sin(a)*r,.03+age*(.13+.055*(i%6)),Math.cos(a)*r)
      tmp.scale.set(size,size*.68,size)
      tmp.updateMatrix();group.setMatrixAt(i,tmp.matrix)
    }
    group.instanceMatrix.needsUpdate=true
    ;(group.material as THREE.MeshBasicMaterial).opacity=.54*(1-age)**2
  })
  return <instancedMesh name="dust" ref={cloud} args={[undefined,undefined,28]} frustumCulled={false}>
   <icosahedronGeometry args={[1,1]}/><meshBasicMaterial transparent depthWrite={false} color="#e2c99e"/>
  </instancedMesh>
}
import {nearestShore} from './coast'
import {needsAir,ownsSkeleton,walksUnderwater} from './store'
function Player() {
  const awards = useGame((s) => s.unlocked),
    area = useGame((s) => s.zone);
  const gatesHere = useMemo(() => gates(useGame.getState()), [area, awards]);
  const shoreLock=useRef(false),breath=useRef(7);
  const edgeDelay=useRef(0),jumpHeld=useRef(false),armed=useRef(true),drive=useGame(s=>s.driving),home=useGame(s=>s.home)
  const ride=useRef(suspension())
  const car=useRef({yaw:0,speed:0}),[park,setPark]=useState(()=>parking(area))
  const unlocked=awards.includes("BRISTOL: Telephone box")
  const lastZ = useRef<number | null>(null),
    anchor = useRef<THREE.Group>(null);

  const body = useRef<RapierRigidBody>(null),
    visual = useRef<THREE.Group>(null),
    motion = useRef<Motion>({ move: 0, fly: false, fall: false, land: 0 }),
    wasFalling = useRef(false),
    [, get] = useKeyboardControls(),
    setPos = useGame((s) => s.setPlayerPosition),
    zone = useGame((s) => s.zone),
    cinematic = useGame((s) => s.cinematic);
  const cinematicStart = useRef(0);
  const { world, rapier } = useRapier(),
    focus = useFocus();
  const rig = useMemo(
    () => ({
      clearance:new rapier.RoundCuboid(1,.24,2.4,.06),grade:new THREE.Euler(0,0,0,"YXZ"),probe:new rapier.Ball(.22),cameraDir:new THREE.Vector3(),
      turn: new THREE.Euler(0, 0, 0, "YXZ"),
      rotation: new THREE.Quaternion(),
      pitch: 0,
      facing: 0,
      target: new THREE.Vector3(),
      desired: new THREE.Vector3(),

      lead: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      step: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      smooth: new THREE.Vector3(),
      last: -1,
      run: false,
      fly: false,
      fall: false,
      land: 0,
    }),
    [rapier],
  );
  const orbit = useRef({
    yaw: 0,
    pitch: 0.32,
    distance: 8.6,
    drag: false,
    x: 0,
    y: 0,
  });
  useEffect(() => {
    const fingers=new Map<number,PointerEvent>()
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS" || e.button !== 0)
        return;
      if(e.pointerType==='touch'){
        if(!(e.target as Element).closest('.game>div')||useGame.getState().challenge)return
        fingers.set(e.pointerId,e)
        ;(e.target as Element).setPointerCapture(e.pointerId)
      }
      orbit.current.drag = true;
      orbit.current.x = e.clientX;
      orbit.current.y = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!orbit.current.drag) return
      if(e.pointerType==='touch'){
        const last=fingers.get(e.pointerId)
        if(!last)return
        fingers.set(e.pointerId,e)
        const other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId)
        if(other){
          const dist=(p:PointerEvent)=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
          orbit.current.distance=THREE.MathUtils.clamp(orbit.current.distance+(dist(last)-dist(e))*.045,3.25,26)
          return
        }
        orbit.current.x=last.clientX;orbit.current.y=last.clientY
      }
      const dx = e.clientX - orbit.current.x,
        dy = e.clientY - orbit.current.y;
      orbit.current.x = e.clientX;
      orbit.current.y = e.clientY;
      orbit.current.yaw -= dx * 0.006;
      orbit.current.pitch = THREE.MathUtils.clamp(
        orbit.current.pitch + dy * 0.004,
        -1.42,
        1.42,
      );
    };
    const up = (e:PointerEvent) => {
      if(e.pointerType==='touch'&&!fingers.delete(e.pointerId))return
      orbit.current.drag=fingers.size>0
    };
    const clearDrag=()=>{fingers.clear();orbit.current.drag=false}
    window.addEventListener('blur',clearDrag)
    window.addEventListener('orientationchange',clearDrag)
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
      orbit.current.distance = THREE.MathUtils.clamp(
        orbit.current.distance + e.deltaY * 0.012,
        3.25,
        26,
      );
    };
    addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);addEventListener("pointercancel",up)
    addEventListener("wheel", wheel, { passive: true });
    return () => {
      window.removeEventListener('blur',clearDrag)
      window.removeEventListener('orientationchange',clearDrag)
      removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);removeEventListener("pointercancel",up)
      removeEventListener("wheel", wheel);
    };
  }, []);
  const returning=useGame(s=>s.returning)
  const spawn=()=>returning?{x:zone==="university"||zone==="bristol"?4.35:0,y:.12,z:zone==="beginning"?-19.8:zone==="developer-city"?-21:-8.5}:{x:.1,y:.101,z:drive?26:zone==="bristol"?27.6:29.15}
  const placement=useRef(spawn())
  // Mount coordinates belong to this body only. Later rescues move it via Rapier.
  const initialPosition=useMemo<[number,number,number]>(()=>[placement.current.x,placement.current.y,placement.current.z],[drive])
  const arriving=useRef(true)
  const impact=useRef({speed:0,stamp:0,x:0,y:0,z:0})
  const recover=useRef(0)

  useEffect(()=>{
    const toggle=(e:KeyboardEvent)=>{
      if(e.code!=="Space"||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return
      const g=useGame.getState()
      if(g.awardDetail||g.pause||g.settings||g.ending||!g.started||g.zone!==zone||g.cinematic||g.driving||g.seat||g.pet||g.challenge||g.mapOpen||g.skillsOpen||g.quickCv||!g.wearSuit)return
      if((e.target as HTMLElement)?.closest?.("select,button,input,textarea,dialog,[contenteditable=true]"))return
      e.preventDefault()
      useGame.setState({flying:!g.flying})
      const p=body.current?.translation()
      if(!g.flying&&p&&p.y-coast(p.x,p.z).y<.55&&orbit.current.pitch>-.15)orbit.current.pitch=-.22
    }
    const off=useGame.subscribe((g,prev)=>{
      if(g.flying&&(!g.wearSuit||g.driving||g.seat||g.cinematic||g.home!==prev.home||g.zone!==prev.zone))useGame.setState({flying:false})
    })
    window.addEventListener("keydown",toggle)
    return ()=>{off();window.removeEventListener("keydown",toggle)}
  },[zone])
  useEffect(() => {
    ride.current=suspension()
    const heading=returning&&home===lastHome.current?Math.PI:0
    orbit.current.yaw=heading;orbit.current.pitch=zone==="bristol" ? .64 : .38;rig.lead.set(0,0,0);jumpHeld.current=false;armed.current=true;car.current={yaw:heading,speed:0};rig.grade.set(0,heading,0);setPark(parking(zone));breath.current=7;useGame.setState({air:100,edge:"",pet:null})
    const rb = body.current;
    if (rb) {
      lastZ.current = null;
      rig.pitch = 0;
      rig.facing = heading?0:Math.PI;
      if(visual.current)visual.current.rotation.y=rig.facing;
      rb.collider(0)?.setRotationWrtParent(rig.rotation.identity());
      shoreLock.current=false;rb.setEnabledTranslations(true,true,true,true);rb.setRotation(drive?rig.rotation.setFromEuler(rig.grade):rig.rotation.identity(),true);rb.setTranslation(home!==lastHome.current?{x:0,y:.18,z:0}:spawn(), true);lastHome.current=home;
      rig.velocity.set(0, 0, 0);
      rig.fly = false;
      rig.fall = false;
      rig.land = 0;
      wasFalling.current = false;
      rig.last = -1;
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [zone,home]);
  const lastHome=useRef(home)
  function changeCar(enter:boolean){
    const rb=body.current
    if(!rb||enter===useGame.getState().driving)return
    const p=rb.translation()
    if(enter){
      rig.grade.copy(attitude(park,park.yaw));car.current={yaw:park.yaw,speed:0}
      ride.current={...suspension(),pitch:rig.grade.x,roll:rig.grade.z}
      orbit.current.yaw=park.yaw
      placement.current={x:park.x,y:park.y+.09,z:park.z}
    }else{
      const a=car.current.yaw
      const place=[-2.3,2.3,-3.15,3.15].map(d=>{
        const x=p.x+d*Math.cos(a),z=p.z-d*Math.sin(a)
        const hit=world.castRay(new rapier.Ray({x,y:p.y+1.6,z},{x:0,y:-1,z:0}),4,true,rapier.QueryFilterFlags.ONLY_FIXED)
        return {x,z,y:Math.max(coast(x,z).y,hit?p.y+1.6-hit.timeOfImpact:-100)+.11}
      }).find(q=>Math.abs(p.y-q.y)<1.55&&Math.hypot(q.x,q.z)<97.6&&!world.intersectionWithShape({x:q.x,y:q.y+.99,z:q.z},rig.rotation.identity(),new rapier.Capsule(.68,.32),rapier.QueryFilterFlags.ONLY_FIXED))
      if(!place){useGame.getState().setDialogue({speaker:"MUSTANG",lines:["Find a clear spot to park."]});return}
      setPark({...p,yaw:a,pitch:rig.grade.x,roll:rig.grade.z})
      placement.current=place
      rig.grade.set(0,0,0);rig.facing=a+Math.PI;rig.fall=false;rig.land=0;wasFalling.current=false
      orbit.current.pitch=.38;orbit.current.yaw=a;rig.lead.set(0,0,0)
      car.current.speed=0
    }
    rb.setRotation(rig.rotation.identity(),true);rb.setEnabledTranslations(true,true,true,true)
    shoreLock.current=false;rig.velocity.set(0,0,0);rb.setLinvel(rig.velocity,true)
    rig.pitch=0;rig.fly=false;lastZ.current=null;rig.last=-1
    rb.setTranslation(placement.current,true)
    rb.setAngvel({x:0,y:0,z:0},true)
    const {x,y,z}=placement.current
    useGame.getState().setPlayerPosition([x,y,z])
    const g=useGame.getState()
    useGame.setState({driving:enter,turbo:enter?0:g.outfit==="Normal"?0:g.turbo,prompt:enter?"EXIT MUSTANG":null})
  }
  useEffect(()=>{const exit=()=>changeCar(false);window.addEventListener("leave-car",exit);return()=>window.removeEventListener("leave-car",exit)},[drive,zone])
  useEffect(() => {
    if (cinematic) cinematicStart.current = performance.now();
  }, [cinematic]);
  // Keep the controller on Rapier's simulation clock, irrespective of display Hz.
  useBeforePhysicsStep(() => {
    const rb = body.current;
    if(!rb)return
    if(arriving.current){
      arriving.current=false
      rb.setTranslation(spawn(),true)
      rb.setLinvel({x:0,y:0,z:0},true)
      const held=get() as any
      recover.current=held.forward||held.backward||held.jump||held.left||held.right?1:0
      return
    }
    if(!useGame.getState().started||cinematic||useGame.getState().zone!==zone)return
    if(recover.current){
      const held=get() as any
      if(held.forward||held.backward||held.jump||held.left||held.right){rb.setLinvel({x:0,y:0,z:0},true);return}
      recover.current=0
    }
    const stateNow = useGame.getState();
    if(stateNow.pet){
      if(performance.now()-stateNow.pet.start-(stateNow.pet.paused||0)>=2500){useGame.setState({pet:null});stateNow.unlock("ANIMAL FRIEND")}
      else{rb.setLinvel({x:0,y:0,z:0},true);rig.velocity.set(0,0,0);return}
    }
    if (stateNow.challenge) {
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }
    const pos = rb.translation();
    const prev = lastZ.current;
    lastZ.current = pos.z;
    if (
      prev !== null &&
      Math.abs(prev - pos.z) < 1 &&
      !stateNow.mapOpen &&
      !stateNow.skillsOpen &&
      !stateNow.quickCv &&
      stateNow.zone === area
    ) {
      for (const {
        p: [gx, gy, gz],
        on,
        to,
        scale,
      } of gatesHere) {
        if (
          on &&
          ((prev < gz && pos.z >= gz) || (prev > gz && pos.z <= gz)) &&
          Math.hypot(pos.x - gx, pos.y + 0.95 - gy - 1.52 * scale) <
            2.78 * scale
        ) {
          lastZ.current = null;
          stateNow.travelTo(to,undefined,undefined,drive);
          return;
        }
      }
    }
    const dt = world.timestep,
      k =
        stateNow.seat ||
        stateNow.mapOpen ||
        stateNow.skillsOpen ||
        stateNow.quickCv
          ? {}
          : (get() as any),
      v = rb.linvel(),
      p = rb.translation();
    const x = axis.x || (Number(!!k.right) - Number(!!k.left)),
      z = axis.z || (Number(!!k.backward) - Number(!!k.forward));
    rig.step.set(x, 0, z).normalize();
    const yaw = orbit.current.yaw,
      cs = Math.cos(yaw),
      sn = Math.sin(yaw);
    const suit=!drive&&stateNow.wearSuit&&unlocked
    const flying=stateNow.flying&&suit
    // Brake with S. Heading stays aligned with the camera during lateral thrust.
    const elevation=THREE.MathUtils.clamp(-orbit.current.pitch,-1.42,1.42)
    const thrust=z>0||stateNow.mapOpen||stateNow.skillsOpen||stateNow.quickCv?0:1
    const scale=1/Math.hypot(1,x)
    if(flying)rig.step.set(x*scale,0,-thrust*Math.cos(elevation)*scale)
    const speed=flying?(stateNow.turbo===2?60:stateNow.turbo?36:17):(stateNow.turbo===2?14:stateNow.turbo?8.2:4.9)*(p.y<sea?.77:1)
    const alpha = 1 - Math.exp(-(flying?9:x || z ? 19 : 26) * dt);
    rig.velocity.x +=
      ((rig.step.x * cs + rig.step.z * sn) * speed - rig.velocity.x) * alpha;
    rig.velocity.z +=
      ((rig.step.z * cs - rig.step.x * sn) * speed - rig.velocity.z) * alpha;
    if(drive){
      const carState=car.current
      carState.speed=traction(carState.speed,-z*(stateNow.turbo===2?31:stateNow.turbo?19:11),ride.current.air,dt)
      if(x){
        const proposed=steer(carState.yaw,x,carState.speed,ride.current.air,dt)
        const q=rig.rotation.setFromEuler(rig.turn.set(rig.grade.x,proposed,rig.grade.z,'YXZ'))
        const center=rig.step.set(0,.61,.05).applyQuaternion(q).add(p)
        const blocked=world.intersectionWithShape(center,q,rig.clearance,rapier.QueryFilterFlags.ONLY_FIXED,undefined,undefined,undefined,c=>{const tag=c.parent()?.userData as any;return !(tag?.hill||tag?.ground)})
        if(!blocked)carState.yaw=proposed
      }
      const sample=(x:number,z:number)=>{
        const hit=world.castRay(new rapier.Ray({x,y:p.y+2.7,z},{x:0,y:-1,z:0}),6,true,rapier.QueryFilterFlags.ONLY_FIXED,undefined,undefined,undefined,c=>{
          const tag=c.parent()?.userData as any
          return !!(tag?.hill||tag?.ground)
        })
        return hit?p.y+2.7-hit.timeOfImpact:coast(x,z).y
      }
      const result=driveStep(ride.current,p,v,carState.yaw,carState.speed,dt,sample)
      rig.grade.x=result.pitch
      rig.grade.z=result.roll
      rig.grade.y=carState.yaw
      rb.setRotation(rig.rotation.setFromEuler(rig.grade),true)
      for(const avoid of pedestrians)avoid(p.x,p.y,p.z,carState.yaw)
      const advance=result.advance
      rig.velocity.x=-Math.sin(carState.yaw)*advance
      rig.velocity.z=-Math.cos(carState.yaw)*advance
      // Sweep the full bumper between physics steps, including reversing uphill.
      if(Math.abs(advance)>.001){
        const origin=rig.step.set(0,.61,.05).applyQuaternion(rig.rotation).add(p)
        const travel={x:rig.velocity.x,y:result.vy,z:rig.velocity.z}
        const hit=world.castShape(origin,rig.rotation,travel,rig.clearance,.005,dt,true,rapier.QueryFilterFlags.ONLY_FIXED,undefined,undefined,rb,c=>{const tag=c.parent()?.userData as any;return !!(tag?.tree||tag?.roadBlock||tag?.building)})
        if(hit && (hit.time_of_impact>0 || travel.x*hit.normal1.x+travel.z*hit.normal1.z<0)){
          const permitted=Math.max(0,hit.time_of_impact/dt-.01)
          rig.velocity.x*=permitted;rig.velocity.z*=permitted
          carState.speed=0;result.advance=0
        }
      }
      if(!orbit.current.drag)orbit.current.yaw+=Math.atan2(Math.sin(carState.yaw-yaw),Math.cos(carState.yaw-yaw))*(1-Math.exp(-5*dt))
    }
    const diving=p.y<sea-1
    const stone=stateNow.outfit==="Statue"
    const walking=walksUnderwater(stateNow.outfit)
    const inStroke=!walking&&!drive&&!flying&&p.y<sea-.72
    const swimming=inStroke&&!suit&&k.jump&&coast(p.x,p.z).y<sea-.91
    if(!needsAir(stateNow.outfit,stateNow.driving))breath.current=7
    else if(p.y>=sea-1.5)breath.current=Math.min(7,breath.current+dt*2.7)
    else if(!stateNow.mapOpen&&!stateNow.quickCv&&!stateNow.skillsOpen)breath.current=Math.max(0,breath.current-dt)
    const air=Math.ceil(100*breath.current/7)
    if(air!==stateNow.air)useGame.setState({air})
    const pressed=k.jump&&!jumpHeld.current
    jumpHeld.current=!!k.jump
    const ground=!swimming&&!stone&&!(walking&&p.y<sea)&&!stateNow.seat&&!drive&&!suit&&!diving&&v.y<=.1&&v.y>-.85&&world.castRay(new rapier.Ray({x:p.x,y:p.y+.22,z:p.z},{x:0,y:-1,z:0}),.295,true,rapier.QueryFilterFlags.ONLY_FIXED)
    if(ground&&!k.jump)armed.current=true
    const jump=ground&&pressed&&armed.current
    if(jump)armed.current=false
    const radius=Math.hypot(p.x,p.z)
    // Remove only lateral freedom after braking on the sloping sand.
    const hold=!drive&&!x&&!z&&!jump&&!flying&&!swimming&&radius>28&&Math.hypot(rig.velocity.x,rig.velocity.z)<.06&&Math.abs(v.y)<.8&&Math.abs(p.y-coast(p.x,p.z).y)<.13
    if(hold!==shoreLock.current){rb.setEnabledTranslations(!hold,true,!hold,true);shoreLock.current=hold}
    if(hold)rig.velocity.x=rig.velocity.z=0
    rig.velocity.y = flying
      ? THREE.MathUtils.damp(v.y,speed*thrust*Math.sin(elevation)*scale,10,dt)
      : jump?9.5:drive?ride.current.vy
      : swimming?ascent(p.y,sea-.91,dt): diving&&!walking?Math.max(-3.2,v.y-14*dt):Math.max(-31,v.y-42*dt);
    if(flying){
      // Keep the pivot above the floor as the flight capsule tips forward.
      const floor=coast(p.x,p.z).y
      rig.velocity.y=Math.max(rig.velocity.y,(floor+.06-p.y)*9)
    }
    const dust=impact.current
    if(drive||flying||diving||p.y<sea||stateNow.seat)dust.speed=0
    else if(v.y<-11)dust.speed=Math.max(dust.speed,-v.y)
    else if(dust.speed && v.y>-.9){
      const floor=world.castRay(new rapier.Ray({x:p.x,y:p.y+.22,z:p.z},{x:0,y:-1,z:0}),.36,true,rapier.QueryFilterFlags.ONLY_FIXED)
      if(floor)Object.assign(dust,{x:p.x,y:p.y+.24-floor.timeOfImpact,z:p.z,stamp:performance.now(),power:Math.min(1,dust.speed/26)})
      dust.speed=0
    }
    rig.run = !!stateNow.turbo;
    rig.fly = !!flying;
    rig.fall = v.y < -2.4;
    if (rig.fall) wasFalling.current = true;
    if (wasFalling.current && Math.abs(v.y) < 0.2 && !flying) {
      rig.land = 0.18;
      wasFalling.current = false;
    }
    rig.land = Math.max(0, rig.land - dt);
    // Constrain the predicted step to a cylinder. Tangential motion stays free.
    const nextX=p.x+rig.velocity.x*dt,nextZ=p.z+rig.velocity.z*dt
    const dist=Math.hypot(nextX,nextZ)
    if(dist>98){
      rig.velocity.x=(nextX*98/dist-p.x)/dt
      rig.velocity.z=(nextZ*98/dist-p.z)/dt
    }
    rig.velocity.y=Math.min(rig.velocity.y,(78-p.y)/dt)
    const edge=p.y>=77.97?"The Moon says hi. You still need a boarding pass!":radius>=97.97?"This far out? Are you an octopus undercover?":""
    edgeDelay.current=edge?3:Math.max(0,edgeDelay.current-dt)
    if(edge!==stateNow.edge&&(edge||edgeDelay.current===0))useGame.setState({edge})
    // A missed terrain triangle is not an oxygen rescue. Recover vertically in place.
    if(p.y < -24 && breath.current>0){
      rb.setTranslation({x:p.x,y:coast(p.x,p.z).y+.15,z:p.z},true)
      rb.setLinvel({x:0,y:0,z:0},true)
      return
    }
    if(breath.current<=0&&needsAir(stateNow.outfit,stateNow.driving)){
      const first=!ownsSkeleton(stateNow)
      if(first)stateNow.firstDrowning()
      const rescue=nearestShore(p.x,p.z,(x,y,z)=>!world.intersectionWithShape(
        {x,y:y+1.06,z},rig.rotation.identity(),new rapier.Capsule(.68,.33),rapier.QueryFilterFlags.ONLY_FIXED))
      if(drive)placement.current=rescue
      if(drive)setPark(parking(zone))
      breath.current=7;lastZ.current=null;shoreLock.current=false
      rig.pitch=0;rig.last=-1;rig.fly=false;rig.fall=false;rig.land=0;rig.velocity.set(0,0,0)
      rig.grade.set(0,0,0);rig.lead.set(0,0,0);car.current={yaw:0,speed:0}
      orbit.current.yaw=Math.atan2(rescue.x,rescue.z);orbit.current.pitch=.38
      rig.facing=orbit.current.yaw+Math.PI
      if(visual.current)visual.current.rotation.y=rig.facing
      rb.setEnabledTranslations(true,true,true,true)
      rb.setRotation(rig.rotation.identity(),true)
      if(!drive)rb.collider(0)?.setRotationWrtParent(rig.rotation.identity())
      rb.setLinvel(rig.velocity,true);rb.setTranslation(rescue,true)
      useGame.setState({driving:false,air:100,edge:"",prompt:null,playerPosition:[rescue.x,rescue.y,rescue.z],dialogue:{speaker:"RESCUE",lines:[first?"Out of oxygen. Back on shore with your new Skeleton outfit!":"Out of oxygen. You’re back on shore."]}})
      return
    }
    // The mesh and capsule share a yaw and a pitch on the same physics tick.
    const delta = Math.atan2(rig.velocity.x, rig.velocity.z) - rig.facing;
    if(flying)rig.facing=yaw+Math.PI
    else if (x || z || (inStroke&&Math.hypot(rig.velocity.x,rig.velocity.z)>.13))
      rig.facing +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-15 * dt));
    if(stateNow.outfit==="Statue"&&rig.pitch){rig.pitch=0;rb.collider(0)?.setRotationWrtParent(rig.rotation.identity())}
    const lean=rig.fly?THREE.MathUtils.clamp(Math.PI/2-elevation,.08,2.77)
      :inStroke?swimPitch(rig.velocity.y):0;
    const oldPitch = rig.pitch;
    rig.pitch = THREE.MathUtils.damp(oldPitch, lean, 12, dt);
    if (rig.pitch < 0.001) rig.pitch = 0;
    if (!drive&&(oldPitch || rig.pitch))
      rb.collider(0).setRotationWrtParent(
        rig.rotation.setFromEuler(
          rig.turn.set(rig.pitch, rig.facing, 0, "YXZ"),
        ),
      );
    rb.setLinvel(rig.velocity, true);
  });
  useFrame((state, delta) => {
    const rb = body.current;
    if (!rb) return;
    if (cinematic) {
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      const raw = Math.min(
        1,
        (performance.now() - cinematicStart.current) / 4800,
      );
      const t =
        raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const paths: any = {
        beginning: [
          [18, 12, 25],
          [-10, 7, 13],
          [0, 5, 14],
        ],
        university: [
          [20, 13, 22],
          [-15, 8, 4],
          [0, 5, 16],
        ],
        "developer-city": [
          [-20, 13, 22],
          [18, 9, -8],
          [0, 6, 20],
        ],
        bristol: [
          [20, 11, 20],
          [-15, 8, 2],
          [0, 5, 18],
        ],
        academy: [
          [18, 12, 22],
          [-18, 9, 0],
          [0, 5, 18],
        ],
      };
      const pts = paths[zone].map((q: number[]) => new THREE.Vector3(...q));
      pts[pts.length-1].set(spawn().x,4.6,spawn().z+(returning?-6:6));
      const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.35);
      const cam = curve.getPoint(t);
      state.camera.position.lerp(cam, 1 - Math.pow(0.00005, delta));
      const targetZ=spawn().z;
      const look = new THREE.Vector3(
        spawn().x*t,
        THREE.MathUtils.lerp(2, 1.2, t),
        THREE.MathUtils.lerp(0, targetZ, Math.max(0, (t - 0.35) / 0.65)),
      );
      state.camera.lookAt(look);
      if ((state.camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
        const pc = state.camera as THREE.PerspectiveCamera;
        pc.fov = THREE.MathUtils.lerp(pc.fov, 43, 0.06);
        pc.updateProjectionMatrix();
      }
      return;
    }
    const dt = Math.min(0.09, delta),
      p = rig.pos;
    if (anchor.current) anchor.current.getWorldPosition(p);
    else p.copy(rb.translation());
    observer.copy(p)
    focus.choose(drive||useGame.getState().pet?1e5:p.x,p.y,p.z)
    if(drive&&useGame.getState().prompt!=="EXIT MUSTANG")useGame.setState({prompt:"EXIT MUSTANG"})
    const reset = rig.last < 0;
    // The render clock restarts when a menu changes the frame loop.
    // Keep the HUD and interaction feed independent of that clock.
    const now = performance.now()
    if (reset || now - rig.last >= 50) {
      rig.last = now;
      const old = useGame.getState().playerPosition;
      if (
        reset ||
        Math.abs(old[0] - p.x) +
          Math.abs(old[1] - p.y) +
          Math.abs(old[2] - p.z) >
          0.008
      )
        setPos([p.x, p.y, p.z]);
    }
    const speed = Math.hypot(rig.velocity.x, rig.velocity.z),
      moving = speed > 0.13;
    Object.assign(motion.current, {
      swim:!drive&&!rig.fly&&!walksUnderwater(useGame.getState().outfit)&&p.y<sea-.72,
      vertical:rb.linvel().y,
      move: Math.min(2, speed / 4.9 + Math.max(0, speed - 4.9) * 0.1),
      fly: rig.fly,
      pitch: rig.pitch,
      fall: rig.fall,
      land: rig.land / 0.18,
    });
    const sitting = useGame.getState().seat;
    if (visual.current) {
      const o = visual.current;
      o.position.lerp(
        sitting
          ? rig.step.set(sitting.x - p.x, -p.y, sitting.z - p.z)
          : rig.step.set(0, 0, 0),
        1 - Math.exp(-11 * dt),
      );
      if (sitting) {
        const angle = sitting.yaw + Math.PI - o.rotation.y;
        o.rotation.y +=
          Math.atan2(Math.sin(angle), Math.cos(angle)) *
          (1 - Math.exp(-13 * dt));
      }
    }
    const pet=useGame.getState().pet
    if(visual.current&&pet){
      const o=visual.current,a=Math.atan2(pet.x-p.x,pet.z-p.z)-o.rotation.y
      o.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-15*dt))
    }else if (visual.current && (rig.fly||rig.pitch>0||motion.current.swim)) visual.current.rotation.y = rig.facing;
    else if (visual.current && moving && !sitting) {
      const a =
        Math.atan2(rig.velocity.x, rig.velocity.z) - visual.current.rotation.y;
      visual.current.rotation.y +=
        Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-14 * dt));
    }
    const o = orbit.current;
    const cameraYaw = o.yaw,
      dist = drive?Math.max(7,o.distance):o.distance,
      flat = Math.cos(o.pitch) * dist;
    rig.step.set(rig.velocity.x, 0, rig.velocity.z).multiplyScalar(0.13).clampLength(0,1.9);
    rig.lead.lerp(rig.step, 1 - Math.exp(-7 * dt));
    const target = rig.target;
    if (reset) {
      target.copy(p);
      target.y += 1;
    }
    rig.desired.copy(p).addScaledVector(rig.lead, 0.42);
    rig.desired.y += drive?1.48:1;
    if (sitting) rig.desired.set(sitting.x, 0.86, sitting.z);
    if(drive){
      const y=target.y
      target.copy(rig.desired)
      target.y=THREE.MathUtils.damp(y,target.y,16,dt)
    }else target.lerp(rig.desired, 1 - Math.exp(-22 * dt));
    const desired = rig.desired
      .set(
        Math.sin(cameraYaw) * flat,
        Math.sin(o.pitch) * dist - (rig.fly ? 0 : 1),
        Math.cos(cameraYaw) * flat,
      )
      .addScaledVector(rig.lead,rig.fly?0:.58);
    if (reset) rig.smooth.copy(desired);
    rig.smooth.lerp(desired, 1 - Math.exp(-17 * dt));
    state.camera.position.copy(target).add(rig.smooth);
    // Keep the entire underwater sight line on the water side of the seabed.
    {
      const eye=state.camera.position
      if(rig.fly&&eye.y<target.y){
        const ground=coast(target.x,target.z).y+.42
        if(eye.y<ground)eye.lerp(target,1-THREE.MathUtils.clamp((target.y-ground)/(target.y-eye.y),.08,1))
      }
      for(let i=1;i<=10;i++){
        const f=i/10
        const floor=coast(target.x+(eye.x-target.x)*f,target.z+(eye.z-target.z)*f).y
        eye.y=Math.max(eye.y,target.y+(floor+.42-target.y)/f)
      }
    }
    const sight=rig.cameraDir.subVectors(state.camera.position,target)
    const length=sight.length()
    if(length>.1){
      sight.normalize()
      const wall=world.castShape(target,rig.rotation.identity(),sight,rig.probe,0,length,true,rapier.QueryFilterFlags.ONLY_FIXED,undefined,undefined,undefined,c=>!!(c.parent()?.userData as any)?.building)
      if(wall)state.camera.position.copy(target).addScaledVector(sight,Math.max(.06,wall.time_of_impact-.06))
    }
    nav.angle=drive?-car.current.yaw:Math.PI-(visual.current?.rotation.y??rig.facing)
    nav.carX=park.x;nav.carZ=park.z
    const elapsed=Date.now()-useGame.getState().burst
    if(area==="academy"&&elapsed<5200){
      const f=THREE.MathUtils.smoothstep(elapsed,200,5100)
      state.camera.position.lerp(rig.step.set(14,32,28),f)
      target.lerp(rig.step.set(0,2,-9),f)
    }
    state.camera.lookAt(target);
    if ((state.camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const pc = state.camera as THREE.PerspectiveCamera,
        targetFov = rig.fly ? 52 : rig.run && moving ? 50 : 48;
      pc.fov = THREE.MathUtils.lerp(
        pc.fov,
        targetFov,
        1 - Math.pow(0.02, delta),
      );
      pc.updateProjectionMatrix();
    }
  });
  return (
    <>
      {gatesHere.map((gate) => (
        <Crossing key={area + gate.to} gate={gate} />
      ))}
      <HiddenPlanet /><LandingDust impact={impact}/>
      {unlocked&&<Asset fallback={null}><Mustang park={park} enter={()=>changeCar(true)} body={body} driving={drive} car={car} anchor={anchor}/></Asset>}
      <RigidBody
        key={drive?"vehicle":"pedestrian"} ref={body} userData={{mustang:drive}}
        onCollisionEnter={({other})=>{
          const tag=other.rigidBody?.userData as any
          if(drive&&tag?.animal){car.current.speed*=.985;return}
          if(!drive||!(tag?.tree||tag?.roadBlock||tag?.building))return
          car.current.speed*=-.23;ride.current.advance=0
        }}
        colliders={false}
        position={initialPosition}
        enabledRotations={[false, false, false]}
        gravityScale={0}
        ccd={!drive}
        linearDamping={drive?0:0.3}
        mass={1}
      >
        {drive?<CarColliders/>:<CapsuleCollider
          args={[0.68, 0.305]}
          position={[0, 0.985, 0]}
          friction={0}
          frictionCombineRule={rapier.CoefficientCombineRule.Min}
          restitution={0}
        />}
        <group ref={anchor} />
        <group ref={visual} rotation-y={rig.facing} visible={!drive} name="felipe-player">
          <Figure motion={motion} />
        </group>
      </RigidBody>
    </>
  );
}
function DetailProps() {
  return (
    <>
      {/* richer roadside furniture */}
      {[
        [-6, 18],
        [6, 18],
        [-6, -2],
        [6, -2],
      ].map(([x, z], i) => (
        <group key={"bollard" + i} position={[x, 0, z]}>
          <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
            <CylinderCollider args={[0.35, 0.18]} position={[0, 0.35, 0]} />
          </RigidBody>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 0.7, 16]} />
            <meshStandardMaterial
              color="#303b40"
              metalness={0.55}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <torusGeometry args={[0.13, 0.035, 8, 20]} />
            <meshStandardMaterial color="#d6d9d6" metalness={0.7} />
          </mesh>
        </group>
      ))}
      {[
        [-24, 2],
        [24, 2],
      ].map(([x, z], i) => (
        <RigidBody
          key={"rock" + i}
          type="fixed"
          colliders="trimesh"
          position={[x, 0.25, z]}
          rotation={[0, i * 0.7, 0]}
          friction={0.55}
        >
          <Boulder seed={i} />
        </RigidBody>
      ))}
    </>
  );
}
function WorldPolish({ quality }: { quality: string }) {
  return (
    <>
      <DetailProps />
      <Garden quality={quality} />
      {[
        [-20, 5],
        [-18, -8],
        [19, 7],
        [20, -7],
        [-10, 22],
        [11, 23],
      ].map(([x, z], i) => (
        <group
          key={"bench" + i}
          position={[x, 0, z]}
          rotation={[0, i % 2 ? -0.5 : 0.5, 0]}
        >
          <Seat x={x} z={z} yaw={i % 2 ? -0.5 : 0.5} />
          <RigidBody userData={{roadBlock:true}} type="fixed" colliders={false}>
            <CuboidCollider
              args={[0.99, 0.055, 0.35]}
              position={[0, 0.56, 0]}
            />
            <CuboidCollider
              args={[0.99, 0.32, 0.055]}
              position={[0, 0.94, 0.3]}
            />
            <CuboidCollider
              args={[0.07, 0.28, 0.28]}
              position={[-0.72, 0.28, 0]}
            />
            <CuboidCollider
              args={[0.07, 0.28, 0.28]}
              position={[0.72, 0.28, 0]}
            />
          </RigidBody>
          {[-0.28, -0.14, 0, 0.14, 0.28].map((q) => (
            <mesh
              key={"seat" + q}
              position={[0, 0.56, q]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.98, 0.11, 0.125]} />
              <meshStandardMaterial
                color="#a77950"
                roughness={0.78}
                onBeforeCompile={finish}
              />
            </mesh>
          ))}
          {[0.72, 0.86, 1, 1.14, 1.24].map((q) => (
            <mesh
              key={"back" + q}
              position={[0, q, 0.3]}
              rotation={[-0.08, 0, 0]}
              castShadow
            >
              <boxGeometry args={[1.98, 0.115, 0.1]} />
              <meshStandardMaterial
                color="#9d7048"
                roughness={0.78}
                onBeforeCompile={finish}
              />
            </mesh>
          ))}
          {[-0.72, 0.72].map((q) => (
            <group key={q}>
              <mesh position={[q, 0.89, 0.34]} castShadow>
                <boxGeometry args={[0.08, 0.72, 0.08]} />
                <meshStandardMaterial
                  color="#263438"
                  metalness={0.65}
                  roughness={0.44}
                />
              </mesh>
              <mesh position={[q, 0.28, 0]} castShadow>
                <boxGeometry args={[0.1, 0.56, 0.48]} />
                <meshStandardMaterial
                  color="#28363a"
                  metalness={0.5}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[q, 0.65, 0.02]} castShadow>
                <boxGeometry args={[0.12, 0.08, 0.82]} />
                <meshStandardMaterial
                  color="#28363a"
                  metalness={0.5}
                  roughness={0.35}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {[
        [-8, 13],
        [8, 13],
        [-15, -20],
        [13, -20],
        [7, 17],
        [-7, 19],
        [15, 11],
        [-16, 8],
        [-19, 1],
        [9, 20],
        [-13, 14],
        [18, -8],
        [-8, -3],
        [7, -5],
        [-8, -16],
        [7, -18],
        [-13, -1],
        [13, 6],
        [-18, -9],
        [10, 15],
      ].map(([x, z], i) => (
        <FlowerBed key={i} x={x} z={z} index={i} />
      ))}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.55, 5]} position={[0, -0.449, 31]} />
      </RigidBody>
      <mesh position={[0, -0.449, 31]} receiveShadow>
        <cylinderGeometry args={[5, 5, 1.1, 96]} />
        <meshStandardMaterial color="#9aa6a2" roughness={0.92} />
      </mesh>
    </>
  );
}
export function World({ quality }: { quality: string }) {
  const arrival=useGame(s=>s.arrival)
  const on = useGame((s) => s.powerOn),
    zone = useGame((s) => s.zone);
  const bristol = zone === "bristol";
  const beginning = zone === "beginning";
  const university = zone === "university";
  const sky = beginning
    ? "#131862"
    : university
      ? "#FD7203"
      : bristol
        ? "#738695"
        : "#00DDFF";
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog
        attach="fog"
        args={[
          sky,
          bristol ? 34 : beginning ? 40 : 58,
          bristol ? 92 : beginning ? 100 : 135,
        ]}
      />

      <hemisphereLight
        args={[
          beginning
            ? "#39458d"
            : university
              ? "#ffd1a1"
              : bristol
                ? "#aebbc5"
                : "#c9f7ff",
          beginning ? "#101426" : "#4f674c",
          beginning ? 1.32 : university ? 1.52 : bristol ? 1.94 : 1.68,
        ]}
      />
      <ambientLight intensity={beginning ? 0.44 : 0.42} />
      <directionalLight
        castShadow
        position={university ? [-26, 14, 9] : [14, 22, 10]}
        shadow-normalBias={0.043}
        shadow-camera-far={85}
        intensity={beginning ? 1.58 : bristol ? 1.32 : 2.65}
        color={beginning ? "#aab7ff" : university ? "#ffcf91" : "#fff8e6"}
        shadow-mapSize={quality === "HIGH" ? [2048, 2048] : [1024, 1024]}
        key={quality}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.00028}
      />
      <Atmosphere zone={zone} />
      <FocusProvider>
      <Reef zone={zone} quality={quality} onWhale={()=>play(whaleQuiz,"OCEAN: Whale song")}/>
        <SkyLife bristol={bristol} />
        <Ground /><Wildlife key={"animals-"+zone}/>
        <ContactShadows
          frames={1}
          key={zone}
          resolution={512}
          position={[0, 0.03, 0]}
          opacity={0.34}
          scale={70}
          blur={2.6}
          far={18}
        />
        <WorldPolish quality={quality} />
        {zone === "beginning" ? (
          <Beginning />
        ) : zone === "university" ? (
          <University />
        ) : zone === "developer-city" ? (
          <DeveloperCity />
        ) : zone === "bristol" ? (
          <Bristol />
        ) : (
          <Academy />
        )}
        <Player key={"player-"+zone+arrival} />
      </FocusProvider>
    </>
  );
}
type InteractableProps = {
  position: [number, number, number];
  label: string;
  range?: number;
  onInteract: () => void;
  children: ReactNode;
  solid?: boolean;
  collider?: [number, number, number];
  colliderY?: number;
};
