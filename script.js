
// ticker + clock
const words=['Embroidery','TYE-DYE','Batik','Haute-Couture','Tapestry'];
document.getElementById('mq').innerHTML=Array(8).fill(words.join(' · ')+' · ').join('');
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const clk=document.getElementById('clock');
(function t(){clk.textContent=fmt.format(new Date());setTimeout(t,1000)})();

// nav grows links on scroll; intro parallax; project preview cycle

const nav=document.getElementById('nav'),intro=document.getElementById('intro');
addEventListener('scroll',()=>nav.classList.toggle('s',scrollY>80),{passive:true});
intro.addEventListener('pointermove',e=>{intro.style.setProperty('--mx',(e.clientX/innerWidth-.5)*2);intro.style.setProperty('--my',(e.clientY/innerHeight-.5)*2)});
const PV=[{name:'Aqua Chronicles',images:['cover-p1.jpg','7.jpg','9.jpg']},{name:'Legacy',images:['cover-p2.jpg','21.jpg','24.jpg']},{name:'Iris Reverie',images:['cover-p3.jpg','33.jpg','28.jpg']}];
let pvProject = 0;
let pvIndex = 0;

function updatePV() {
  const project = PV[pvProject];

  document.getElementById('pvl').textContent = project.name;
  document.getElementById('pvi').src = project.images[pvIndex];
}

function autoPV() {
  const images = PV[pvProject].images;

  pvIndex++;

  if (pvIndex >= images.length) {
    pvIndex = 0;
    pvProject = (pvProject + 1) % PV.length;
  }

  updatePV();
}

// Initial image
updatePV();

// Automatically change every 3 seconds
setInterval(autoPV, 2000);
// hero reveal when visible

new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{threshold:.35}).observe(document.getElementById('hero'));

// awards

const A=[];

const aw=document.getElementById('aw');aw&&(aw.innerHTML=A.map((r,i)=>`<div class="row"><span>${r[0]}</span><span>${r[1]}</span><span>(${String.fromCharCode(97+i)}.)</span><span>${r[2]}</span></div>`).join(''));
// 3D card tilt on scroll
const cards=[...document.querySelectorAll('.card')];
function tilt(){const h=innerHeight;cards.forEach(c=>{const r=c.getBoundingClientRect();const d=(r.top+r.height/2-h/2)/h;
 const k=Math.max(-1,Math.min(1,d));c.style.transform=`rotateX(${-k*42}deg) translateZ(${-Math.abs(k)*90}px)`;c.style.opacity=1-Math.abs(k)*.12})}
addEventListener('scroll',tilt,{passive:true});addEventListener('resize',tilt);tilt();
// dotted text: LED-style squares, repel hole with rainbow ring
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');let P=[],mx=-999,my=-999,W,H,dpr=Math.min(devicePixelRatio||1,2);
function build(){
 const box=cv.getBoundingClientRect();W=box.width;H=box.height;cv.width=W*dpr;cv.height=H*dpr;
 const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');
 const fs=Math.min(W/9,H/7.2);x.fillStyle='#fff';x.font=`${fs}px Anton, Impact, sans-serif`;x.textAlign='center';x.textBaseline='middle';
 ['Exploring','Designs.','Beyond','Boundaries.'].forEach((s,i)=>x.fillText(s,W/2,H/2+(i-1.5)*fs*1.08));
 const d=x.getImageData(0,0,W,H).data,step=Math.max(5,Math.round(fs/22));P=[];
 for(let y=0;y<H;y+=step)for(let xx=0;xx<W;xx+=step)if(d[(y*Math.floor(W)+xx)*4+3]>128)P.push({hx:xx,hy:y,x:xx,y:y,vx:0,vy:0});
}


/* PROJECT SLIDESHOW (with stage captions, keyboard, swipe, lightbox) */
function toggleGallery(id){
  document.querySelectorAll('.gallery').forEach(g=>{if(g.id!==id)g.classList.remove('open')});
  const g=document.getElementById(id);g.classList.toggle('open');
  document.getElementById('cap-'+id).style.display=document.getElementById('chips-'+id).style.display=g.classList.contains('open')?'':'none';
  if(g.classList.contains('open'))showSlide(id,0);
}
function showSlide(id,i){
  const g=document.getElementById(id),im=g.querySelectorAll(':scope > img');
  if(i>=im.length)i=0;if(i<0)i=im.length-1;
  im.forEach(x=>x.classList.remove('active'));im[i].classList.add('active');g.dataset.current=i;
  document.getElementById('count-'+id).textContent=String(i+1).padStart(2,'0')+' / '+String(im.length).padStart(2,'0');
  document.getElementById('cap-'+id).innerHTML='<b>'+im[i].dataset.stage+'</b> — '+im[i].dataset.cap;
  document.querySelectorAll('#chips-'+id+' .chip').forEach(c=>c.classList.toggle('on',c.textContent===im[i].dataset.stage));
}
function changeSlide(id,d){const g=document.getElementById(id);showSlide(id,Number(g.dataset.current||0)+d)}
function goStage(id,s){const g=document.getElementById(id);if(!g.classList.contains('open'))toggleGallery(id);
  const im=[...g.querySelectorAll(':scope > img')];showSlide(id,im.findIndex(x=>x.dataset.stage===s))}
const lb=document.getElementById('lb');
document.querySelectorAll('.gallery').forEach(g=>{
  g.addEventListener('click',e=>{if(e.target.tagName==='IMG'){lb.querySelector('img').src=e.target.src;lb.querySelector('p').textContent=e.target.dataset.cap;lb.classList.add('on')}});
  let sx=0;g.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
  g.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)changeSlide(g.id,d<0?1:-1)});
});
lb.addEventListener('click',()=>lb.classList.remove('on'));
addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on');
  const g=document.querySelector('.gallery.open');if(!g||lb.classList.contains('on'))return;
  if(e.key==='ArrowRight')changeSlide(g.id,1);if(e.key==='ArrowLeft')changeSlide(g.id,-1)});
document.querySelectorAll('.slide-cap,.chips').forEach(x=>x.style.display='none');

const blob = document.querySelector('.blob');

blob&&window.addEventListener('scroll', () => {

    const scroll = window.scrollY;

    // Increase scale gradually
    const scale = Math.min(1 + scroll / 500, 8);

    blob.style.setProperty('--scale', scale);

});
function frame(ts){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 for(const p of P){
  const dx=p.x-mx,dy=p.y-my,dist=Math.hypot(dx,dy),R=150;
  if(dist<R){const f=(1-dist/R)*3.2;p.vx+=dx/dist*f;p.vy+=dy/dist*f}
  p.vx+=(p.hx-p.x)*.06;p.vy+=(p.hy-p.y)*.06;p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;
  const near=Math.max(0,1-dist/(R*1.5)),s=2.2+near*2.4;
  ctx.fillStyle=near>0?`hsl(${(Math.atan2(dy,dx)*57.3+ts/12)%360},95%,${55+near*10}%)`:'#3d3d3d';
  ctx.fillRect(p.x-s/2,p.y-s/2,s,s);
 }
 requestAnimationFrame(frame);
}
cv.parentElement.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
cv.parentElement.addEventListener('pointerleave',()=>{mx=my=-999});
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{build();requestAnimationFrame(frame)});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200)});
// menu overlay
const mn=document.getElementById('menu'),ml=document.getElementById('ml');
document.getElementById('mb').onclick=()=>{const o=mn.classList.toggle('open');ml.textContent=o?'Close':'Menu'};
mn.querySelectorAll('a').forEach(a=>a.onclick=()=>{mn.classList.remove('open');ml.textContent='Menu'});
// footer: crosshair + physics keycaps
const ft=document.getElementById('contact'),caps=document.getElementById('caps'),xy=document.getElementById('xy');
const KS=[['S','H'],['H','U'],['R','I'],['U','k'],['T','R'],['I','J']];
let B=[],run=false,FW=0,FH=0,mvx=0,mvy=0,lx=0,ly=0,mX=-999,mY=-999;
function mk(){caps.innerHTML='';const r=ft.getBoundingClientRect();FW=r.width;FH=r.height;const s=Math.max(54,Math.min(110,FW/10));
 B=KS.map((k,i)=>{const e=document.createElement('div');e.className='kc '+k[1];e.textContent=k[0];e.style.width=e.style.height=s+'px';e.style.fontSize=s*.45+'px';caps.appendChild(e);
  return{e,r:s/2,x:FW*.15+i*(FW*.7/8)+Math.random()*20,y:-s-i*90,vx:0,vy:0,a:Math.random()*360,va:(Math.random()-.5)*6}})}
function step(){
 for(const b of B){b.vy+=.6;b.x+=b.vx;b.y+=b.vy;b.a+=b.va;b.vx*=.995;
  if(b.x<b.r){b.x=b.r;b.vx*=-.6}if(b.x>FW-b.r){b.x=FW-b.r;b.vx*=-.6}
  if(b.y>FH-b.r-50){b.y=FH-b.r-50;b.vy*=-.45;b.vx*=.92;b.va*=.9;if(Math.abs(b.vy)<1)b.vy=0}
  const dx=b.x-mX,dy=b.y-mY,d=Math.hypot(dx,dy)||1;
  if(d<b.r+50){b.vx+=dx/d*2+mvx*.15;b.vy+=dy/d*2+mvy*.15;b.va+=mvx*.05}}
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],c=B[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||1,m=a.r+c.r;
  if(d<m){const nx=dx/d,ny=dy/d,o=(m-d)/2;a.x-=nx*o;a.y-=ny*o;c.x+=nx*o;c.y+=ny*o;
   const rv=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(rv<0){const j2=-rv*.7;a.vx-=nx*j2;a.vy-=ny*j2;c.vx+=nx*j2;c.vy+=ny*j2}}}
 for(const b of B)b.e.style.transform=`translate(${b.x-b.r}px,${b.y-b.r}px) rotate(${b.a}deg)`;
 mvx*=.8;mvy*=.8;
 if(run)requestAnimationFrame(step)}
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!run){mk();run=true;step()}}else run=false}),{threshold:.3}).observe(ft);
addEventListener('pointermove',e=>{
 mvx=e.clientX-lx;mvy=e.clientY-ly;lx=e.clientX;ly=e.clientY;
 const r=ft.getBoundingClientRect();mX=e.clientX-r.left;mY=e.clientY-r.top;
 ft.style.setProperty('--cx',mX+'px');ft.style.setProperty('--cy',mY+'px');
 xy.innerHTML=`X : ${String(Math.round(e.clientX)).padStart(3,'0')} &nbsp; Y : ${String(Math.round(e.clientY)).padStart(3,'0')}`});
