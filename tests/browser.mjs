import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({configFile:false,preview:{host:'127.0.0.1',port:0,open:false}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader']})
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
   const response=await mobile.request.get(new URL(href,url).href)
   assert.ok(response.ok()&&response.headers()['content-type'].includes('application/pdf'))
  }
  assert.deepEqual(await mobile.evaluate(()=>window.violations),[])
  assert.equal(await mobile.locator('canvas').count(),0)
 }
 const outer=await browser.newPage()
 await outer.setContent('<iframe src="'+url+'?cv=1"></iframe>')
 await outer.frameLocator('iframe').locator('a[target="_blank"][rel~="noopener"]').waitFor()
 assert.deepEqual(errors,[])
 console.log('Mobile CV, downloads, CSP and frame guard OK')
}finally{
 await browser?.close()
 await server.close()
}
