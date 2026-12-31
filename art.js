// A deterministic panorama, repainted at the display resolution.
function landscape(canvas,night,scene){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio*1.4,2.5)
 if(!w)return
 canvas.width=w*d; canvas.height=h*d
 const c=canvas.getContext('2d'); c.scale(d,d)
 let seed=89
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const grad=(a,b,...colors)=>{let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const rect=(color,x=0,y=0,W=w,H=h)=>{c.fillStyle=color;c.fillRect(x,y,W,H)}
 const circle=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const cool=scene===1,small=w<620,base=small?.81:.735,sx=w*(small?.8:.723),sy=h*(small?.59:.36),R=Math.min(w*.081,h*.163)
 const colors=night&&cool?['#082036','#175976','#68a4aa','#c9d6b1']:night?['#171e47','#604978','#e88a7d','#ffbd87']:cool?['#8bbbd6','#cce8f1','#fff3cf','#ffce95']:['#f6a28e','#ffc299','#ffdcaa','#ffedc6']
 rect(grad(0,h*base,...colors))
 if(night)for(let i=0;i<w/5;i++)circle('#ffffff91',rand()*w,rand()*h*.6,rand()*.95)
 const glow=c.createRadialGradient(sx,sy,0,sx,sy,h*.63)
 glow.addColorStop(0,'#fff5bfcc');glow.addColorStop(1,'#ffe79100');rect(glow)
 for(let i=0;i<42;i++){
 let x=rand()*w,y=rand()*h*.55
 for(let j=0;j<40;j++)rect('#fff5e00a',x+rand()*85,y+rand()*9,rand()*120,rand()*2)
 }
 circle('#fffbe3',sx,sy,R)
 const layers=night&&cool?['#48768c','#395870','#284b62','#193446','#102738','#081a26']:night?['#8d6782','#69547b','#443f69','#292e52','#191f39','#101729']:cool?['#afbec5','#879fad','#59798b','#365968','#1f404c','#102f36']:['#ed9b77','#d67761','#a85150','#743b49','#452f40','#251f31']
 function pine(x,y,size,color){
 rect(color,x-size*.009,y-size*.84,size*.018,size*.84)
 c.fillStyle=color;c.beginPath()
 for(let a=0;a<18;a++){
 const t=a/21,b=size*(t+.054)*(.12+rand()*.12)
 c.moveTo(x,y-size+t*size*.88)
 c.lineTo(x-b,y-size+(t+.14)*size)
 c.lineTo(x,y-size+(t+.09)*size)
 c.lineTo(x+b*rand()*1.35,y-size+(t+.145)*size)
 }
 c.fill()
 }
 function ridge(i,points,trees){
 let f=0,top=[]
 const z=small?.54:1
 for(let x=0;x<w+1;x+=.65){
 let u=x/w*(points.length-1),k=Math.floor(u),v=u-k
 f=f*.91+(rand()-.5)*2
 let y=h*(base+((points[k]||0)*(1-v)+(points[k+1]||0)*v)*z)+(Math.sin(x/17+i)*2+Math.sin(x/6)*.8+f)*z
 top.push([x,y])
 if(trees&&rand()<.54)pine(x,y+1,rand()*trees*h*(.3+Math.abs(x/w-.6)),layers[i])
 }
 c.beginPath();c.moveTo(0,h);for(let p of top)c.lineTo(...p);c.lineTo(w,h);c.closePath()
 c.fillStyle=i<4?grad(h*.45,h*base,layers[i],layers[i]+'78'):layers[i];c.fill()
 }
 ridge(0,[-.3,-.22,-.28,-.18,-.26,-.34,-.22,-.29,-.20,-.25,-.17,-.22,-.36,-.28,-.38],0)
 ridge(1,[-.2,-.12,-.22,-.1,-.2,-.14,-.24,-.13,-.07,-.16,-.24,-.19,-.33],0)
 ridge(2,[-.14,-.19,-.15,-.12,-.16,-.1,-.06,-.01,-.09,-.13,-.21],.019)
 ridge(3,[-.15,-.13,-.105,-.12,-.07,-.04,-.01,.04,-.04,-.09,-.18],.034)
 const water=base*h
 rect(grad(water,h,night?'#bd7784':cool?'#ffdbb3':'#ffc48d',layers[2]),0,water)
 for(let i=0;i<w*2;i++){
 let a=rand(),x=rand()*w
 rect(Math.abs(x-sx)<R*(rand()+.1)?'#ffefb9bf':'#ffffff22',x,water+a*(h-water),rand()*w*.035,rand()*1.7)
 }
 ridge(4,[-.083,-.03,.015,.045,.07,.076,.13,.2,.13,.057,.004,-.05,-.09],.095)
 ridge(5,[.045,.059,.09,.12,.20,.25,.29,.31,.23,.17,.115,.064,.01],.14)
 for(let i=0;i<120;i++){let a=rand()**2;pine(w-a*w*.24,h*(base+.036+a*.17),(.075+rand()**2*.32)*(1-a*.85)*h,layers[5])}
 // Soft light across the clock side.
 let haze=c.createLinearGradient(0,0,small?0:w*.67,small?h*.85:0),tone=night?'#191b36':cool?'#e5f4fc':'#ffe3c6'
 haze.addColorStop(0,tone+'fa');haze.addColorStop(.49,tone+'cf');haze.addColorStop(1,tone+'00');rect(haze)
 const data=c.getImageData(0,0,canvas.width,canvas.height),p=data.data
 for(let i=0;i<p.length;i+=4){let n=(rand()-.5)*13;p[i]+=n;p[i+1]+=n;p[i+2]+=n}
 c.putImageData(data,0,0)
}
