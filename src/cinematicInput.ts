// Capture before Drei's KeyboardControls. preventDefault alone still lets
// the gameplay listeners record Space as held for the next physics frame.
export function cinematicInput(active:()=>boolean, skip:()=>void) {
  let consumed=false
  function release(){consumed=false}
  function keyup(e:KeyboardEvent){if(e.code==='Space')release()}
  function keydown(e:KeyboardEvent){
    if(e.code!=='Space')return
    if(!e.repeat)release() // recover if the browser missed a keyup
    if(!consumed&&!active())return
    e.preventDefault()
    e.stopImmediatePropagation()
    consumed=true
    if(!e.repeat)skip()
  }
  window.addEventListener('keydown',keydown,true)
  window.addEventListener('keyup',keyup,true)
  window.addEventListener('blur',release)
  return ()=>{
    window.removeEventListener('keydown',keydown,true)
    window.removeEventListener('keyup',keyup,true)
    window.removeEventListener('blur',release)
  }
}
