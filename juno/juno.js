
const lessMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('anim-stopped');
// words that light up are each in their own span; a screen reader gets the whole sentence in one piece instead
const oneVoice=p=>{const t=p.textContent.trim(),a=document.createElement('span'),b=document.createElement('span');a.className='vh';a.textContent=t;b.setAttribute('aria-hidden','true');b.append(...p.childNodes);p.append(a,b);p.said=t};
const NOVOICE='No reading voice was found on this device, so the words light up by themselves.';
const wordTime=t=>260+48*t.length+(/[.!?…]/.test(t)?420:/,/.test(t)?180:0);
function pickVoice(){const v=speechSynthesis.getVoices();const own=v.filter(a=>a.localService),gb=a=>/^en.GB/.test(a.lang),en=a=>/^en/.test(a.lang);return own.find(gb)||own.find(en)||(v.length?null:undefined)}
{const $=i=>document.getElementById(i),pages=[...document.querySelectorAll('.spread')];
let i=0,w=0,on=false,ended=false,read=false,tok=0,timer=0,noVoice=!('speechSynthesis' in window);
const st=[],tx=[],W=[];
// browsers from before 2021 don't know aspect-ratio: give each scene its height another way
if(!CSS.supports('aspect-ratio','1'))for(const s of document.querySelectorAll('.stage')){const m=/aspect-ratio:\s*([\d.]+)/.exec(s.getAttribute('style')||'');if(m)s.insertAdjacentHTML('afterbegin','<i style="display:block;padding-top:'+100/m[1]+'%"></i>')}
// a copy whose pictures are fetched only when its page is on show or next
const later=e=>{const t=document.createElement('template');t.innerHTML=e.outerHTML.replace(/ src=/g,' data-src=');return document.adoptNode(t.content.firstElementChild)},fetchPics=s=>s?.querySelectorAll('img[data-src]').forEach(m=>{m.loading='eager';m.src=m.dataset.src;m.removeAttribute('data-src')});
// each page: a copy of the picture and of the words, with every word in its own span
for(const p of pages){const s=later(p.querySelector('.stage')),t=p.querySelector('.words').cloneNode(true),ws=[];
 [...t.querySelectorAll('p')].forEach((q,k)=>{const wk=document.createTreeWalker(q,4),ns=[];while(wk.nextNode())ns.push(wk.currentNode);
  for(const n of ns){const f=document.createDocumentFragment();for(const b of n.data.split(/(\s+)/)){if(!b.trim()){f.append(b);continue}const e=document.createElement('span');e.className='w';e.textContent=b;f.append(e);ws.push({e,k,t:b})}n.replaceWith(f)}oneVoice(q)});
 $('scr').append(s);$('txt').append(t);st.push(s);tx.push(t);W.push(ws);$('bar').append(document.createElement('i'))}
const msg=t=>$('say').textContent=t;
const mark=n=>{W[i].forEach((o,k)=>o.e.classList.toggle('on',k===n));if(n>=0){w=n;for(const c of (st[i].dataset.cue||'').split(' ').filter(Boolean)){const[a,b]=c.split(':');if(n>=+a)st[i].classList.add(b)}}};
function ui(){$('pl').textContent=on?'Pause':ended?'Play again':'Play';$('pi').setAttribute('d',on?'M5 3h5v18H5zM14 3h5v18h-5z':'M6 3v18l15-9z');$('back').disabled=i===0;$('next').disabled=i===pages.length-1;$('read').setAttribute('aria-pressed',read);
 [...$('bar').children].forEach((b,k)=>b.classList.toggle('did',k<=i))}
function show(n){mark(-1);fetchPics(st[n]);fetchPics(st[n+1]);st.forEach((s,k)=>{s.classList.toggle('now',k===n);s.classList.remove('run','hold','c1','c2')});tx.forEach((s,k)=>s.classList.toggle('now',k===n));i=n;w=0}
function halt(){tok++;clearTimeout(timer);if('speechSynthesis' in window)speechSynthesis.cancel()}
function done(){const k=++tok;mark(-1);timer=setTimeout(()=>{if(k!==tok)return;if(i<pages.length-1){show(i+1);ui();go()}else{on=false;ended=true;ui();msg('The end.');document.dispatchEvent(new Event('storyend'))}},1500)}
function silent(n){const k=++tok;const step=n=>{if(k!==tok)return;if(n>=W[i].length)return done();mark(n);timer=setTimeout(()=>step(n+1),wordTime(W[i][n].t)+(W[i][n+1]&&W[i][n+1].k!==W[i][n].k?300:0))};step(n)}
// reads one paragraph at a time; the voice says which word it is on, and where it doesn't, the words keep a steady pace
function speak(n){const ws=W[i];if(n>=ws.length)return done();const k=++tok;let m=n;while(m<ws.length&&ws[m].k===ws[n].k)m++;
 let s='';const at=[];for(let q=n;q<m;q++){at.push(s.length);const t=ws[q].t;s+=(/^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(t)?t.toLowerCase():t)+' '}
 const u=new SpeechSynthesisUtterance(s);u.lang='en-GB';u.rate=.86;u.pitch=1.05;const v=pickVoice();if(v)u.voice=v;let heard=false,real=false,t0=performance.now();
 const guess=q=>{if(k!==tok||real||q>=m)return;mark(q);timer=setTimeout(()=>guess(q+1),wordTime(ws[q].t)*.85)};
 const fail=()=>{if(k!==tok)return;noVoice=true;read=false;ui();msg(NOVOICE);silent(n)};
 u.onstart=()=>{if(k!==tok)return;heard=true;t0=performance.now();mark(n);timer=setTimeout(()=>guess(n+1),700)};
 u.onboundary=e=>{if(k!==tok||e.name==='sentence')return;if(!real){real=true;clearTimeout(timer)}let q=0;while(q+1<at.length&&at[q+1]<=e.charIndex)q++;mark(n+q)};
 // a voice that 'finishes' at once made no sound: carry on without it, so that the pages don't race
 u.onend=()=>{if(k!==tok)return;clearTimeout(timer);if(performance.now()-t0<(m-n)*90)fail();else speak(m)};
 u.onerror=e=>{if(!/interrupted|canceled/.test(e.error))fail()};
 if(v===null)return fail();window.keepVoice=u;speechSynthesis.speak(u);setTimeout(()=>{if(k===tok&&!heard){fail();speechSynthesis.cancel()}},3500)}
function go(){document.dispatchEvent(new Event('hushbook'));on=true;ended=false;st[i].classList.remove('hold');st[i].classList.add('run');ui();if(!noVoice||!$('say').textContent)msg(matchMedia('(prefers-reduced-motion:reduce)').matches?'This device asks for less motion, so the pictures stay still.':'');if(read&&!noVoice)speak(w);else silent(w)}
function pause(){halt();on=false;st[i].classList.add('hold');ui()}
$('play').onclick=()=>{if(on)return pause();if(ended)show(0);go()};
const turn=d=>{const n=i+d;if(n<0||n>=pages.length)return;const was=on;halt();on=false;ended=false;show(n);msg('');ui();if(was)go()};
$('next').onclick=()=>turn(1);$('back').onclick=()=>turn(-1);
$('read').onclick=()=>{if(noVoice)return msg(NOVOICE);read=!read;halt();if(ended)show(0);if(read||on)go();else ui()};
$('player').addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){turn(d);e.preventDefault()}});
document.addEventListener('hushstory',()=>{if(on)pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)pause()});addEventListener('pagehide',halt);
if(!noVoice)speechSynthesis.getVoices();show(0);ui()}
// the comic's pictures wait until the reader is getting near them
{const pics=e=>e.querySelectorAll('image[data-href]').forEach(m=>{m.setAttribute('href',m.dataset.href);m.removeAttribute('data-href')});if(!('IntersectionObserver' in window))pics(document);else{const far=[...document.querySelectorAll('.cpage')],io=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){e.target.classList.remove('far');pics(e.target);io.unobserve(e.target)}},{rootMargin:'900px'});for(const c of far){c.classList.add('far');io.observe(c)}}}
/* ---- the picture book with pages that turn. Two facing pages when there is room, one page when there isn't.
   A page is folded over along a line: the front is cut at the line, the back is mirrored across it, so it bends like paper.
   The cover is stiff and swings. With less motion asked for, the page just changes. */
{const B=document.querySelector('.book');if(B){
const K=B.querySelector('.bk'),q=s=>B.querySelector(s),all=[...K.querySelectorAll('.side')],[cov,endp]=all,fin=all[all.length-1],pg=all.slice(2,-1),N=pg.length;
const us=q('.us'),fw=q('.fw'),flap=fw.lastElementChild,dark=fw.firstElementChild,fs=q('.fs'),bl=q('.bl'),br=q('.br'),bBack=q('[data-b=back]'),bNext=q('[data-b=next]'),bRead=q('[data-b=read]'),lab=q('.lab'),live=q('.live'),note=q('.note');
let wide=false,s=0,w=0,h=0,raf=0,moving=null,drag=null,hint=0,read=false,tok=0,timer=0,noVoice=!('speechSynthesis' in window);
const last=()=>wide?(N+2)/2:N+1;
// what lies on the left and on the right when s leaves have been turned
const sides=n=>wide?[n===0?null:n===1?endp:pg[2*n-3],n===0?cov:n===last()?fin:pg[2*n-2]]:[null,n===0?cov:n>N?fin:pg[n-1]];
const seen=()=>sides(s).filter(x=>x&&x!==endp);
const css=(e,o)=>Object.assign(e.style,o);
function clear(){for(const e of all)css(e,{visibility:'hidden',zIndex:'',transform:'',clipPath:'',opacity:'',filter:''});for(const e of[us,fw,fs])e.style.display='none'}
const show=(e,z)=>{if(e)css(e,{visibility:'visible',zIndex:z})};
const mid=p=>{K.style.translate=wide?(-w/2*(1-p))+'px 0':''};
function rest(){clear();K.classList.remove('go');const[a,b]=sides(s);show(a,1);show(b,1);mid(s?1:0);bl.style.visibility=wide&&s?'visible':'hidden';br.style.visibility=s?'visible':'hidden'}
// the part of a polygon on one side of the fold
function cut(P,nx,ny,k,out){const f=a=>(a[0]*nx+a[1]*ny-k)*(out?1:-1),R=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=f(a),v=f(b);if(u>=0)R.push(a);if(u*v<0){const t=u/(u-v);R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return R}
const poly=(P,dx=0,dy=0)=>P.length>2?'polygon('+P.map(a=>(a[0]+dx).toFixed(1)+'px '+(a[1]+dy).toFixed(1)+'px').join(',')+')':'polygon(0 0,0 0,0 0)';
// leaf k, turned by p: 0 lies on the right, 1 lies on the left
function draw(k,p){clear();K.classList.add('go');const[la,ra]=sides(k),[lb,rb]=sides(k+1);show(la,1);show(rb,1);
 bl.style.visibility=wide&&k?'visible':'hidden';br.style.visibility='visible';mid(k?1:p);
 if(p<.002){show(ra,3);return}
 if(k===0){const e=p<.5?ra:lb;if(e){show(e,3);e.style.transform=`perspective(${w*4}px) rotateY(${p<.5?-180*p:180-180*p}deg)`;e.style.filter=`brightness(${1-.35*Math.sin(Math.PI*p)})`}us.style.display='none';return}
 const a=Math.PI*Math.min(p,.998),D=[w*Math.cos(a),h-Math.min(w*.42,h*.26)*Math.sin(a)],dx=w-D[0],dy=h-D[1],L=Math.hypot(dx,dy),nx=dx/L,ny=dy/L,mx=(w+D[0])/2,my=(h+D[1])/2,c=mx*nx+my*ny,page=[[0,0],[w,0],[w,h],[0,h]];
 const on=cut(page,nx,ny,c,false),off=cut(page,nx,ny,c,true),over=off.map(([x,y])=>{const d=2*(x*nx+y*ny-c);return[x-d*nx,y-d*ny]});
 show(ra,3);ra.style.clipPath=poly(on);
 const m=h*.4,sx=wide?w:0,W=2*w+2*m,H=h+2*m,fade=wide?1:Math.max(0,Math.min(1,(1-p)/.35));
 for(const e of[us,flap,dark,fs])css(e,{left:sx-w-m+'px',top:-m+'px',width:W+'px',height:H+'px'});
 fw.style.display='block';fw.style.opacity=fade;flap.style.clipPath=poly(over,w+m,m);dark.style.clipPath=poly(over,w+m-5,m+4);
 if(lb){show(lb,6);css(lb,{transform:`matrix(${2*nx*nx-1},${2*nx*ny},${-2*nx*ny},${1-2*ny*ny},${2*c*nx},${2*c*ny})`,clipPath:poly(off.map(([x,y])=>[w-x,y]))})}
 // light and shade along the fold
 const e=Math.min(1,L/w),grad=(ux,uy,st)=>{const t=Math.atan2(ux,-uy),len=Math.abs(W*Math.sin(t))+Math.abs(H*Math.cos(t)),o=(mx+w+m-W/2)*ux+(my+m-H/2)*uy+len/2;return`linear-gradient(${t}rad,${st.map(([col,at])=>col+' '+(o+at*w*e).toFixed(1)+'px').join(',')})`};
 css(us,{display:'block',opacity:1,clipPath:poly(off,w+m,m),background:grad(nx,ny,[['#2a1900aa',0],['#2a190044',.07],['#2a190000',.26]])});
 css(fs,{display:'block',opacity:fade,clipPath:poly(over,w+m,m),background:grad(-nx,-ny,[['#4a320066',0],['#4a320018',.035],['#ffffff66',.085],['#4a32001c',.2],['#4a320000',.42]])})}
// ---------------------------------------------------------------- turning
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
function glide(k,from,to,ms,then){cancelAnimationFrame(raf);const t0=performance.now();moving={k,to,then};const f=t=>{const u=Math.min(1,Math.max(0,(t-t0)/ms)),p=from+(to-from)*ease(u);if(u<1){draw(k,p);raf=requestAnimationFrame(f)}else{moving=null;then()}};draw(k,from);raf=requestAnimationFrame(f)}
function finish(){if(moving){cancelAnimationFrame(raf);const t=moving.then;moving=null;t()}}
function settle(n,quiet){s=n;B.querySelector('.bkbox').scrollTop=0;rest();ui();if(!quiet)tell();ready();if(read)start()}
function turn(d,from){finish();const n=s+d;if(n<0||n>last())return;hint=0;halt();const k=Math.min(s,n),a=from??(d>0?0:1),b=d>0?1:0;
 if(lessMotion())return settle(n);glide(k,a,b,(B.pace||1)*(k?850:950)*Math.max(.3,Math.abs(b-a)),()=>settle(n))}
function go(n){finish();halt();hint=0;const had=B.contains(document.activeElement)&&document.activeElement.closest('.side');settle(n);if(had)B.focus({preventScroll:true})}
function ready(){for(const n of[s,s+1,s-1])if(n>=0&&n<=last())for(const e of sides(n))if(e){e.classList.add('near');e.querySelectorAll('img').forEach(m=>m.loading='eager')}}
function ui(){bBack.disabled=s===0;bNext.disabled=s===last();if(document.activeElement===document.body&&B.had)B.focus({preventScroll:true});bRead.setAttribute('aria-pressed',read);
 const v=seen().map(e=>pg.indexOf(e)+1).filter(Boolean);lab.textContent=s===0?'':s===last()&&!v.length?'The end':v.length?v.join('–')+' of '+N:''}
// a screen reader hears the page number and the words, never the effect
const words=e=>[...e.querySelectorAll('.words p,.say1')].map(p=>p.said||p.textContent.trim()).join(' ');
function tell(){clearTimeout(live.t);live.textContent=seen().map(e=>{const n=pg.indexOf(e)+1;return(n?`${n} of ${N}. `:'')+(read?'':words(e))}).join(' ').trim();live.t=setTimeout(()=>live.textContent='',1500)}
// ---------------------------------------------------------------- fingers, mouse and keys
const at=e=>{const r=K.getBoundingClientRect(),x=e.clientX-r.left;if(s===0)return e.target.closest('.side')?1:0;return x>r.width-w*.24?1:x<w*(wide?.24:.2)?-1:0};
K.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,d:0}});
K.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse'&&!moving&&!lessMotion()){const z=s?at(e):0,on=z>0?s<last():z<0?s>0:false,g=on?z:0;K.style.cursor=at(e)&&!e.target.closest('button')?'pointer':'';
   if(g!==hint&&!(g<0&&(!wide||s===1))){const old=hint;hint=g;if(g)glideHint(g,0,1);else if(old)glideHint(old,1,0)}}return}
 if(e.pointerId!==drag.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.d){if(Math.abs(x)<9||Math.abs(x)<Math.abs(y))return;finish();const d=x<0?1:-1,n=s+d;if(n<0||n>last()){drag=null;return}drag.d=d;drag.k=Math.min(s,n);halt();try{K.setPointerCapture(e.pointerId)}catch{}cancelAnimationFrame(raf);moving=null;hint=0}
 const go=Math.max(0,-x*drag.d)*(wide?1.15:1.5),c=drag.d>0?1-go/w:-1+go/w;drag.p=Math.acos(Math.max(-1,Math.min(1,c)))/Math.PI;drag.far=go/w;if(!lessMotion())draw(drag.k,drag.p)});
function glideHint(g,a,b){const k=g>0?s:s-1,P=u=>g>0?.13*u:1-.13*u;cancelAnimationFrame(raf);const t0=performance.now(),me=s;moving=null;const f=t=>{if(s!==me||moving||drag?.d)return;const u=Math.min(1,Math.max(0,(t-t0)/220)),v=a+(b-a)*ease(u);if(v<=.01&&u===1)return rest();draw(k,P(v));if(u<1)raf=requestAnimationFrame(f);else B.hintP=P(v)};raf=requestAnimationFrame(f)}
const up=(e,off)=>{const d=drag;drag=null;if(!d||e.pointerId!==d.id)return;
 if(!d.d){if(off||Math.hypot(e.clientX-d.x,e.clientY-d.y)>9)return;const z=at(e);if(z){B.had=true;const h0=hint===z?B.hintP:undefined;turn(z,h0)}return}
 const quick=(d.far||0)/Math.max(1,e.timeStamp-d.t)*1000>.9;if(!off&&((d.far||0)>.38||quick&&d.far>.06))turn(d.d,lessMotion()?undefined:d.p);
 else{const back=()=>{rest();if(read)start()};lessMotion()?back():glide(d.k,d.p,d.d>0?0:1,260,back)}};
K.addEventListener('pointerup',e=>up(e,false));K.addEventListener('pointercancel',e=>up(e,true));
K.addEventListener('pointerleave',()=>{if(hint&&!drag&&!moving){const o=hint;hint=0;glideHint(o,1,0)}});
K.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d||e.altKey||e.ctrlKey||e.metaKey||!B.offsetParent)return;const a=document.activeElement,r=B.getBoundingClientRect(),near=r.top<innerHeight*.5&&r.bottom>innerHeight*.5;if(B.contains(a)||a===document.body&&near){e.preventDefault();turn(d)}});
B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;B.had=true;if(b===bBack)turn(-1);if(b===bNext)turn(1);if('again' in b.dataset)go(0);if(b===bRead){read=!read;if(read)start();else halt();ui()}});
// ---------------------------------------------------------------- reading aloud: only what is on show, and never past the page
let W=[];const mark=n=>W.forEach((o,k)=>o.e.classList.toggle('on',k===n));
function halt(){tok++;clearTimeout(timer);mark(-1);if('speechSynthesis' in window)speechSynthesis.cancel()}
function split(e){if(e.ws)return e.ws;const ws=[];[...e.querySelectorAll('.words p,.say1')].forEach(p=>{const wk=document.createTreeWalker(p,4),ns=[];while(wk.nextNode())ns.push(wk.currentNode);for(const n of ns){const f=document.createDocumentFragment();for(const b of n.data.split(/(\s+)/)){if(!b.trim()){f.append(b);continue}const x=document.createElement('span');x.className='w';x.textContent=b;f.append(x);ws.push({e:x,p,t:b})}n.replaceWith(f)}oneVoice(p)});return e.ws=ws}
function start(){halt();document.dispatchEvent(new Event('hushstory'));W=seen().flatMap(split);note.textContent=noVoice?NOVOICE:'';noVoice?pace(0):speak(0)}
function pace(n){const k=++tok,f=n=>{if(k!==tok)return;mark(n<W.length?n:-1);if(n<W.length)timer=setTimeout(()=>f(n+1),wordTime(W[n].t))};f(n)}
function speak(n){if(n>=W.length)return mark(-1);const k=++tok;let m=n;while(m<W.length&&W[m].p===W[n].p)m++;let t='';const pos=[];for(let i=n;i<m;i++){pos.push(t.length);const x=W[i].t;t+=(/^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(x)?x.toLowerCase():x)+' '}
 const u=new SpeechSynthesisUtterance(t),v=pickVoice();u.lang='en-GB';u.rate=.86;u.pitch=1.05;if(v)u.voice=v;let heard=false,real=false,t0=performance.now();
 const guess=i=>{if(k!==tok||real||i>=m)return;mark(i);timer=setTimeout(()=>guess(i+1),wordTime(W[i].t)*.85)},fail=()=>{if(k!==tok)return;noVoice=true;note.textContent=NOVOICE;pace(n)};
 u.onstart=()=>{if(k!==tok)return;heard=true;t0=performance.now();mark(n);timer=setTimeout(()=>guess(n+1),700)};
 u.onboundary=e=>{if(k!==tok||e.name==='sentence')return;if(!real){real=true;clearTimeout(timer)}let i=0;while(i+1<pos.length&&pos[i+1]<=e.charIndex)i++;mark(n+i)};
 u.onend=()=>{if(k!==tok)return;clearTimeout(timer);if(performance.now()-t0<(m-n)*90)fail();else speak(m)};u.onerror=e=>{if(!/interrupted|canceled/.test(e.error))fail()};
 if(v===null)return fail();window.keepBook=u;speechSynthesis.speak(u);setTimeout(()=>{if(k===tok&&!heard){fail();speechSynthesis.cancel()}},3500)}
const quiet=()=>{if(read){read=false;halt();ui()}};
document.addEventListener('hushbook',quiet);document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});addEventListener('pagehide',quiet);
// ---------------------------------------------------------------- the size of the book
function fit(){if(!B.offsetParent)return;finish();cancelAnimationFrame(raf);hint=0;const box=B.querySelector('.bkbox'),A=box.clientWidth-20,H=B.dataset.fit==='box'?box.clientHeight-24:Math.max(420,innerHeight-190);
 const cur=seen()[0],n0=pg.indexOf(cur)+1,atEnd=s&&s===last(),was=wide,land=H<460&&A>H*1.3;wide=!land&&A>=800;
 K.classList.toggle('wide',wide);K.classList.toggle('land',land);
 let hi=land?Math.min(A,860):wide?Math.min(A/2,600):Math.min(A,620),lo=land?hi:Math.min(hi,wide?430:480),best=0,bh=1e9;
 for(let x=hi;x>=lo-1;x-=14){K.style.setProperty('--w',x+'px');const y=cov.offsetHeight;if(y<=H){best=x;break}if(y<bh-1){bh=y;best=x}}
 K.style.setProperty('--w',best+'px');w=cov.offsetWidth;h=cov.offsetHeight;
 if(was!==wide&&cur)s=n0?(wide?Math.floor(n0/2)+1:n0):atEnd?last():0;
 rest();ui();ready();if(was!==wide&&read)start()}
B.fit=fit;Object.defineProperty(B,'busy',{get:()=>!!moving});B.reset=()=>{read=false;halt();s=0;fit()};
let rz=0;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(fit,60)}).observe(B.querySelector('.bkbox'));if(document.fonts)document.fonts.ready.then(fit);fit();rest();ui()}}
