import {readFileSync as read,readdirSync,lstatSync} from 'node:fs'
import assert from 'node:assert/strict'
const text=p=>read(p,'utf8')
function walk(dir){
 return readdirSync(dir).flatMap(name=>{
  const path=dir+'/'+name
  const st=lstatSync(path)
  assert.ok(!st.isSymbolicLink(),path)
  return st.isDirectory()?walk(path):[path]
 })
}
const lock=JSON.parse(text('package-lock.json'))
for(const [id,p] of Object.entries(lock.packages)){
 if(!id)continue
 assert.match(p.resolved,/^https:\/\/registry\.npmjs\.org\//,id)
 assert.match(p.integrity,/^sha512-[A-Za-z0-9+/]{86}==$/,id)
}
const workflow=text('.github/workflows/deploy.yml')
const build=workflow.split('  deploy:')[0]
assert.doesNotMatch(build,/pages: write|id-token: write|contents: write/)
assert.match(build,/persist-credentials: false/)
for(const path of walk('.github/workflows')){
 for(const line of text(path).split('\n').filter(l=>l.includes('uses:')&&!l.includes('uses: ./.github/workflows/security.yml')))
   assert.match(line,/uses: [\w./-]+@[0-9a-f]{40}(?:\s|$)/,path)
}
const scan=path=>{
 assert.doesNotMatch(path,/(?:^|\/)(?:\.env(?:\..+)?|id_rsa|id_ed25519)$|\.(?:key|pem|pfx|p12|jks|bak|zip)$/i)
 if(/\.(?:glb|mp3|png|woff2?|bin|pdf)$/i.test(path))return
 const data=text(path)
 // Deliberately limited to high confidence token formats. Never print a match.
 assert.ok(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[a-zA-Z0-9_]{80,}|(?:AKIA|ASIA)[A-Z0-9]{16}|npm_[a-zA-Z0-9]{36}|sk_live_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{20,})\b/.test(data),'Check sensitive content in '+path)
 if(path.startsWith('src/')&&path!=='src/storage.ts')assert.doesNotMatch(data,/\blocalStorage\b/,path)
}
for(const dir of ['src','public','.github','tests','hosting'])walk(dir).forEach(scan)
for(const file of readdirSync('.').filter(p=>lstatSync(p).isFile()))scan(file)
function html(path){
 const s=text(path)
 const policy=s.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1]
 assert.ok(policy,path)
 const base=["style-src 'self'","object-src 'none'","frame-src 'none'","base-uri 'none'","form-action 'none'"]
 const expected=path.endsWith('404.html')?["default-src 'none'","script-src 'none'"]:
 ["default-src 'self'","script-src 'self' 'wasm-unsafe-eval'","script-src-attr 'none'","img-src 'self' data: blob:","font-src 'self'","media-src 'self'","connect-src 'self' blob: data:","worker-src 'self' blob:"]
 assert.deepEqual(policy.split(';').map(d=>d.trim()).sort(),base.concat(expected).sort(),path)
 assert.doesNotMatch(s,/<style\b|\s(?:on\w+|style)\s*=/i)
 assert.ok(s.includes('name="referrer" content="strict-origin-when-cross-origin"'))
 assert.doesNotMatch(s,/\bnonce=|<script\b(?![^>]*(?:src="\/|type="application\/ld\+json"))/i,path)
}
html('index.html');html('public/404.html')
if(process.argv.includes('--dist')){
 const output=walk('dist')
 for(const path of output){
  assert.doesNotMatch(path,/\/\.|\.(?:map|pem|key|tsx?|zip|log|bak|env|yml|yaml)$|package(-lock)?\.json$/i,path)
  if(!path.startsWith('dist/assets/')&&!['dist/index.html','dist/robots.txt','dist/sitemap.xml'].includes(path))
   assert.ok(walk('public').includes(path.replace(/^dist/,'public')),path)
  if(path.startsWith('dist/assets/'))assert.match(path,/^dist\/assets\/[\w.-]+\.(?:js|css)$/)
  scan(path)
  if(path.endsWith('.html'))html(path)
 }
 for(const path of walk('public'))assert.ok(read(path).equals(read(path.replace(/^public/,'dist'))),path)
 assert.match(text('dist/index.html'),/rel="canonical" href="https:\/\/felipemerp\.github\.io\/"/)
 assert.ok(output.some(p=>p.includes('reef.worker-')))
 for(const lang of ['en','es']){
   const pdf=read('dist/Felipe-Merida-'+lang+'.pdf').toString('latin1')
   assert.ok(pdf.startsWith('%PDF-')&&!/\/(?:JavaScript|Keywords|CreationDate|ModDate|Metadata)\b/.test(pdf),'Review PDF '+lang)
 }
}

const checks=text('.github/workflows/compatibility.yml')
assert.match(checks,/^  pull_request:$/m)
assert.doesNotMatch(checks,/pull_request_target|: write|deploy-pages|upload-pages-artifact/)
assert.match(checks,/persist-credentials: false/)
for(const step of ['npm ci --ignore-scripts --no-audit','npm test','npm run build','node tests/security.mjs --dist'])
 assert.ok(checks.includes('run: '+step+'\n'),step)
assert.deepEqual(Object.keys(lock.packages).filter(p=>p.endsWith('/troika-three-text')),['node_modules/troika-three-text'],'Drei and App must use the same text renderer')
console.log('Dependency integrity fields, workflow permissions, token patterns and policies OK')
