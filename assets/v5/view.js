/* Desktop view switch: phone par upar header me. Pasand yaad rehti hai aur har page par lagti hai. */
/* 3D button: design aur kaam, har page par yahin se aata hai */
document.write('<link rel="stylesheet" href="/assets/v5/btn3d.css?v=20270101a"><script src="/assets/v5/btn3d.js?v=20270101a" defer><\/script>');
{const KEY='cc-view',phone=Math.min(screen.width,screen.height)<=600,framed=parent!==window,H=document.documentElement,meta=document.querySelector('meta[name=viewport]'),DW=1280,SW0=screen.width;
if(phone)H.classList.add('lite');
const scr=()=>Math.min(screen.width,screen.height)<=600?screen.width:SW0,pref=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
/* site = browser ka "Desktop site" on hai. Tab desktop design CSS khud banata hai; yahan sirf icon se mobile view maangne par kaam hota hai. */
let desk=!framed&&phone&&pref(KEY)==='desktop',btn,site=false,mob=false,V=0,flips=0;const orig=new Map();
/* asli chaudai: zoom ya bahar nikle hisse ka is par asar nahi padta */
const natW=()=>{let a=200,b=4000;while(a<b){const m=(a+b+1)>>1;if(matchMedia('(min-width:'+m+'px)').matches)a=m;else b=m-1}return a};
const walk=L=>{for(const r of L){if(r.media&&r.cssRules){let o=orig.get(r);if(o===undefined&&/width/.test(r.media.mediaText)){o=r.media.mediaText;orig.set(r,o)}
if(o!==undefined){const t=mob?o.replace(/\((min|max)-width:\s*([\d.]+)px\)/g,(x,k,n)=>(k==='min'?V>=+n:V<=+n)?'(min-width:0px)':'(max-width:0px)'):o;if(r.media.mediaText!==t)r.media.mediaText=t}}
if(r.cssRules)walk(r.cssRules)}};
const sheets=()=>{for(const s of document.styleSheets){let L;try{L=s.cssRules}catch(e){continue}if(!s.href||/\/assets\/v5\//.test(s.href))walk(L)}};
const loaded=()=>[...document.querySelectorAll('link[rel=stylesheet][href*="/assets/v5/"]')].every(l=>l.sheet);
const place=()=>{const st=H.style;if(mob){const n=natW();V=Math.min(scr(),n);const z=n/V;st.zoom=z;st.setProperty('--vw',V/100+'px');st.setProperty('--vh','calc(1vh/'+z+')')}else{st.zoom='';st.removeProperty('--vw');st.removeProperty('--vh')}
if(mob||orig.size)sheets();dispatchEvent(new Event('resize'));if(H.classList.contains('ccw')&&(document.body&&loaded())){H.classList.remove('ccw');const t=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>t.scrollIntoView({behavior:'auto'}))}};
const apply=()=>{H.classList.toggle('dk',desk&&phone);const c=desk&&!site?'width='+DW:'width=device-width,initial-scale=1';if(phone&&!framed&&meta.getAttribute('content')!==c)meta.setAttribute('content',c);
const m=site&&!desk;if(m||mob){mob=m;if(m&&!document.body)H.classList.add('ccw');place()}paint()};
const check=settled=>{if(framed||!phone)return;const n=natW(),w=scr()*1.12,was=site;
site=site?n>w:(desk&&settled)?n>w&&Math.abs(n-DW)>DW*.07:meta.content.indexOf(DW)<0&&n>w;
if(site!==was){if(++flips>6){site=was;return}desk=site?pref(KEY+'-site')!=='mobile':pref(KEY)==='desktop';apply()}else if(mob&&Math.abs(V*parseFloat(H.style.zoom)-n)>2)place()};
window.ccW=()=>mob?V:innerWidth>860?Math.max(DW,innerWidth):innerWidth;
const show=v=>{desk=v;if(framed){paint();return}apply()};
const I={d:'<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8.5 21h7M12 17v4"/></svg>',m:'<svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.8 18.4h2.4"/></svg>'};
const paint=()=>{if(!btn)return;const m=desk&&phone,t=m?'Mobile view':'Desktop view';btn.hidden=!phone&&(!framed||desk);btn.setAttribute('aria-label',t);btn.title=t;btn.innerHTML=I[m?'m':'d']+'<span>'+t+'</span>'};
const st=document.createElement('style');st.textContent=`.vsw{flex:none;display:grid;place-items:center;width:42px;height:46px;padding:0;border:0;border-radius:13px;background:#12382a;color:#a6ee5f;font:700 20px/1 inherit;font-family:inherit;cursor:pointer}.vsw svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}.vsw{touch-action:manipulation;-webkit-tap-highlight-color:transparent}.vsw:active{transform:scale(.94);background:#1c5a40}.vsw[hidden]{display:none!important}.vsw:focus-visible{outline:3px solid #ffb800;outline-offset:2px}
@media(max-width:860px){.vsw span{display:none}header.top .vsw{margin:0 0 0 auto}}
@media(max-width:410px){header.top{gap:8px!important;padding-left:12px!important}header.top .w{gap:8px!important}header.top .br{font-size:17.5px!important;gap:6px!important;flex:none}header.top .br img{width:31px!important;height:31px!important}header.top a.btn.l{padding:0 12px!important;font-size:15px!important}header.top #mb{width:42px!important}}
@media(max-width:345px){header.top .br span{display:none}}
@media(min-width:861px){.vsw{display:flex;align-items:center;gap:9px;width:auto;height:54px;padding:0 18px;margin-right:14px;background:none;border:2px solid #a6ee5f;white-space:nowrap}}`;document.head.append(st);
/* animation box ka naap: ek unit = chaudai/60 */
const unit=()=>document.querySelectorAll('.im.an,.cs').forEach(e=>{const w=e.clientWidth;if(w)e.style.setProperty('--cu',(w/60).toFixed(3)+'px')});
addEventListener('DOMContentLoaded',unit);addEventListener('load',unit);addEventListener('resize',unit);
/* Crash ki diary (sirf isi phone me rehti hai, /check page par dikhti hai). Page band hue bina gayab ho to agli baar sab animation band. */
if(phone&&!framed)try{const S=sessionStorage,t0=Date.now();let st='khul raha';const put=()=>S.setItem('cc-run',JSON.stringify([location.pathname,st,Math.round((Date.now()-t0)/1000),desk?'desktop':'mobile',site?'browser-desktop':'normal',new Date().toLocaleString('en-IN')])),off=()=>S.removeItem('cc-run');
const o=S.getItem('cc-run');if(o){S.setItem('cc-safe','1');const L=JSON.parse(localStorage.getItem('cc-log')||'[]');L.push(o);localStorage.setItem('cc-log',JSON.stringify(L.slice(-12)))}
if(S.getItem('cc-safe'))H.classList.add('safe');put();const to=x=>{st=x;if(!document.hidden)put()};window.ccStage=to;addEventListener('DOMContentLoaded',()=>to('html aa gaya'));addEventListener('load',()=>{to('load poora');setTimeout(()=>to('3 sec baad'),3000);setTimeout(()=>to('10 sec baad'),10000)});
addEventListener('pagehide',off);addEventListener('pageshow',put);document.addEventListener('visibilitychange',()=>document.hidden?off():put())}catch(e){}
const hd=document.createElement('style');hd.textContent='html.ccw{visibility:hidden!important}';document.head.append(hd);
check(false);if(!site&&desk)apply();
addEventListener('DOMContentLoaded',()=>{if(mob){place();if(H.classList.contains('ccw'))document.querySelectorAll('link[rel=stylesheet]').forEach(l=>l.addEventListener('load',place))}check(false)});setTimeout(()=>H.classList.remove('ccw'),6000);
addEventListener('load',()=>{if(mob)place();check(true);setTimeout(()=>check(true),400);setTimeout(()=>check(true),1500)});
let rz;addEventListener('resize',e=>{if(e.isTrusted){clearTimeout(rz);rz=setTimeout(()=>check(true),60)}});
/* Naya page khulte hi browser ke rakhe hue purane pages memory se nikalwao. Warna har page ki images jama hoti jaati hain aur phone "Aw, Snap" de deta hai.
   (sandesh milte hi browser us purane page ko khud mita deta hai; Back dabane par wo saaf se khulta hai) */
if(phone&&!framed&&'BroadcastChannel' in window)try{const bc=new BroadcastChannel('cc-ek-page'),say=()=>{try{bc.postMessage(1)}catch(e){}};bc.onmessage=()=>{};addEventListener('DOMContentLoaded',()=>setTimeout(say,60));addEventListener('load',()=>setTimeout(say,300));addEventListener('pageshow',e=>{if(e.persisted){check(true);say()}})}catch(e){}
addEventListener('DOMContentLoaded',()=>{const nav=document.getElementById('nav');if(!nav)return;btn=document.createElement('button');btn.type='button';btn.className='vsw';nav.after(btn);paint();
btn.onclick=()=>{const v=!desk;if(framed){parent.postMessage({ccView:v?'d':'m'},'*');return}try{localStorage.setItem(site?KEY+'-site':KEY,v?'desktop':'mobile')}catch(e){}const d=desk;desk=v;paint();desk=d;window.ccStage&&ccStage('icon dabaya');requestAnimationFrame(()=>setTimeout(()=>{show(v);scrollTo({top:0,behavior:'instant'})},0))};
if(framed)parent.postMessage({ccView:'?'},'*')});
addEventListener('message',e=>{if(framed&&e.source===parent&&e.data&&e.data.ccMode)show(e.data.ccMode==='d')})}
