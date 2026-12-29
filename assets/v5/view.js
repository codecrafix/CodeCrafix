/* Desktop view switch: phone par upar header me. Pasand yaad rehti hai aur har page par lagti hai. */
{const KEY='cc-view',phone=Math.min(screen.width,screen.height)<=600,framed=parent!==window,H=document.documentElement,meta=document.querySelector('meta[name=viewport]');
const touch=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches,DW=1280,SW0=screen.width;
/* kuch browser baad me screen ka naap bhi badla hua batate hain; tab shuru wala asli naap */
const scr=()=>Math.min(screen.width,screen.height)<=600?screen.width:SW0;
const pref=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let desk=!framed&&phone&&pref(KEY)==='desktop',btn;
/* Browser ka "Desktop site" ya tablet page ko 860-1200px ke beech khol dete hain aur design adhura dikhta hai.
   Tab ye hissa page ko khud poore desktop (1280) ya asli mobile naap me banata hai. Yani har jagah sirf do hi design: mobile aur poora desktop. */
let site=false,forced=false,W=0,HT=0,V=0,wait=0,flips=0,big=false;const links=new Map(),own=[];
/* asli chaudai: zoom ya bahar nikle hisse ka is par asar nahi padta */
const natW=()=>{let a=200,b=4000;while(a<b){const m=(a+b+1)>>1;if(matchMedia('(min-width:'+m+'px)').matches)a=m;else b=m-1}return a};
const conv=(t,z)=>t.replace(/@media([^{]+)\{/g,(m,q)=>'@media'+q.replace(/\((min|max)-width:\s*([\d.]+)px\)/g,(x,k,n)=>(k==='min'?V>=+n:V<=+n)?'(min-width:0px)':'(max-width:0px)')+'{').replace(/(-?\d*\.?\d+)[sdl]?(vw|vh)\b/g,(m,n,u)=>(+n*(u==='vw'?V:HT/z)/100).toFixed(3)+'px');
const unhide=()=>{if(!H.classList.contains('ccw'))return;H.classList.remove('ccw');if(location.hash.length>1){const t=document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>t.scrollIntoView({behavior:'auto'}))}};
const paintCss=()=>{if(!forced){links.forEach((o,l)=>{l.disabled=false;if(o.s){o.s.remove();o.s=null}});own.forEach(o=>o.s.textContent=o.t);H.style.zoom='';unhide();dispatchEvent(new Event('resize'));return}
const z=W/V;links.forEach((o,l)=>{if(o.t==null)return;if(!o.s){o.s=document.createElement('style');l.after(o.s)}o.s.textContent=conv(o.t,z);l.disabled=true});own.forEach(o=>o.s.textContent=conv(o.t,z));H.style.zoom=z;unhide();dispatchEvent(new Event('resize'))};
const take=l=>{if(links.has(l)||!/\/assets\/v5\//.test(l.href))return;const o={t:null,s:null};links.set(l,o);wait++;fetch(l.href,{cache:'force-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(()=>[...l.sheet.cssRules].map(r=>r.cssText).join('\n')).then(t=>{o.t=t.replace(/url\((["']?)(?!data:|\/|#|https?:)/g,'url($1/assets/v5/')}).catch(()=>{}).finally(()=>{wait--;go()})};
const all=()=>document.querySelectorAll('link[rel=stylesheet]').forEach(take);
const go=()=>{if(forced&&wait<1&&(document.readyState!=='loading'||!H.classList.contains('ccw')))paintCss()};
const force=()=>{const n=natW(),v=desk||big?DW:Math.min(scr(),n);if(forced&&n===W&&v===V)return;W=n;HT=innerHeight;V=v;
if(!forced){forced=true;if(document.readyState==='loading'&&!document.body){H.classList.add('ccw');const hd=document.createElement('style');hd.textContent='html.ccw{visibility:hidden!important}';document.head.append(hd);new MutationObserver((r,o)=>{all();if(document.body)o.disconnect()}).observe(H,{childList:true,subtree:true});setTimeout(()=>{wait=0;if(forced)paintCss();unhide()},9000)}}
all();go()};
const unforce=()=>{if(!forced)return;forced=false;paintCss()};
const setMeta=()=>{const c=desk&&!site&&phone&&!framed?'width='+DW:'width=device-width,initial-scale=1';if(meta.getAttribute('content')!==c&&phone&&!framed)meta.setAttribute('content',c)};
/* settled=true: page ban chuka hai, ab chaudai par bharosa kar sakte hain */
const check=settled=>{if(framed)return;const n=natW(),sw=scr();
if(phone){const was=site;
if(!site){if(!desk||!settled)site=meta.content.indexOf(DW)<0&&n>sw*1.12;else site=n>sw*1.12&&Math.abs(n-DW)>DW*.07}
else if(n<=sw*1.12)site=false;
if(site!==was){if(++flips>4){site=was;return}desk=site?pref(KEY+'-site')!=='mobile':pref(KEY)==='desktop'}
setMeta();H.classList.toggle('dk',desk);if(site)force();else unforce();paint()}
else if(touch){big=n>860&&n<DW;if(big)force();else unforce()}};
window.ccW=()=>forced?V:innerWidth;
const show=v=>{desk=v;if(!framed&&phone){setMeta();if(site)force()}H.classList.toggle('dk',v&&phone);paint()};
const I={d:'<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8.5 21h7M12 17v4"/></svg>',m:'<svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.8 18.4h2.4"/></svg>'};
const paint=()=>{if(!btn)return;const m=desk&&phone,t=m?'Mobile view':'Desktop view';btn.hidden=!phone&&(!framed||desk);btn.setAttribute('aria-label',t);btn.title=t;btn.innerHTML=I[m?'m':'d']+'<span>'+t+'</span>'};
const st=document.createElement('style');st.textContent=`.vsw{flex:none;display:grid;place-items:center;width:42px;height:46px;padding:0;border:0;border-radius:13px;background:#12382a;color:#a6ee5f;font:700 20px/1 inherit;font-family:inherit;cursor:pointer}.vsw svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}.vsw[hidden]{display:none!important}.vsw:focus-visible{outline:3px solid #ffb800;outline-offset:2px}
@media(max-width:860px){.vsw span{display:none}header.top .vsw{margin:0 0 0 auto}}
@media(max-width:410px){header.top{gap:8px!important;padding-left:12px!important}header.top:has(.w){padding-left:0!important}header.top .w{gap:8px!important}header.top .br{font-size:17.5px!important;gap:6px!important;flex:none}header.top .br img{width:31px!important;height:31px!important}header.top a.btn.l{padding:0 12px!important;font-size:15px!important}header.top #mb{width:42px!important}}
@media(max-width:345px){header.top .br span{display:none}}
@media(min-width:861px){.vsw{display:flex;align-items:center;gap:9px;width:auto;height:54px;padding:0 18px;margin-right:14px;background:none;border:2px solid #a6ee5f;white-space:nowrap}}`;document.head.append(st);
/* pichli baar isi tab me page crash hua tha to halka mode */
if(phone&&!framed)try{const S=sessionStorage,on=()=>S.setItem('cc-run','1'),off=()=>S.removeItem('cc-run');if(S.getItem('cc-run'))S.setItem('cc-safe','1');if(S.getItem('cc-safe'))H.classList.add('safe');on();addEventListener('pagehide',off);addEventListener('pageshow',on);document.addEventListener('visibilitychange',()=>document.hidden?off():on())}catch(e){}
own.push({s:st,t:st.textContent});check(false);
addEventListener('DOMContentLoaded',()=>{if(forced){all();go()}check(false)});addEventListener('load',()=>{check(true);setTimeout(()=>check(true),500);setTimeout(()=>check(true),2000)});
let rz;addEventListener('resize',e=>{if(e.isTrusted){clearTimeout(rz);rz=setTimeout(()=>check(true),180)}});addEventListener('pageshow',e=>{if(e.persisted)check(true)});
addEventListener('DOMContentLoaded',()=>{const nav=document.getElementById('nav');if(!nav)return;btn=document.createElement('button');btn.type='button';btn.className='vsw';nav.after(btn);paint();
btn.onclick=()=>{const v=!desk;if(framed){parent.postMessage({ccView:v?'d':'m'},'*');return}try{localStorage.setItem(site?KEY+'-site':KEY,v?'desktop':'mobile')}catch(e){}show(v);scrollTo(0,0)};
if(framed)parent.postMessage({ccView:'?'},'*')});
addEventListener('message',e=>{if(framed&&e.source===parent&&e.data&&e.data.ccMode)show(e.data.ccMode==='d')})}
