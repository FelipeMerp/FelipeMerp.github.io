import {storage,readJSON} from './storage'
import type { Challenge } from "./challenges";
import { create } from "zustand";

export type Zone =
  "beginning" | "university" | "developer-city" | "bristol" | "academy";
type Dialogue = { speaker: string; lines: string[] } | null;
export type Outfit="Normal"|"Hero"|"Pirate"|"Skeleton"|"Alien"|"Statue"
export type SpeedMode=0|1|2
export function nextSpeed({turbo,driving,outfit}:{turbo:SpeedMode,driving:boolean,outfit:Outfit}):SpeedMode{
  return turbo===0?1:turbo===1&&(driving||outfit!=='Normal')?2:0
}
export const needsAir=(o:Outfit,driving=false)=>!driving&&(o==="Normal"||o==="Pirate")
export const statueAward="ARCADE: Thalia · Theatre masks"
export const wreckAward="ARCADE: Shipwreck · Salvage"
type Persisted = {
  drowned?:boolean;outfit?:Outfit;
  wearSuit?:boolean;
  powerOn?: boolean;
  zone?: Zone;
  unlocked?: string[];
  careerStep?: number;
  bristolStep?: number;
  academyStep?: number;
  quality?: string;
  reducedMotion?: boolean;
  master?: number;
  ambience?: number;
  sfx?: number;
};
type GameState = {
  pause:boolean;turbo:SpeedMode;settings:boolean;ending:boolean;
  returning:boolean;arrival:number;pet:null|{x:number,z:number,start:number,paused?:number}; driving:boolean; home:number;
  wearSuit:boolean;
  drowned:boolean;firstDrowning:()=>void;outfit:Outfit; dress:(o:Outfit)=>void;
  air:number;
  edge:string;
  seat: null | { x: number; z: number; yaw: number };
  challenge: Challenge | null;
  prompt: string | null;
  burst: number;
  started: boolean;
  quickCv: boolean;
  mapOpen: boolean;
  skillsOpen: boolean;
  powerOn: boolean;
  zone: Zone;
  cinematic: string | null;
  playerPosition: [number, number, number];
  dialogue: Dialogue;
  flying:boolean;
  awardDetail:string|null;
  pendingAwards:string[];
  achievement: string | null;
  unlocked: string[];
  careerStep: number;
  bristolStep: number;
  academyStep: number;
  start: () => void;
  toggleCv: () => void;
  toggleMap: () => void;
  toggleSkills: () => void;
  setZone: (z: Zone) => void;
  travelTo: (z: Zone, title?: string, subtitle?: string, carry?:boolean) => void;
  endCinematic: () => void;
  replayCinematic: () => void;
  setPlayerPosition: (p: [number, number, number]) => void;
  setDialogue: (d: Dialogue) => void;
  unlock: (a: string) => void;
  resetProgress: () => void;
};
export const SAVE_KEY = "felipe-exe-challenges-v1",
  SEEN_KEY = "felipe-exe-cinematics-v099";

import {oceanKeys} from './Ocean'
import {milestones,mastery,required} from './catalog'
const zones:Zone[]=['beginning','university','developer-city','bristol','academy']
export function readZones(key:string):Zone[]{
 const raw=readJSON(key,1024)
 return Array.isArray(raw)?zones.filter(z=>raw.includes(z)):[]
}
const seen=()=>readZones(SEEN_KEY)
const version=1
const raw=readJSON(SAVE_KEY)
const valid=raw!==null&&typeof raw==='object'&&!Array.isArray(raw)
const record:Record<string,unknown>=valid?raw as Record<string,unknown>:{}
// Older saves had no version. Keep unknown future saves intact until reset.
const future=record.version!==undefined&&record.version!==version
function restore(data:Record<string,unknown>){
 const entries=data.unlocked
 const unlocked=Array.isArray(entries)?[...new Set(entries.filter((k):k is string=>typeof k==='string'&&milestones.includes(k)))]:[]
 const count=(prefix:string)=>unlocked.filter(k=>k.startsWith(prefix)).length
 const has=(k:string)=>unlocked.includes(k)
 if(has(mastery)&&!required.every(has))unlocked.splice(unlocked.indexOf(mastery),1)
 const careerStep=count('CAREER: '),bristolStep=count('BRISTOL: '),academyStep=count('TEACHING: ')
 const powerOn=has('FIRST SPARK'),drowned=data.drowned===true
 const maxZone=!powerOn?0:!has('HELLO, ENGINEER')?1:careerStep<5?2:!has('ENGLISH MODE ACTIVATED')?3:4
 const zone=zones.slice(0,maxZone+1).find(z=>z===data.zone)??'beginning'
 const skins:Outfit[]=['Normal','Hero','Pirate','Skeleton','Alien','Statue']
 const requested=skins.find(s=>s===data.outfit)??(data.outfit===undefined&&data.wearSuit!==false?'Hero':'Normal')
 const outfit=hasOutfit(requested,{unlocked,drowned})?requested:'Normal'
 return {unlocked,zone,outfit,powerOn,drowned,careerStep,bristolStep,academyStep}
}
const persist = (get: any, extra: Persisted = {}) => {
  try {
    if(future){window.dispatchEvent?.(new Event("progress-temporary"));return}
    const stored=storage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version,drowned:get().drowned,outfit:get().outfit,wearSuit:get().wearSuit, powerOn: get().powerOn,
        zone: get().zone,
        unlocked: get().unlocked,
        careerStep: get().careerStep,
        bristolStep: get().bristolStep,
        academyStep: get().academyStep,
        ...extra,
      }),
    );
    if(stored)window.dispatchEvent?.(new Event("progress-saved"))
  } catch {}
};
const titles: Record<Zone, [string, string]> = {
  beginning: [
    "THE BEGINNING",
    "Where systems, electricity and curiosity started.",
  ],
  university: ["UNIVERSITY", "Build the foundations · Computer Engineering"],
  "developer-city": [
    "DEVELOPER CITY",
    "From first commit to production software.",
  ],
  bristol: ["BRISTOL", "English → International Mode"],
  academy: ["THE ACADEMY", "Developer → Teacher"],
};
let cinemaTimer: number | undefined;
const cinema = (set: any, z: Zone, force = false) => {

  if (!force && seen().includes(z)) return;
  clearTimeout(cinemaTimer);
  const [t, sub] = titles[z];
  set({ cinematic: `${z}|||${t}|||${sub}` });
  if (!seen().includes(z))
    storage.setItem(SEEN_KEY, JSON.stringify([...seen(), z]));
  cinemaTimer = window.setTimeout(() => set({ cinematic: null }), 5000);
};
export const skeletonAward="ARCADE: Lost sailor · Bone pairs"
export const ownsSkeleton=(s:Pick<GameState,"drowned"|"unlocked">)=>s.drowned||s.unlocked.includes(skeletonAward)
export const walksUnderwater=(o:Outfit)=>o==="Skeleton"||o==="Statue"
export function hasOutfit(o:Outfit,s:Pick<GameState,"unlocked"|"drowned">){
  if(o==="Normal")return true
  if(o==="Skeleton")return ownsSkeleton(s)
  return s.unlocked.includes(({Hero:"BRISTOL: Telephone box",Pirate:wreckAward,Alien:"ARCADE: UFO · Signal repair",Statue:statueAward})[o])
}
const initial=restore(future?{}:record)
const savedOutfit=initial.outfit
export const useGame = create<GameState>((set, get) => ({
  returning:false,arrival:0,pet:null,driving:false,home:0,wearSuit:savedOutfit==="Hero"&&!!initial.unlocked?.includes("BRISTOL: Telephone box"),air:100,edge:"",
  outfit:savedOutfit,drowned:!!initial.drowned,
  firstDrowning:()=>{
    if(ownsSkeleton(get()))return
    set({drowned:true,outfit:"Skeleton",wearSuit:false,air:100})
    persist(get)
  },
  dress:(outfit)=>{
    const g=get()
    if(g.driving)return
    if(!hasOutfit(outfit,g))return
    set({outfit,turbo:outfit==="Normal"&&g.turbo===2?1:g.turbo,wearSuit:outfit==="Hero",air:needsAir(outfit)?g.air:100})
    persist(get)
  },
  challenge: null,
  prompt: null,
  burst: 0,
  seat: null,
  started: false,pause:false,turbo:0,settings:false,ending:false,
  quickCv: false,
  mapOpen: false,
  skillsOpen: false,
  powerOn: !!initial.powerOn,
  zone: initial.zone || "beginning",
  cinematic: null,
  playerPosition: [0, 1, 8],
  dialogue: null,
  flying:false,awardDetail:null,pendingAwards:[],achievement:null,
  unlocked: initial.unlocked || [],
  careerStep: initial.careerStep || 0,
  bristolStep: initial.bristolStep || 0,
  academyStep: initial.academyStep || 0,
  start: () => {
    set({ started: true });

  },
  toggleCv: () =>
    set((s) => ({ quickCv: !s.quickCv, mapOpen: false, skillsOpen: false })),
  toggleMap: () =>
    set((s) => ({ mapOpen: !s.mapOpen, quickCv: false, skillsOpen: false })),
  toggleSkills: () =>
    set((s) => ({ skillsOpen: !s.skillsOpen, quickCv: false, mapOpen: false })),

  setZone: (zone) => get().travelTo(zone),
  travelTo: (zone,_title,_subtitle,carry=false) => {
    const g = get();
    if (g.cinematic || g.challenge) return;
    if (zone !== "beginning" && !g.powerOn) return;
    if (
      ["developer-city", "bristol", "academy"].includes(zone) &&
      !g.unlocked.includes("HELLO, ENGINEER")
    )
      return;
    if (["bristol", "academy"].includes(zone) && g.careerStep < 5) return;
    if (zone === "academy" && !g.unlocked.includes("ENGLISH MODE ACTIVATED"))
      return;
    const order=["beginning","university","developer-city","bristol","academy"]
    set({turbo:carry?g.turbo:0,returning:!_subtitle&&order.indexOf(zone)===order.indexOf(g.zone)-1,pet:null,driving:carry&&g.driving,seat:null,prompt:null,dialogue:null,burst:0,zone,quickCv:false,mapOpen:false,skillsOpen:false,playerPosition:[0,.1,27],edge:"",air:100})
    persist(get, { zone });

  },
  endCinematic: () => {
    clearTimeout(cinemaTimer);
    set({ cinematic: null });
  },
  replayCinematic: () => {
    set({turbo:0,returning:false,playerPosition:[0,.1,27],arrival:get().arrival+1,driving:false,pet:null,seat:null,prompt:null,challenge:null,dialogue:null,edge:"",air:100,mapOpen:false,skillsOpen:false,quickCv:false})
    cinema(set,get().zone,true)
  },
  setPlayerPosition: (playerPosition) => set({ playerPosition }),
  setDialogue: (dialogue) => set({ dialogue }),
  unlock: (a) => {
    if (get().unlocked.includes(a)) return;
    const firstBones=a===skeletonAward&&!ownsSkeleton(get())
    const unlocked = [...get().unlocked, a];
    const explorer=!unlocked.includes('OCEAN EXPLORER')&&oceanKeys.every(key=>unlocked.includes(key))
    if(explorer)unlocked.push('OCEAN EXPLORER')
    const count = (prefix: string) =>
      unlocked.filter((x) => x.startsWith(prefix)).length;
    set({
      unlocked,
      pendingAwards:[...get().pendingAwards,a,...(explorer?['OCEAN EXPLORER']:[])],
      powerOn: unlocked.includes("FIRST SPARK"),
      careerStep: count("CAREER: "),
      bristolStep: count("BRISTOL: "),
      academyStep: count("TEACHING: "),
    });
    if(a==="BRISTOL: Telephone box")get().dress("Hero")
    else if(firstBones)get().dress("Skeleton")
    else if(a===statueAward)get().dress("Statue")
    else if(a===wreckAward)get().dress("Pirate")
    else if(a==="ARCADE: UFO · Signal repair")get().dress("Alien")
    persist(get);
  },

  resetProgress: () => {
    storage.removeItem(SAVE_KEY);
    storage.removeItem(SEEN_KEY);
    storage.removeItem("archipelago-active-ms");storage.removeItem("archipelago-visited");

    location.reload();
  },
}));

export function sceneReady(zone:Zone){if(useGame.getState().zone===zone)cinema(useGame.setState,zone)}
