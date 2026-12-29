{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mb=$('#mb'),nav=$('#nav'),menu=o=>{nav.classList.toggle('on',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!nav.classList.contains('on'));nav.onclick=()=>menu(false);
/* hero screen se bahar ho to uski animation band */
/* AARAM: tab chhupa ho ya 45 second tak kisi ne chhua na ho to saari animation ruk jati hai. Chhute hi phir chalti hai. */
const nap={up:true,f:[],add(el,th,start,stop){const o={seen:false,on:false,sync(){const v=o.seen&&nap.up;if(v===o.on)return;o.on=v;v?start():stop()}};nap.f.push(o);new IntersectionObserver(x=>{o.seen=x[x.length-1].isIntersecting;o.sync()},{threshold:th}).observe(el)},set(v){if(v===nap.up)return;nap.up=v;document.documentElement.classList.toggle('slp',!v);nap.f.forEach(o=>o.sync())}};
{let q;const wake=()=>{clearTimeout(q);if(document.hidden)return;nap.set(true);q=setTimeout(()=>nap.set(false),45000)};let lt=0;const w=()=>{const n=Date.now();if(n-lt>400||!nap.up){lt=n;wake()}};['pointerdown','touchstart','scroll','wheel','pointermove','keydown'].forEach(e=>addEventListener(e,w,{passive:true}));document.addEventListener('visibilitychange',()=>document.hidden?nap.set(false):wake());wake()}
if(Math.min(screen.width,screen.height)<=600)document.documentElement.classList.add('lite');
const $c=s=>document.querySelector(s);
{const s=$c('#cscene');if(s&&typeof nap!=='undefined')nap.add(s,.15,()=>s.classList.remove('slp'),()=>s.classList.add('slp'))}
document.querySelectorAll('.cpy').forEach(b=>b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(b.dataset.c)}catch{const t=document.createElement('textarea');t.value=b.dataset.c;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}b.textContent=ok?'Copied':'Copy nahi hua';setTimeout(()=>b.textContent='Copy',1800)});
{const f=$c('#cf'),m=f.querySelector('.ms'),a=$c('#cfa'),t=$c('#cm');
t.oninput=()=>$c('#cc').textContent=t.value.length;
const N={name:'Apna naam likho.',email:'Sahi email likho.',topic:'Topic chuno.',message:'Message likho.'};
f.oninput=e=>{e.target.removeAttribute('aria-invalid')};
f.onsubmit=e=>{e.preventDefault();a.hidden=true;for(const i of f.querySelectorAll('input,textarea'))if(i.type!=='radio')i.value=i.value.trim();
const b=[...f.elements].find(i=>i.required&&!i.checkValidity());m.hidden=false;m.classList.toggle('er',!!b);
if(b){m.textContent=N[b.name];b.setAttribute('aria-invalid','true');b.focus();return}
const d=new FormData(f);const row={name:d.get('name'),email:d.get('email'),topic:d.get('topic'),message:d.get('message')};m.hidden=true;
a.href='https://wa.me/916262262913?text='+encodeURIComponent('Hi CodeCrafix!\nName: '+d.get('name')+'\nEmail: '+d.get('email')+'\nTopic: '+d.get('topic')+'\n\n'+d.get('message'));ccContact(f,m,a,row)}}
}
