/* CodeCrafix live wiring: login state, reviews, contact form, tutorials, blog (Supabase) */
(function(){
var CFG=window.CODECRAFIX_CONFIG||{},SB=CFG.supabase||{},REST=(SB.url||'').replace(/\/$/,'')+'/rest/v1',H={apikey:SB.anonKey,Authorization:'Bearer '+SB.anonKey};
var $=function(s){return document.querySelector(s)};
function get(p){return fetch(REST+p,{headers:H}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function post(t,row){return fetch(REST+'/'+t,{method:'POST',headers:Object.assign({'Content-Type':'application/json',Prefer:'return=minimal'},H),body:JSON.stringify(row)}).then(function(r){if(!r.ok)throw new Error(r.status)})}
var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/* header: login hai to naam aur dashboard */
var lb=$('header.top a[href="/login"],header.top a.cc-in');
function paint(){if(!lb||!window.CF_AUTH)return;var u=CF_AUTH.user();if(u){lb.href='/dashboard';lb.className='btn l cc-in';lb.textContent=CF_AUTH.displayName(u).split(' ')[0];lb.title='My dashboard'}else{lb.href='/login';lb.className='btn l';lb.textContent='Login';lb.removeAttribute('title')}}
paint();if(window.CF_AUTH){CF_AUTH.ensure().then(paint);addEventListener('pageshow',paint)}
/* reviews: admin panel me approve hote hi yahan aate hain */
var IC={'com.zeltharim.oqvenari.juxdorel':['farm','Fast Farm'],'com.sayan.exammitro':['exam','Exam Mitro'],'com.spardhapath.mpsc':['spardha','MPSC SPARDHAPATH'],'com.samedaydone.app':['sdd','SAMEDAYDONE'],'com.aistudio.smartcalc.wzqvxy':['calc','Smart Scan Calculator'],'com.maintix.app':['homaclo','Homaclo Tank & Solar'],'com.patrakarsathi.app':['patrakar','PatrakarSathi'],'twisttv.com':['twist','TWIST TV'],'com.dilse.videochat':['dilse','Dil Se']};
function pid(u){var m=/^https:\/\/play\.google\.com\/store\/apps\/details\?id=([A-Za-z0-9._]+)/.exec(String(u||'').trim());return m?m[1]:''}
function day(d){return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).replace('Sept','Sep')}
if(window.showReviews)get('/reviews?select=name,role,rating,message,app_link,created_at&status=eq.approved&order=created_at.desc&limit=200').then(function(L){if(L&&L.length)showReviews(L.map(function(r){var p=pid(r.app_link),k=IC[p];return{n:r.name,r:r.role||'Customer',s:r.rating,q:String(r.message||'').replace(/\s+/g,' ').trim(),d:day(r.created_at),u:p?'https://play.google.com/store/apps/details?id='+p:'',a:k?k[1]:p?'App':'',i:k?'/assets/v5/icon-'+k[0]+'.webp':''}}))}).catch(function(){});
/* review form */
window.ccReview=function(f,m,rate){var v=function(i){return f.querySelector('#r'+i).value.trim()},b=f.querySelector('.btn'),say=function(t,e){m.classList.toggle('er',!!e);m.textContent=t},p=pid(v(4));
if(v(1).length<2)return say('Apna poora naam likho.',1);if(!p)return say('Apne app ka poora Google Play link dalo (play.google.com/store/apps/details?id=...).',1);if(v(5).length<10||v(5).length>1500)return say('Review 10 se 1500 akshar ka likho.',1);
b.disabled=true;say('Bhej rahe hain...');post('reviews',{name:v(1).slice(0,80),email:v(2),role:v(3).slice(0,80),rating:rate,message:v(5),app_link:'https://play.google.com/store/apps/details?id='+p,status:'pending'}).then(function(){f.reset();f.querySelectorAll('fieldset button').forEach(function(x){x.classList.remove('on')});var rn=$('#rn');if(rn)rn.textContent='';say('Thank you! Your review is saved as pending and will appear once our team approves it.')}).catch(function(){say('Review nahi ja paya. Internet check karke dobara try karo.',1)}).then(function(){b.disabled=false})};
/* contact form: admin panel > Messages */
window.ccContact=function(f,m,a,row){var b=f.querySelector('.btn.g'),say=function(t,e){m.hidden=false;m.classList.toggle('er',!!e);m.textContent=t};
if(f.website&&f.website.value){f.reset();return say('Thank you! We have received your message.')}
if(row.name.length<2)return say('Apna naam likho.',1);if(!EMAIL.test(row.email))return say('Sahi email likho.',1);if(row.message.length<10)return say('Message kam se kam 10 akshar ka likho.',1);
b.disabled=true;b.textContent='Sending...';post('contact_messages',row).then(function(){f.reset();$('#cc').textContent='0';a.hidden=true;say('Thank you, '+row.name.split(' ')[0]+'! Your message is sent. We will reply to '+row.email+' within 24 hours.')}).catch(function(){say('Message nahi ja paya. Dobara try karo, ya neeche ke button se WhatsApp par bhej do.',1);a.hidden=false}).then(function(){b.disabled=false;b.textContent='Send message'})};
/* tutorials aur blog */
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
var vl=$('#v5-vid');if(vl)get('/tutorials?select=title,description,youtube_url,video_id&is_published=eq.true&order=sort_order.desc,created_at.desc').then(function(L){if(!L||!L.length)return;vl.replaceChildren.apply(vl,L.map(function(t){var c=el('article','card'),i=el('div','im'),g=el('img'),b=el('div','bx'),a=el('a','btn g','YouTube par dekho');g.src='https://i.ytimg.com/vi/'+encodeURIComponent(t.video_id)+'/hqdefault.jpg';g.alt='';g.loading='lazy';i.append(g);a.href='https://youtu.be/'+encodeURIComponent(t.video_id);a.target='_blank';a.rel='noopener';b.append(el('h3','',t.title),el('p','',t.description||''),a);c.append(i,b);return c}))}).catch(function(){});
var MON=['Jan','Feb','Mar','Apr','May','June','July','Aug','Sept','Oct','Nov','Dec'];
var bl=$('#v5-blog');if(bl)get('/blog_posts?select=title,tag,description,url,published_on&is_published=eq.true&order=published_on.desc,created_at.desc').then(function(L){if(!L||!L.length)return;bl.replaceChildren.apply(bl,L.map(function(t){var c=el('article','card'),p=t.published_on.split('-'),k=el('div','blt');k.append(el('b','',t.tag),el('span','',+p[2]+' '+MON[p[1]-1]+' '+p[0]));c.append(k,el('h3','',t.title),el('p','',t.description||''));if(/^https?:\/\//i.test(t.url||'')){var a=el('a','btn w2','Poora padho');a.href=t.url;a.target='_blank';a.rel='noopener';c.append(a)}return c}))}).catch(function(){});
})();

/* Phone par social link seedha app me khulta hai; app na ho to website */
(function(){var ph=Math.min(screen.width,screen.height)<=600&&navigator.maxTouchPoints>0,ua=navigator.userAgent,ok=ph&&/Android|X11; Linux/.test(ua)&&/Chrome\//.test(ua)&&!/; wv\)/.test(ua);
function toApp(h){var u;try{u=new URL(h)}catch(e){return''}var d=u.hostname.replace(/^(www|m)\./,''),end=';S.browser_fallback_url='+encodeURIComponent(h)+';end';
if(d==='instagram.com')return'intent://www.instagram.com'+u.pathname+'#Intent;scheme=https;package=com.instagram.android'+end;
if(d==='youtube.com'||d==='youtu.be')return'intent://'+(d==='youtu.be'?d:'www.youtube.com')+u.pathname+u.search+'#Intent;scheme=https;package=com.google.android.youtube'+end;
if(d==='wa.me')return'intent://send/?phone='+u.pathname.replace(/\D/g,'')+(u.search?'&'+u.search.slice(1):'')+'#Intent;scheme=whatsapp'+end;return''}
window.ccApp=toApp;
document.addEventListener('click',function(e){if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
if(ok){var t=toApp(a.href);if(t){e.preventDefault();location.href=t;return}}
if(a.origin===location.origin&&a.pathname!==location.pathname&&!a.target&&!a.hasAttribute('download')){var b=document.getElementById('pgb')||document.body.appendChild(Object.assign(document.createElement('i'),{id:'pgb'}));b.className='';b.offsetWidth;b.className='on'}});
addEventListener('pageshow',function(){var b=document.getElementById('pgb');if(b)b.className=''});
/* agla page pehle se mangwa lo: ungli rakhte hi, aur menu wale page khaali samay me */
var done={},c=navigator.connection||{};function pre(a){if(!a||a.origin!==location.origin||a.pathname===location.pathname||done[a.pathname]||/dashboard|admin/.test(a.pathname))return;done[a.pathname]=1;var l=document.createElement('link');l.rel='prefetch';l.href=a.pathname;document.head.append(l)}
document.addEventListener('touchstart',function(e){pre(e.target.closest&&e.target.closest('a[href]'))},{passive:true});document.addEventListener('mouseover',function(e){pre(e.target.closest&&e.target.closest('a[href]'))},{passive:true});
if(!c.saveData&&!ph)addEventListener('load',function(){setTimeout(function(){document.querySelectorAll('#nav a').forEach(pre)},2500)})})();
