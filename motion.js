const root=document.documentElement,bar=document.querySelector('header'),motion=matchMedia('(prefers-reduced-motion:reduce)')
function setTheme(dark){
 root.classList.toggle('night',dark)
 $('theme').setAttribute('aria-checked',String(dark))
 $('theme').firstChild.innerHTML=icon(dark?'M21 13A9 9 0 1 1 11 3 8 8 0 0 0 21 13Z':'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2')
 try{localStorage.setItem('px-theme',dark?'dark':'light')}catch{}
}
let pref
try{pref=localStorage.getItem('px-theme')}catch{}
setTheme(pref?pref==='dark':matchMedia('(prefers-color-scheme:dark)').matches)
$('theme').onclick=()=>setTheme(!root.classList.contains('night'))
$('find').prepend($('submit').firstChild.cloneNode(true))
document.querySelectorAll('.slider button:not(#play)').forEach((b,i)=>b.innerHTML=icon(i?'M9 5l7 7-7 7':'M15 5l-7 7 7 7'))
function scrollFrame(){
 bar.classList.toggle('scrolled',scrollY>60)
 if(!motion.matches&&playing)$('scene').style.setProperty('--scroll',Math.min(scrollY*.14,110)+'px')
}
addEventListener('scroll',scrollFrame,{passive:true});scrollFrame()
addEventListener('pointermove',e=>{
 if(motion.matches||e.pointerType==='touch')return
 const f=e.clientX/innerWidth
 if(playing){
 $('scene').style.setProperty('--x',(f-.5)*22+'px')
 $('scene').style.setProperty('--y',(e.clientY/innerHeight-.5)*12+'px')
 }
 root.style.setProperty('--shine',100*f+'%')
 document.querySelectorAll('.lens').forEach(el=>el.style.setProperty('--light',100*f+'%'))
})
// Rounded glass edge normals for SVG backdrop displacement.
if(window.chrome&&CSS.supports('backdrop-filter','url(#lens)')){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none'
 document.body.append(svg)
 ;[bar,$('search')].forEach((el,index)=>{
 const id='lens'+index
 svg.insertAdjacentHTML('beforeend','<filter id="'+id+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage result="map" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="map" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>')
 const resize=new ResizeObserver(()=>{
 const w=el.offsetWidth,h=el.offsetHeight,r=Math.min(h/2,parseFloat(getComputedStyle(el).borderRadius))
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d'),map=ctx.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const dx=x-Math.max(r,Math.min(x,w-r)),dy=y-Math.max(r,Math.min(y,h-r)),len=Math.hypot(dx,dy),k=(w*y+x)*4
 const power=len?Math.pow(Math.max(0,1-Math.abs(r-len)/14),2)*114/len:0
 map.data.set([128-dx*power,128-dy*power,0,255],k)
 }
 ctx.putImageData(map,0,0)
 document.getElementById(id).firstElementChild.setAttribute('href',c.toDataURL())
 el.style.backdropFilter='url(#'+id+') blur(9px) saturate(175%)'
 })
 resize.observe(el)
 })
}
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 reveal.unobserve(target)
 if(!motion.matches)target.animate([{opacity:0,transform:'translateY(28px) scale(.98)'},{opacity:1,transform:'none'}],{duration:650,delay:target.tagName==='ARTICLE'?(Array.from(target.parentNode.children).indexOf(target)%3)*65:0,fill:'backwards',easing:'cubic-bezier(.18,.75,.25,1)'})
}),{threshold:.06})
const observeCards=()=>document.querySelectorAll('article').forEach(el=>reveal.observe(el))
new MutationObserver(observeCards).observe($('grid'),{childList:true})
observeCards()
document.querySelectorAll('.heading,.banner,.contact').forEach(el=>reveal.observe(el))
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button,a')
 if(b&&!motion.matches)b.animate([{scale:1},{scale:.94},{scale:1}],{duration:300})
})

