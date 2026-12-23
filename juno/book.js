// The picture book with pages that turn, for the home page. juno-open.js fetches it when the book is opened.
(function(){const lessMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('anim-stopped');
// words that light up are each in their own span; a screen reader gets the whole sentence in one piece instead
const oneVoice=p=>{const t=p.textContent.trim(),a=document.createElement('span'),b=document.createElement('span');a.className='vh';a.textContent=t;b.setAttribute('aria-hidden','true');b.append(...p.childNodes);p.append(a,b);p.said=t};
const NOVOICE='No reading voice was found on this device, so the words light up by themselves.';
const wordTime=t=>260+48*t.length+(/[.!?…]/.test(t)?420:/,/.test(t)?180:0);
function pickVoice(){const v=speechSynthesis.getVoices();const own=v.filter(a=>a.localService),gb=a=>/^en.GB/.test(a.lang),en=a=>/^en/.test(a.lang);return own.find(gb)||own.find(en)||(v.length?null:undefined)}
/* ---- the picture book with pages that turn. Two facing pages when there is room, one page when there isn't.
   A page is folded over along a line: the front is cut at the line, the back is mirrored across it, so it bends like paper.
   The cover is stiff and swings. With less motion asked for, the page just changes. */
{const B=document.querySelector('.book');if(B){
const K=B.querySelector('.bk'),q=s=>B.querySelector(s),[cov,endp]=K.querySelectorAll('.side'),fin=K.querySelector('.lastp');
const SPEAK=bReadPath();function bReadPath(){return B.querySelector('[data-b=read] path').getAttribute('d')}
let all=[...K.querySelectorAll('.side')],pg=all.slice(2,-1),N=pg.length;
const us=q('.us'),fw=q('.fw'),flap=fw.lastElementChild,dark=fw.firstElementChild,fs=q('.fs'),bl=q('.bl'),br=q('.br'),bBack=q('[data-b=back]'),bNext=q('[data-b=next]'),bRead=q('[data-b=read]'),lab=q('.lab'),live=q('.live'),note=q('.note');
let wide=false,s=0,w=0,h=0,raf=0,moving=null,drag=null,hint=0,read=false,tok=0,timer=0,noVoice=!('speechSynthesis' in window);
const last=()=>wide?Math.floor(N/2)+1:N+1;
// what lies on the left and on the right when s leaves have been turned
const sides=n=>wide?[n===0?null:n===1?endp:pg[2*n-3],n===0?cov:n===last()?fin:pg[2*n-2]]:[null,n===0?cov:n>N?fin:pg[n-1]];
const seen=()=>sides(s).filter(x=>x&&x!==endp);
const css=(e,o)=>Object.assign(e.style,o);
function clear(){for(const e of all)css(e,{visibility:'hidden',zIndex:'',transform:'',clipPath:'',opacity:'',filter:''});for(const e of[us,fw,fs])e.style.display='none'}
const show=(e,z)=>{if(e)css(e,{visibility:'visible',zIndex:z})};
const mid=p=>{K.style.translate=wide?(-w/2*(1-p))+'px 0':''};
function rest(){clear();K.classList.remove('go');const[a,b]=sides(s);show(a,1);show(b,1);mid(s?1:0);bl.style.visibility=wide&&s?'visible':'hidden';br.style.visibility=s?'visible':'hidden';more()}
// only when the reader has asked for very large words: they may scroll inside a page, and an arrow shows that there are more
const bx=B.querySelector('.bkbox'),down=document.createElement('i');down.className='jb-more';down.setAttribute('aria-hidden','true');down.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 8l7 8 7-8" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';B.append(down);
const longs=()=>seen().filter(e=>e.matches('.long')).map(e=>e.querySelector('.words,.ct'));
function more(){down.classList.toggle('on',longs().some(t=>t.scrollHeight-t.clientHeight-t.scrollTop>6))}
bx.addEventListener('scroll',more,{passive:true,capture:true});down.addEventListener('click',()=>longs().forEach(t=>t.scrollBy({top:t.clientHeight*.7,behavior:lessMotion()?'auto':'smooth'})));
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
// where the reader is in the story: kept when the device is turned, whatever the page numbers become
let place=null;const here=()=>{const e=seen()[0];place=e&&e.story!=null?{at:e.story,part:e.from}:null};
function settle(n,quiet){s=n;here();for(const t of K.querySelectorAll('.long .words,.long .ct'))t.scrollTop=0;rest();ui();if(!quiet)tell();ready();if(read)start()}
function turn(d,from){finish();const n=s+d;if(n<0||n>last())return;hint=0;halt();const k=Math.min(s,n),a=from??(d>0?0:1),b=d>0?1:0;
 if(lessMotion())return settle(n);glide(k,a,b,(B.pace||1)*(k?850:950)*Math.max(.3,Math.abs(b-a)),()=>settle(n))}
function go(n){finish();halt();hint=0;const had=B.contains(document.activeElement)&&document.activeElement.closest('.side');settle(n);if(had)B.focus({preventScroll:true})}
function ready(){for(const n of[s,s+1,s-1])if(n>=0&&n<=last())for(const e of sides(n))if(e){e.classList.add('near');e.querySelectorAll('img').forEach(m=>m.loading='eager')}}
function ui(){bBack.disabled=s===0;bNext.disabled=s===last();if(document.activeElement===document.body&&B.had)B.focus({preventScroll:true});bRead.setAttribute('aria-pressed',read);bRead.querySelector('path').setAttribute('d',read?'M5 5h14v14H5z':SPEAK);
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
// Every page fits the space there is, so nothing has to be scrolled. The words come first: they get a size a young child can read.
// The picture has what is left, and is framed again so that everyone in it can still be seen. On a small screen a long page becomes two.
const SRC=pg.map(e=>e.cloneNode(true)),AR=1.5,SMALL=18;let key='',cutKey='';
const num=(e,k)=>parseFloat(new RegExp('(?:^|;)\\s*'+k+':\\s*(-?[\\d.]+)%').exec(e.getAttribute('style')||'')?.[1]??0);
const near1=e=>e.querySelector('img')?.getAttribute('src').replace(/.*\/|\.webp/g,'');
// who is in each picture. When a page is in two parts, the second part moves in closer on whoever it is about, so that turning the page shows something new.
// only: everyone else steps out. focus: the picture is centred on these. All of it is art that was already in the picture.
const CAST={0:p=>p.from&&{focus:['moss-shy','hero-wonder']},1:()=>({out:['blue']}),2:p=>p.from&&{only:['hero-wonder','queenie-bend']},3:p=>p.from&&{only:['hero-back','moss-hide']},5:p=>p.from&&{only:['hero-brave']},6:p=>p.from&&{focus:['hero-cross','crumb-cross']},7:p=>p.from&&{only:['hero-sad']},8:p=>({only:!p.from&&p.to<p.count?['hero-back']:['moss-sing','hero-back']}),
 11:p=>p.to>3||p.to===p.count?null:p.to===3?{show:['hero-bare'],out:['queen-proud']}:{show:['hero-wonder'],out:['queen-proud','shell','bits']},12:p=>p.from>1?{only:['moss-hide','queen-back']}:{out:['mint'],left:true},13:p=>p.from&&{focus:['queen-kind','moss-smile']}};
// what a picture showed as it was painted (V), and where everyone in it stands (F), as parts of the whole painted scene
function look(e){const c=e.querySelector('.cam'),L=num(c,'left'),T=num(c,'top'),CW=num(c,'width'),CH=num(c,'height'),in1=x=>Math.max(0,Math.min(1,x)),V=[in1(-L/CW),in1(-T/CH),in1((100-L)/CW),in1((100-T)/CH)],cast=CAST[e.story]?.(e)||{};let F=null;
 for(const y of c.querySelectorAll('.ly')){const n=near1(y),x=num(y,'left')/100,b=num(y,'top')/100,w=num(y,'width')/200,h=num(y,'height')/100,ghost=y.querySelector('.ghost');
  if(cast.show?.includes(n)&&ghost)ghost.classList.remove('ghost');else if(ghost)continue;
  if(cast.only&&!cast.only.includes(n)||cast.out?.includes(n)&&!(cast.left&&x>.4)){y.style.display='none';continue}
  if(cast.focus&&!cast.focus.includes(n))continue;
  const a=[Math.max(V[0],x-w),Math.max(V[1],b-h),Math.min(V[2],x+w),Math.min(V[3],b+.015)];if(a[2]-a[0]<w*.6||a[3]-a[1]<h*.3)continue;F=F?[Math.min(F[0],a[0]),Math.min(F[1],a[1]),Math.max(F[2],a[2]),Math.max(F[3],a[3])]:a}
 if(e.story===11&&!cast.show)F=[Math.min(F[0],.3),F[1],Math.max(F[2],.7),F[3]];
 e.look={V,F:F||V,close:!!(cast.only||cast.focus)}}
// the picture in a window at most w by p: as big as it can be with everyone inside it and no empty edges
const SKY={'bg-day':'#b2c0ce','bg-close':'#96bce2','bg-rain':'#0d2b52','bg-stars':'#062249','bg-sunrise':'#819cc3'};
function frame(e,w,p,fill){const full=w-2,tall=p,st=e.querySelector('.stage'),c=st.firstElementChild,{V,F,close}=e.look,fw=F[2]-F[0]+.02,fh=F[3]-F[1]+.03,lo=Math.max(w,p*AR),hi=Math.min(w/fw,p*AR/fh),all=Math.min(w/(V[2]-V[0]),p*AR/(V[3]-V[1]));let z=Math.max(lo,Math.min(hi*(close?.92:1),close?Math.max(all,lo)*1.6:all)),inset=false;if(lo>hi*1.02){inset=true;z=hi;w=Math.min(w,z);p=Math.min(p,z/AR)}else if(lo>hi)z=lo;
 const v=close?F:V,put=(a,b,v0,v1,part)=>{const lo=Math.max(0,b-part),hi=Math.min(1-part,a);return Math.max(0,Math.min(1-part,Math.max(Math.min(lo,hi),Math.min(Math.max(lo,hi),(v0+v1-part)/2))))};
 const x=put(F[0]-.01,F[2]+.01,v[0],v[2],w/z),y=put(F[1]-.02,F[3]+.01,v[1],v[3],p*AR/z),up=fill?tall-p:0,bg=c.querySelector('.bg');
 // a picture that can't reach the top of a tall page: its own sky goes on up
 css(st,{aspectRatio:'auto',width:w+'px',height:p+up+'px',display:'',background:SKY[near1(c)]||''});bg.style.webkitMaskImage=bg.style.maskImage=up>1?'linear-gradient(#0000,#000 16%)':'';
 e.classList.toggle('inset',!fill&&inset&&w<full);c.style.cssText=`left:${-x*z}px;top:${up-y*z/AR}px;width:${z}px;height:${z/AR}px`}
// how tall a picture must be to fill the width
const wants=(e,w,h)=>(h>=400?.97:.72)*w*(e.look.F[3]-e.look.F[1]+.03)/AR;
// the story's pages, some of them in two parts: cuts[i] says where the parts of page i begin
function compose(cuts){const k=JSON.stringify(cuts)+(K.dataset.big>1.3);if(k===cutKey)return;cutKey=k;for(const e of pg)e.remove();pg=[];
 SRC.forEach((src,i)=>(cuts[i]||[0]).forEach((from,j,L)=>{const e=src.cloneNode(true),to=L[j+1]??99;[...e.querySelectorAll('.words p')].forEach((p,k)=>{if(k<from||k>=to)p.remove()});e.story=i;e.from=from;e.count=src.querySelectorAll('.words p').length;e.to=Math.min(to,e.count);look(e);if(!(K.dataset.big>1.3))for(const p of e.querySelectorAll('.words p')){const wk=document.createTreeWalker(p,4);while(wk.nextNode())wk.currentNode.data=wk.currentNode.data.replace(/One square on(?=[.…] HOP)[.…] HOP!|went by\./g,s=>s.replace(/ /g,'\u00a0'))}if(j){const s=e.querySelector('.stage');s.removeAttribute('role');s.removeAttribute('aria-label');s.setAttribute('aria-hidden','true')}K.insertBefore(e,fin);pg.push(e)}));
 N=pg.length;pg.forEach((e,i)=>{e.setAttribute('aria-label',`${i+1} of ${N}`);e.querySelector('small').textContent=i+1;e.classList.toggle('r',i%2===0);e.classList.toggle('l',i%2===1)});all=[cov,endp,...pg,fin];fin.classList.toggle('r',N%2===0);fin.classList.toggle('l',N%2===1)}
look(cov);look(fin);
function fit(){if(!B.offsetParent)return;const big=parseFloat(getComputedStyle(document.documentElement).fontSize)/16||1,edge=parseFloat(getComputedStyle(B).getPropertyValue('--edge'))||9,A=bx.clientWidth-2*edge-4,H=bx.clientHeight-2*edge-4,k=[A,H,big].join();if(k===key||A<80||H<60)return;key=k;
 finish();cancelAnimationFrame(raf);hint=0;const cur=seen()[0],at=place?.at??cur?.story??-1,part=place?.part??cur?.from??0,atEnd=s&&s===last(),had=cutKey,was=wide,base=Math.round(SMALL*big);
 K.dataset.big=big;compose({});const pages=[cov,...pg,fin],body=e=>e.querySelector('.words,.ct');
 const lay=(way,W)=>{wide=way==='wide';K.classList.toggle('wide',wide);K.classList.toggle('land',way==='land');K.style.setProperty('--w',W+'px');K.style.setProperty('--h',H+'px')};
 const tall=f=>{K.style.setProperty('--fs',f+'px');K.classList.add('measure');const o=pages.map(e=>body(e).offsetHeight);K.classList.remove('measure');return o};
 // the largest words that leave each picture a fair part of its page
 const need=way=>way==='land'?0:.42*H,widest=way=>Math.floor(way==='wide'?Math.min(A/2,H*1.05,640):way==='land'?Math.min(A,H*2.4,1180):A<500?A:Math.min(A,H*.86,700)),top=(way,W)=>Math.max(base,Math.min(28*big,(way==='land'?.028:way==='wide'?.043:.062)*W*big));
 const ways=[];if(A>=700&&A>H*1.15)ways.push(['wide',20*big]);if(A>=380&&A>H*1.2)ways.push(['land',base]);if(A>=700&&A>H*1.15)ways.push(['wide',base]);if(A<=H*1.2||A<380)ways.push(['one',base]);
 let way=null,W=0,f=0;const share=x=>K.style.setProperty('--ws',(100-x*100)+'%');for(const e of pages)e.style.removeProperty('--ws');for(const[v,least]of ways){const x=widest(v);lay(v,x);for(let g=Math.round(top(v,x));g>=least&&!way;g--){share(v==='land'&&g<=22*big?.38:.5);if(tall(g).every(y=>H-y>=need(v))){way=v;W=x;f=g}}if(way)break}
 if(!way){// too much to say on so small a page: the smallest words, less picture, and the longest pages in parts
  way=A>=380&&A>H*1.2?'land':'one';W=widest(way);f=base;share(.38);lay(way,W);const o=tall(f),left=way==='land'?0:H<230?0:H>=400&&big<=1.3?.38*H:Math.max(.28*H,88),cuts={};K.classList.add('measure');
  pg.forEach((e,i)=>{const room=H-Math.max(left,way==='one'&&left?Math.min(wants(e,W,H),.5*H):0);if(o[i+1]<=room)return;const P=[...e.querySelectorAll('.words p')].map(p=>p.offsetHeight),gap=f*.5,pad=o[i+1]-P.reduce((a,b)=>a+b,0)-gap*(P.length-1),sum=(a,b)=>P.slice(a,b).reduce((x,y)=>x+y+gap,pad-gap);let best=null;
   for(let n=2;n<=(big>1.3?Math.min(2,P.length):P.length);n++){best=null;const go=(from,left,L,worst)=>{if(best&&worst>=best.worst)return;if(left===1){const m=Math.max(worst,sum(from,P.length));if(!best||m<best.worst)best={worst:m,L};return}for(let to=from+1;to<=P.length-left+1;to++)go(to,left-1,[...L,to],Math.max(worst,sum(from,to)))};go(0,n,[0],0);if(best.worst<=room)break}if(best)cuts[i]=best.L});
  K.classList.remove('measure');compose(cuts)}
 K.style.setProperty('--fs',f+'px');w=W;h=H;
 const list=[cov,...pg,fin],heights=()=>{K.classList.add('measure');const o=list.map(e=>body(e).offsetHeight);K.classList.remove('measure');return o};
 if(way==='land'){// beside the words: each page's picture is as wide as its own words allow
  const cs=[.55,.5,.44,.38],hs=cs.map(q=>{share(q);return heights()});
  list.forEach((e,i)=>{let j=e===cov||e===fin?(H<400?0:1):1;while(j<3&&hs[j][i]>H)j++;e.style.setProperty('--ws',(100-cs[j]*100)+'%');e.classList.toggle('long',hs[j][i]>H+1);frame(e,Math.floor(W*cs[j]),H,true)})}
 else{const o=heights();list.forEach((e,i)=>{const free=H-o[i],least=H<230?0:Math.min(88,.28*H);e.classList.toggle('long',free<least-1);const p=Math.max(free,least);if(p<56)e.querySelector('.stage').style.display='none';else frame(e,W,p)})}
 s=cur===endp||!s?0:atEnd?last():(()=>{let n=0;pg.forEach((e,i)=>{if(e.story<at||e.story===at&&e.from<=part)n=i+1});return n?(wide?Math.floor(n/2)+1:n):s})();
 if(s>last())s=last();rest();ui();ready();if(read&&(was!==wide||had!==cutKey))start()}
B.fit=fit;Object.defineProperty(B,'busy',{get:()=>!!moving});B.reset=()=>{read=false;halt();s=0;place=null;rest();ui()};
let rz=0;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(fit,60)}).observe(B.querySelector('.bkbox'));if(document.fonts)document.fonts.ready.then(()=>{key='';fit()});fit();rest();ui()}}
})();
