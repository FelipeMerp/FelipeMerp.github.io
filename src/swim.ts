// Exponential approach to the waterline in units per second. Limiting the
// last step prevents the alternating gravity / full-thrust surface bounce.
export function ascent(y:number,target:number,dt:number){
 const dy=target-y
 if(Math.abs(dy)<.0001)return 0
 return Math.max(-3.2,Math.min(4.5,-Math.expm1(-6*dt)*dy/dt))
}
export function swimPitch(vertical:number){
 return 1.17-Math.max(-.45,Math.min(.95,vertical*.115))
}
