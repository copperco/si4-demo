const menu=document.querySelector('.toggle'), nav=document.querySelector('nav')
function expand(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Chiudi':'Menu'
}
menu.hidden=false
const phone=matchMedia('(max-width:760px)')
function resize(){menu.hidden=!phone.matches; expand(false)}
phone.addEventListener('change',resize)
resize()
document.body.classList.add('js')
menu.onclick=()=>expand(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){expand(false);menu.focus()}})
for(const type of ['click','focusin'])document.addEventListener(type,e=>{if(!e.target.closest('header'))expand(false)})
const group=document.querySelector('.controls')
if(group){
 const buttons=group.querySelectorAll('button'), layers=document.querySelectorAll('.layer')
 const stage=document.querySelector('.stage'),reset=document.querySelector('.reset')
 const notes=['I cavi collegano le postazioni dell’aula agli apparati di rete.','Dai quadri partono le linee che alimentano le luci e le apparecchiature.','I canali distribuiscono l’aria trattata negli ambienti.']
 function show(i){
 stage.dispatchEvent(new CustomEvent('piano',{detail:i}))
 buttons.forEach((item,j)=>{
 item.setAttribute('aria-pressed',i===j)
 layers[j].classList.toggle('dim',i!==-1&&i!==j)
 layers[j].classList.toggle('selected',i===j)
 })
 document.querySelector('.readout').textContent=notes[i]||''
 reset.hidden=i===-1
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(b.getAttribute('aria-pressed')==='true'?-1:i))
 reset.onclick=()=>{group.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});show(-1)}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!reset.hidden)reset.click()})
 group.hidden=false
 const plan=new URLSearchParams(location.search).get('piano')
 if(plan!==null&&/^[012]$/.test(plan))show(Number(plan))
}

if(group){
 const hero=document.querySelector('.hero'),tour=document.querySelector('.journey'),canvas=hero.querySelector('.walk')
 const copy=hero.querySelector('.copy'),chapters=[...hero.querySelectorAll('.chapter')]
 const stage=document.querySelector('.stage'),enter=hero.querySelector('.enter'),pass=hero.querySelector('.pass')
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),save=navigator.connection?.saveData||/(^|-)2g|3g/.test(navigator.connection?.effectiveType||'')||(navigator.deviceMemory||8)<3
 const stops=[...hero.querySelectorAll('[data-stop]')]
 const modal=document.querySelector('dialog'),film=modal.querySelector('video'),watch=hero.querySelector('.watch')
 watch.hidden=false
 watch.onclick=()=>{modal.showModal();film.currentTime=0;film.play().catch(()=>{})}
 modal.querySelector('.close').onclick=()=>modal.close()
 modal.onclose=()=>film.pause()
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 const viable=()=>innerHeight>=540||(innerWidth>=560&&innerHeight>=310)
 let draw,loaded=false,inFlight=false,frame=0,position=0,last=0,active=false,beginning=0
 let startClock=performance.now()/1000
 function distance(){return tour.offsetHeight-hero.offsetHeight}
 function show(el,a){
 if(el.style.opacity===String(a))return;el.style.opacity=a;el.style.transform='translateY('+((1-a)*12)+'px)'
 el.inert=a<.2
 }
 function paint(now){
 frame=0
 if(!active)return
 const dest=clamp(-tour.getBoundingClientRect().top/Math.max(1,distance()))
 if(dest===1&&position===1&&tour.getBoundingClientRect().bottom<0)return
 const diff=dest-position
 const dt=Math.max(8,Math.min(140,now-last));last=now
 position=Math.abs(diff)<.00025||Math.abs(diff)>.96?dest:position+diff*(1-Math.exp(-dt/86))
 // scena di Codex: progress 0–.84 è la visita fino al laboratorio (dopo c'è la sezione, che qui non usiamo)
 const u=position
 // avvio come in Codex: per 3,1 secondi la camera avanza appena e la macchina parte
 const compact=innerWidth<760||innerHeight<540
 const elapsed=beginning?Math.max(0,now-beginning):3100
 const opening=ease(elapsed/3100)
 const intro=opening+(1-opening)*ease(u/.12)
 draw(.017*intro+.823*u,compact,Math.max(0,now/1000-startClock))
 if(elapsed<3100)update();else beginning=0
 if(!asyncDraw)captions(u)
 if(dest!==position)update()
 }
 let asyncDraw=false
 function captions(t){
 if(!active)return
 const idx=t<.129?0:t<.36?1:t<.565?2:t<.832?3:4
 // Finish the dissolve even when scrolling stops mid-transition.
 show(copy,Number(t<.083))
 show(chapters[0],Number(t>=.143&&t<.236))
 show(chapters[1],Number(t>=.392&&t<.506))
 show(chapters[2],Number(t>=.559&&t<.762))
 show(chapters[3],Number(t>=.815))
 stops.forEach((s,i)=>s.setAttribute('aria-pressed',idx===i))
 pass.hidden=t<.06||t>.97
 enter.querySelector('span').textContent=['Vai all’edificio','Entra nell’edificio','Vai agli impianti','Entra in aula','Esplora la sezione'][idx]
 hero.style.setProperty('--pos',(t*100)+'%')
 }
 function update(){if(active&&!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',update,{passive:true})
 function go(t){window.scrollTo({top:tour.offsetTop+distance()*t,behavior:'smooth'})}
 stops.forEach(s=>s.onclick=()=>go(+s.dataset.stop))
 enter.onclick=e=>{
 if(!active||position>=.97)return
 const t=position;e.preventDefault();go(t<.129?.21:t<.36?.46:t<.565?.7:1)
 }
 function model(){
 if(loaded||motion.matches||save)return
 loaded=true
 const s=document.createElement('script')
 s.src='edificio.js';s.async=true;document.body.append(s)
 }
 // come in Codex: la scena resta viva (macchina, luci, cielo) anche senza scorrere
 let timer=0
 const compactNow=()=>innerWidth<760
 function ambient(){
 clearInterval(timer)
 if(active&&!document.hidden&&!modal.open)timer=setInterval(()=>{
 const p=.823*position/.983
 if((p<.245||p>.45&&p<.64)&&tour.getBoundingClientRect().bottom>0&&performance.now()-last>28)update()
 },compactNow()?50:33)
 }
 document.addEventListener('visibilitychange',ambient)
 modal.addEventListener('close',ambient)
 watch.addEventListener('click',ambient)
 function mode(){
 const wasActive=active,oldTop=stage.getBoundingClientRect().top,below=tour.getBoundingClientRect().bottom<=innerHeight+1&&scrollY>0
 active=!!draw&&!motion.matches&&!save&&viable()
 document.documentElement.classList.toggle('tour',active);ambient()
 if(wasActive!==active&&below&&stage.getBoundingClientRect().top!==oldTop)scrollBy(0,stage.getBoundingClientRect().top-oldTop)
 if(!active){
 if(frame)cancelAnimationFrame(frame)
 frame=0;show(copy,1);pass.hidden=true
 enter.querySelector('span').textContent='Esplora gli impianti'
 }else{
 position=clamp(-tour.getBoundingClientRect().top/distance())
 update()
 }
 }
 // il modello dell'edificio si osserva solo dopo che la visita ha dato alla pagina la sua lunghezza
 let watching=false
 // V14: il modello si prepara quando lo scorrimento si ferma; fino ad allora resta il disegno
 let waiting=0
 function calm(){
 if(loaded||waiting)return
 const again=()=>{clearTimeout(waiting);waiting=setTimeout(()=>{removeEventListener('scroll',again);waiting=0;model()},220)}
 addEventListener('scroll',again,{passive:true});again()
 }
 function observeModel(){if(watching)return;watching=true;new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))calm()},{rootMargin:'500px'}).observe(stage)}
 function configure(){
 // mentre la scena si scarica la pagina resta com'è (niente cambio della barra), poi la scena entra in dissolvenza
 if(motion.matches||save||!viable()){document.documentElement.classList.add('ferma');mode();observeModel();return}
 document.documentElement.classList.remove('ferma');if(draw||inFlight){mode();return}
 inFlight=true
 // durante il caricamento niente immagine ferma: solo il fondo scuro, poi la scena entra in dissolvenza
 const root=document.documentElement;root.classList.add('attesa')
 const still=()=>root.classList.remove('attesa')
if(window.Worker&&canvas.transferControlToOffscreen&&window.createImageBitmap){
 let worker
 try{
 worker=new Worker('render.js')
 const off=canvas.transferControlToOffscreen()
 let busy=false,pending=null,rendering=0
 const send=args=>{
 if(busy){pending=args;return}
 busy=true
 rendering=args[3]
 worker.postMessage({args,width:canvas.clientWidth,height:canvas.clientHeight,dpr:devicePixelRatio})
 }
 const fail=()=>{worker.terminate();draw=null;still();root.classList.add('ferma');mode();observeModel()}
 worker.onerror=fail
 worker.onmessage=e=>{
 if(e.data==='failed'){fail();return}
 if(e.data==='ready'){asyncDraw=true;draw=(...args)=>send([...args,position]);beginning=performance.now();startClock=beginning/1000;mode();still();observeModel();return}
 busy=false
 captions(rendering)
 if(pending){const last=pending;pending=null;send(last)}
 }
 worker.postMessage({surface:off,touch:matchMedia('(pointer:coarse)').matches,width:canvas.clientWidth,height:canvas.clientHeight,dpr:devicePixelRatio},[off])
 return
 }catch{worker?.terminate()}
}



 const s=document.createElement('script')
 s.src='viaggio.js'
 s.onerror=()=>{still();root.classList.add('ferma');mode()}
 s.onload=async()=>{
 try{draw=await Passeggiata.build(canvas);draw(0,innerWidth<760,0);beginning=performance.now();startClock=beginning/1000;mode();still()}catch{draw=null;still();root.classList.add('ferma');mode()}
 observeModel()
 }
 document.body.append(s)
 }
 canvas.addEventListener('webglcontextlost',()=>{draw=null;document.documentElement.classList.add('ferma');mode()})
 motion.addEventListener('change',configure)
 let wasViable=viable()
 addEventListener('resize',()=>{
 const next=viable()
 if(next!==wasViable){wasViable=next;configure()}else mode()
 })
 const realign=()=>{if(active&&scrollY>0&&tour.getBoundingClientRect().bottom>=innerHeight)scrollTo({top:tour.offsetTop+position*distance(),behavior:'instant'})}
 screen.orientation?.addEventListener('change',()=>{const p=position,inside=active&&scrollY>0&&tour.getBoundingClientRect().bottom>=innerHeight-2
 if(inside)requestAnimationFrame(()=>{position=p;realign();update()})})
 
 configure()
}



// progetti della home: frecce della fila
for(const rail of document.querySelectorAll('.rail')){
 const nav=rail.parentElement.querySelectorAll('[data-rail]')
 const sync=()=>{nav[0].disabled=rail.scrollLeft<4;nav[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4}
 nav.forEach(b=>b.onclick=()=>{const card=rail.querySelector('.job');rail.scrollBy({left:+b.dataset.rail*(card.offsetWidth+28),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})
 rail.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync()
}
