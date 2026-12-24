import {sea} from './coast'
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
const follow=(a:number,b:number,k:number,dt:number)=>a+(b-a)*(-Math.expm1(-k*dt))
export function suspension(){
 return {air:false,advance:0,vy:0,pitch:0,roll:0,airtime:0,lastSlope:0}
}
type Ride=ReturnType<typeof suspension>
type Point={x:number,y:number,z:number}
export function driveStep(r:Ride,p:Point,v:Point,yaw:number,speed:number,dt:number,sample:(x:number,z:number)=>number){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 // Project axle spacing onto the horizontal plane on steep inclines.
 const front=-1.39*Math.cos(r.pitch),rear=1.61*Math.cos(r.pitch),w=.88*Math.cos(r.roll)
 const lead=clamp(speed*dt*1.65,-.85,.85)
 const height=(x:number,z:number)=>sample(p.x+x*c+(z-lead)*s,p.z-x*s+(z-lead)*c)
 const fl=height(-w,front),fr=height(w,front),rl=height(-w,rear),rr=height(w,rear)
 const f=(fl+fr)/2,b=(rl+rr)/2
 const slope=clamp(Math.atan2(f-b,rear-front),-.94,.94)
 const bank=clamp(Math.atan2(fr+rr-fl-rl,4*w),-.72,.72)
 const floor=(rear*f-front*b)/(rear-front)-lead*Math.tan(slope)
 const gap=p.y-floor
 const wet=clamp((sea+.2-p.y)/1.2,0,1)
 const gravity=9.81-3.31*wet
 const tangent=speed*Math.sin(slope)
 const free=v.y-gravity*dt
 // A crest leaves the wheels unloaded. Retain the launch velocity instead of
 // forcing the chassis to track the falling terrain.
 const crest=speed*(r.lastSlope-slope)>.045
 r.lastSlope=slope
 if(!r.air&&(gap>.22||(crest&&gap>.015&&v.y>1.25&&free-tangent>.4&&Math.abs(speed)>4))){
   r.air=true
   r.advance=v.x*(-s)+v.z*(-c)
   r.airtime=0
 }
 if(r.air&&((gap<.105&&free<=tangent+.3)||(r.airtime>.08&&v.y-r.vy>1.2&&r.vy<0)))r.air=false
 if(r.air){
   r.airtime+=dt
   const aim=Math.atan2(free*Math.sign(r.advance),Math.max(4,Math.abs(r.advance)))
   r.pitch=follow(r.pitch,clamp(aim,-.53,.53),3.7,dt)
   r.roll=follow(r.roll,0,3.8,dt)
   r.vy=r.airtime<=dt?Math.min(free,5.6-wet*1.1):free
   // Keep horizontal momentum until landing, with light water resistance.
   r.advance*=Math.exp(-wet*.045*dt)
 }else{
   r.airtime=0
   r.pitch=follow(r.pitch,slope,16,dt)
   r.roll=follow(r.roll,bank,12,dt)
   r.advance=speed*Math.cos(slope)
   // Feed forward the road gradient and absorb small height errors.
   const trim=clamp((.045-gap)*12,-1.7,3)
   r.vy=follow(v.y,tangent+trim,27,dt)
 }
 return r
}
