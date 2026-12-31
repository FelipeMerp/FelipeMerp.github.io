export const touchMode=()=>typeof document!=='undefined'&&document.documentElement?.classList?.contains('touch-play')
export function key(code:string,down:boolean){
 window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code==='Space'?' ':code.replace(/^Key/,'').toLowerCase(),cancelable:true}))
}
export function tap(code:string){key(code,true);key(code,false)}

export const axis={x:0,z:0}
