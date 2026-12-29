{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mb=$('#mb'),nav=$('#nav'),menu=o=>{nav.classList.toggle('on',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!nav.classList.contains('on'));nav.onclick=()=>menu(false);
/* hero screen se bahar ho to uski animation band */
/* AARAM: tab chhupa ho ya 45 second tak kisi ne chhua na ho to saari animation ruk jati hai. Chhute hi phir chalti hai. */
const nap={up:true,f:[],add(el,th,start,stop){const o={seen:false,on:false,sync(){const v=o.seen&&nap.up;if(v===o.on)return;o.on=v;v?start():stop()}};nap.f.push(o);new IntersectionObserver(x=>{o.seen=x[x.length-1].isIntersecting;o.sync()},{threshold:th}).observe(el)},set(v){if(v===nap.up)return;nap.up=v;document.documentElement.classList.toggle('slp',!v);nap.f.forEach(o=>o.sync())}};
{let q;const wake=()=>{clearTimeout(q);if(document.hidden)return;nap.set(true);q=setTimeout(()=>nap.set(false),45000)};let lt=0;const w=()=>{const n=Date.now();if(n-lt>400||!nap.up){lt=n;wake()}};['pointerdown','touchstart','scroll','wheel','pointermove','keydown'].forEach(e=>addEventListener(e,w,{passive:true}));document.addEventListener('visibilitychange',()=>document.hidden?nap.set(false):wake());wake()}
if(Math.min(screen.width,screen.height)<=600)document.documentElement.classList.add('lite');
/* service animations: sirf screen par hone par chalti hain, phir dobara shuru */
const TL={pa:[150,1050,1950,3450,3950,4750,5750,7250,7550,8750,9250,9550,9950],ba:[150,650,1150,1650,2150,2650,3100,3600,4150,4700,4900,6200,7300,7600,8000]},END={pa:12800,ba:11000};
$$('.an').forEach(el=>{const k=el.classList.contains('pa')?'pa':'ba',L=TL[k];let t=[];
const clr=()=>{t.forEach(clearTimeout);t=[]},reset=()=>{el.classList.add('rs');L.forEach((_,i)=>el.classList.remove('s'+(i+1)));el.offsetWidth;el.classList.remove('rs')};
const run=()=>{clr();reset();el.classList.remove('out');el.classList.add('pl');L.forEach((m,i)=>t.push(setTimeout(()=>el.classList.add('s'+(i+1)),m)));t.push(setTimeout(()=>el.classList.add('out'),END[k]));t.push(setTimeout(run,END[k]+240))};
new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){el.classList.add('ld');o.disconnect()}},{rootMargin:'600px'}).observe(el);
if(still){el.classList.add('rs',...L.map((_,i)=>'s'+(i+1)));return}
nap.add(el,.35,run,()=>{clr();el.classList.remove('pl','out');L.forEach((_,i)=>el.classList.add('s'+(i+1)))})});
/* chats: card par tap, phir slide karke 4 screenshots */
const chs=$('#chs'),dc=$('#dc'),di=$('#di');let cu=null,ix=0;
const draw=()=>{const s=+cu.dataset.i;di.src=`/assets/trust-chats/chat-${s+ix}.webp`;di.alt=`${cu.dataset.n} WhatsApp chat ${ix+1}`;$('#dn').textContent=cu.dataset.n;const a=document.createElement('small');a.textContent=cu.dataset.a;$('#dn').append(a);$('#dk').textContent=`${ix+1} / 4, slide karke agli dekho`;$('#dd').innerHTML=[0,1,2,3].map(i=>`<button type="button" data-j="${i}" class="${i===ix?'on':''}" aria-label="Image ${i+1}"></button>`).join('');new Image().src=`/assets/trust-chats/chat-${s+(ix+1)%4}.webp`};
const go=d=>{ix=(ix+d+4)%4;draw()};
chs.onclick=e=>{const b=e.target.closest('.tp')&&e.target.closest('.chat');if(b){cu=b;ix=0;draw();dc.showModal()}};
$$('.nx button').forEach(b=>b.onclick=()=>chs.scrollBy({left:b.dataset.d*chs.clientWidth*.8,behavior:still?'auto':'smooth'}));
dc.onclick=e=>{const b=e.target.closest('button');if(e.target===dc||b&&'x'in b.dataset)dc.close();else if(b&&b.dataset.s)go(+b.dataset.s);else if(b&&b.dataset.j){ix=+b.dataset.j;draw()}};
dc.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
let tx=null;di.addEventListener('touchstart',e=>tx=e.changedTouches[0].clientX,{passive:true});di.addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx;tx=null;if(d>42)go(-1);else if(d<-42)go(1)},{passive:true});
/* client details popup */
const dg=$('#dg');if(dg){$$('.bpd').forEach(b=>b.onclick=()=>{$$('#dg [data-k]').forEach(d=>d.hidden=d.dataset.k!==b.dataset.p);dg.showModal()});dg.onclick=e=>{if(e.target===dg||e.target.closest('.dx'))dg.close()}}
}
