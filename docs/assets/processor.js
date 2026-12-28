// The teaching view follows one ADD. Each component links to its own stage.
function processor(active) {
  const stages = [
    [144,244,'Fetch','PC + 4','#9aced1'],
    [368,112,'Decode','x1, x2','#edc472'],
    [368,264,'Execute','12 + 7','#f4a175'],
    [592,244,'Memory','Bypass','#a3c7a6'],
    [368,414,'Writeback','x3 = 19','#c5b1da']
  ]
  function block(x,y,w,h,z,c) {
    const l=x-w,r=x+w,t=y-h,b=y+h
    return `<g stroke="#554b41" stroke-width="1.15" stroke-linejoin="round">
    <path fill="${c}" d="M${l} ${y}l${w} ${h} ${w} -${h}v${z}l-${w} ${h} -${w} -${h}Z"/>
    <path fill="#342814" opacity=".14" d="M${r} ${y}l-${w} ${h}v${z}l${w} -${h}Z"/>
    <path fill="${c}" d="M${l} ${y}L${x} ${t} ${r} ${y} ${x} ${b}Z"/>
    <path d="M${x} ${b}v${z}"/></g>`
  }
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  function icon(i,c) {
    if(i===0)return list(3,k=>block(0,-24-k*12,54,28,10,k===2?c:'#fffbef'))+'<text y="-43">PC</text>'
    if(i===1)return list(4,k=>block(-36+23*k,-14-11*k,34,17,12,k%2?c:'#ffe2ac'))+list(4,k=>`<circle cx="${-37+23*k}" cy="${-15-11*k}" r="4" fill="#785228"/>`)
    if(i===2)return list(9,k=>[-1,1].map(d=>block(d*(13+6*k),12-k*3,5,3,7,'#9e998c')).join(''))+block(0,-20,65,33,18,c)+block(0,-44,54,28,11,'#fff4e6')+'<text y="-39">ALU</text>'
    if(i===3)return `<g transform="matrix(1 .5 0 1 -49 -67)" stroke="#344a43"><rect width="98" height="48" rx="3" fill="${c}"/>${list(4,k=>'<rect x="'+(6+23*k)+'" y="8" width="17" height="25" fill="#42564e"/>')}${list(15,k=>'<rect x="'+(4+6*k)+'" y="41" width="3" height="7" stroke="none" fill="#e3b45e"/>')}</g>`
    return list(4,k=>block(0,-23-k*11,54,27,9,k===3?c:'#e7dcef'))+'<text y="-50">x3</text>'
  }
  return `<svg class="chip" viewBox="0 0 736 530" aria-label="Follow ADD x3, x1, x2 through the five stages">
  <defs><pattern width="48" height="24" id="grid" patternUnits="userSpaceOnUse"><path d="M0 0L48 24M48 0L0 24" stroke="currentColor" opacity=".10" stroke-width=".8"/></pattern>
  <radialGradient id="fade"><stop offset="50%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
  <mask id="mask"><rect width="100%" height="100%" fill="url(#fade)"/></mask></defs>
  <rect width="100%" height="100%" fill="url(#grid)" mask="url(#mask)"/>
  ${['M58 202L144 245','M144 245L368 113','M368 113V264','M368 264L470 314L592 244','M592 244V303L368 414'].map((d,i)=>`<path d="${d}" stroke="var(--rail)" fill="none" stroke-width="7"/><path class="wire ${active===i?'live':''}" d="${d}" stroke-width="3" fill="none"/>`).join('')}
  ${stages.map(([x,y,name,detail,c],i)=>`<g class="node ${i===active?'chosen':''}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${name}" data-go="${i}">
  <ellipse cy="24" rx="101" ry="46" fill="#694d2a" opacity=".09"/>
  ${block(0,0,99,49,16,i===active?'#ffcb9a':'#f3e5d6')}
  ${block(0,-9,99,49,9,i===active?'#ffe1bd':'#fff9ef')}
  ${icon(i,c)}
  <text class="stageLabel" x="${[-52,-120,116,50,0][i]}" y="${[90,-42,-87,90,88][i]}">${i+1} · ${name}</text>
  <text class="detail" x="${[-52,-120,116,50,0][i]}" y="${[111,-21,-66,111,108][i]}">${detail}</text></g>`).join('')}</svg>`
}
