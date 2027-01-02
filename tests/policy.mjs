import {readFileSync as read,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {parse} from 'yaml'
import './assets.mjs'
import {execFileSync} from 'node:child_process'
execFileSync(process.platform==='win32'?'python':'python3',['-B','tests/test_sarif.py'],{stdio:'inherit'})
const workflows={}
for(const file of readdirSync('.github/workflows')){
 const config=parse(read('.github/workflows/'+file,'utf8'),{maxAliasCount:0})
 workflows[file]=config
 assert.ok(!('pull_request_target' in config.on))
 for(const [name,job] of Object.entries(config.jobs)){
  assert.ok(!('continue-on-error' in job))
  if(name!=='deploy'&&name!=='dependencies'&&name!=='history')assert.ok(!('if' in job))
  const permissions=job.permissions??config.permissions
  if(name==='deploy'){
   assert.deepEqual(permissions,{pages:'write','id-token':'write'})
   assert.equal(job.environment.name,'github-pages')
   assert.equal(job.if,"github.ref == 'refs/heads/main'")
   assert.deepEqual(job.needs,['build','security'])
  }else if(name==='security'||name==='codeql'){
   assert.deepEqual(permissions,{contents:'read',actions:'read','security-events':'write'})
  }else assert.deepEqual(permissions,{contents:'read'})
  if(job.uses){assert.equal(job.uses,'./.github/workflows/security.yml');continue}
  assert.equal(job['runs-on'],'ubuntu-24.04')
  for(const step of job.steps){
   assert.ok(!('continue-on-error' in step)&&!('if' in step))
   if(step.uses)assert.match(step.uses,/^[\w./-]+@[0-9a-f]{40}$/)
   if(step.uses?.startsWith('actions/checkout@'))assert.equal(step.with['persist-credentials'],false)
   if(step.uses?.startsWith('actions/setup-node@'))assert.equal(step.with['node-version'],read('.nvmrc','utf8').trim())
  }
 }
}
const pages=workflows['deploy.yml'].jobs
assert.equal(pages.security.uses,'./.github/workflows/security.yml')
const security=workflows['security.yml']
assert.ok('workflow_call' in security.on)
assert.deepEqual(workflows['deploy.yml'].on.push.branches,['main'])
const [checkout,init,scan,gate,...extra]=security.jobs.codeql.steps
assert.ok(checkout.uses.startsWith('actions/checkout@'))
assert.ok(init.uses.startsWith('github/codeql-action/init@'))
assert.deepEqual(init.with,{languages:'javascript-typescript','build-mode':'none'})
assert.ok(scan.uses.startsWith('github/codeql-action/analyze@'))
assert.equal(scan.id,'scan')
assert.deepEqual(scan.with,{category:'/language:javascript-typescript','wait-for-processing':true})
assert.equal(gate.run,'python3 tests/sarif.py')
assert.deepEqual(gate.env,{REPORTS:'${{ steps.scan.outputs.sarif-output }}'})
assert.deepEqual(extra,[])
assert.ok(workflows['compatibility.yml'].on.schedule.length)
for(const job of [pages.build,workflows['compatibility.yml'].jobs.compatibility]){
 assert.deepEqual(job.steps.filter(s=>s.run).map(s=>s.run),[
 'node --version && npm --version','node tests/security.mjs','npm ci --ignore-scripts --no-audit','npm audit signatures',
 'npm audit --audit-level=moderate','npm audit --omit=dev --audit-level=moderate',
 'node tests/policy.mjs','npm test','npm run build','node tests/security.mjs --dist','node tests/browser.mjs'])
}
assert.ok(workflows['compatibility.yml'].jobs.history.steps.some(s=>s.uses?.startsWith('actions/setup-node@')))
console.log('Workflow checks passed')
