(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
for(const card of all('.tech11')){
 const b=card.querySelector('.open11'),panel=document.getElementById(b.getAttribute('aria-controls'))
 let pinned=false
 function show(active){
 b.setAttribute('aria-expanded',String(active));card.classList.toggle('expanded',active)
 panel.hidden=!active;card.querySelector('p').hidden=active
 }
 card.onpointerenter=e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches){show(true)}}
 card.onpointerleave=()=>{if(!pinned)show(false)}
 b.onclick=()=>{pinned=!pinned;show(pinned)}
 card.onkeydown=e=>{if(e.key==='Escape'){pinned=false;show(false);b.focus()}}
}
if($('.unsure11')){
 const sel=$('#f-servizio'),clear=$('.unsure11')
 const sync=()=>clear.setAttribute('aria-pressed',String(!sel.value))
 clear.onclick=()=>{sel.value='';sel.dispatchEvent(new Event('change',{bubbles:true}))}
 $('.contact-form').addEventListener('click',sync)
 $('.contact-form').addEventListener('change',sync);sync()
}
if(!$('#aula'))return
const s=$('#students'),area=$('#area10'),eq=all('.needs10 input[type=checkbox]'),tables=$('#tables'),room=$('svg.room'),extra=$('#add11')
const template=tables.firstElementChild.cloneNode(true)
const board=room.querySelector('g[transform^="matrix(1 .53"]')
function render(){
 const i=all('.modes button').findIndex(e=>e.getAttribute('aria-pressed')==='true')
 const students=s.validity.valid&&s.value?+s.value:24, surface=area.validity.valid&&area.value?+area.value:0
 const [screen,pc,robot,wifi,modular,projector]=eq.map(x=>x.checked)
 const seats=i===3?4:2,count=Math.ceil(students/seats)
 const cells=[...tables.children].sort((a,b)=>a.dataset.j-b.dataset.j)
 while(cells.length<count){let n=template.cloneNode(true);n.dataset.j=cells.length;n.style.opacity=0;cells.push(n);tables.append(n)}
 const cols=Math.ceil(Math.sqrt(count*1.17)),rows=Math.ceil(count/cols)
 const density=surface?Math.min(1.12,Math.max(.7,Math.sqrt(60/surface))):1
 const gap=3.96/Math.max(cols,rows),scale=Math.min(1.13,gap*.87)*Math.min(1.05,density)
 const points=[]
 for(let j=0;j<count;j++){
 let col=j%cols,row=Math.floor(j/cols),u=(col-(Math.min(cols,count-row*cols)-1)/2)*gap,v=(row-(rows-1)/2)*gap
 if(i===1){u+=((col%2?-.1:.1)*gap)}
 if(i===2&&count>2){
  const rings=Math.max(1,Math.ceil(Math.sqrt(count/16)))
 const perRing=Math.ceil(count/rings),layer=Math.floor(j/perRing)
 const edge=4*(j%perRing)/Math.min(count-layer*perRing,perRing),k=Math.floor(edge),t=edge-k
 const radius=1.65-layer*(1.18/rings)
 u=[2*t-1,1,1-2*t,-1][k]*radius
 v=[-1,2*t-1,1,1-2*t][k]*radius
 }
  if(i===4){
 const sets=Math.ceil(count/4),block=Math.floor(j/4),side=Math.ceil(Math.sqrt(sets)),blockRows=Math.ceil(sets/side)
 const jump=4/side,across=Math.min(side,sets-Math.floor(block/side)*side)
 u=(block%side-(across-1)/2+(j%2-.5)*.39)*jump
 v=(Math.floor(block/side)-(blockRows-1)/2+(Math.floor(j/2)%2-.5)*.39)*jump
 }
 points.push([u,v])
 }
 const size=i===4?Math.min(scale,1.43/Math.ceil(Math.sqrt(Math.ceil(count/4)))):i===2?Math.min(scale,10/Math.ceil(count/Math.max(1,Math.ceil(Math.sqrt(count/16))))*.82):scale
 cells.map((node,j)=>{
 node.dataset.j=j
 if(j>=count){node.style.opacity=0;return {node,y:-1}}
 const [u,v]=points[j],x=290+(u-v)*63,y=264+(u+v)*35
 node.style.transform='translate('+x+'px,'+y+'px) scale('+size+')'
 node.style.opacity=1
 node.querySelector('.kit').style.opacity=pc||i===1||i===0&&j%3===0?1:0
 node.querySelector('.arm').style.opacity=robot||i===3?1:0
 node.querySelector('.kit').setAttribute('transform',robot||i===3?'translate(-18 -5) scale(.63)':'')
 node.querySelector('path[fill="#e9b574"],path[fill="#74b4b1"]').setAttribute('fill',modular?'#74b4b1':'#e9b574')
 return {node,y}
 }).sort((a,b)=>a.y-b.y).forEach(({node})=>tables.append(node))
 if(board)board.style.opacity=screen?0:1
 $('#projection').style.opacity=projector||i===2?1:0
 extra.innerHTML=(screen?'<g transform="matrix(1 .53 0 1 338 47)"><rect width="165" height="80" fill="#071823" rx="4"/><rect x="5" y="5" width="155" height="68" fill="#23506b"/><path d="M25 51h24l21-18 25 6 35-20" stroke="#ffb43f" stroke-width="4" fill="none"/></g>':'')+(wifi?'<g transform="translate(291 48)" stroke="#0a465b" stroke-width="5" fill="none"><path d="M-21 0q21-20 42 0M-13 9q13-12 26 0"/><circle cy="17" r="2"/></g>':'')+(projector?'<path d="M245 28v30" stroke="#071823" stroke-width="3"/><rect x="224" y="55" width="42" height="18" rx="4" fill="#345263"/><circle cx="254" cy="64" r="6" fill="#ffca77"/>':'')
 const stat=students+(students===1?' studente':' studenti')+' · '+count+(i===3?(count===1?' isola':' isole'):(count===1?' banco':' banchi'))+(surface?' · '+surface+' m²':'')
 $('.stats11').textContent=stat+' · Schema indicativo'
 room.setAttribute('aria-label',all('.modes button')[i].textContent+' · '+stat)
 if(i===3)$('#lesson').textContent='Isole di lavoro per programmare i robot e provarli in gruppo.'
}
$('.clear11').onclick=()=>{s.value=area.value='';eq.forEach(e=>e.checked=false);s.dispatchEvent(new Event('input',{bubbles:true}))}
$('.needs10').addEventListener('input',render)
$('.modes').addEventListener('click',render)
render()
})()



