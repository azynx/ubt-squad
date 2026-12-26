const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {fork}=require('node:child_process')
const {manifest,parts,sha256}=require('./release.json')
function verify(){
 const hash=require('node:crypto').createHash('sha256')
 for(let i=0;i<parts;i++)hash.update(Buffer.from(fs.readFileSync(path.join(__dirname,'part-'+i+'.txt'),'ascii'),'base64'))
 if(hash.digest('hex')!==sha256)throw Error('Incomplete UBT release. Re-import all parts.')
 console.log('Verified',manifest.length,'files')
}
verify()
if(process.argv.includes('--verify'))process.exit(0)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'squad-'))
const clean=()=>fs.rmSync(dir,{recursive:true,force:true})
process.on('exit',clean)
async function start(){
 const stream=require('node:zlib').createBrotliDecompress()
 let current=0,offset=0,out
 const read=(async()=>{
  for await(const data of stream){
   let pos=0
   while(pos<data.length || manifest[current]?.[1]===0){
    const [name,length]=manifest[current]
    const target=path.resolve(dir,name)
    if(!target.startsWith(dir+path.sep))throw Error('Invalid release path')
    if(!offset)out=Buffer.alloc(length)
    const n=Math.min(length-offset,data.length-pos)
    data.copy(out,offset,pos,pos+n)
    pos+=n;offset+=n
    if(offset===length){
     fs.mkdirSync(path.dirname(target),{recursive:true})
     fs.writeFileSync(target,out)
     offset=0;current++
    }
   }
  }
 })()
 for(let i=0;i<parts;i++){
  if(!stream.write(Buffer.from(fs.readFileSync(path.join(__dirname,'part-'+i+'.txt'),'ascii'),'base64')))await require('node:events').once(stream,'drain')
 }
 stream.end()
 await read
 if(current!==manifest.length)throw Error('Missing release files')
 const child=fork(path.join(dir,'runtime/server.cjs'),[],{cwd:dir,env:{...process.env,NODE_ENV:'production',NODE_PATH:require.resolve.paths('firebase-admin').join(path.delimiter)}})
 for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>child.kill(sig))
 child.on('exit',code=>process.exit(code??1))
}
start().catch(err=>{console.error(err);process.exit(1)})

