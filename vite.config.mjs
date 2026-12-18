import {defineConfig} from 'vite'
import {resolve} from 'node:path'
export default defineConfig(({mode})=>mode==='pages'?{
 base:'./',

 build:{outDir:'cache/pages',emptyOutDir:true},
 plugins:[{name:'local-only-files',transformIndexHtml(html){
 return html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; connect-src \'self\' blob:; img-src \'self\' blob: data:; worker-src \'self\' blob:; style-src \'self\' \'unsafe-inline\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">')
 }}]
}:{resolve:{alias:{'../content/web-catalog.json':resolve('content/catalog.json')}}} )

