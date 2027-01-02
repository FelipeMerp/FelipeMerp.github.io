import {SaxesParser} from 'saxes'
import {validateBytes} from 'gltf-validator'
import {inflateSync} from 'node:zlib'
import {statSync} from 'node:fs'
import {readFileSync as read,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {PDFDocument,PDFDict,PDFArray,PDFName,PDFStream} from 'pdf-lib'
import {build} from 'esbuild'
import {strict as assert} from 'node:assert'
const warnings=JSON.parse(read('tests/gltf-warnings.json'))
const manifest=JSON.parse(read('tests/resources.json'))
const limits=new Map()
const files=readdirSync('public',{recursive:true}).map(f=>'public/'+f.replaceAll('\\','/')).filter(f=>statSync(f).isFile())
assert.deepEqual(Object.keys(warnings).sort(),files.filter(p=>p.endsWith('.glb')).sort())
assert.ok(Object.values(warnings).every(n=>Number.isSafeInteger(n)&&n>=0))
assert.deepEqual(files.sort(),Object.keys(manifest).sort())
for(const path of files){
 const bytes=read(path)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest[path],path)
 if(path.endsWith('.svg')){
  const parser=new SaxesParser({xmlns:true})
  const tags=new Set(['svg','path','rect','text','tspan','circle'])
  const attrs=new Set(['viewBox','width','height','fill','rx','d','stroke','stroke-width','cx','cy','r','x','y','font-family','font-size','font-weight','letter-spacing'])
  let root=true
  for(const name of ['doctype','processinginstruction','cdata'])parser.on(name,()=>assert.fail(path))
  parser.on('opentag',node=>{
   assert.ok(tags.has(node.name)&&node.uri==='http://www.w3.org/2000/svg'&&(!root||node.name==='svg'))
   for(const a of Object.values(node.attributes)){
    if(root&&a.name==='xmlns'&&a.value===node.uri)continue
    assert.ok(attrs.has(a.name)&&/^[a-zA-Z0-9#., +%-]+$/.test(a.value),path+' '+a.name)
    if(['fill','stroke'].includes(a.name))assert.match(a.value,/^(none|#[a-f0-9]{6})$/i)
   }
   root=false
  })
  parser.write(new TextDecoder('utf-8',{fatal:true}).decode(bytes)).close()
 }
 if(path.endsWith('.glb')){
  assert.ok(bytes.length<16*1024*1024&&bytes.toString('ascii',0,4)==='glTF')
  const report=await validateBytes(bytes,{maxIssues:0})
  assert.ok(!report.issues.truncated&&report.issues.numErrors===0,path+' '+JSON.stringify(report.issues.messages.filter(i=>i.severity===0).slice(0,2)))
  console.log(path,'glTF warnings:',report.issues.numWarnings,'baseline:',warnings[path])
  assert.ok(report.issues.numWarnings<=warnings[path],path+' revisa las advertencias glTF')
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
  assert.ok(read('src/CV.tsx','utf8').includes(manifest[path].slice(0,16)))
  const english=path.endsWith('-en.pdf')
  const get=(o,k)=>o.lookup(PDFName.of(k))
  let streams=0,specs=0,names=0,ef=0,af=0
  const filespec=english?get(doc.catalog,'AF').lookup(0):null
  const visited=new Set()
  function check(o){
   if(!o||visited.has(o))return
   visited.add(o)
   if(o instanceof PDFStream)return check(o.dict)
   if(o instanceof PDFArray)return o.asArray().forEach(check)
   if(!(o instanceof PDFDict))return
   const type=get(o,'Type')?.decodeText?.()
   if(type==='Filespec'){
    assert.ok(english&&o===filespec)
    specs++
    for(const field of ['F','UF'])assert.equal(get(o,field).decodeText(),'Content Credentials')
    assert.equal(get(o,'AFRelationship').decodeText(),'C2PA_Manifest')
   }
   if(type==='EmbeddedFile'){
    assert.ok(english)
    streams++
    const stream=get(get(filespec,'EF'),'F')
    assert.equal(stream.dict,o)
    assert.equal(get(o,'Subtype').decodeText(),'application/c2pa')
    assert.equal(get(o,'Filter').decodeText(),'FlateDecode')
    const data=inflateSync(stream.getContents(),{maxOutputLength:24310})
    assert.equal(createHash('sha256').update(data).digest('hex'),'a39588a17b0907a4f18044d52a04a02cc9f97bd9a6493908cf12b0211edd29df')
    assert.equal(data.length,24310)
    assert.equal(data.readUInt32BE(),data.length)
    assert.equal(data.toString('ascii',4,8),'jumb')
    assert.equal(data.toString('ascii',12,20),'jumdc2pa')
   }
   for(const [key,value] of o.entries()){
    const k=key.decodeText()
    assert.ok(!['AA','OpenAction','JS','JavaScript','Launch','RichMedia','XFA','AcroForm','Metadata'].includes(k),path+' '+k)
    const v=doc.context.lookup(value)
    if(k==='S'&&v instanceof PDFName)assert.ok(!['JavaScript','Launch','GoToR','GoToE','SubmitForm','ImportData','Rendition','Sound','Movie'].includes(v.decodeText()))
    if(k==='URI')assert.match(v.decodeText(),/^(https:\/\/|mailto:|tel:)/i)
    if(k==='EF'){ef++;assert.ok(o===filespec&&v.keys().length===1)}
    if(k==='AF'){af++;assert.ok(o===doc.catalog&&v.size()===1&&v.lookup(0)===filespec)}
    if(k==='EmbeddedFiles'){
     names++
     const a=get(v,'Names')
     assert.ok(english&&v.keys().length===1&&a.size()===2&&a.lookup(0).decodeText()==='Content Credentials'&&a.lookup(1)===filespec)
    }
    check(value)
   }
  }
  for(const [,o] of doc.context.enumerateIndirectObjects())check(o)
  for(const count of [streams,specs,names,ef,af])assert.equal(count,Number(english),path)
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
