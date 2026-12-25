function compareControl(p){
 const on=compare.includes(p.id)
 return `<button class="compareButton" aria-pressed="${on}" aria-label="Compare ${p.name}" onclick="pick(${p.id})">${icon(on?'M5 12l5 5L20 7':'M3 4h7v16H3zM14 4h7v16h-7z')}${on?'Selected':'Compare'}</button>`
}
function compareNow(){
 if(compare.length<2)return notice('Select one more property.')
 const group=compare.map(i=>data[i])
 const rows=[['Unit price',rate],['Land area',p=>p.land&&p.land+' perches'],['Floor area',p=>p.type!=='Land'&&p.size.toLocaleString('en-US')+' sq ft'],['Bedrooms',p=>p.beds],['Bathrooms',p=>p.baths]]
 const cards=group.map(p=>`<section class="summary"><div><img alt="" src="${img(p.photos[0])}"><button aria-label="Remove ${p.name}" onclick="pick(${p.id});compare.length>1?compareNow():modal.close()">×</button></div>
 <span>${p.city} · ${p.type}</span><h3>${p.name}</h3><strong>${cash(p.price)}</strong><span>${p.deal==='Buy'?'For sale':'Monthly rent'}</span></section>`).join('')
 const facts=rows.filter(([name,f])=>group.some(f)).map(([name,f])=>`<section class="facts"><h4>${name}</h4><div class="columns">${group.map(p=>'<div>'+(f(p)||'<span aria-label="Not applicable">—</span>')+'</div>').join('')}</div></section>`).join('')
 show(`<div class="comparison" style="--count:${group.length}"><h2>Compare properties</h2><div class="matrix" tabindex="0"><div class="columns">${cards}</div>${facts}</div><div class="compareFoot"><button class="pill" onclick="modal.close()">Back to listings</button><button onclick="compare=[];render();modal.close()">Clear comparison</button></div></div>`)
 const matrix=modal.querySelector('.matrix')
 if(matrix.scrollWidth>matrix.clientWidth+1)matrix.insertAdjacentHTML('beforebegin','<p class="swipe">Scroll sideways to see all '+group.length+' properties</p>')
}
const splash=document.getElementById('splash')
let introFrame, introTimeout
function finishIntro(){
 cancelAnimationFrame(introFrame)
 clearTimeout(introTimeout)
 document.body.classList.remove('entering')
 splash.hidden=true
 if(playing){clearTimeout(timer);timer=setTimeout(()=>slide(1),9000)}
}
function startIntro(){
 cancelAnimationFrame(introFrame)
 clearTimeout(introTimeout)
 splash.hidden=false
 document.body.classList.add('entering')
 const word=$('wordMark'),mark=$('redMark'),hole=$('cutout')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const begin=performance.now()
 const ease=x=>x*x*(3-2*x)
 function draw(now){
  const t=now-begin
  const phase=(start,duration)=>Math.min(1,Math.max(0,(t-start)/duration))
  const w=splash.clientWidth,h=splash.clientHeight,base=Math.min(1,w*.68/350)
  const appear=still?1:ease(phase(0,350))
  const pop=still?0:phase(380,420)
  const center=still?0:ease(phase(700,420))
  const fly=still?0:phase(1050,860)
  const reveal=still?0:ease(phase(1280,430))
  const logoSize=base*(.9+.1*appear)
  const scale=logoSize*(1+.28*Math.sin(pop*Math.PI)+.58*center)*Math.pow(Math.max(w,h)/(9*base),fly*fly)
  const x=w/2+104*logoSize*(1-center),y=h/2-12*logoSize*(1-center)
  const transform='translate('+x+' '+y+') scale('+scale+') translate(-279 -59.5)'
  word.setAttribute('transform','translate('+w/2+' '+h/2+') scale('+logoSize+') translate(-175 -71.5)')
  word.setAttribute('opacity',appear*(1-ease(phase(640,270))*(still?0:1)))
  mark.setAttribute('transform',transform)
  mark.setAttribute('opacity',appear*(1-reveal))
  hole.setAttribute('transform',transform)
  hole.setAttribute('opacity',reveal>0?1:0)
  splash.classList.add('ready')
  if(t>=1500)document.body.classList.remove('entering')
  if(t>=(still?300:1910))finishIntro()
  else introFrame=requestAnimationFrame(draw)
 }
 introTimeout=setTimeout(finishIntro,2800)
 draw(begin)
}
startIntro()
window.addEventListener('pageshow',e=>{if(e.persisted)startIntro()})
window.addEventListener('pagehide',finishIntro)
