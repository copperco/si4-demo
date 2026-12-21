(()=>{
const el=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],args=new URLSearchParams(location.search)
const needs=el('.needs10'),room=el('#aula'),f=el('.contact-form')
const gear=['Monitor interattivo','Computer','Kit di robotica','Rete Wi-Fi','Arredi modulari','Proiettori']
const modes=['Tradizionale','STEM','Immersiva','Robotica','Collaborativa']
function info(p){
 const list=[]
 if(/^[1-9]\d{0,2}$/.test(p.get('studenti'))&&+p.get('studenti')<=200)list.push(p.get('studenti')+' studenti')
 if(/^[1-9]\d{0,3}$/.test(p.get('mq'))&&+p.get('mq')<=3000)list.push(p.get('mq')+' m²')
 for(let i=0;i<gear.length;i++)if(p.getAll('kit').includes(String(i)))list.push(gear[i])
 return list.join(' · ')
}
if(needs){
 const students=el('#students'),area=el('#area10'),cta=el('#aula .cta')
 students.value=args.get('studenti')||'';area.value=args.get('mq')||''
 all('.needs10 input[type=checkbox]').forEach(x=>x.checked=args.getAll('kit').includes(x.value))
 function update(){
 const p=new URLSearchParams({aula:all('.modes button').findIndex(e=>e.getAttribute('aria-pressed')==='true')})
 if(students.value&&students.validity.valid)p.set('studenti',students.value)
 if(area.value&&area.validity.valid)p.set('mq',area.value)
 all('.needs10 input:checked').forEach(x=>p.append('kit',x.value))
 el('.brief10').textContent=info(p)
 cta.href='contatti.html?'+p+'#richiesta'
 const url=new URL(location.href)
 for(const name of ['studenti','mq','kit','aula'])url.searchParams.delete(name)
 p.forEach((v,k)=>url.searchParams.append(k,v))
 if(p.size>1||args.has('aula')||location.search)history.replaceState(history.state,'',url)
 }
 needs.oninput=update;room.addEventListener('click',e=>{if(e.target.closest('.modes'))update()})
 cta.onclick=e=>{for(let x of [students,area])if(!x.validity.valid){e.preventDefault();needs.open=true;x.reportValidity();break}}
 update()
}
if(!f)return
const get=k=>f.elements.namedItem(k),svc=get('servizio'),who=get('tipo'),q=args.get('servizio'),roomId=args.get('aula'),gara=args.get('gara')
const groups=[...svc.querySelectorAll('optgroup')],chosen=()=>svc.selectedOptions[0]?.textContent||''
const isRoom=/^[0-4]$/.test(roomId),isTender=/^[0-3]$/.test(gara)
const works=JSON.parse(f.dataset.works)
const work=Object.hasOwn(works,args.get('lavoro'))?works[args.get('lavoro')]:null
if([...svc.options].some(o=>o.value===q))svc.value=q
if(isRoom)svc.value=roomId==='3'?'laboratori':'ambienti-apprendimento'
if(isTender)who.value='ente'
else if(isRoom||q==='educational'||groups[1].contains(svc.selectedOptions[0]))who.value='scuola'
else if(q==='business'||svc.value)who.value='impresa'
const params=()=>isRoom&&who.value==='scuola'?['Aula in configurazione '+modes[roomId],info(args)].filter(Boolean).join(' · '):isTender?'Verifica per gara · '+['Attestazioni SOA','Certificazioni ISO','MePA','Abilitazioni per gli impianti'][gara]:work?'Progetto di riferimento · '+work:''
const steps=all('.step10'),prev=el('.prev10'),next=el('.advance10'),heading=el('#richiesta h2'),status=el('.status')
const labels=['Per chi scrivi?','Che cosa vuoi realizzare?','Come possiamo contattarti?']
let stage=0
function present(i,focus=true){
 stage=i
 const school=who.value==='scuola'
 const options=[...groups[school?1:0].children].map(o=>o.value)
 if(svc.value&&!options.includes(svc.value))svc.value=''
 groups[school?0:1].disabled=true;groups[school?1:0].disabled=false
 all('[data-choice]').forEach(b=>{b.hidden=!options.includes(b.dataset.choice);b.setAttribute('aria-pressed',String(b.dataset.choice===svc.value))})
 el('#f-context').hidden=!params();el('#f-context').textContent=params()
 el('#f-hint').textContent=isTender?'Indica la procedura, i requisiti e la scadenza.':school?'Descrivi gli spazi disponibili e le attività previste.':who.value==='ente'?'Indica il Comune, gli spazi interessati e i tempi previsti.':'Descrivi gli impianti esistenti e quali attività devono proseguire durante i lavori.'
 el('.summary10').textContent=[el('.choice input:checked')?.parentElement.textContent.trim(),chosen(),get('luogo').value,get('messaggio').value].filter(Boolean).join(' · ')
 steps.forEach((s,j)=>s.hidden=i!==j)
 prev.hidden=i===0;next.hidden=i===2
 heading.textContent=labels[i]
 el('.bar10 span').textContent='Passaggio '+(i+1)+' di 3'
 el('.bar10 i').style.setProperty('--done',((i+1)/3*100)+'%')
 if(focus){heading.focus({preventScroll:true});el('#richiesta').scrollIntoView({block:'start'})}
}
const rules=[
 [['tipo','Scegli per chi scrivi.',()=>!!who.value]],
 [['messaggio','Aggiungi almeno 10 caratteri sul progetto.',()=>get('messaggio').value.trim().length>=10]],
 [['nome','Inserisci il nome e il cognome.',()=>get('nome').value.trim().length>1],['email','Controlla l’indirizzo e-mail.',()=>get('email').checkValidity()],['privacy','Conferma di aver letto l’informativa.',()=>get('privacy').checked]]
]
function valid(){
 let bad
 for(let [name,msg,test] of rules[stage]){
 const ok=test(),node=f.querySelector('[name="'+name+'"]')
 node.closest('.field').querySelector('.err').textContent=ok?'':msg
 node.setAttribute('aria-invalid',!ok)
 if(!ok&&!bad)bad=node
 }
 bad?.focus();return !bad
}
next.onclick=()=>{if(valid())present(stage+1)}
prev.onclick=()=>present(stage-1)
f.onchange=e=>{if(['tipo','servizio'].includes(e.target.name))present(stage,false)}
all('[data-choice]').forEach(b=>b.onclick=()=>{svc.value=b.dataset.choice;present(1,false)})
const draft=()=>['Buongiorno Si4,',params(),el('.summary10').textContent,get('ente').value,get('nome').value,get('email').value].filter(Boolean).join('\n')
el('.copy10').onclick=async()=>{if(valid()){try{await navigator.clipboard.writeText(draft());status.textContent='Richiesta copiata.'}catch{status.textContent=draft()}}}
f.onsubmit=async e=>{
 e.preventDefault()
 if(!valid()||get('sito').value)return
 if(stage<2){present(stage+1);return}
 if(f.dataset.endpoint){
 const body=new FormData(f);body.set('contesto',params())
 const submit=f.querySelector('[type=submit]');submit.disabled=true
 try{const r=await fetch(f.dataset.endpoint,{method:'POST',body,headers:{Accept:'application/json'}});if(!r.ok)throw Error();status.textContent='Messaggio inviato.'}
 catch{submit.disabled=false;status.textContent='Invio non riuscito. Scrivici a info@si4.it.'}
 return
 }
 location.href='mailto:info@si4.it?subject='+encodeURIComponent('Richiesta · '+chosen())+'&body='+encodeURIComponent(draft())
 status.textContent='Completa l’invio nel programma di posta. In alternativa copia la richiesta e scrivi a info@si4.it.'
}
present(who.value?1:0,false)
if(q||params())requestAnimationFrame(()=>el('#richiesta').scrollIntoView())
})()


