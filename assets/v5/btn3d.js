/* 3D BUTTON ka kaam: press ki awaaz, aur loading jo ASLI kaam poora hone tak chalti hai.
   1) Website ka doosra page: page peeche se mangaya jata hai, aate hi khulta hai. Na aaye to button wapas normal + sandesh.
   2) Form / login / save: jab tak us button ka apna kaam (disabled) chal raha hai.
   3) WhatsApp, Razorpay, YouTube, call, email: app ya naya tab khulne tak.
   4) Isi page par kaam (popup, copy, neeche jana): sirf press, loading nahi. */
(function(){
if(window.ccB3)return;window.ccB3=1;
var SEL='.btn,.tp,.apl,.btn-google,.vsw,.nx button,.dx,.dp,.dn,.sb button,.d2-wa-go,.d2-up-go,.d3-logout,[data-pack-link],#mb,#chat-send,#cf-auth-btn';
var cur=null,last=null,lastAt=0,leaving=false,timer=0,safe=0,ac=null,msg=null,mt=0;
function ring(c){return'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="3.4" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-opacity=".3"/><path d="M12 3a9 9 0 0 1 9 9"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur=".75s" repeatCount="indefinite"/></path></svg>')+'")'}
function say(t){if(!msg){msg=document.createElement('div');msg.id='b3m';msg.setAttribute('role','status');document.body.appendChild(msg)}
var d=document.querySelector('dialog[open]')||document.body;if(msg.parentNode!==d)d.appendChild(msg);
msg.textContent=t;msg.hidden=false;clearTimeout(mt);mt=setTimeout(function(){msg.hidden=true},6000)}
/* awaaz: chhota sa click, bina kisi file ke */
function snd(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=ac||new A();if(ac.state==='suspended')ac.resume();
var t=ac.currentTime,n=ac.sampleRate*.05|0,u=ac.createBuffer(1,n,ac.sampleRate),d=u.getChannelData(0),i;for(i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*10);
var s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();s.buffer=u;f.type='bandpass';f.frequency.value=1700;f.Q.value=1;a.gain.value=.8;s.connect(f);f.connect(a);a.connect(ac.destination);s.start(t);
var w=ac.createOscillator(),e=ac.createGain();w.type='triangle';w.frequency.setValueAtTime(420,t);w.frequency.exponentialRampToValueAtTime(190,t+.06);e.gain.setValueAtTime(.19,t);e.gain.exponentialRampToValueAtTime(.001,t+.08);w.connect(e);e.connect(ac.destination);w.start(t);w.stop(t+.09)}catch(x){}}
function start(b){if(cur===b)return;if(cur)stop(true);cur=b;var c=getComputedStyle(b).color,t0=performance.now();
b.style.setProperty('--t',c);b.style.setProperty('--s',ring(c));b.style.setProperty('--p','0');b.classList.toggle('b3c',b.offsetWidth<128);b.classList.add('b3l');b.setAttribute('aria-busy','true');
/* kitna bhara: andaza hai, par khatam tabhi hota hai jab kaam sach me khatam ho */
timer=setInterval(function(){b.style.setProperty('--p',(.94*(1-Math.exp(-(performance.now()-t0)/2300))).toFixed(3))},60)}
function stop(force){if(!cur||leaving&&!force)return;var b=cur;cur=null;leaving=false;clearInterval(timer);clearTimeout(safe);b.classList.remove('b3l','b3c','b3d');b.removeAttribute('aria-busy');['--t','--s','--p'].forEach(function(k){b.style.removeProperty(k)})}
function guard(ms,f){clearTimeout(safe);safe=setTimeout(f,ms)}
/* website ka doosra page */
function open(b,u){start(b);
var done=false,ct=window.AbortController?new AbortController():null;
var slow=setTimeout(function(){if(!done)say('Internet slow hai, page aa raha hai...')},8000);
var end=setTimeout(function(){fail('Page nahi khula, internet bahut slow hai. Dobara dabao.')},30000);
function fail(t){if(done)return;done=true;clearTimeout(slow);clearTimeout(end);if(ct)ct.abort();stop(true);say(t)}
fetch(u.pathname+u.search,ct?{signal:ct.signal}:{}).then(function(r){if(r.status>=500)throw 0;return r.text()}).then(function(){if(done)return;done=true;clearTimeout(slow);clearTimeout(end);if(msg)msg.hidden=true;
leaving=true;guard(20000,function(){stop(true)});location.href=u.href}).catch(function(){fail(navigator.onLine===false?'Internet band hai. Chalu karke dobara dabao.':'Page nahi khula. Internet check karke dobara dabao.')})}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest(SEL);if(b&&b!==cur&&!b.disabled&&!e.button&&e.pointerType==='mouse'){snd();b.b3=1}},{capture:true,passive:true});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(SEL);if(!b)return;
if(b===cur){e.preventDefault();e.stopImmediatePropagation();return}
if(b.disabled||b.hasAttribute('disabled'))return;
if(b.b3)b.b3=0;else snd();
b.classList.add('b3d');setTimeout(function(){if(b!==cur)b.classList.remove('b3d')},150);
last=b;lastAt=Date.now();
if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
if(b.tagName!=='A'||!b.getAttribute('href')||b.hasAttribute('download'))return;
var u;try{u=new URL(b.href)}catch(x){return}
var here=u.origin===location.origin;
if(here&&u.pathname===location.pathname&&u.search===location.search&&(u.hash||b.getAttribute('href')==='#'))return;
if(here&&!b.target){e.preventDefault();if(navigator.onLine===false){say('Internet band hai. Chalu karke dobara dabao.');return}open(b,u);return}
if(/^https?:$/.test(u.protocol)&&navigator.onLine===false&&!(window.ccApp&&ccApp(b.href)&&/Android/.test(navigator.userAgent))){e.preventDefault();say('Internet band hai. Chalu karke dobara dabao.');return}
/* bahar ka link: isi tab me khule to page badalne tak, warna app/tab khulne tak */
start(b);guard(!b.target&&/^https?:$/.test(u.protocol)?20000:/^https?:$/.test(u.protocol)?4000:1500,function(){stop(true)})},true);
/* form, login, save: button ka apna kaam shuru = disabled, khatam = wapas chalu */
new MutationObserver(function(L){L.forEach(function(m){var b=m.target;if(!b.matches||!b.matches(SEL)||b.tagName!=='BUTTON')return;
if(b.disabled){if(b===last&&Date.now()-lastAt<1500)start(b)}else if(b===cur)stop()})}).observe(document.documentElement,{attributes:true,attributeFilter:['disabled'],subtree:true});
/* login ke baad dashboard jaise redirect: naya page aane tak wahi button chalta rahe */
addEventListener('beforeunload',function(){if(!last||!last.isConnected||Date.now()-lastAt>60000)return;if(!cur)start(last);if(cur===last){leaving=true;guard(20000,function(){stop(true)})}});
/* app/tab se ya Back se lautne par button taiyaar mile */
document.addEventListener('visibilitychange',function(){if(document.hidden){if(cur&&!leaving&&cur.tagName==='A')stop(true)}else if(leaving)stop(true)});
addEventListener('pageshow',function(e){if(e.persisted)stop(true)});
addEventListener('offline',function(){if(cur)say('Internet band ho gaya hai.')});
})();
