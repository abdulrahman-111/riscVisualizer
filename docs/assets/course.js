// Keep the complete handbook accessible without scripts and in print.
const chapters=[...document.querySelectorAll('main section')]
const labels=Array.from(document.querySelectorAll('aside nav a'),a=>a.lastChild.textContent)
const groups=[['Getting started',0,3],['CPU architecture',3,6],['Verilog RTL',6,9],['Pipeline & memory',9,11],['System on chip',11,15],['Benchmarks',15,19],['Reference & team',19,21]]
const project='https://github.com/abdulrahman-111/riscVisualizer'
const startSteps=[
 ['Fetch the instruction','The program counter (PC) supplies the address of the next instruction. Instruction memory returns the machine word for <code>add x3, x1, x2</code>.','The processor adds four to the PC because this instruction occupies four bytes.'],
 ['Decode the operands','Decode identifies ADD and looks up two source registers. For this example x1 holds 12 and x2 holds 7. The destination is x3.','The register numbers tell the processor where to read. The numbers stored there are the operands.'],
 ['Add the values','The arithmetic logic unit (ALU) receives 12 and 7. It produces the 32-bit result 19, which enters the EX/MEM register.','A dependent instruction can use a forwarding path before x3 is written.'],
 ['Pass through Memory','ADD needs no data memory access. The result travels through the Memory stage with the destination register number.','A load would use the ALU result as an address here. ADD leaves RAM unchanged.'],
 ['Write back to x3','Writeback selects the arithmetic result. On the commit edge the register file writes 19 to x3. The instruction has retired.','Five independent instructions can finish in nine cycles because their stages overlap.']
]
const quiz=[
 ['Which register receives 19 in the example?',['x1','x2','x3'],2,'ADD writes its first operand, x3.'],
 ['What is the byte address of the next sequential RV32I instruction?',['PC + 1','PC + 4','PC + 8'],1,'Each instruction in this example is four bytes long.'],
 ['Which stage holds the waiting ADD at cycle 6?',['Decode','Memory','Writeback'],0,'Decode holds the ADD while a bubble enters Execute.'],
 ['What is the final value of x4 in Load-use stall?',['42','84','256'],1,'The loaded 42 is added to another 42.'],
 ['Which change saves 256 clocks in the sum loop?',['A larger ROM','A faster clock','Moving the decrement'],2,'An independent instruction fills the gap after the load.']
]
const ui=document.createElement('div')
ui.id="course";ui.className="night"
ui.innerHTML=`
<div class="mast"><button id="drawer" aria-label="Course menu">☰</button><a class="logo" href="#/start/1"><img src="assets/c7.svg" alt="C7">riscVisualizer</a>
<div class="topLinks"><a href="#/start/1">Interactive lab</a><a href="#start">Full guide</a><a href="riscVisualizer.pdf">PDF manual</a><a href="#/people/1">Team</a></div>
<a class="starLink" href="${project}">☆ Star on GitHub</a><a class="download" href="${project}/releases/latest/download/riscVisualizer.exe">↓ Download</a></div>
<div class="summary"><div><b>RISC-V architecture lab</b><div>Explore the C7 processor, from digital circuits to a running operating system.</div></div><div class="pills"><a href="#/results/1">Benchmarks ↗</a><span>21 chapters</span><span>RV32I</span><span>Open source</span></div></div>
<div class="tools"><a href="#/start/1">▤ &nbsp; Tutorials</a><a href="#/architecture/3">▷ &nbsp; Pipeline lab</a><a href="#/quiz/1"> { } &nbsp; Exercises</a><a href="#soc">▥ &nbsp; Reference</a><input id="courseSearch" type="search" placeholder="Search topics…    Ctrl K" aria-label="Search course"><button id="theme" aria-label="Change theme">☾</button></div>
<div class="work"><div class="outline"><div class="count">Course <span>21 chapters</span></div><div class="mobileLinks"><a href="#start">Full guide</a><a href="riscVisualizer.pdf">PDF</a><a href="#/people/1">Team</a></div><div id="tree"></div><div class="progress">Progress <progress max="21"></progress><span></span></div></div>
<div class="center"><div class="stage"></div><div class="rightCol"><article id="lesson"></article><div id="goals"></div></div>
<div class="transport"><div id="position"></div><div id="steps"></div><button id="prev" aria-label="Previous step">‹</button><button id="next">Next &nbsp; ›</button></div></div></div>`
document.body.prepend(ui)
const el=sel=>ui.querySelector(sel)
const search=el('#courseSearch')
let ix=0,step=0,steps=[],exercise=false,completed=new Set()
try{completed=new Set(JSON.parse(localStorage.c7edition2||'[]'));ui.classList.toggle('night',localStorage.c7theme!=='light')}catch{}
el('#theme').textContent=ui.classList.contains('night')?'☀':'☾'
function goto(i,n=0){location.hash='/'+(i===21?'quiz':chapters[i].id)+'/'+(n+1)}
function outline(){
 const term=search.value.toLowerCase().trim()
 el('#tree').innerHTML=groups.map(([title,a,b],j)=>{
 const ids=labels.map((_,i)=>i).slice(a,b).filter(i=>(labels[i]+chapters[i].textContent).toLowerCase().includes(term))
 if(!ids.length)return ''
 return `<details ${term||ids.includes(ix)||(!j&&ix===21)?'open':''}><summary>0${j+1}. ${title}<span>${ids.filter(i=>completed.has(i)).length}/${b-a}</span></summary>${ids.map(i=>`<a class="${i===ix?'selected':''}" href="#/${chapters[i].id}/1">${completed.has(i)?'✓':'○'} &nbsp;${labels[i]}</a>`).join('')}</details>`
 }).join('')||'No matching chapters'
 el('progress').value=completed.size
 el('.progress span').textContent=completed.size+'/21'
}
function move(offset){
 if(step+offset<0){if(ix>0&&!exercise)goto(ix-1,ix===1?4:chapters[ix-1].querySelectorAll('h3').length);return}
 if(step+offset<steps.length){goto(ix,step+offset);return}
 if(!exercise){completed.add(ix);try{localStorage.c7edition2=JSON.stringify([...completed])}catch{}}
 goto(ix>=20?0:ix+1)
}
function clockLab() {
 const presets = [[25,25], [25,50], [1000/38.569,1000/17.111]]
 const values = [...document.querySelectorAll('#results tbody tr')].slice(1)
 const options = values.map((row,i)=>`<option value="${i}">${row.cells[0].textContent}</option>`).join('')
 const panel = document.createElement('div')
 panel.className = 'clockLab'
 panel.innerHTML = `<label>Workload<select id="workload">${options}</select></label>
 <label>Single-cycle / pipeline<select id="preset">
 <option>25 / 25 MHz</option><option>25 / 50 MHz</option><option>Median routed periods</option></select></label>
 <output aria-live="polite"></output>`
 el('.art').append(panel)
 const workload = el('#workload'), preset = el('#preset')
 workload.value = '4'
 preset.selectedIndex = 2
 function compare() {
   const cells = values[workload.selectedIndex].cells
   const [single,pipe] = presets[preset.selectedIndex].map((freq,i)=>Number(cells[i+2].textContent.replaceAll(',',''))/freq)
   el('.clockLab output').textContent = 'Single '+single.toFixed(2)+' µs  /  Pipeline '+pipe.toFixed(2)+' µs  ·  Speedup '+(single/pipe).toFixed(2)+'×'
 }
 panel.onchange = compare
 compare()
}
function renderCourse(){
 const parts=location.hash.split('/')
 const reading=!!location.hash&&!location.hash.startsWith('#/')
 document.body.classList.toggle('reading',reading)
 if(reading){
   document.getElementById(location.hash.slice(1))?.scrollIntoView()
   return
 }
 scrollTo(0,0)
 ui.classList.remove('browse')
 search.value=''
 exercise=parts[1]==='quiz'
 ix=exercise?21:Math.max(0,chapters.findIndex(c=>c.id===parts[1]))
 const c=chapters[exercise?0:ix]

 const lead=c.querySelector('.lead').innerHTML
 const figure=c.querySelector('figure')
 steps=ix===0?startSteps:exercise?quiz.map((item,i)=>['Question '+(i+1),item[0],item[3]]):[['Overview',lead,figure.querySelector('figcaption').innerText],...[...c.querySelectorAll('h3')].map(h=>{
  let s='',n=h.nextSibling
  while(n&&!(n.matches?.('h3,footer,.toc,.buttons,.trace,table'))) {s+=n.outerHTML||n.textContent;n=n.nextSibling}
  return [h.textContent,s,'']
 })]
 step=Math.min(steps.length-1,Math.max(0,parseInt(parts[2],10)-1||0))
 const [title,copy,insight]=steps[step]
 const lab=ix===3&&step===2
 const name=exercise?'Check your understanding':ix===0?'How does a RISC-V processor work?':c.querySelector('.web')?.textContent||c.querySelector('h1').textContent
 let media=ix===0?processor(step):exercise?'<div class="questions"><h2>'+copy+'</h2>'+quiz[step][1].map((v,i)=>'<button data-answer="'+i+'">'+v+'</button>').join('')+'<p role="status"></p></div>':figure.outerHTML

 if(!exercise && step && c.querySelector('table') && ['results','bench'].includes(c.id))media='<div class="dataView">'+c.querySelector("table").outerHTML+'</div>'
 if(lab)media=c.querySelector('.trace').outerHTML.replaceAll('id="','class="lab-')
 el('.stage').innerHTML=`<h2>${name}</h2><div class="desc">${ix===0?'Follow one ADD instruction through five stages. Select a component to inspect it.':exercise?'Choose an answer to see the explanation.':lab?'Step through the load-use dependency below.':step?lead:'Select Next to work through this chapter, or open the complete guide.'}</div><div class="art">${media}</div>`
 el('#lesson').innerHTML=`<div class="count">Step ${step+1} of ${steps.length}<span>${exercise?'Practice':ix===0?'Concept':'Guide'}</span></div><h3>${title}</h3>${exercise?'Try the question in the workspace. You can revisit any chapter using the course menu.':copy}${insight&&!exercise?'<div class="insight"><b>Note</b> &nbsp;'+insight+'</div>':''}${ix&&!exercise?'<p><a href="#'+c.id+'">Full chapter ↗</a></p>':''}`
 el('#goals').innerHTML=`<div class="count">Lesson steps <span>${step+1}/${steps.length}</span></div>`+steps.map(([t],i)=>`<button data-go="${i}" class="${i===step?'current':''}">${i<step?'✓':i===step?'◉':'○'} &nbsp; ${t}</button>`).join('')
 el('#position').innerHTML=(exercise?'Exercises':'Chapter '+(ix+1)+' of 21')+'<b>'+(labels[ix]||'Knowledge check')+'</b>'
 el('#steps').innerHTML=steps.map(([t],i)=>`<button data-go="${i}" title="${t}" class="${i===step?'on':''}">${i+1}<span> &nbsp; ${i===step?t:''}</span></button>`).join('')
 el('#prev').disabled=(!ix||exercise)&&!step
 el('#next').textContent=step<steps.length-1?'Next  ›':ix>=20?'Finish':'Continue ›'
 ui.querySelectorAll('.tools a').forEach((a,i)=>a.classList.toggle('on',i===(exercise?2:lab?1:0)))
 if(lab)cycle(6)
 if(c.id==='clocks')clockLab()
 outline()
 el('.stage').scrollTop=el('#lesson').scrollTop=0
 document.title=name+' · riscVisualizer'
}
function cycle(n){
 el('.lab-slots').innerHTML=['IF','ID','EX','MEM','WB'].map((v,i)=>'<div>'+v+'<br><b>'+trace[n-5][i]+'</b></div>').join('')
 el('.lab-explain').textContent=trace[n-5][5]
 ui.querySelectorAll('[data-cycle]').forEach(b=>b.classList.toggle('on',+b.dataset.cycle===n))
}
ui.onclick=e=>{
 const a=e.target.closest('[data-go],[data-answer],[data-cycle],button,a')
 if(!a)return
 if(a.matches('.zoom')){e.preventDefault();photo.src=a.href;photo.alt=a.firstElementChild.alt;photo.className='';modal.showModal()}
 if(a.matches('[data-go]'))goto(ix,+a.dataset.go)
 if(a.matches('[data-cycle]'))cycle(+a.dataset.cycle)
 if(a.matches('[data-answer]'))el('[role=status]').textContent=(+a.dataset.answer===quiz[step][2]?'Correct. ':'Try again. ')+quiz[step][3]
 if(a.id==='next')move(1)
 if(a.id==='prev')move(-1)
 if(a.id==='drawer'){search.value='';outline();ui.classList.toggle('browse')}
 if(a.closest('#tree')&&a.matches('a'))ui.classList.remove('browse')
 if(a.id==='theme'){ui.classList.toggle('night');a.textContent=ui.classList.contains('night')?'☀':'☾';try{localStorage.c7theme=ui.classList.contains('night')?'night':'light'}catch{}}
}
search.oninput=outline
search.onfocus=()=>ui.classList.add('browse')
document.addEventListener('keydown',e=>{
 if(document.body.classList.contains('reading')||modal.open)return
 if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();search.focus()}
 if(e.key==='Escape'){ui.classList.remove('browse');search.blur()}
 if(['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.key==='Enter'&&e.target.matches('.node'))goto(ix,+e.target.dataset.go)
 if(e.key==='ArrowRight')move(1)
 if(e.key==='ArrowLeft')move(-1)
})
addEventListener('hashchange',renderCourse)
renderCourse()
