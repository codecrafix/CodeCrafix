{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mb=$('#mb'),nav=$('#nav'),menu=o=>{nav.classList.toggle('on',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!nav.classList.contains('on'));nav.onclick=()=>menu(false);
/* hero screen se bahar ho to uski animation band */
/* AARAM: tab chhupa ho ya 45 second tak kisi ne chhua na ho to saari animation ruk jati hai. Chhute hi phir chalti hai. */
const nap={up:true,f:[],add(el,th,start,stop){const o={seen:false,on:false,sync(){const v=o.seen&&nap.up;if(v===o.on)return;o.on=v;v?start():stop()}};nap.f.push(o);new IntersectionObserver(x=>{o.seen=x[x.length-1].isIntersecting;o.sync()},{threshold:th}).observe(el)},set(v){if(v===nap.up)return;nap.up=v;document.documentElement.classList.toggle('slp',!v);nap.f.forEach(o=>o.sync())}};
{let q;const wake=()=>{clearTimeout(q);if(document.hidden)return;nap.set(true);q=setTimeout(()=>nap.set(false),45000)};let lt=0;const w=()=>{const n=Date.now();if(n-lt>400||!nap.up){lt=n;wake()}};['pointerdown','touchstart','scroll','wheel','pointermove','keydown'].forEach(e=>addEventListener(e,w,{passive:true}));document.addEventListener('visibilitychange',()=>document.hidden?nap.set(false):wake());wake()}
if(Math.min(screen.width,screen.height)<=600)document.documentElement.classList.add('lite');
const tc=$('.toc');if(tc&&matchMedia('(min-width:861px)').matches)tc.open=true;
if(tc)tc.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||innerWidth>860)return;e.preventDefault();tc.open=false;history.replaceState(null,'',a.hash);requestAnimationFrame(()=>$(a.hash).scrollIntoView({behavior:'auto'}))});
const tb=$('.tabs [aria-current]');if(tb)tb.parentNode.scrollLeft=tb.offsetLeft-tb.parentNode.clientWidth/2+tb.offsetWidth/2;
const lf=$('#lf');if(lf){const sg=[...$('#sg').children],m=lf.querySelector('.ms'),p=$('#lp'),D='Ye demo hai, login band hai. Asli login codecrafix.shop par hai.';let md=0;
const say=(t,er)=>{m.hidden=false;m.textContent=t;m.classList.toggle('er',!!er)};
const set=k=>{md=k;sg.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('#lnw').hidden=k!==1;$('#lpw').hidden=k===2;$('#fg').textContent=k===2?'Back to login':'Forgot password?';$('#fg').hidden=k===1;$('#lb').textContent=['Login','Create account','Send reset link'][k];m.hidden=true};
sg.forEach((b,i)=>b.onclick=()=>set(i));$('#fg').onclick=()=>set(md===2?0:2);$('#gl').onclick=()=>say(D);
$('#sh').onclick=e=>{const v=p.type==='password';p.type=v?'text':'password';e.target.textContent=v?'Hide':'Show'};
lf.onsubmit=e=>{e.preventDefault();const em=$('#le');if(md===1&&!$('#ln').value.trim()){say('Apna naam likho.',1);$('#ln').focus();return}if(!em.checkValidity()){say('Sahi email likho.',1);em.focus();return}if(md!==2&&!p.value){say('Password likho.',1);p.focus();return}p.value='';say(D)}}
}
