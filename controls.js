const chevron=icon('M6 9l6 6 6-6')
let opened=null
function closeList(){
 if(!opened)return
 opened.trigger.setAttribute('aria-expanded','false')
 opened.trigger.removeAttribute('aria-activedescendant')
 opened.trigger.removeAttribute('aria-controls')
 opened.list.remove()
 opened=null
}
function placeList(){
 if(!opened)return
 const {trigger,list}=opened,r=trigger.getBoundingClientRect()
 if(!trigger.isConnected||r.bottom<0||r.top>innerHeight)return closeList()
 const w=Math.min(innerWidth-24,Math.max(210,r.width)),above=r.top-16,below=innerHeight-r.bottom-16
 const up=below<Math.min(286,list.scrollHeight)&&above>below
 Object.assign(list.style,{width:w+'px',left:Math.max(12,Math.min(innerWidth-w-12,r.left))+'px',maxHeight:Math.min(300,Math.max(80,up?above:below))+'px',top:up?'auto':r.bottom+7+'px',bottom:up?innerHeight-r.top+7+'px':'auto'})
}
function openList(source,trigger){
 closeList()
 const input=source.tagName==='INPUT'
 const choices=input?[...new Set(data.map(p=>p.city))].filter(c=>c.toLowerCase().includes(source.value.trim().toLowerCase())):Array.from(source.options,o=>o.text)
 if(!choices.length)return
 const list=document.createElement('div')
 list.className='options';list.id='choices';list.setAttribute('role','listbox')
 const parent=source.closest('dialog')||document.body
 parent.append(list)
 if(list.showPopover){list.popover='manual';list.showPopover()}
 trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',list.id)
 const current=input?choices.indexOf(source.value):source.selectedIndex
 opened={source,trigger,list,index:current,choose}
 function choose(i){
  closeList()
  if(input)source.value=choices[i]
  else source.selectedIndex=i
  trigger.focus({preventScroll:true})
  source.dispatchEvent(new Event('change',{bubbles:true}))
  syncFields()
  if(!trigger.isConnected)document.querySelector('#filterType + button')?.focus({preventScroll:true})
 }
 choices.forEach((text,i)=>{
  const row=document.createElement('div');row.role='option';row.id='choice'+i
  row.setAttribute('aria-selected',String(i===current))
  row.textContent=text
  if(i===current)row.insertAdjacentHTML('beforeend',icon('M5 12l5 5L20 7'))
  row.onmousedown=e=>e.preventDefault()
  row.onclick=()=>choose(i);list.append(row)
 })
 placeList()
 if(current>=0)list.scrollTop=Math.max(0,list.children[current].offsetTop-80)
}
function syncFields(){
 document.querySelectorAll('select,#town,#place').forEach(source=>{
 const input=source.tagName==='INPUT'
 let trigger=source._trigger
 if(!trigger){
 if(input){
  source.removeAttribute('list');source.autocomplete='off';trigger=source
  source.oninput=()=>openList(source,source)
  source.onclick=()=>openList(source,source)
 }else{
  trigger=document.createElement('button');trigger.type='button';trigger.className='picker'
  source.hidden=true;source.after(trigger)
  trigger.onclick=()=>opened?.trigger===trigger?closeList():openList(source,trigger)
 }
 source._trigger=trigger
 trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false')
 trigger.onkeydown=e=>{
  if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();closeList();return}
  if(e.key==='Tab'){closeList();return}
  if(e.key==='Enter'&&opened?.trigger===trigger){e.preventDefault();if(opened.index>=0)opened.choose(opened.index);else closeList();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  if(opened?.trigger!==trigger)openList(source,trigger)
  if(!opened)return
  const rows=opened.list.children
  opened.index=(opened.index+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
  const item=rows[opened.index]
  for(const row of rows)row.classList.toggle('hot',row===item)
  trigger.setAttribute('aria-activedescendant',item.id)
  item.scrollIntoView({block:'nearest'})
 }
 }
 if(!input){
 const value=source.selectedOptions[0]?.text||''
 trigger.innerHTML='<span></span>'+chevron
 trigger.firstChild.textContent=value
 trigger.setAttribute('aria-label',(source.getAttribute('aria-label')||source.parentNode.firstChild.textContent)+' '+value)
 }
 })
}
document.addEventListener('pointerdown',e=>{if(opened&&!opened.list.contains(e.target)&&!opened.trigger.contains(e.target))closeList()},true)
document.addEventListener('focusin',e=>{if(opened&&e.target!==opened.trigger&&!opened.list.contains(e.target))closeList()})
modal.addEventListener('close',closeList)
addEventListener('resize',placeList)
document.addEventListener('scroll',placeList,true)
initSite();syncFields()
