{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mb=$('#mb'),nav=$('#nav'),menu=o=>{nav.classList.toggle('on',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!nav.classList.contains('on'));nav.onclick=()=>menu(false);
/* hero screen se bahar ho to uski animation band */
/* AARAM: tab chhupa ho ya 45 second tak kisi ne chhua na ho to saari animation ruk jati hai. Chhute hi phir chalti hai. */
const nap={up:true,f:[],add(el,th,start,stop){const o={seen:false,on:false,sync(){const v=o.seen&&nap.up;if(v===o.on)return;o.on=v;v?start():stop()}};nap.f.push(o);new IntersectionObserver(x=>{o.seen=x[x.length-1].isIntersecting;o.sync()},{threshold:th}).observe(el)},set(v){if(v===nap.up)return;nap.up=v;document.documentElement.classList.toggle('slp',!v);nap.f.forEach(o=>o.sync())}};
{let q;const wake=()=>{clearTimeout(q);if(document.hidden)return;nap.set(true);q=setTimeout(()=>nap.set(false),45000)};let lt=0;const w=()=>{const n=Date.now();if(n-lt>400||!nap.up){lt=n;wake()}};['pointerdown','touchstart','scroll','wheel','pointermove','keydown'].forEach(e=>addEventListener(e,w,{passive:true}));document.addEventListener('visibilitychange',()=>document.hidden?nap.set(false):wake());wake()}
const LITE=Math.min(screen.width,screen.height)<=600;if(LITE)document.documentElement.classList.add('lite');else try{CSS.registerProperty({name:'--p',syntax:'<integer>',inherits:true,initialValue:'0'})}catch(e){}
const hero=$('#hero'),scn=$('#scene');
{const k=()=>scn.style.setProperty('--k',scn.clientWidth/2160);k();addEventListener('resize',k);
/* hero ki kahani: app banta hai, publish, live, phir orders */
const T=[250,900,1450,2100,3300,5200,7000,7300,8700],END=12200,C=T.map((_,i)=>'h'+(i+1));let t=[];
const run=()=>{t.forEach(clearTimeout);scn.classList.add('hn');scn.classList.remove('hx',...C);scn.offsetWidth;scn.classList.remove('hn');t=T.map((m,i)=>setTimeout(()=>scn.classList.add(C[i]),m));t.push(setTimeout(()=>LITE||scn.classList.add('hx'),END),setTimeout(()=>LITE?(scn.classList.remove('hx')):run(),END+350))};
if(still)scn.classList.add(...C);else if(!LITE)$$('.fl').forEach((f,i)=>f.animate([{opacity:0,scale:0},{opacity:1,scale:1.18,offset:.7},{opacity:1,scale:1}],{duration:750,delay:350+i*110,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'}));
new IntersectionObserver(x=>hero.classList.toggle('off',!x[x.length-1].isIntersecting)).observe(hero);if(!still)nap.add(hero,.05,run,()=>{t.forEach(clearTimeout);t=[];scn.classList.remove('hx');scn.classList.add(...C)})}
/* mouse ke saath icons halka khiskte hain */
if(!still&&matchMedia('(hover:hover)').matches){const F=$$('.fl'),D=[16,-14,-18,20,28,-24];let q=0;hero.addEventListener('pointermove',e=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;F.forEach((f,i)=>f.style.translate=`${(x*D[i]).toFixed(1)}px ${(y*Math.abs(D[i])).toFixed(1)}px`)})})}
/* numbers 0 se asli value tak */
if(!still){const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();const s=performance.now(),N=$$('#num [data-n]'),run=n=>{const q=Math.max(0,Math.min(1,(n-s)/1500)),k=1-Math.pow(1-q,3);N.forEach(x=>x.textContent=Math.round(x.dataset.n*k));if(q<1)requestAnimationFrame(run)};requestAnimationFrame(run)},{threshold:.4});io.observe($('#num'))}
/* service animations: sirf screen par hone par chalti hain, phir dobara shuru */
const TL={pa:[150,1050,1950,3450,3950,4750,5750,7250,7550,8750,9250,9550,9950],ba:[150,650,1150,1650,2150,2650,3100,3600,4150,4700,4900,6200,7300,7600,8000]},END={pa:12800,ba:11000};
$$('.an').forEach(el=>{const k=el.classList.contains('pa')?'pa':'ba',L=TL[k];let t=[];
const clr=()=>{t.forEach(clearTimeout);t=[]},reset=()=>{el.classList.add('rs');L.forEach((_,i)=>el.classList.remove('s'+(i+1)));el.offsetWidth;el.classList.remove('rs')};
const run=()=>{clr();reset();el.classList.remove('out');el.classList.add('pl');L.forEach((m,i)=>t.push(setTimeout(()=>el.classList.add('s'+(i+1)),m)));if(!LITE){t.push(setTimeout(()=>el.classList.add('out'),END[k]));t.push(setTimeout(run,END[k]+240))}};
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
/* REVIEWS: ek hi list se sab banta hai. Naya review list me aate hi upar panel me chalega aur neeche card banega.
   Live site par bas showReviews(approvedList) call karna hai. {n:naam, r:kaam, s:1-5, q:review, d:date, u:Play link, a:app naam, i:icon} */
{const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},ROW=4,STEP=8;
const ini=n=>n.trim().split(/\s+/).slice(0,2).map(w=>[...w][0]).join('').toUpperCase(),okU=u=>/^https:\/\/play\.google\.com\/store\/apps\/details\?/.test(u||'');
const appBox=v=>{if(!okU(v.u))return mk('span','ra no','App link not shared');const a=mk('a','ra');a.href=v.u;a.target='_blank';a.rel='noopener';let g;if(v.i){g=mk('img');g.src=v.i;g.alt='';g.width=g.height=42;g.loading='lazy'}else{g=mk('span','rg');g.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'}const s=mk('span');s.append(mk('b','',v.a||'Android app'),'View on Google Play');a.append(g,s);return a};
const card=v=>{const f=mk('figure','card'),c=mk('figcaption'),t=mk('span'),r=mk('div','rd'),st=mk('span','stars','★'.repeat(v.s)+'☆'.repeat(5-v.s)),b=mk('button','rm','Poora review padho');st.setAttribute('role','img');st.setAttribute('aria-label',`5 me se ${v.s}`);t.append(mk('b','',v.n),mk('span','ro',v.r));c.append(mk('span','ini',ini(v.n)),t);r.append(st,mk('time','',v.d));b.type='button';b.hidden=true;f.append(c,r,mk('blockquote','',v.q),b,appBox(v));return f};
const rv=$('#rvs'),vm=$('#vm'),dv=$('#dv'),sp=$('#sp'),ty=sp.querySelector('.ty'),[A,B]=ty.querySelectorAll('span'),sd=sp.querySelector('.sd'),w=sp.querySelector('.sw');
let D=[],open=ROW,k=0,e=0,last=0,pau=still,vis=false,raf=0,shown=-1,cw=0,mx=0;
const fit=()=>D.forEach(d=>{if(d.f.hidden)return;const q=d.f.querySelector('blockquote');d.f.querySelector('.rm').hidden=q.scrollHeight<=q.clientHeight+2});
const more=()=>{const n=D.length;D.forEach((d,i)=>d.f.hidden=i>=open);rv.classList.toggle('all',open>ROW);vm.hidden=n<=ROW;vm.setAttribute('aria-expanded',open>ROW);vm.textContent=open<n?`View more reviews (${n-open})`:'Kam reviews dikhao';fit()};
vm.onclick=()=>{if(open<D.length){const f=open;open+=STEP;more();if(!still)D.slice(f,open).forEach((d,i)=>d.f.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*55,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}))}else{open=ROW;more();rv.scrollLeft=0;sp.scrollIntoView({block:'start',behavior:still?'auto':'smooth'})}};
rv.onclick=x=>{if(!x.target.closest('.rm'))return;const n=x.target.closest('figure').cloneNode(true);n.querySelector('.rm').remove();dv.querySelector('.card').replaceChildren(...n.childNodes);dv.showModal()};
dv.onclick=x=>{if(x.target===dv||x.target.closest('[data-x]'))dv.close()};
/* panel ki height sabse lambe review jitni (had tak), taaki page na uchhle */
const meas=()=>{const W=sp.querySelector('.sb').clientWidth;if(!W||W===cw||!D.length)return;cw=W;const g=mk('p');g.style.cssText='position:absolute;visibility:hidden;left:0;top:0;height:auto;min-height:0;max-height:none;margin:0;padding:0;width:'+W+'px';sp.querySelector('.sq').append(g);let m=0;D.forEach(d=>{g.className='ty '+d.z;g.textContent=d.c.join('');d.h=g.offsetHeight;m=Math.max(m,d.h)});g.remove();mx=Math.min(m,ccW()>860?300:450);ty.style.setProperty('--th',mx+4+'px');pad()};
const pad=()=>{ty.style.paddingTop=Math.max(0,mx-(D[k].h||mx))*.32+'px'};
const put=n=>{if(n===shown)return;shown=n;const c=D[k].c;A.textContent=c.slice(0,n).join('');B.textContent=c.slice(n).join('');if(D[k].h>mx+4){const y=sp.querySelector('.cu').offsetTop-ty.offsetTop-mx+44;ty.scrollTop=y>0?y:0}};
const bar=()=>{const d=D[k],q=Math.min(1,e/(d.tw+d.hd)).toFixed(3);(sd.children[k]&&!sd.classList.contains('one')?sd.children[k]:sd.children[0]).style.setProperty('--q',q)};
const load=i=>{k=(i+D.length)%D.length;const d=D[k],one=sd.classList.contains('one'),first=!sp.classList.contains('on')&&!sp.classList.contains('ch');e=pau?d.tw:0;shown=-1;sp.classList.add('ch');sp.classList.remove('on','done');
if(one)sd.lastChild.textContent=`${k+1} / ${D.length}`;else[...sd.children].forEach((x,j)=>x.className=j<k?'ok':j===k?'nw':'');
D.forEach(x=>x.f.classList.toggle('act',x===d));if(!d.f.hidden&&rv.scrollWidth>rv.clientWidth+4)rv.scrollTo({left:d.f.offsetLeft-rv.offsetLeft-20,behavior:still?'auto':'smooth'});
ty.className='ty '+d.z;ty.scrollTop=0;pad();put(pau?d.n:0);if(pau)sp.classList.add('done');bar();
setTimeout(()=>{if(D[k]!==d)return;w.querySelector('.ini').textContent=ini(d.v.n);w.querySelector('b').textContent=d.v.n;w.querySelector('.ro').textContent=d.v.r;w.querySelector('time').textContent=d.v.d;[...w.querySelectorAll('.rs5 i')].forEach((x,j)=>x.style.opacity=j<d.v.s?1:.25);sp.querySelector('.sa').replaceChildren(appBox(d.v));sp.classList.remove('ch');sp.classList.add('on')},first?0:220)};
const tick=n=>{raf=0;if(!vis||pau||!D.length)return;if(n-last<38){raf=requestAnimationFrame(tick);return}e+=Math.min(120,n-last);last=n;const d=D[k];if(e<=d.tw)put(Math.round(d.n*Math.max(0,(e-450)/(d.tw-450))));else{put(d.n);sp.classList.add('done')}bar();if(e>=d.tw+d.hd)load(k+1);raf=requestAnimationFrame(tick)};
const go=()=>{if(!raf&&vis&&!pau&&D.length){last=performance.now();raf=requestAnimationFrame(tick)}};
const setP=v=>{pau=v;sp.classList.toggle('ps',v);sp.querySelector('[data-g="0"]').setAttribute('aria-label',v?'Animation chalao':'Animation roko');if(v){put(D[k].n);e=Math.max(e,D[k].tw);sp.classList.add('done')}else go()};
sp.onclick=x=>{const b=x.target.closest('[data-g]');if(!b)return;const g=+b.dataset.g;if(g)load(k+g);else setP(!pau)};
/* list naye se purane kram me; panel me saare, neeche pehle 4 */
window.showReviews=L=>{D=L.filter(v=>v&&v.n&&v.q).map(v=>{v={r:'',d:'',...v,s:Math.max(1,Math.min(5,Math.round(v.s||5)))};const c=[...v.q.trim()],n=c.length;return{v,c,n,f:card(v),z:n<70?'s':n<300?'m':'',tw:Math.min(n>700?15000:9000,700+n*17),hd:Math.min(n>700?20000:13000,Math.max(3500,1800+n*19))}});
rv.replaceChildren(...D.map(d=>d.f));sp.hidden=!D.length;if(!D.length){vm.hidden=true;return}
$('#rcnt').textContent=D.length;$('#ravg').textContent=(D.reduce((a,d)=>a+d.v.s,0)/D.length).toFixed(1);
const one=D.length>12;sd.classList.toggle('one',one);sd.replaceChildren(...(one?[mk('i','nw'),mk('span')]:D.map(()=>mk('i'))));
open=ROW;k=0;cw=0;more();meas();const f=D.findIndex(d=>d.n>=70);load(f<0?0:f);if(pau)setP(true);go()};
showReviews(JSON.parse($('#rvd').textContent));
const re=()=>{fit();meas()};addEventListener('load',re);addEventListener('resize',re);document.fonts&&document.fonts.ready.then(()=>{cw=0;re()});
nap.add(sp,.25,()=>{vis=true;go()},()=>{vis=false});
}
/* profile photo: tap karte hi wahi photo badi hokar khulti hai */
{const pv=$('#pv'),im=pv.querySelector('img'),bx=pv.querySelector('.pvi');let src=null,busy=false;
const rect=()=>{const a=src.getBoundingClientRect(),b=bx.getBoundingClientRect(),z=b.width/bx.offsetWidth||1;return`translate(${(a.left+a.width/2-b.left-b.width/2)/z}px,${(a.top+a.height/2-b.top-b.height/2)/z}px) scale(${a.width/b.width})`};
const op=el=>{if(pv.open||busy)return;src=el;im.src=el.currentSrc||el.src;im.alt=el.alt;pv.querySelector('b').textContent=el.dataset.n;pv.querySelector('p span').textContent=el.dataset.r;pv.showModal();
if(!still)bx.animate([{transform:rect()},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
const big=new Image();big.src=el.dataset.l;big.decode().then(()=>{if(src===el&&pv.open)im.src=big.src}).catch(()=>{})};
const cl=()=>{if(!pv.open||busy)return;if(still||!src){pv.close();return}busy=true;pv.classList.add('cl');const a=bx.animate([{transform:'none'},{transform:rect()}],{duration:200,easing:'ease-in'});a.onfinish=a.oncancel=()=>{busy=false;pv.classList.remove('cl');pv.close()}};
$$('.zm').forEach(z=>{z.tabIndex=0;z.draggable=false;z.setAttribute('role','button');z.setAttribute('aria-label',z.dataset.n+' ki photo badi karke dekho');z.onclick=()=>op(z);z.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();op(z)}};z.oncontextmenu=e=>{e.preventDefault();op(z)}});
pv.onclick=cl;pv.oncancel=e=>{e.preventDefault();cl()};im.oncontextmenu=e=>e.preventDefault()}
/* review form */
const st=$$('fieldset button');let rate=0;st.forEach((b,i)=>b.onclick=()=>{rate=i+1;st.forEach((x,j)=>x.classList.toggle('on',j<=i));$('#rn').textContent=rate+' / 5'});
$('#rf').onsubmit=e=>{e.preventDefault();const f=e.target,m=f.querySelector('.ms'),b=[...f.elements].find(x=>x.required&&!x.checkValidity()),er=b||!rate;m.classList.toggle('er',!!er);m.textContent=b?(b.value?'Ye sahi se bharo.':'Ye jagah khaali hai, bhar do.'):!rate?'Rating chuno.':'';if(b)b.focus();else if(rate)ccReview(f,m,rate)};
}
