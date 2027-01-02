import {randomUUID} from 'node:crypto'
import {defineConfig,loadEnv} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({mode,command})=>{
 const domain=loadEnv(mode,'.','VITE_').VITE_SITE_URL
 const site='https://felipemerp.github.io/'
 if(domain!==undefined&&!/^https:\/\/felipemerp\.github\.io\/?$/i.test(domain))
   throw new Error('VITE_SITE_URL must be https://felipemerp.github.io/')
 // The Vite React refresh preamble uses an inline module in development only.
 const nonce=command==='serve'?randomUUID():undefined
 return {server:{host:'127.0.0.1'},preview:{host:'127.0.0.1'},html:{cspNonce:nonce},plugins:[react(),{
  name:'site-metadata',
  transformIndexHtml(html){
   if(nonce)html=html.replace("style-src 'self'", "style-src 'self' 'nonce-"+nonce+"'").replace("script-src 'self'", "script-src 'self' 'nonce-"+nonce+"'")
   return html.replaceAll('content="/og-image.png"',`content="${site}og-image.png"`).replace('</head>',`<link rel="canonical" href="${site}"/><meta property="og:url" content="${site}"/></head>`)
  },
  generateBundle(){
   this.emitFile({type:'asset',fileName:'robots.txt',source:'User-agent: *\nAllow: /\nDisallow: /Felipe-Merida-es.pdf\nDisallow: /Felipe-Merida-en.pdf\n'+(site?'Sitemap: '+site+'sitemap.xml\n':'')})
   if(site)this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url><url><loc>${site}?cv=1</loc></url></urlset>`})
  }
 }]}
})
