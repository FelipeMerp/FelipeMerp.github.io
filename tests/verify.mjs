import {build} from 'esbuild'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import * as three from 'three'
const loadModule=createRequire(import.meta.url)
// The test bundle uses CommonJS, but Three.js is moving to ESM-only.
const load=id=>id==='three'?three:loadModule(id)
const result=await build({stdin:{contents:'export * from "./src/cinematicInput";export * from "./src/store";export * from "./src/challenges";export * from "./src/Ocean";export * from "./src/coast";export * from "./src/swim";export * from "./src/drive";export * from "./src/Music";export * from "./src/habitat"',resolveDir:process.cwd()},bundle:true,external:['react','three'],write:false,platform:'node',format:'cjs'})
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
globalThis.window={setTimeout:()=>0}
function restore(){
 const mod={exports:{}}
 Function('module','require',result.outputFiles[0].text)(mod,load)
 return mod.exports
}
const {useGame:g,offices,labs,bristol,lessons,phone,whaleQuiz,draw,oceanKeys,needsAir,walksUnderwater,nearestShore,coast,sea}=restore()
const bank=JSON.parse(readFileSync('src/bank.json','utf8'))
let count=0
for(const task of [...offices,...Object.values(labs),...bristol,...lessons,phone,whaleQuiz]){
 const variants=bank[task.title]||[]
 assert.equal(variants.length,4,task.title)
 for(const alt of [{},...variants]){
  const item={...task,...alt}
  assert.ok(item.question&&item.answer)
  if(item.options){assert.equal(item.options.length,4);assert.equal(item.options.filter(v=>v===item.answer).length,1,item.title)}
  count++
 }
 for(let i=0;i<15;i++)assert.ok(draw(task).answer)
}
console.log(count,'question variants')
const state=g.getState,win=k=>state().unlock(k),travel=z=>state().travelTo(z)
travel('academy');assert.equal(state().zone,'beginning')
win('FIRST SPARK');win('FIRST SPARK');assert.equal(state().unlocked.length,1)
travel('university');assert.equal(state().zone,'university')
travel('developer-city');assert.equal(state().zone,'university')
Object.keys(labs).forEach(k=>win('SKILL: '+k))
win('HELLO, ENGINEER');travel('developer-city');assert.equal(state().zone,'developer-city')
for(const company of offices){travel('bristol');assert.equal(state().zone,'developer-city');win('CAREER: '+company.title)}
travel('bristol');assert.equal(state().zone,'bristol')
win('BRISTOL: Telephone box');assert.equal(state().outfit,'Hero')
g.setState({driving:true});state().dress('Normal');assert.equal(state().outfit,'Hero')
g.setState({driving:false})
travel('academy');assert.equal(state().zone,'bristol')
win('ENGLISH MODE ACTIVATED');travel('academy');assert.equal(state().zone,'academy')
oceanKeys.forEach(win)
assert.ok(state().unlocked.includes('OCEAN EXPLORER'))
for(let skin of ['Hero','Statue','Alien','Pirate','Skeleton','Normal']){
 state().dress(skin);assert.equal(state().outfit,skin)
 assert.equal(needsAir(skin),['Normal','Pirate'].includes(skin))
 assert.equal(walksUnderwater(skin),['Statue','Skeleton'].includes(skin))
}
assert.deepEqual(restore().useGame.getState().unlocked,state().unlocked)
for(let z of ['bristol','developer-city','university','beginning']){travel(z);assert.equal(state().zone,z);assert.ok(state().returning)}
for(let i=0;i<36;i++){
 const p=nearestShore(82*Math.sin(i),82*Math.cos(i),()=>true)
 assert.ok(coast(p.x,p.z).y>sea)
}
console.log('Travel, outfit locks, oxygen, discoveries, saves and 36 shore positions OK')
const {ascent,swimPitch}=restore()
for(const hz of [20,30,60,90,120,144]){
 const dt=1/hz,target=sea-.91
 let y=-15
 for(let i=0;i<10*hz;i++){
   const vy=ascent(y,target,dt)
   y+=vy*dt
   assert.ok(vy>=0&&vy<=4.5&&y<=target+.000001)
 }
 assert.ok(Math.abs(y-target)<.001)
 assert.equal(ascent(y,target,dt),0)
}
assert.ok(swimPitch(4.5)<swimPitch(0)&&swimPitch(0)<swimPitch(-3))
for(let i=0;i<72;i++) for(let r=0;r<=9;r++)
 assert.equal(coast(-23+r*Math.cos(i),-80+r*Math.sin(i)).y,-19.1)
g.setState({driving:true})
for(const suit of ['Hero','Statue','Alien','Pirate','Skeleton']){
 state().dress(suit);assert.equal(state().outfit,'Normal')
}
console.log('Swim pitch, six surface rates, level seabed and vehicle outfit restrictions OK')
for(const outfit of ['Normal','Pirate','Hero','Alien','Skeleton','Statue']){
 assert.equal(needsAir(outfit,true),false)
 assert.equal(needsAir(outfit,false),['Normal','Pirate'].includes(outfit))
}
for(const [x,z] of [[74,43],[79,34],[69,52]])
 for(let dx=-6;dx<=6;dx++)for(let dz=-6;dz<=6;dz++)
   assert.equal(coast(x+dx,z+dz).y,-14.55)
assert.equal(JSON.parse(readFileSync('src/es.json','utf8'))['OCEAN: Whale song'],'UN BALLENATO DESESPERADO')
console.log('Air in both vehicle forms, three level house lots and saved whale award key OK')
const {nextSpeed,desktopMusic,useGame:game,sidestep}=restore()
for(const outfit of ['Normal','Hero','Alien','Pirate','Statue','Skeleton'])for(const driving of [false,true]){
 let turbo=0
 for(const expected of driving||outfit!=='Normal'?[1,2,0]:[1,0]){
   turbo=nextSpeed({turbo,driving,outfit})
   assert.equal(turbo,expected)
 }
}
for(let i=0;i<36;i++){
 const yaw=i*Math.PI/18
 const v=sidestep(0,0,3*Math.sin(yaw),3*Math.cos(yaw),yaw,(x,z)=>x<0)
 assert.ok(v&&v[0]<0&&Math.abs(v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw))>=3.15)
}
globalThis.addEventListener=globalThis.removeEventListener=globalThis.cancelAnimationFrame=()=>{}
let frame
globalThis.requestAnimationFrame=f=>{frame=f;return 1}
globalThis.document={hidden:false,addEventListener,removeEventListener}
const played=[]
globalThis.Audio=class{
 constructor(src){this.src=src;this.paused=true}
 async play(){this.paused=false;played.push(this)}
 pause(){this.paused=true}
}
game.setState({started:true,outfit:'Normal'})
const stop=desktopMusic()
frame(performance.now()+1000)
for(const outfit of ['Hero','Alien','Hero','Alien']){
 game.setState({outfit})
 const track=played.at(-1)
 assert.equal(track.loop,false)
 assert.equal(track.src,outfit==='Hero'?'/music/superheroe.mp3':'/music/alien.mp3')
 frame(performance.now()+1000)
 track.onended()
 frame(performance.now()+1000)
 assert.equal(played.at(-1).src,"/music/normal.mp3")
 assert.equal(played.at(-1).loop,true)
 assert.equal(game.getState().outfit,outfit)
 const n=played.length
 game.setState({turbo:1})
 assert.equal(played.length,n)
}
assert.ok(played[0].paused&&played[0].loop&&played[0].src==='/music/normal.mp3')
game.setState({outfit:'Hero'})
const late=played.at(-1).onended
game.setState({outfit:'Pirate'})
late()
assert.equal(played.at(-1).src,'/music/pirata.mp3')
assert.equal(played.at(-1).loop,true)
game.setState({pause:true})
assert.equal(played.at(-1).paused,true)
game.setState({pause:false})
assert.equal(played.at(-1).paused,false)
stop()
console.log('Speed cycles, NPC clearance and audio transitions OK')
const {driveStep,suspension}=restore()
delete globalThis.window;delete globalThis.document
const R=(await import('@dimforge/rapier3d-compat')).default
await R.init()
function course(depth,grade,throttle=31){
 const world=new R.World({x:0,y:0,z:0})
 const geometry=[],indices=[]
 for(let i=0;i<=200;i++){
  const z=40-i*.75,y=depth+grade*Math.max(0,Math.min(16,25-z))
  geometry.push(-6,y,z,6,y,z)
  const j=2*i
  if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
 }
 world.createCollider(R.ColliderDesc.trimesh(new Float32Array(geometry),new Uint32Array(indices)).setFriction(0))
 const rb=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,depth+.045,35).lockRotations().setCcdEnabled(false))
 for(const x of [-.73,.73])for(const z of [-1.39,1.61])
  world.createCollider(R.ColliderDesc.ball(.34).setTranslation(x,.345,z).setFriction(0),rb)
 world.createCollider(R.ColliderDesc.roundCuboid(.97,.337,2.43,.09).setTranslation(0,.59,.05).setFriction(0),rb)
 world.step()
 let lastZ=35,minTravel=Infinity,launches=0,lift=0,air=0,min=Infinity,landed=false,maxDelta=0,prev=0
 const r=suspension()
 for(let i=0;i<240;i++){
  const p=rb.translation(),v=rb.linvel()
  if(p.z< -75)break
  const probe=(x,z)=>{
    const hit=world.castRay(new R.Ray({x,y:p.y+2.7,z},{x:0,y:-1,z:0}),6,true,R.QueryFilterFlags.ONLY_FIXED)
    return hit?p.y+2.7-hit.timeOfImpact:depth+16*grade
  }
  if(i>2)minTravel=Math.min(minTravel,(lastZ-p.z)*60)
  lastZ=p.z
  const wasAir=r.air
  driveStep(r,p,v,0,throttle,1/60,probe)
  const a=r.pitch/2
  rb.setRotation({x:Math.sin(a),y:0,z:0,w:Math.cos(a)},true)
  rb.setLinvel({x:0,y:r.vy,z:-r.advance},true)
  if(!wasAir&&r.air)launches++
  if(r.air)air++
  if(air&&!r.air)landed=true
  if(p.z<9)lift=Math.max(lift,p.y-depth-16*grade)
  if(i>2)min=Math.min(min,-v.z)
  maxDelta=Math.max(maxDelta,Math.abs(prev-r.pitch));prev=r.pitch
  world.step()
 }
 world.free()
 return {depth,grade,lift,air,min,landed,maxDelta,minTravel,launches}
}
const road=course(-12,0),dry=course(0,.15),wet=course(-12,.15)
console.log(road,dry,wet)
assert.ok(road.minTravel>30.9&&road.launches===0)
for(const result of [dry,wet]){
 assert.equal(result.launches,1)
 assert.ok(result.landed&&result.minTravel>27&&result.lift>.1&&result.lift<.4&&result.air<30&&result.maxDelta<.04)
}
assert.ok(wet.air>dry.air)
console.log('Vehicle movement and ramp landings OK')
const {steer,traction}=restore()
for(const sign of [-1,1]){
 const r=suspension()
 r.air=true;r.advance=31
 const yaw=steer(0,sign,31,true,1/60)
 const speed=traction(31,-31,true,1/60)
 assert.ok(speed<31&&yaw*sign<0)
 driveStep(r,{x:0,y:.5,z:0},{x:0,y:0,z:-31},yaw,speed,1/60,()=>0)
 assert.ok(r.air&&-Math.sin(yaw)*r.advance*sign>0&&r.advance<31)
}
assert.equal(course(-12,.08).launches,0)
assert.ok(course(-12,.35).launches<=1)
console.log('Air steering, braking and short hops OK')

// check the shipped registry, including the unlock keys from old saves.
const registry=await build({stdin:{contents:'export * from "./src/Awards";export {activities} from "./src/Arcade";export {tr} from "./src/Language"',resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',write:false,packages:'external',loader:{'.css':'empty'}})
function menu(search,stored,language){
 const mod={exports:{}}
 Function('module','require','document','location','navigator','localStorage',registry.outputFiles[0].text)(
  mod,load,{documentElement:{}},{search},{languages:[language]},{getItem:k=>k==='islands-locale'?stored:null})
 return mod.exports
}
const {required,milestones,mastery,activities,tr}=menu('',null,'es-ES')
assert.equal(tr('Classroom'),'Aula')
assert.equal(menu('','en','es-ES').tr('Classroom'),'Classroom')
assert.equal(menu('?lang=es','en','en-US').tr('Classroom'),'Aula')
assert.equal(menu('',null,'de-DE').tr('Classroom'),'Classroom')
assert.equal(required.length,54)
assert.equal(milestones.length,55)
assert.equal(new Set(milestones).size,55)
assert.ok(!required.includes(mastery))
for(const key of [...oceanKeys,...activities.map(([t])=>'ARCADE: '+t),...offices.map(t=>'CAREER: '+t.title),...lessons.map(t=>'TEACHING: '+t.title),...[...bristol,phone].map(t=>'BRISTOL: '+t.title)])assert.ok(required.includes(key),key)
for (const lang of ['es','en']) assert.ok(readFileSync('public/Felipe-Merida-'+lang+'.pdf').subarray(0,5).toString()==='%PDF-')
console.log('55 unique milestones, legacy keys, four locale cases and PDF headers OK')

// Simulate restricted browser policies and malformed local state.
const saved=new Map(data)
const key='felipe-exe-challenges-v1'
for(const raw of ['{','null','"x"','[]','{"unlocked":"ALL"}','x'.repeat(20000)]){
 data.set(key,raw)
 assert.deepEqual(restore().useGame.getState().unlocked,[])
}
data.set(key,JSON.stringify({outfit:'Hero',unlocked:['FIRST SPARK',null,5,'FIRST SPARK','bad'],drowned:'false',careerStep:999,zone:'academy',wearSuit:true}))
const oldGame=restore().useGame.getState()
assert.equal(oldGame.outfit,'Normal')
assert.equal(oldGame.zone,'beginning')
assert.equal(oldGame.careerStep,0)
assert.equal(oldGame.drowned,false)
assert.deepEqual(oldGame.unlocked,['FIRST SPARK'])
data.set('visits','{"not":"an array"}')
assert.deepEqual(restore().readZones('visits'),[])
data.set('visits','["academy","academy",null,"other"]')
assert.deepEqual(restore().readZones('visits'),['academy'])
const prevStorage=globalThis.localStorage
globalThis.window={setTimeout:()=>0,dispatchEvent:()=>true}
data.set(key,'{"version":123}')
restore().useGame.getState().unlock('FIRST SPARK')
assert.equal(data.get(key),'{"version":123}')
data.set(key,JSON.stringify({unlocked:['FIRST SPARK','BRISTOL: Telephone box'],outfit:'Hero',zone:'university'}))
const legacy=restore().useGame.getState()
assert.equal(legacy.outfit,'Hero')
assert.equal(legacy.zone,'university')
legacy.unlock('SKILL: WEB')
assert.equal(JSON.parse(data.get(key)).version,1)
for(const fail of ['get','set']){
 const deny=()=>{throw new Error('Storage unavailable')}
 if(fail==='get')Object.defineProperty(globalThis,'localStorage',{configurable:true,get:deny})
 else Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem:deny,removeItem:deny}})
 const m=restore()
 m.useGame.getState().unlock('FIRST SPARK')
 assert.ok(m.useGame.getState().powerOn)
 m.useGame.getState().travelTo('university')
 assert.equal(m.useGame.getState().zone,'university')
}
Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:prevStorage})
{
 const future=JSON.stringify({version:99,padding:'z'.repeat(20000)})
 data.set(key,future)
 restore().useGame.getState().unlock('FIRST SPARK')
 assert.equal(data.get(key),future)
 data.delete(key)
 const a=restore().useGame.getState(),b=restore().useGame.getState()
 a.unlock('FIRST SPARK')
 const first=data.get(key)
 assert.ok(first)
 b.unlock('SKILL: WEB')
 assert.equal(data.get(key),first)
 let alerts=0,reloads=0
 globalThis.window.alert=()=>alerts++
 globalThis.document={documentElement:{lang:'es'}}
 globalThis.location={reload:()=>reloads++}
 const remove=prevStorage.removeItem
 prevStorage.removeItem=()=>{throw Error('blocked')}
 a.resetProgress()
 assert.equal(alerts,1)
 assert.equal(reloads,0)
 assert.equal(data.get(key),first)
 prevStorage.removeItem=remove
 a.resetProgress()
 assert.equal(reloads,1)
 assert.ok(!data.has(key))
 delete globalThis.location
 delete globalThis.document
}
{
 data.clear()
 data.set('archipelago-active-ms','3200')
 data.set('archipelago-visited','["beginning"]')
 data.set('felipe-exe-cinematics-v099','["university"]')
 const a=restore(),b=restore()
 const locks=Object.getOwnPropertyDescriptor(navigator,'locks')
 let denied=false,failures=0,reloads=0
 Object.defineProperty(navigator,'locks',{configurable:true,value:{
  request:async(name,fn)=>{await Promise.resolve();if(denied)throw Error('Lock unavailable');return fn()}
 }})
 const settle=()=>new Promise(resolve=>setImmediate(resolve))
 globalThis.document={documentElement:{lang:'en'}}
 globalThis.location={reload:()=>reloads++}
 window.alert=()=>failures++
 try{
  a.visit('academy')
  await settle()
  const current=data.get(key),record=JSON.parse(current)
  assert.equal(record.activeMs,3200)
  assert.deepEqual(record.watched,['university'])
  assert.deepEqual(record.visited,['beginning','academy'])
  b.saveTime(9000)
  await settle()
  assert.equal(data.get(key),current)
  assert.ok(b.changedElsewhere())
  const other=restore(),read=prevStorage.getItem
  prevStorage.getItem=()=>{throw Error('Read failed')}
  other.useGame.getState().unlock('FIRST SPARK')
  await settle()
  prevStorage.getItem=read
  assert.equal(data.get(key),current)
  assert.equal(other.writable(),false)
  denied=true
  a.useGame.getState().resetProgress()
  await settle()
  assert.equal(failures,1)
  assert.equal(data.get(key),current)
  denied=false
  a.saveTime(4000)
  await settle()
  assert.equal(JSON.parse(data.get(key)).activeMs,4000)
  a.useGame.getState().resetProgress()
  await settle()
  assert.equal(reloads,1)
  assert.equal(data.size,0)
 }finally{
  if(locks)Object.defineProperty(navigator,'locks',locks)
  else delete navigator.locks
  delete globalThis.location
  delete globalThis.document
 }
 console.log('Async lock recovery, migration, stale tabs and persistent read failures OK')
}
data.clear();saved.forEach((v,k)=>data.set(k,v))
console.log('malformed, legacy and future saves, blocked storage and quota errors OK')

// Route the skip key exclusively to the intro, including OS auto-repeat.
{
 const listeners=new Map()
 const previous=globalThis.window
 globalThis.window={
  addEventListener:(type,fn,capture)=>{if(type==="keydown")assert.equal(capture,true);listeners.set(type,fn)},
  removeEventListener:(type,fn)=>{if(listeners.get(type)===fn)listeners.delete(type)}
 }
 try{
  let intro=true,skips=0
  const stop=restore().cinematicInput(()=>intro,()=>{intro=false;skips++})
  const press=(code='Space',repeat=false)=>{
   let blocked=false,prevented=false
   listeners.get('keydown')({code,repeat,preventDefault(){prevented=true},stopImmediatePropagation(){blocked=true}})
   assert.equal(prevented,blocked)
   return blocked
  }
  assert.equal(press('KeyW'),false)
  assert.equal(press(),true)
  assert.equal(press('Space',true),true)
  assert.equal(skips,1)
  listeners.get('keyup')({code:'Space'})
  assert.equal(press(),false)
  intro=true
  assert.equal(press(),true)
  listeners.get('blur')()
  assert.equal(press(),false)
  stop()
  assert.equal(listeners.size,0)
  console.log('skip, held Space, fresh jump and blur OK')
 }finally{globalThis.window=previous}
}
