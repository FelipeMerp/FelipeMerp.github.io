import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const hashes=JSON.parse(readFileSync('tests/resources.json'))
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({configFile:false,preview:{host:'127.0.0.1',port:0,open:false}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 console.log('Chrome/Chromium',browser.version())
 const errors=[]
 const mobile=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 mobile.on('pageerror',e=>errors.push(e.message))
 await mobile.addInitScript(()=>{
  window.violations=[]
  document.addEventListener('securitypolicyviolation',e=>window.violations.push(e.effectiveDirective))
 })
 for(const suffix of ['?lang=es','?cv=1&lang=en']){
  await mobile.goto(url+suffix)
  await mobile.locator('.enter-mobile').first().waitFor()
  for(const lang of ['en','es']){
   const href=await mobile.locator('a[download][href*="-'+lang+'.pdf"]').first().getAttribute('href')
   const path='/Felipe-Merida-'+lang+'.pdf'
   assert.equal(new URL(href,url).pathname,path)
   const response=await mobile.request.get(new URL(href,url).href)
   assert.equal(response.status(),200)
   assert.equal(new URL(response.url()).pathname,path)
   const body=await response.body()
   assert.ok(body.length>5 && body.subarray(0,5).toString()==='%PDF-')
   assert.equal(createHash('sha256').update(body).digest('hex'),hashes['public'+path])
   assert.ok(response.ok()&&response.headers()['content-type'].includes('application/pdf'))
  }
  assert.deepEqual(await mobile.evaluate(()=>window.violations),[])
  assert.equal(await mobile.locator('canvas').count(),0)
 }
 const outer=await browser.newPage()
 outer.on('pageerror',e=>errors.push(e.message))
 for(const suffix of ['', '?cv=1']){
  await outer.setContent('<iframe src="'+url+suffix+'"></iframe>')
  const frame=outer.frameLocator('iframe')
  await frame.locator('#root > a[href="/"][target="_blank"][rel~="noopener"][rel~="noreferrer"]').waitFor()
  assert.equal(await frame.locator('#root *').count(),1)
  assert.equal(await frame.locator('canvas,button,input,select,textarea,[role="button"],.enter-mobile,.intro,.hud').count(),0)
 }
 await outer.close()
 await mobile.close()
 assert.deepEqual(errors,[])
 console.log('Mobile CV, downloads, CSP and frame guard OK')

 const context=await browser.newContext({hasTouch:true,viewport:{width:680,height:360}})
 await context.exposeBinding('reportViolation',(_,directive)=>errors.push('CSP '+directive))
 await context.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>window.reportViolation(e.effectiveDirective)))
 context.setDefaultTimeout(90000)
 const stale=await context.newPage()
 const writer=await context.newPage()
 for(const page of [stale,writer])page.on('pageerror',e=>errors.push(e.message))
 // Use a lightweight same-origin page to drive a concurrent save without a second GPU context.
 await writer.goto(url+'?cv=1&lang=en')
 await writer.locator('.enter-mobile').first().waitFor()
 await stale.bringToFront()
 await stale.goto(url+'?play=1&lang=en')
 await stale.locator('.boot-progress[aria-valuenow="100"]').filter({hasText:'WORLD READY'}).waitFor({timeout:180000})
 assert.ok(await stale.locator('canvas').count())
 assert.deepEqual(errors,[])
 console.log('WORLD READY')
 const key='felipe-exe-challenges-v1'
 const saved=await writer.evaluate(k=>navigator.locks.request(k,()=>{
  const record=JSON.stringify({version:1,revision:crypto.randomUUID(),zone:'beginning',
   watched:['beginning'],visited:['beginning'],activeMs:12000,unlocked:[],outfit:'Normal'})
  localStorage.setItem(k,record)
  return record
 }),key)
 await stale.locator('.intro-actions button').first().dispatchEvent('click')
 await stale.locator('.session-only').filter({hasText:'Another tab'}).waitFor()
 await stale.evaluate(k=>navigator.locks.request(k,()=>{}),key)
 assert.equal(await stale.evaluate(k=>localStorage.getItem(k),key),saved)
 await context.close()
 assert.deepEqual(errors,[])
 console.log('3D startup, CSP and stale tab protection OK')
}finally{
 await browser?.close()
 await server.close()
}
