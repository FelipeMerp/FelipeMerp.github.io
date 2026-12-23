import {plants} from './MarinePlants'
self.onmessage=({data})=>{
  const {position,normal,color}=plants(data).attributes
  self.postMessage({position:position.array,normal:normal.array,color:color.array},
    {transfer:[position.array.buffer,normal.array.buffer,color.array.buffer]})
}
