// Worker classico. Conserva al massimo un fotogramma in attesa sul thread principale.
let draw, surface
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
 importScripts('viaggio.js')
 draw=await self.Passeggiata.build(surface)
 draw(0,data.width<760,0)
 self.postMessage('ready')
 }else{
 surface.clientWidth=data.width
 surface.clientHeight=data.height
 self.devicePixelRatio=data.dpr
 draw(...data.args)
 self.postMessage('painted')
 }
 }catch(e){console.error(e);self.postMessage('failed')}
}
