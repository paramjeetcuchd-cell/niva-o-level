// No internet access. Wllama creates a nested WebAssembly worker using blob URLs.
let engine,job,queue=Promise.resolve()
const stopped=new Set()
async function bootModel({runtime,wasm,model}){
 // Wllama's URL resolver reads document.baseURI, including inside a worker.
 globalThis.document={baseURI:location.href}
 const js=URL.createObjectURL(runtime.slice(0,runtime.size,'text/javascript'))
 const binary=URL.createObjectURL(wasm.slice(0,wasm.size,'application/wasm'))
 const {Wllama}=await import(js)
 URL.revokeObjectURL(js)
 const noop=()=>{}
 engine=new Wllama({'single-thread/wllama.wasm':binary},{suppressNativeLog:true,logger:{log:noop,debug:noop,warn:noop,error:()=>{if(!job)postMessage({type:'error',stage:'engine'})}}})
 await engine.loadModel([model],{n_ctx:1536,n_threads:1,n_batch:128,seed:42})
 URL.revokeObjectURL(binary)
 const check=await engine.createCompletion('<|im_start|>user\nSay hello.<|im_end|>\n<|im_start|>assistant\n',{nPredict:4,sampling:{temp:0}})
 if(!check.trim())throw Error()
 postMessage({type:'ready'})
}
async function answer({id,prompt}){
 if(stopped.delete(id))return
 const controller=new AbortController()
 job={id,controller}
 let count=0
 try{
  const tokens=await engine.tokenize(prompt,true)
  if(tokens.length>1320){postMessage({type:'shorten',id});return}
  const out=await engine.createCompletion(prompt,{
   nPredict:192,stopTokens:[151643,151645],sampling:{temp:0.15,top_k:20,top_p:0.85,penalty_repeat:1.06},
   abortSignal:controller.signal,
   onNewToken:(_token,_piece,text)=>{
    if(!controller.signal.aborted&&++count%3===1)postMessage({type:'partial',id,text})
   }
  })
  if(!controller.signal.aborted){
   if(!out.trim())throw Error()
   postMessage({type:'answer',id,text:out.trim(),limited:count===192})
  }
 }finally{stopped.delete(id);job=null}
}
onmessage=({data})=>{
 if(data.type==='stop'){
  if(job?.id===data.id)job.controller.abort()
  else stopped.add(data.id)
  return
 }
 queue=queue.then(()=>data.type==='init'?bootModel(data.blobs):answer(data)).catch(()=>postMessage({type:'error',stage:'engine'}))
}
