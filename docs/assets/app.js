const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const side=q('aside'), sections=all('section'), links=all('nav a')
q('#menu').onclick=()=>side.classList.toggle('open')
side.onclick=e=>{if(e.target.closest('a'))side.classList.remove('open')}
q('input').oninput=e=>links.forEach((a,i)=>a.hidden=!sections[i].textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))
function update(){
 const current=sections.filter(s=>s.getBoundingClientRect().top<=145).pop()||sections[0]
 links.forEach(a=>a.classList.toggle('active',a.hash==='#'+current.id))
}
addEventListener('scroll',update,{passive:true});update()
const modal=q('dialog'),photo=q('dialog img')
all('.zoom').forEach(a=>a.onclick=e=>{e.preventDefault();photo.src=a.href;photo.alt=a.firstElementChild.alt;photo.className='';modal.showModal();modal.scrollTo(0,0)})
photo.onclick=()=>photo.classList.toggle('full')
q('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
const trace=[
 ['ADDI','ADD','LW','SW','ADDI','The load computes its address. Hold the ADD in Decode for one edge.'],
 ['ADDI','ADD','Bubble','LW','SW','The PC holds. The load reads 42 from RAM while Execute is empty.'],
 ['Next','ADDI','ADD','Bubble','LW','Writeback forwards 42 to Execute. The adder computes 42 + 42.']]
function show(n){const t=trace[n-5];q('#slots').innerHTML=['IF','ID','EX','MEM','WB'].map((x,i)=>'<div><b>'+x+'</b>'+t[i]+'</div>').join('');q('#explain').textContent='Cycle '+n+' — '+t[5];all('[data-cycle]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cycle==n))}
all('[data-cycle]').forEach(b=>b.onclick=()=>show(+b.dataset.cycle));show(6)
