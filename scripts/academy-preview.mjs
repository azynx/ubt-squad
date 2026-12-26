// Bundle an offline, self-contained preview using the production lesson engine.
import {build} from 'esbuild';
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const bundle=await build({entryPoints:['src/features/academy/preview.tsx'],bundle:true,
  write:false,minify:true,outdir:'academy-preview',define:{'process.env.NODE_ENV':'"production"'}});
const asset=ext=>bundle.outputFiles.find(f=>f.path.endsWith(ext)).text;
const fonts=readFileSync('src/design/fonts.css','utf8').replace(/url\(\/(fonts\/[^)]+)\)/g,(_,name)=>
  'url(data:font/woff2;base64,'+readFileSync('public/'+name).toString('base64')+')');
const audio=Object.fromEntries(readdirSync('public/academy/audio').filter(f=>f.endsWith('.mp3')).map(f=>
  [f.slice(0,-4),'data:audio/mpeg;base64,'+readFileSync('public/academy/audio/'+f).toString('base64')]));
mkdirSync('dist',{recursive:true});
writeFileSync('dist/SQUAD-Academy.html',`<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SQUAD Academy · IELTS и SAT</title>
<style>${fonts}html,body{margin:0;background:#101929}body{padding-top:8px} ${asset('.css')}</style>
<div id="app"></div><script>const offlineAudio=${JSON.stringify(audio)};
${asset('.js').replaceAll('</script','<\\/script')}</script></html>`);
