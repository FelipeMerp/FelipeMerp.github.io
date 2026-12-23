import {defineConfig,loadEnv} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({mode})=>{
 const domain=loadEnv(mode,'.','VITE_').VITE_SITE_URL
 const site=domain?new URL('/',domain).href:''
 return {plugins:[react(),{
  name:'site-metadata',
  transformIndexHtml(html){
   if(!site)return html
   return html.replaceAll('content="/og-image.png"',`content="${site}og-image.png"`).replace('</head>',`<link rel="canonical" href="${site}"/><meta property="og:url" content="${site}"/></head>`)
  },
  generateBundle(){
   this.emitFile({type:'asset',fileName:'robots.txt',source:'User-agent: *\nAllow: /\n'+(site?'Sitemap: '+site+'sitemap.xml\n':'')})
   if(site)this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url><url><loc>${site}?cv=1</loc></url></urlset>`})
  }
 }]}
})
