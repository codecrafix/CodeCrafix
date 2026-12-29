/* Desktop view switch: phone par upar header me. Pasand yaad rehti hai aur har page par lagti hai. */
{const KEY='cc-view',phone=Math.min(screen.width,screen.height)<=600,framed=parent!==window,H=document.documentElement,meta=document.querySelector('meta[name=viewport]');
let desk=false,btn;try{desk=!framed&&phone&&localStorage.getItem(KEY)==='desktop'}catch(e){}
const wide=()=>!framed&&innerWidth>700;
/* Chrome ka 'Desktop site' on ho to page khud mobile view nahi la sakta, isliye rasta batate hain */
const tip=()=>{let d=document.getElementById('vtip');if(!d){d=document.createElement('div');d.id='vtip';d.setAttribute('role','alert');d.innerHTML='<b>Browser me Desktop site on hai</b><span>Mobile view ke liye upar \u22EE menu kholo aur <b>Desktop site</b> ka tick hata do.</span><button type="button">Theek hai</button>';document.body.append(d);d.querySelector('button').onclick=()=>d.remove()}};
const show=v=>{desk=v;if(!framed&&phone)meta.setAttribute('content',v?'width=1280':'width=device-width,initial-scale=1');H.classList.toggle('dk',v&&phone);paint()};
const I={d:'<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8.5 21h7M12 17v4"/></svg>',m:'<svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.8 18.4h2.4"/></svg>'};
const paint=()=>{if(!btn)return;const m=phone&&(desk||wide()),t=m?'Mobile view':'Desktop view';btn.hidden=!phone&&(!framed||desk);btn.setAttribute('aria-label',t);btn.title=t;btn.innerHTML=I[m?'m':'d']+'<span>'+t+'</span>'};
const st=document.createElement('style');st.textContent=`.vsw{flex:none;display:grid;place-items:center;width:42px;height:46px;padding:0;border:0;border-radius:13px;background:#12382a;color:#a6ee5f;font:700 20px/1 inherit;font-family:inherit;cursor:pointer}.vsw svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}#vtip{position:fixed;z-index:200;left:4%;right:4%;top:110px;display:grid;gap:14px;padding:30px 32px;border-radius:26px;background:#07281b;color:#fff;font-size:30px;line-height:1.35;box-shadow:0 30px 80px #000a}#vtip>b{color:#a6ee5f;font-size:34px}#vtip button{justify-self:start;min-height:72px;padding:0 36px;border:0;border-radius:18px;background:#a6ee5f;color:#07180f;font:800 28px inherit;font-family:inherit}.vsw[hidden]{display:none!important}.vsw:focus-visible{outline:3px solid #ffb800;outline-offset:2px}
@media(max-width:860px){.vsw span{display:none}header.top .vsw{margin:0 0 0 auto}}
@media(max-width:410px){header.top{gap:8px!important;padding-left:12px!important}header.top:has(.w){padding-left:0!important}header.top .w{gap:8px!important}header.top .br{font-size:17.5px!important;gap:6px!important;flex:none}header.top .br img{width:31px!important;height:31px!important}header.top a.btn.l{padding:0 12px!important;font-size:15px!important}header.top #mb{width:42px!important}}
@media(max-width:345px){header.top .br span{display:none}}
@media(min-width:861px){.vsw{display:flex;align-items:center;gap:9px;width:auto;height:54px;padding:0 18px;margin-right:14px;background:none;border:2px solid #a6ee5f;white-space:nowrap}}`;document.head.append(st);
if(desk)show(true);
addEventListener('resize',()=>paint());
addEventListener('DOMContentLoaded',()=>{const nav=document.getElementById('nav');if(!nav)return;btn=document.createElement('button');btn.type='button';btn.className='vsw';nav.after(btn);paint();
btn.onclick=()=>{const v=!(phone&&(desk||wide()));if(framed){parent.postMessage({ccView:v?'d':'m'},'*');return}try{localStorage.setItem(KEY,v?'desktop':'mobile')}catch(e){}show(v);scrollTo(0,0);if(!v&&phone)setTimeout(()=>{paint();if(wide())tip()},450)};
if(framed)parent.postMessage({ccView:'?'},'*')});
addEventListener('message',e=>{if(framed&&e.source===parent&&e.data&&e.data.ccMode)show(e.data.ccMode==='d')})}
