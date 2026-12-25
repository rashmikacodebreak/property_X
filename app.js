const $=id=>document.getElementById(id),modal=$('modal'),img=n=>'assets/'+n+(n>0&&n<10?'.png':'.jpg')
const data=[
['The Garden House','Battaramulla','House',55000000,1900,3,2,12,[0,6,9]],
['The Urban Nest','Colombo 07','Apartment',42000000,750,1,1,0,[10,1,9]],
['The Green Plot','Malabe','Land',16000000,12,0,0,12,[3]],
['The Sunday Loft','Colombo 03','Apartment',145000,750,1,1,0,[4,9]],
['The Corner Office','Nugegoda','Commercial',195000000,5200,0,2,0,[5,8]],
['The Courtyard Hideaway','Nugegoda','House',180000,1900,3,2,12,[11,2,9]],
['The Corner Plot','Kaduwela','Land',22500000,20,0,0,20,[7]],
['The Glasshouse','Colombo 06','Apartment',46500000,980,2,1,0,[1,9]],
['The Oak Residence','Piliyandala','House',105000000,3300,4,3,24,[6,2,9]]
].map(([name,city,type,price,size,beds,baths,land,photos],id)=>({name,city,type,price,size,beds,baths,land,photos,id,deal:[3,5].includes(id)?'Rent':'Buy'}))
const feature=[0,1,5],cash=n=>'LKR '+Math.round(n).toLocaleString('en-US'),price=p=>cash(p.price)+(p.deal==='Rent'?' / month':''),unit=p=>p.type==='Land'?'perch':'sq ft',rate=p=>cash(p.price/p.size)+' / '+unit(p)+(p.deal==='Rent'?' / mo':''),spec=p=>[p.beds&&p.beds+' bed',p.baths&&p.baths+' bath',p.type!=='Land'&&p.size.toLocaleString('en-US')+' sq ft',p.land&&p.land+' perches'].filter(Boolean).join(' · ')
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>',heart=icon('M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z')
$('submit').insertAdjacentHTML('afterbegin',icon('M17 17l5 5M19 10.5A8.5 8.5 0 1 1 2 10.5a8.5 8.5 0 0 1 17 0'))
$('filter').innerHTML=icon('M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z')+'Filters'
$('cities').innerHTML=data.map(p=>'<option>'+p.city+'</option>').join('')
let active=0,timer,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,deal='',saved=[],compare=[],onlySaved=false,minimum=0,beds=0,minPrice=0
try{saved=JSON.parse(localStorage.getItem('px-hearts')||'[]')}catch{}
function slide(delta){
 active=(active+delta+3)%3
 let p=data[feature[active]],scene=$('scene')
 scene.insertAdjacentHTML('beforeend','<img alt="" src="'+img(p.photos[0])+'">')
 while(scene.children.length>2)scene.firstChild.remove()
 $('spot').innerHTML='<div>'+p.name+'<em>'+p.city+' · '+price(p)+'</em></div>'
 $('spot').prepend(Object.assign(new Image(),{src:img(p.photos[0]),alt:''})); $('number').textContent='0'+(active+1)+' / 03'
 clearTimeout(timer)
 if(playing)timer=setTimeout(()=>slide(1),9000)
}
function mode(value){
 queueMicrotask(syncFields)
 deal=value
 document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('on',b.textContent===deal))
 $('budget').innerHTML='<option value="">Any price</option>'+(deal==='Rent'?[150000,200000,300000]:[20000000,30000000,50000000,60000000,120000000,200000000]).map(n=>'<option value="'+n+'">Up to '+(n>=1e6?n/1e6+'M':n/1000+'K')+' LKR</option>').join('')
}
function clearFields(){minimum=beds=minPrice=0;onlySaved=false;$('kind').value=$('town').value='';$('sort').selectedIndex=0;mode('Buy')}
function resetAll(){clearFields();deal='';render()}
function jump(){modal.close();render();$('collection').scrollIntoView()}
function browse(v){clearFields();if(['Buy','Rent'].includes(v))mode(v);else{deal='';$('kind').value=v}jump()}
function savedView(){resetAll();onlySaved=true;jump()}
$('search').onsubmit=e=>{e.preventDefault();deal=deal||'Buy';onlySaved=false;jump()}
$('kind').onchange=()=>minimum=beds=0
$('sort').onchange=()=>render()
function save(id){
 saved=saved.includes(id)?saved.filter(x=>x!==id):saved.concat(id)
 try{localStorage.setItem('px-hearts',JSON.stringify(saved))}catch{}
 render()
 document.querySelectorAll('[data-save]').forEach(el=>{el.classList.toggle('liked',saved.includes(+el.dataset.save));el.ariaPressed=String(saved.includes(+el.dataset.save))})
}
function fav(p){return '<button class="heart '+(saved.includes(p.id)?'liked':'')+'" data-save="'+p.id+'" aria-label="Save '+p.name+'" aria-pressed="'+saved.includes(p.id)+'" onclick="save('+p.id+')">'+heart+'</button>'}
function render(){
 queueMicrotask(syncFields)
 document.querySelectorAll('nav [data-type]').forEach(b=>b.classList.toggle('chosen',b.dataset.type===$('kind').value))

 const type=$('kind').value,q=$('town').value.trim().toLowerCase(),max=+$('budget').value
 let items=data.filter(p=>(!onlySaved||saved.includes(p.id))&&(!deal||deal===p.deal)&&(!type||p.type===type)&&(p.city+' '+p.name).toLowerCase().includes(q)&&(!max||p.price<=max)&&p.price>=minPrice&&p.beds>=beds&&p.size>=minimum)
 let sorting=$('sort').selectedIndex
 if(sorting)items.sort((a,b)=>sorting===3?a.price/a.size-b.price/b.size:(sorting===1?1:-1)*(a.price-b.price))
 $('savedBtn').innerHTML=heart+(saved.length||'')
 $('title').textContent=onlySaved?'Saved properties':(!deal&&!type&&!q&&!minimum&&!beds&&!minPrice&&!max?'Selected properties':items.length+' '+(items.length===1?'property':'properties')+(deal==='Buy'?' for sale':deal?' for rent':''))
 $('chips').innerHTML=['','House','Apartment','Land','Commercial'].map((x,i)=>'<button class="'+(x===type?'on':'')+'" onclick="category('+i+')">'+(x||'All types')+'</button>').join('')+'<button onclick="resetAll()">Reset</button>'
 $('grid').innerHTML=items.map(p=>`<article><div class="photo"><button onclick="details(${p.id})"><img loading="lazy" src="${img(p.photos[0])}" alt="${p.name}"></button><span class="badge">For ${p.deal==='Buy'?'sale':'rent'}</span>${fav(p)}</div>
 <div class="meta">${p.city} · ${p.type}${compareControl(p)}</div>
 <h3><button onclick="details(${p.id})">${p.name}</button></h3><p>${spec(p)}</p><strong>${price(p)}</strong>${p.land&&!p.beds?'<p>'+rate(p)+'</p>':''}</article>`).join('')||'<div><h3>'+(onlySaved?'No matching saved properties':'No matches yet')+'</h3><p>Try another location or clear your filters.</p><button class="dark" onclick="resetAll()">View all properties</button></div>'
 $('tray').hidden=!compare.length
 $('tray').innerHTML=compare.length+' selected <button onclick="compare=[];render()">Clear</button><button class="red" onclick="compareNow()">Compare</button>'
}
function category(i){$('kind').selectedIndex=i;minimum=beds=0;render()}
function show(html){
 queueMicrotask(syncFields)
 modal.innerHTML='<button class="close" aria-label="Close" onclick="modal.close()">×</button>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal&&e.target.getBoundingClientRect().left>e.clientX)modal.close()}
function filters(){
 const type=$('kind').value
 show(`<div class="inside"><h2>Refine your search</h2><label>Location<input id="place" list="cities" placeholder="All locations"></label>
 <label>Property type<select id="filterType" onchange="changeType(this.value)">${$('kind').innerHTML}</select></label><label>Transaction<select id="purpose"><option value="">Buy or rent</option><option>Buy</option><option>Rent</option></select></label>
 <label>Minimum price (LKR)<input id="low" type="number" min="0" value="${minPrice||''}"></label>
 <label>Maximum price (LKR)<input id="high" type="number" min="0" value="${$('budget').value}"></label>
 ${!['Commercial','Land'].includes(type)?'<label>Minimum bedrooms<input id="rooms" type="number" min="0" value="'+(beds||'')+'"></label>':''}
 ${type?'<label>Minimum '+(type==='Land'?'perches':'floor area (sq ft)')+'<input id="size" type="number" min="0" value="'+(minimum||'')+'"></label>':''}
 <p id="warning"></p><button class="red" onclick="applyFilters()">Show results</button></div>`)
 $('filterType').value=type;$('place').value=$('town').value;$('purpose').value=deal
}
function changeType(type){
 const fields=['place','purpose','low','high'].map(k=>$(k).value)
 $('kind').value=type;minimum=beds=0;filters()
 ;['place','purpose','low','high'].forEach((k,i)=>$(k).value=fields[i])
}
function applyFilters(){
 onlySaved=false
 let max=+$('high').value,min=+$('low').value
 if([...modal.querySelectorAll('input')].some(x=>!x.checkValidity())||(max&&min>max))return $('warning').textContent='Check your minimum and maximum values.'
 mode($('purpose').value);minPrice=min
 if(max)$('budget').add(new Option('≤ '+cash(max),max,true,true))
 minimum=Number($('size')?.value||0);beds=Number($('rooms')?.value||0);$('town').value=$('place').value;jump()
}
function pick(id){
 if(compare.includes(id))compare=compare.filter(x=>x!==id)
 else if(compare.length<4)compare.push(id)
 else return notice('Compare up to four properties.')
 render()
}
function notice(msg){$('toast').textContent=msg;setTimeout(()=>$('toast').textContent='',2600)}
function details(id,n=0){
 const expanded=!!modal.querySelector(".gallery.full") && modal.open;let p=data[id],len=p.photos.length
 show(`<div class="gallery${expanded?' full':''}"><img role="button" tabindex="0" title="Toggle full screen" onclick="this.parentElement.classList.toggle('full')" onkeydown="if(event.key==='Enter')this.click()" src="${img(p.photos[n])}" alt="${p.name} view ${n+1}">${len>1?`<button class="round" onclick="details(${id},${(n+len-1)%len})" aria-label="Previous photo">${icon("M15 5l-7 7 7 7")}</button><button class="round" onclick="details(${id},${(n+1)%len})" aria-label="Next photo">${icon("M9 5l7 7-7 7")}</button>`:''}</div>
 <div class="inside"><small>${p.city.toUpperCase()} · ${p.type.toUpperCase()} · ${n+1}/${len}</small><h2>${p.name}</h2><h3>${price(p)}</h3><p>${rate(p)}</p><strong>${spec(p)}</strong>
 <p>${['A poolside retreat with generous terraces and warm timber finishes.','An open living space with sweeping city views.','A green residential plot with road access.','High ceilings and generous windows frame this city loft.','A flexible office layout with eight parking spaces.','An intimate garden courtyard connects the living spaces.','A spacious corner site with road access.','Light-filled living and two parking spaces.','A generous family home with a shaded outdoor terrace.'][id]}</p>
 <div class="actions"><button class="red" onclick="enquire(${id})">Request viewing</button><button onclick="save(${id});details(${id},${n})">${saved.includes(id)?'Saved':'Save'}</button><button onclick="pick(${id});modal.close()">${compare.includes(id)?'Remove from comparison':'Compare'}</button></div><div class="direct">${channels(p)}</div><p>Illustrative listing · PX00${id+1}</p></div>`)
}
function discover(i){
 let id=(i+data.length)%data.length,p=data[id]
 show(`<div class="story"><img src="${img(p.photos[0])}" alt=""><small>DISCOVER / 0${id+1} &nbsp; ${p.city}</small><h2>${p.name}</h2><strong>${price(p)}</strong><div class="actions" style="margin-top:24px"><button class="pill" onclick="details(${id})">View property</button><button onclick="discover(${id-1})" aria-label="Previous property">${icon("M5 15l7-7 7 7")}</button><button onclick="discover(${id+1})" aria-label="Next property">${icon("M5 9l7 7 7-7")}</button></div></div>`)
 let y,story=modal.querySelector('.story')
 story.ontouchstart=e=>y=e.touches[0].clientY
 story.ontouchend=e=>{let d=y-e.changedTouches[0].clientY;if(Math.abs(d)>55)discover(id+Math.sign(d))}
}
function channels(p,listing=false){
 const topic=p?'I would like to arrange a viewing for '+p.name+' in '+p.city+' (PX00'+(p.id+1)+').':listing?'I would like to list my property.':'I would like to discuss a property with your team.'
 return '<a class="wa" target="_blank" rel="noopener" href="https://wa.me/94742651023?text='+encodeURIComponent(topic)+'">WhatsApp</a><a class="email" href="mailto:codebreakofficial@gmail.com?subject='+encodeURIComponent(p?'Viewing request for '+p.name:'Property enquiry')+'&body='+encodeURIComponent(topic)+'">Email</a>'
}
function enquire(id){
 const p=data[id]
 show('<div class="inside"><h2>'+(p?'Request a viewing':'List your property')+'</h2><p>'+(p?p.name+' in '+p.city:'Tell us where your property is and whether you’d like to sell or rent it.')+'</p><div class="direct">'+channels(p,!p)+'</div><p>+94 74 265 1023<br>codebreakofficial@gmail.com</p></div>')
}
function menu(){show('<div class="inside"><h2>Explore</h2>'+['Buy','Rent','House','Apartment','Land','Commercial'].map(v=>`<label><button class="pill" onclick="browse('${v}')">${v}</button></label>`).join('')+'<label><button class="pill" onclick="discover(0)">Discover</button></label><button class="dark" onclick="enquire()">List a property</button></div>')}
function initSite(){resetAll();slide(0)};$('channels').innerHTML=channels()

