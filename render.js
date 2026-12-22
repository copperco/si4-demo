// Worker classico. Conserva al massimo un fotogramma in attesa sul thread principale.
let draw, surface, current=[0,false,0]
// Evita che le didascalie superino i fotogrammi ancora nella coda della GPU.
function painted(){
 const gl=surface.getContext('webgl2')
 if(!gl||!gl.fenceSync)return self.postMessage('painted')
 const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(!sync)return self.postMessage('painted')
 gl.flush()
 const start=performance.now()
 function check(){
   if(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()-start<500){
     setTimeout(check,6)
     return
   }
   gl.deleteSync(sync)
   self.postMessage('painted')
 }
 setTimeout(check,1)
}
self.onmessage=async({data})=>{
 try{
 if(data.surface){
 surface=data.surface
 self.devicePixelRatio=data.dpr
 self.innerWidth=data.width
 self.matchMedia=()=>({matches:data.touch})
 surface.clientWidth=data.width
 surface.clientHeight=data.height
 surface.addEventListener('webglcontextlost',()=>self.postMessage('failed'))
 importScripts('viaggio.js?v=fb4467d48b48')
 draw=await self.Passeggiata.build(surface)
 draw(0,data.width<760,0)
 current=[0,data.width<760,0]
 self.postMessage('ready')
 // Un passo di preparazione e l'inquadratura vera nello stesso compito: si vede solo la seconda.
 draw.warm?.(p=>{draw(p,current[1],current[2]);draw(...current)}).catch(()=>{})
 }else{
 surface.clientWidth=data.width
 surface.clientHeight=data.height
 self.devicePixelRatio=data.dpr
 current=data.args.slice(0,3)
 draw(...current)
 painted()
 }
 }catch(e){console.error(e);self.postMessage('failed')}
}
