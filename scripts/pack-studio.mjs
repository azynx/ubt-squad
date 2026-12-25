import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib'
let files=0,before=0,after=0
for(const dir of readdirSync('public/courses')){
 for(const name of readdirSync('public/courses/'+dir).filter(n=>n.endsWith('.json'))){
 const path='public/courses/'+dir+'/'+name
 const raw=readFileSync(path)
 const packed=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:7}}).toString('base64')
 writeFileSync(path+'.br.txt',packed)
 if(!brotliDecompressSync(Buffer.from(readFileSync(path+'.br.txt','utf8'),'base64')).equals(raw))throw Error(path)
 files++;before+=raw.length;after+=packed.length
 }
}
console.log({files,before,after})
