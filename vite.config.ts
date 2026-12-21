import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {defineConfig} from 'vite'
export default defineConfig(({mode})=>({
  base:'./',
  plugins:[react(),tailwind(),{
    name:'offline-renderer-preview',
    transformIndexHtml:{order:'pre',handler(html:string){
      return mode==='preview'?html.replace('/src/desktop.js','/src/main.tsx'):html
    }}
  }]
}))
