// This worker receives only a start signal. The list of network requests is fixed.
const release='niva-qwen-05b-v1'
const cdn='https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.7/esm/'
const files=[
 ['runtime',cdn+'index.js',273525,'1a4c0b01578eeaf6b10ab290037d34fa727b362bb27bd6a60bfa5786c8d160fc'],
 ['wasm',cdn+'single-thread/wllama.wasm',2158740,'529c780d43cb57cb9ac7ef4c42e16463afb0b2dec4ecaae9a6df8179c435fd71'],
 ['model','https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf',428730208,'7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed']
]
const report=text=>postMessage({type:'progress',text})
let stage='storage'
async function download(url,size,name){
 stage=name
 report(name==='model'?'Connecting to Hugging Face…':'Getting the runtime…')
 const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
 if(!r.ok||!r.body)throw Error()
 let received=0,shown=-1
 const stream=r.body.pipeThrough(new TransformStream({transform(chunk,c){
  received+=chunk.byteLength
  if(received>size)throw Error()
  const mb=Math.floor(received/1e6)
  if(name==='model'&&mb!==shown){shown=mb;report(mb+' / 429 MB')}
  c.enqueue(chunk)
 }}))
 return new Response(stream).blob()
}
async function prepare(cacheOnly=false){
 let cache,keep=true
 try{cache=await caches.open(release)}catch{keep=false}
 const blobs={}
 for(const [name,url,size,sha] of files){
  const key=location.origin+'/device-cache/'+sha
  const saved=await cache?.match(key).catch(()=>null)
  if(cacheOnly&&!saved){stage='missing';throw Error('Missing cached file')}
  const file=saved?await saved.blob():await download(url,size,name)
  stage='integrity'
  report(name==='model'?'Verifying model…':'Checking runtime…')
  if(file.size!==size||await checksum(file)!==sha){
   await cache?.delete(key)
   throw Error()
  }
  if(!saved&&cache)try{await cache.put(key,new Response(file))}catch{keep=false}
  blobs[name]=file
 }
 postMessage({type:'files',blobs,keep})
}
async function checksum(blob){
 const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
}
onmessage=({data})=>{
 if(data==='start'||data==='cache'){onmessage=null;prepare(data==='cache').catch(()=>postMessage({type:'error',stage}))}
}
