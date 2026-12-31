const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],main=$('main'),modal=$('#modal'),ring=$('#ring')
const icons={
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
alarm:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 10v4l3 2M2 6l4-4m12 0 4 4M6 20l-2 2m14-2 2 2',
timer:'M5 3h14M5 21h14M7 3v4q0 2 5 5-5 3-5 5v4M17 3v4q0 2-5 5 5 3 5 5v4M9 7h6',
stopwatch:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 14l3-4M10 2h4m-2 0v3m6 3 2-2',
focus:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
settings:'M10 2h4l.6 2.4 2 .9L19 4l2 3.5-1.8 1.8.4 2.2L22 13l-1 4-2.7-.2-1.5 1.7.3 2.3-4 1.2-1.3-2.3-2.1-.3-2 1.7-3-2.6 1-2.4-1-2L2 14v-4l2.6-.7 1-2-1-2.1L8 3l2 1.4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
art:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 4 4 4-6 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
play:'M6 4v16l13-8Z',pause:'M8 5v14m8-14v14',reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',flag:'M5 22V4q4-3 8 0t8 0v11q-4 3-8 0t-8 0',trash:'M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
swap:'M3 8h17l-5-5M21 16H4l5 5'}
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const B=(action,label,icon='',cls='',extra='')=>`<button type="button" data-a="${action}" class="${cls}" ${extra}>${icon?I(icon):''}${label}</button>`
const ico=(action,name,title)=>B(action,'',name,'icon',`aria-label="${title}" title="${title}"`)
const pad=n=>String(n).padStart(2,'0'),now=Date.now,zone=Intl.DateTimeFormat().resolvedOptions().timeZone
const tabs={clock:'Clock',alarm:'Alarms',timer:'Timer',stopwatch:'Stopwatch',focus:'Focus'}
const city=z=>({UTC:'UTC', 'Asia/Calcutta':'Kolkata','Europe/Kiev':'Kyiv','Asia/Dacca':'Dhaka'}[z]||z.split('/').pop().replaceAll('_',' '))
const zones=[...new Set([zone,'UTC',...(Intl.supportedValuesOf?.('timeZone')||['America/New_York','Europe/London','Asia/Tokyo','Asia/Dubai','Asia/Riyadh','Europe/Paris','Australia/Sydney','America/Chicago','America/Los_Angeles']),'Asia/Dhaka','Asia/Kolkata','Europe/Kyiv'])].filter(z=>{try{return new Intl.DateTimeFormat('en',{timeZone:z}).resolvedOptions().timeZone===z||z===zone}catch{return false}}).sort((a,b)=>city(a).localeCompare(city(b)))
const blank=()=>({ms:0,start:0,laps:[]})
const S={dark:false,scene:0,full:false,seconds:true,cities:['Europe/London','Asia/Tokyo','America/New_York','Asia/Dubai'].filter(z=>z!==zone).slice(0,3),alarms:[],timers:[],watch:blank(),focus:null,mode:0,lengths:[25,5,15],history:[],volume:.6,sound:'beep',alerts:[]}
let tab,shift=0,toastID,previous='',draftDays=[],audioCtx,player,beeps,serial=0
try{
 const old=JSON.parse(localStorage.getItem('tempo.v1'))
 if(old)Object.assign(S,old)
 else for(const a of JSON.parse(localStorage.getItem('alarms')||'[]')){
 let days=a.frequency==='once'?[]:a.frequency==='custom'?a.customDays:a.frequency==='weekdays'?[1,2,3,4,5]:a.frequency==='weekends'?[0,6]:[0,1,2,3,4,5,6]
 let item={time:[a.hours,a.minutes,a.seconds||0].map(pad).join(':'),label:'Alarm',snooze:a.snoozeMinutes||5,days,on:a.isActive}
 item.end=next(item);S.alarms.push(item)}
}catch{}
function toast(t){$('aside').textContent=t;clearTimeout(toastID);toastID=setTimeout(()=>$('aside').textContent='',2750)}
function save(){try{localStorage.setItem('tempo.v1',JSON.stringify(S))}catch{toast('Browser storage unavailable')}}
function popup(title,content,submit){
 modal.innerHTML=`<form><div class="row between"><h2>${esc(title)}</h2>${ico('close','close','Close')}</div>${content}${submit?'<button class="primary fill">'+submit+'</button>':''}</form>`
 modal.showModal()
}
function time(h,m,s){return pad(S.full?h:h%12||12)+':'+pad(m)+(s==null?'':':'+pad(s))+(S.full?'':'<small> '+(h<12?'AM':'PM')+'</small>')}
function local(t,sec=false){let d=new Date(t);return time(d.getHours(),d.getMinutes(),sec?d.getSeconds():null)}
function duration(ms,precise=false){
 const x=precise?Math.floor(ms/1000):Math.ceil(ms/1000)
 return [Math.floor(x/3600),Math.floor(x/60)%60,x%60].map(pad).join(':')+(precise?'.'+pad(Math.floor(ms/10)%100):'')
}
const fmts={}
function parts(t,z){
 const fmt=fmts[z]??=new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'})
 let r={};for(let p of fmt.formatToParts(t))r[p.type]=+p.value
 r.dayNo=Date.UTC(r.year,r.month-1,r.day);r.wall=r.dayNo+r.hour*3600000+r.minute*60000;return r
}
const hero=content=>`<section class="hero"><canvas aria-hidden="true"></canvas><div>${content}</div><div class="corner row">${ico('scene','art','Change landscape')}${ico('expand',document.body.classList.contains('wide')?'close':'expand','Toggle distraction-free view')}</div></section>`
const section=(title,action='',icon='')=>`<div class="section row between"><h2>${icon?I(icon):''}${title}</h2>${action}</div>`
const dial='<span class="dial">'+Array.from({length:12},(_,i)=>'<i style="transform:rotate('+30*i+'deg)"></i>').join('')+'<em></em><em></em><em></em></span>'
function clock(){
 return hero(`<div class="row place">${I('pin')}${zone==='UTC'?'Local time':city(zone)}</div><div id="local" class="big"></div><div class="date"></div>`)+
 section('World Clock',B('addCity','Add city','plus','primary'),'world')+
 (S.cities.length?`<div class="grid">${S.cities.map((z,i)=>B('city:'+i,`<span><b class="row"><span class="weather"></span>${city(z)}</b><strong></strong><span class="sub"></span></span>${dial}`,'','panel city')).join('')}</div>`:'<div class="panel empty">Add a city to compare time zones.</div>')+
 `<section class="panel compare"><div class="row between"><b class="row">${I('swap')}Compare times</b><div class="row"><span id="preview"></span>${B('live','Now','reset','soft')}</div></div>
 <input aria-label="Compare times in 15 minute steps" type="range" min="-720" max="720" step="15" value="${shift}" id="shift"><div class="row between sub"><span>−12h</span><span>Local time</span><span>+12h</span></div></section>`
}
function tickClock(t){
 $('#local').innerHTML=local(t,S.seconds)
 $('.date').textContent=new Date(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
 t+=shift*60000
 $('#preview').innerHTML=(shift?new Date(t).toLocaleDateString('en',{weekday:'short'})+' · ':'')+local(t)
 const home=parts(t,zone)
 all('.city').forEach((el,i)=>{
 let r=parts(t,S.cities[i]),off=(r.wall-home.wall)/3600000
 el.querySelector('strong').innerHTML=time(r.hour,r.minute)
 el.querySelector('.weather').innerHTML=I(r.hour>=6&&r.hour<18?'sun':'moon')
 el.querySelector('.sub').textContent=(r.dayNo===home.dayNo?'Today':r.dayNo<home.dayNo?'Yesterday':'Tomorrow')+'  ·  '+(off===0?'Same time':(off>0?'+':'−')+Math.abs(off)+'h')
 el.querySelectorAll('em').forEach((e,j)=>e.style.transform='rotate('+[r.hour*30+r.minute/2,r.minute*6+r.second/10,r.second*6][j]+'deg)')
 })
}
function search(){
 let q=$('#search').value.trim().toLowerCase()
 const matches=zones.filter(z=>!S.cities.includes(z)&&(city(z)+' '+z+' '+({'Asia/Riyadh':'makkah mecca saudi arabia','Asia/Kolkata':'india delhi','Asia/Calcutta':'india delhi','Asia/Dhaka':'bangladesh','America/New_York':'nyc usa','Europe/London':'uk england','Asia/Tokyo':'japan'}[z]||'')).toLowerCase().includes(q))
 $('.results').innerHTML=matches.map(z=>B('add:'+zones.indexOf(z),city(z)+'<small>'+z+'</small>')).join('')||'<p>No matching time zones. Try a nearby major city.</p>'
}
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
function next(a){
 for(let i=0;i<=7;i++){let d=new Date();d.setDate(d.getDate()+i);d.setHours(...a.time.split(':').map(Number),0);if(+d>now()&&(!a.days.length||a.days.includes(d.getDay())))return +d}
}
const note='<p>Keep this tab open and your device awake for alerts. '+B('soundTest','Test sound','play','soft')+'</p>'
const empty=(icon,title,txt)=>`<div class="panel empty">${I(icon)}<h2>${title}</h2><p>${txt}</p></div>`
function alarms(){
 let a=S.alarms.filter(x=>x.on).sort((a,b)=>a.end-b.end)[0]
 return hero(`<div class="row place">${I('alarm')}${a?'Next alarm':'Local time'}</div><div id="local" class="big">${a?local(a.end,true):''}</div><div class="date" id="until"></div>`)+section('Alarms',B('newAlarm','Add alarm','plus','primary'))+
 (S.alarms.length?'<div class="stack">'+S.alarms.map((a,i)=>`<div class="panel row between"><div class="break"><b>${esc(a.label)}</b><div class="digits">${time(...a.time.split(':').map(Number))}</div><span class="sub">${a.snoozed?'Snoozed':a.days.length===7?'Every day':a.days.map(d=>weekdays[d]).join(', ')||'Once'}</span></div><div class="row">${ico('editAlarm:'+i,'edit','Edit alarm')}${ico('removeAlarm:'+i,'trash','Remove alarm')}${B('toggle:'+i,'','','switch '+(a.on?'on':''),'role="switch" aria-label="Enable alarm" aria-checked="'+a.on+'"')}</div></div>`).join('')+'</div>':empty('alarm','No alarms yet','Set a one-time alarm or choose repeat days.'))+note
}
const field=(id,label,type,value,extra='')=>`<label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}" ${extra}>`
function alarmForm(i){
 const a=S.alarms[i]||{time:'07:00:00',snooze:5,label:'',days:[]}
 draftDays=a.days.slice()
 popup(i==null?'New alarm':'Edit alarm',field('at','Local time','time',a.time,'required step="1"')+field('label','Label','text',a.label,'maxlength="45" placeholder="Wake up"')+'<label>Repeat · leave empty for once</label><div class="row days">'+weekdays.map((v,j)=>B('day:'+j,v,'',draftDays.includes(j)?'chosen':'soft')).join('')+'</div>'+field('snooze','Snooze minutes','number',a.snooze,'required min="1" max="60"'),'Save alarm')
 modal.querySelector('form').onsubmit=e=>{
 e.preventDefault();let time=$('#at').value;if(time.length===5)time+=':00'
 let a={time,label:$('#label').value.trim()||'Alarm',snooze:+$('#snooze').value,days:draftDays.sort(),on:true}
 a.end=next(a);S.alarms[i??S.alarms.length]=a;finish();toast('Alarm set for '+new Date(a.end).toLocaleString())}
}
function makeTimer(ms,label,start=true){return {total:ms,left:ms,end:start?now()+ms:0,label}}
const left=(x,t=now())=>x.end?Math.max(0,x.end-t):x.left
const bar='<div class="progress"><div></div></div>'
const controls=(x,i)=>B('run:'+i,x.end?'Pause':x.left===x.total?'Start':'Resume',x.end?'pause':'play','primary')+ico('reset:'+i,'reset','Reset')
function timers(){
 return hero(`<div class="row place">${I('timer')}Quick timer</div><div class="big compact" id="quick">00:05:00</div><div class="row control">${[1,5,10,15,30].map(m=>B('quick:'+m,m+'m')).join('')}</div>`)+section('Timers',B('custom','New timer','plus','primary'))+
 (S.timers.length?'<div class="grid">'+S.timers.map((x,i)=>`<div class="panel countdown"><div class="row between"><b class="break">${esc(x.label)}</b>${ico('delete:'+i,'trash','Remove timer')}</div><div class="digits"></div><div class="row">${controls(x,i)}${B('minute:'+i,'+1m','','soft')}</div>${bar}</div>`).join('')+'</div>':empty('timer','Ready when you are','Tap a preset to start instantly or create a custom timer.'))+note
}
function timerForm(){
 popup('New timer','<div class="row">'+['Hours','Minutes','Seconds'].map((v,i)=>'<div>'+field('v'+i,v,'number',i===1?5:0,'min="0" required max="'+(i?59:99)+'"')+'</div>').join('')+'</div>'+field('label','Label','text','','placeholder="Timer" maxlength="45"')+'<p id="error"></p>','Start timer')
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();let sec=+$('#v0').value*3600+$('#v1').value*60+(+$('#v2').value)
 if(!sec){$('#error').textContent='Enter at least one second.';return}
 S.timers.unshift(makeTimer(sec*1000,$('#label').value.trim()||'Timer'));finish()}
}
const elapsed=()=>S.watch.ms+(S.watch.start?now()-S.watch.start:0)
function stopwatch(){
 let w=S.watch,l=w.laps,diffs=l.map((v,i)=>v-(l[i-1]||0))
 return hero(`<div class="row place">${I('stopwatch')}Stopwatch</div><div class="big compact" id="watch"></div><div class="row control">${B('watch',w.start?'Pause':w.ms?'Resume':'Start',w.start?'pause':'play','primary')}${B('lap','Lap','flag','',w.start?'':'disabled')}${ico('clear','reset','Reset stopwatch')}</div>`)+section('Laps',l.length?B('export','Export CSV','','outline'):'')+
 (l.length?'<div class="panel stack"><div class="between row sub"><span>Lap</span><span>Split</span><span>Total</span></div>'+l.map((v,i)=>`<div class="row between"><b>${pad(i+1)}</b><span class="${l.length>1&&diffs[i]===Math.min(...diffs)?'accent':''}">${duration(diffs[i],true)}</span><span>${duration(v,true)}</span></div>`).reverse().join('')+'</div>':empty('flag','No laps recorded','Press Space to start or pause. Press L to record a lap.'))
}
const modes=['Focus','Short break','Long break']
function focusPage(){
 let x=S.focus??=makeTimer(S.lengths[S.mode]*60000,modes[S.mode],false)
 let today=S.history.filter(a=>new Date(a.t).toDateString()===new Date().toDateString())
 return hero(`<div class="row place">${I('focus')}${modes[S.mode]}</div><div class="big" id="focusTime"></div><div class="row control">${controls(x,'f')}</div>`)+
 section('Focus sessions',B('lengths','Durations','edit','outline'))+'<div class="panel"><div class="row control">'+modes.map((v,i)=>B('mode:'+i,v+' · '+S.lengths[i]+'m','',i===S.mode?'chosen':'soft')).join('')+'</div>'+bar+'</div>'+section('Today')+`<div class="panel row between"><b>${today.length} completed sessions</b><span>${today.reduce((a,b)=>a+b.min,0)} minutes focused</span></div>`+note
}
function unlock(){
 try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}
}
function silence(){clearInterval(beeps);player?.pause();player=null}
function sound(test=false){
 silence();unlock()
 function beep(){
 if(!audioCtx)return
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime
 o.frequency.value=880;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(S.volume*.26,t+.02);g.gain.linearRampToValueAtTime(0,t+.45)
 o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(t+.5)}
 function pulse(){beep();if(!test)beeps=setInterval(beep,1100)}
 if(S.sound==='beep')pulse()
 else{const p=player=new Audio(S.sound+'.mp3');p.volume=S.volume;p.loop=!test;p.play().catch(()=>{if(player===p)pulse()});if(test)setTimeout(()=>{if(player===p)silence()},3500)}
}
function showAlert(){
 if(!S.alerts.length||ring.open)return
 let a=S.alerts[0]
 ring.innerHTML='<div class="empty">'+I(a.kind)+'<h2 class="break">'+esc(a.label)+'</h2><p>'+({timer:'Time’s up!',alarm:'Alarm',focus:'Session complete'})[a.kind]+'</p><div class="row control">'+(a.kind==='alarm'?B('snooze','Snooze '+a.snooze+'m','','soft'):a.kind==='timer'?B('repeat','Restart','','soft'):B('advance',a.mode?'Start focus':'Start break','','soft'))+B('dismiss','Dismiss','','primary')+'</div></div>'
 ring.showModal();sound()
}
ring.oncancel=e=>e.preventDefault()
function check(t){
 let changed=false
 for(const a of S.alarms)if(a.on&&a.end<=t){
 S.alerts.push({...a,kind:'alarm'});a.on=!!a.days.length;a.snoozed=false;if(a.on)a.end=next(a);changed=true}
 if(S.timers.some(x=>x.end&&x.end<=t))S.timers=S.timers.filter(x=>{
 if(!x.end||x.end>t)return true
 S.alerts.push({...x,kind:'timer'});changed=true;return false})
 if(S.focus?.end&&S.focus.end<=t){
 if(!S.mode)S.history.push({t:S.focus.end,min:S.focus.total/60000})
 S.alerts.push({...S.focus,kind:'focus',mode:S.mode});S.focus=null;changed=true}
 if(changed){save();render()}showAlert()
}
function tick(){
 let t=now()
 if(tab==='clock')tickClock(t)
 if(tab==='alarm'){
 const x=S.alarms.filter(a=>a.on).sort((a,b)=>a.end-b.end)[0]
 if(!x)$('#local').innerHTML=local(t,true)
 $('#until').textContent=x?'Rings in '+duration(Math.max(0,x.end-t)):'No upcoming alarms'
 }
 if(tab==='timer'){
 all('.countdown').forEach((el,i)=>{let x=S.timers[i],ms=left(x,t);el.querySelector('.digits').textContent=duration(ms);el.querySelector('.progress div').style.width=(1-ms/x.total)*100+'%'})
 $('#quick').textContent=duration(S.timers.length?left(S.timers[0],t):300000)
 }
 if(tab==='focus'){
 let x=S.focus,ms=left(x,t)
 $('#focusTime').textContent=duration(ms).replace(/^00:/,'')
 $('.progress div').style.width=(1-ms/x.total)*100+'%'
 }
 if(tab==='stopwatch')$('#watch').textContent=duration(elapsed(),true)
}
let cachedCanvas,cacheKey
function paint(){
 let canvas=$('canvas')
 if(!canvas)return
 let key=[canvas.clientWidth,canvas.clientHeight,S.dark,S.scene,devicePixelRatio].join()
 if(cacheKey===key){if(canvas!==cachedCanvas)canvas.replaceWith(cachedCanvas);return}
 landscape(canvas,S.dark,S.scene);cachedCanvas=canvas;cacheKey=key
}
function render(){
 tab=location.hash.slice(1);if(!Object.hasOwn(tabs,tab))tab='clock'
 document.title=tabs[tab]+' · Tempo'
 document.body.classList.toggle('dark',S.dark)
 $('#tools').innerHTML=ico('theme',S.dark?'sun':'moon','Switch theme')+ico('settings','settings','Settings')
 let active={alarm:S.alarms.some(a=>a.on),timer:S.timers.some(x=>x.end),focus:S.focus?.end,stopwatch:S.watch.start}
 $('nav').innerHTML=Object.keys(tabs).map(k=>`<a href="#${k}" class="${tab===k?'active ':''}${active[k]?'running':''}" ${tab===k?'aria-current="page"':''}>${I(k)}${tabs[k]}</a>`).join('')
 main.innerHTML=({clock,alarm:alarms,timer:timers,stopwatch,focus:focusPage})[tab]()
 tick();paint()
}
function finish(){modal.close();save();render()}
function settings(){
 popup('Settings',`<label class="row between">24-hour time<input id="full" type="checkbox" ${S.full?'checked':''}></label><label class="row between">Show clock seconds<input id="seconds" type="checkbox" ${S.seconds?'checked':''}></label><label for="tone">Alert sound</label><select id="tone"><option value="beep">Digital beep</option><option value="alarm">Original alarm</option><option value="timer">Original timer</option></select>${field('volume','Volume','range',S.volume,'min="0" max="1" step=".05"')}${B('soundTest','Test sound','play','soft')}<p>Alerts use your device’s local time. Leave this tab open and your device awake. Browser restrictions may silence alerts.</p>`,'Done')
 $('#tone').value=S.sound
 modal.querySelector('form').onchange=()=>{S.sound=$('#tone').value;S.volume=+$('#volume').value;S.full=$('#full').checked;S.seconds=$('#seconds').checked;silence();save();render()}
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();finish()}
}
modal.onclose=()=>{if(!ring.open)silence()}
function act(action,btn){
 unlock()
 let [k,arg]=action.split(':'),i=arg==null?undefined:+arg,x=arg==='f'?S.focus:S.timers[i],w=S.watch
 switch(k){
 case 'close':return modal.close()
 case 'theme':S.dark=!S.dark;break
 case 'scene':S.scene=1-S.scene;break
 case 'settings':return settings()
 case 'expand':document.body.classList.toggle('wide');scrollTo(0,0);break
 case 'live':shift=0;$('#shift').value=0;return tick()
 case 'addCity':popup('Add city','<input id="search" type="search" placeholder="Search cities or time zones" aria-label="Search cities" autofocus><div class="results"></div>');search();return
 case 'add':S.cities.push(zones[i]);shift=0;break
 case 'city':{
 const z=S.cities[i]
 return popup(city(z),'<p>'+z+' · '+new Date().toLocaleDateString('en-US',{timeZone:z,dateStyle:'full'})+'</p>'+(i?B('first:'+i,'Move to first','','soft fill'):'')+B('removeCity:'+i,'Remove city','trash','fill outline'))}
 case 'first':S.cities.unshift(...S.cities.splice(i,1));break
 case 'removeCity':S.cities.splice(i,1);break
 case 'newAlarm':case 'editAlarm':return alarmForm(i)
 case 'day':draftDays=draftDays.includes(i)?draftDays.filter(d=>d!==i):[...draftDays,i];btn.classList.toggle('chosen');btn.classList.toggle('soft');return
 case 'toggle':{let a=S.alarms[i];a.on=!a.on;a.snoozed=false;a.end=next(a);break}
 case 'removeAlarm':S.alarms.splice(i,1);break
 case 'quick':S.timers.unshift(makeTimer(i*60000,i+' min timer'));break
 case 'custom':return timerForm()
 case 'run':if(x.end){x.left=left(x);x.end=0}else x.end=now()+x.left;break
 case 'reset':x.left=x.total;x.end=0;break
 case 'minute':x.total+=60000;if(x.end)x.end+=60000;else x.left+=60000;break
 case 'delete':S.timers.splice(i,1);break
 case 'watch':if(w.start){w.ms=elapsed();w.start=0}else w.start=now();break
 case 'lap':if(!w.start)return;w.laps.push(elapsed());break
 case 'clear':if(w.laps.length||w.start)return popup('Reset stopwatch?',B('confirmed','Clear time and laps','','primary fill'));S.watch=blank();break
 case 'confirmed':S.watch=blank();break
 case 'export':{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Lap,Split,Total\n'+w.laps.map((v,i)=>[i+1,duration(v-(w.laps[i-1]||0),true),duration(v,true)].join(',')).join('\n')],{type:'text/csv'}));a.download='Tempo-laps.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
 case 'mode':if(S.mode===i)return
 if(S.focus.end||S.focus.left<S.focus.total)return popup('Replace current session?',B('replace:'+i,'Switch to '+modes[i],'','primary fill'))
 case 'replace':S.mode=i;S.focus=null;break
 case 'lengths':popup('Session minutes',modes.map((v,j)=>field('m'+j,v,'number',S.lengths[j],'min="1" max="180" required')).join('')+'<p>Saving resets the current session.</p>','Save durations')
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();S.lengths=modes.map((v,j)=>+$('#m'+j).value);S.focus=null;finish()};return
 case 'soundTest':return sound(true)
 case 'advance':case 'repeat':case 'dismiss':case 'snooze':{
 const a=S.alerts.shift();ring.close();silence()
 if(k==='repeat')S.timers.unshift(makeTimer(a.total,a.label))
 if(k==='advance'){S.mode=a.mode?0:1;S.focus=makeTimer(S.lengths[S.mode]*60000,modes[S.mode]);location.hash='focus'}
 if(k==='snooze'){const end=now()+a.snooze*60000,d=new Date(end);S.alarms=S.alarms.filter(b=>!b.snoozed||b.on);S.alarms.push({...a,time:[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':'),days:[],snoozed:true,end});toast('Snoozed for '+a.snooze+' minutes')}
 save();render();showAlert();return}
 default:return
 }
 finish()
}
document.onclick=e=>{let b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b);else if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
document.oninput=e=>{if(e.target.id==='shift'){shift=+e.target.value;tick()}if(e.target.id==='search')search()}
document.onkeydown=e=>{
 if(modal.open||ring.open||e.repeat)return
 if(e.key==='Escape'&&document.body.classList.contains('wide'))act('expand')
 if(e.target.closest('input,button,a,select'))return
 if(e.code==='Space'&&['stopwatch','focus'].includes(tab)){e.preventDefault();act(tab==='focus'?'run:f':'watch')}
 if(tab==='stopwatch'&&e.code==='KeyL')act('lap')
}
window.onhashchange=()=>{document.body.classList.remove('wide');modal.close();shift=0;render();scrollTo(0,0)}
window.onresize=()=>{clearTimeout(serial);serial=setTimeout(paint,110)}
document.addEventListener('pointerdown',unlock,{once:true})
document.onvisibilitychange=()=>{if(!document.hidden){check(now());tick()}}
render();check(now())
setInterval(()=>{let t=now();check(t);if(previous!==Math.floor(t/1000)){tick();previous=Math.floor(t/1000)}},150)
function frame(){if(tab==='stopwatch'&&S.watch.start)$('#watch').textContent=duration(elapsed(),true);requestAnimationFrame(frame)}frame()
