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

 const points=[]
 const grid=(n,span=3.92)=>{
   const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),step=span/cols
   const positions=Array.from({length:n},(_,j)=>{
     const row=Math.floor(j/cols),across=Math.min(cols,n-row*cols)
     return [(j%cols-(across-1)/2)*step,(row-(rows-1)/2)*step]
   })
   return {positions,step}
 }
 let pitch
 if(i===2&&count>=4){
   // Perimeter rows leave the projection space open.
   const layers=Math.ceil((Math.sqrt(4+count)-2)/2)
   let left=count
   for(let k=0;k<layers;k++){
     const radius=1.56*(1-k/layers)
     const n=Math.round(left*2/(layers-k+1))
     left-=n
     pitch=Math.min(pitch||2,8*radius/n,1.56/layers)
     for(let j=0;j<n;j++){
       const t=4*j/n,side=Math.floor(t),a=2*(t-side)-1
       points.push([[a,1,-a,-1][side]*radius,[-1,a,1,-a][side]*radius])
     }
   }
 }else if(i===4&&count>=2){
   const groups=Math.ceil(count/4),{positions,step}=grid(groups)
   pitch=step*.395
   positions.forEach(([u,v],g)=>{
     const n=Math.floor(count/groups)+(g<count%groups?1:0)
     for(let j=0;j<n;j++){
       points.push([u+(j===2&&n===3?0:j%2-.5)*pitch,v+(n===2?0:Math.floor(j/2)-.5)*pitch])
     }
   })
 }else if(i===3&&count>2&&count<=9){
   pitch=Math.min(1.48,2.7*Math.sin(Math.PI/count))
   for(let j=0;j<count;j++){
     const a=2*Math.PI*j/count
     points.push([1.37*Math.cos(a),1.37*Math.sin(a)])
   }
 }else{
   const {positions,step}=grid(count)
   pitch=step*(i===1?.83:1)
   positions.forEach(([u,v],j)=>{
     if(i===1&&count>1) u+=(j%2?-.08:.08)*step
     points.push([u,v])
   })
 }
 const size=Math.min(i===3?1.32:1.13,pitch*(i===2?.79:i===0?.84:i===1?.94:1.02))*(surface?Math.min(1,Math.max(.7,Math.sqrt(60/surface))):1)
 cells.map((node,j)=>{
 node.dataset.j=j
 if(j>=count){node.style.opacity=0;return {node,y:-1}}
 const [u,v]=points[j],x=290+(u-v)*63,y=264+(u+v)*35
 node.style.transform='translate('+x+'px,'+y+'px) scale('+size+')'
 node.style.opacity=1
 node.querySelector('.kit').style.opacity=pc||i===1&&!robot&&j%2===0?1:0
 node.querySelector('.arm').style.opacity=robot||i===3?1:0
 node.querySelector('.arm circle').setAttribute('fill',robot?'#fef4bd':'#152f43')
 node.querySelector('.kit').setAttribute('transform',robot||i===3?'translate(-18 -5) scale(.63)':'')
 node.querySelector('path[fill="#e9b574"],path[fill="#74b4b1"]').setAttribute('fill',modular?'#74b4b1':'#e9b574')
 return {node,y}
 }).sort((a,b)=>a.y-b.y).forEach(({node})=>tables.append(node))
 $('.equipment13').replaceChildren(...eq.filter(e=>e.checked).map(e=>{
   const tag=document.createElement('span')
   tag.textContent=e.closest('label').textContent.trim()
   return tag
 }))
 if(board)board.style.opacity=screen?0:1
 $('#projection').style.opacity=projector||i===2?1:0
 extra.innerHTML=(screen?'<g transform="matrix(1 .53 0 1 338 47)"><rect width="165" height="80" fill="#071823" rx="4"/><rect x="5" y="5" width="155" height="68" fill="#23506b"/><path d="M25 51h24l21-18 25 6 35-20" stroke="#ffb43f" stroke-width="4" fill="none"/></g>':'')+(wifi?'<g transform="translate(291 48)" stroke="#0a465b" stroke-width="5" fill="none"><path d="M-21 0q21-20 42 0M-13 9q13-12 26 0"/><circle cy="17" r="2"/></g>':'')+(projector?'<path d="M245 28v30" stroke="#071823" stroke-width="3"/><rect x="224" y="55" width="42" height="18" rx="4" fill="#345263"/><circle cx="254" cy="64" r="6" fill="#ffca77"/>':'')
 const stat=students+(students===1?' studente':' studenti')+' · '+count+(i===3?(count===1?' isola':' isole'):(count===1?' banco':' banchi'))+(surface?' · '+surface+' m²':'')
 $('.stats11').textContent=(!s.value||!s.validity.valid?'Esempio · ':'')+stat+' · Schema indicativo'
 room.setAttribute('aria-label',all('.modes button')[i].textContent+' · '+stat)
 if(i===3)$('#lesson').textContent='Isole di lavoro per programmare i robot e provarli in gruppo.'
}
$('.clear11').onclick=()=>{s.value=area.value='';eq.forEach(e=>e.checked=false);$('.modes button').click();s.dispatchEvent(new Event('input',{bubbles:true}))}
$('.needs10').addEventListener('input',render)
$('.modes').addEventListener('click',render)
render()
})()



