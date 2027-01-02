import {readFileSync as read,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {PDFDocument,PDFDict,PDFArray,PDFName,PDFStream} from 'pdf-lib'
import {build} from 'esbuild'
import {strict as assert} from 'node:assert'
const manifest=JSON.parse(read('tests/resources.json'))
const limits=new Map()
const files=readdirSync('public',{recursive:true}).map(f=>'public/'+f).filter(f=>/\.(pdf|glb|bin|svg|mp3|woff2?|png)$/i.test(f))
assert.deepEqual(files.sort(),Object.keys(manifest).sort())
for(const path of files){
 const bytes=read(path)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest[path],path)
 if(path.endsWith('.svg')){
  const svg=bytes.toString()
  assert.doesNotMatch(svg,/<(?!\/?(?:svg|circle|path|rect|text|tspan)\b)|\son\w+\s*=|href\s*=|url\s*\(|javascript:|data:|&|style\s*=/i,path)
 }
 if(path.endsWith('.glb')){
  assert.ok(bytes.length<16*1024*1024&&bytes.toString('ascii',0,4)==='glTF')
  const n=i=>bytes.readUInt32LE(i)
  assert.ok(n(4)===2&&n(8)===bytes.length&&n(16)===0x4e4f534a&&n(12)%4===0)
  const end=20+n(12)
  assert.ok(end+8<=bytes.length&&n(end+4)===0x004e4942&&end+8+n(end)===bytes.length)
  const gltf=JSON.parse(bytes.toString('utf8',20,end))
  assert.equal(gltf.asset.version,'2.0')
  assert.ok(gltf.buffers.length===1||gltf.buffers.length===2)
  if(gltf.buffers[1])assert.ok(gltf.buffers[1].extensions.EXT_meshopt_compression.fallback===true&&gltf.buffers[1].byteLength<=16*1024*1024)
  assert.ok(gltf.buffers[0].byteLength<=n(end)&&gltf.buffers[0].byteLength>=n(end)-3)
  for(const entry of [...gltf.buffers,...gltf.images??[]])assert.ok(!('uri' in entry))
  for(const view of gltf.bufferViews){
   const start=view.byteOffset??0
   assert.ok(Number.isSafeInteger(view.buffer)&&Number.isSafeInteger(start)&&start>=0&&Number.isSafeInteger(view.byteLength)&&view.byteLength>0&&start+view.byteLength<=gltf.buffers[view.buffer].byteLength)
   const packed=view.extensions?.EXT_meshopt_compression
   if(view.buffer===1)assert.ok(packed)
   if(packed){
    const offset=packed.byteOffset??0
    assert.ok(packed.buffer===0&&Number.isSafeInteger(offset)&&offset>=0&&Number.isSafeInteger(packed.byteLength)&&packed.byteLength>0&&offset+packed.byteLength<=gltf.buffers[0].byteLength)
    assert.equal(packed.count*packed.byteStride,view.byteLength)
   }
  }
  for(const img of gltf.images??[])assert.ok(gltf.bufferViews[img.bufferView]&&['image/jpeg','image/png','image/webp'].includes(img.mimeType),path)
  if(path.endsWith('stylized_tree.glb'))for(const mesh of gltf.meshes)for(const p of mesh.primitives){
   limits.set(gltf.accessors[p.indices].count,gltf.accessors[p.attributes.POSITION].count)
  }
 }
 if(path.endsWith('.pdf')){
  assert.ok(bytes.length<4*1024*1024)
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true})
  assert.ok(!doc.isEncrypted&&doc.getPageCount()>0)
  const visited=new Set()
  function check(o){
   if(!o||visited.has(o))return
   visited.add(o)
   if(o instanceof PDFStream)return check(o.dict)
   if(o instanceof PDFArray)return o.asArray().forEach(check)
   if(!(o instanceof PDFDict))return
   for(const [key,value] of o.entries()){
    const k=key.decodeText()
    assert.ok(!['AA','OpenAction','JS','JavaScript','Launch','RichMedia','XFA','AcroForm','Metadata'].includes(k),path+' '+k)
    const v=doc.context.lookup(value)
    if(k==='S'&&v instanceof PDFName)assert.ok(!['JavaScript','Launch','GoToR','GoToE','SubmitForm','ImportData','Rendition','Sound','Movie'].includes(v.decodeText()))
    if(k==='URI')assert.match(v.decodeText(),/^(https:\/\/|mailto:|tel:)/i)
    // Only the pinned English document includes a C2PA provenance attachment.
    if(k==='EF'||k==='AF'||k==='EmbeddedFiles')assert.ok(path.endsWith('-en.pdf')&&bytes.includes(Buffer.from('C2PA_Manifest'))&&bytes.includes(Buffer.from('application#2Fc2pa')))
    check(value)
   }
  }
  for(const [,o] of doc.context.enumerateIndirectObjects())check(o)
 }
}
const code=await build({entryPoints:['src/treeIndex.ts'],bundle:true,format:'esm',write:false})
const {parseTree}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const bytes=Uint8Array.from(read('public/tree-lod.bin'))
assert.equal(parseTree(bytes.buffer,limits).size,5)
assert.throws(()=>parseTree(bytes.buffer.slice(4),limits))
for(const mutate of [a=>a[2]=0xffffffff,a=>a[2+a[1]]=a[0],a=>a[1]=0xffffffff]){
 const a=new Uint32Array(bytes.buffer.slice(0));mutate(a);assert.throws(()=>parseTree(a.buffer,limits))
}
console.log(files.length+' pinned assets, PDF objects, SVG, GLB and tree indices OK')
