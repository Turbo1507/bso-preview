// Автопроверка страницы БСО: node v2-texts/v28/audit.cjs [базовый URL]. Печатает только нарушения.
const p=require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
// ширины для параллельного запуска: ONLY=390,1440
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean).map(Number);
const base=process.argv[2]||'http://localhost:8794/bso-preview/v2-texts/v28/';
(async()=>{const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});let total=0;
for(const path of process.env.LANGS?process.env.LANGS.split(',').map(x=>x+'/'):['','en/'])for(const [w,h] of [[360,640],[390,664],[768,1024],[1024,768],[1101,700],[1280,690],[1366,650],[1440,900],[1920,1080],[2560,1300]]){if(ONLY.length&&!ONLY.includes(w))continue;
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))errs.push(r.status()+' '+r.url().slice(-60))});
await pg.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await pg.setViewport({width:w,height:h,hasTouch:w<900,isMobile:w<900});
await pg.goto(base+path,{waitUntil:'networkidle2',timeout:60000}).catch(e=>errs.push(e.message));
await pg.addStyleTag({content:'.reveal{opacity:1!important;transform:none!important}'});await new Promise(r=>setTimeout(r,500));
const m=await pg.evaluate(()=>{const R=e=>e.getBoundingClientRect(),o=[],vis=e=>e.offsetParent&&R(e).width>0;
const hd=document.querySelector('#header').offsetHeight,av=innerHeight-hd;
const over=document.documentElement.scrollWidth-innerWidth;if(over>0)o.push('вылет '+over);
const secs=[...document.querySelectorAll('body section')];
for(const s of secs){if(s.id=='top'||s.id=='faq'||innerWidth<=900&&['nuanu','observatory','steps-sticky'].includes(s.id))continue;const c=[...s.querySelectorAll('.container,.gal-wrap')].filter(vis);if(!c.length)continue;const tb=s.id=='plans'&&innerWidth>900&&s.querySelector('.plans-tabs');const H=Math.max(...c.map(x=>R(x).bottom))-(tb?R(tb).top:Math.min(...c.map(x=>R(x).top)));if(H>av+1)o.push('выше экрана '+s.id+' '+Math.round(H)+'/'+av)}
// поля секций и шапка блока
const pads=new Set(),hg=new Set(),bg=new Set();for(const s of secs){if(s.id=='top')continue;const c=getComputedStyle(s);if(s.id!='contacts')pads.add(c.paddingTop+'/'+c.paddingBottom);const bh=s.querySelector('.b-head');if(!bh)continue;const h2=bh.querySelector('h2'),l=bh.querySelector('.lead');if(h2&&l&&s.id!='contacts')hg.add(Math.round(R(l).top-R(h2).bottom));if(!['observatory','steps-sticky','contacts','plans'].includes(s.id))bg.add(getComputedStyle(bh).marginBottom)}
if(pads.size>1)o.push('разные поля секций '+[...pads]);if(hg.size>1)o.push('разный заголовок→лид '+[...hg]);if(bg.size>1)o.push('разная шапка→контент '+[...bg]);
// текст внутри своей карточки и без наездов
for(const t of document.querySelectorAll('.c-photo,.c-stat,.c-row,.st-card,.tm-card,.gr-item,.fi-card,.plans-info')){const r=R(t);if(!r.width)continue;const k=[...t.querySelectorAll('h3,p,b,span,.btn,.num,figcaption')].filter(e=>vis(e)&&!e.parentElement.closest('.btn')&&e.parentElement.tagName!='P'&&e.parentElement.tagName!='H3');
for(const e of k){if(getComputedStyle(e).visibility=='hidden')continue;const q=R(e);if(q.left<r.left-1||q.right>r.right+1||q.top<r.top-1||q.bottom>r.bottom+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline')o.push('вылез «'+e.textContent.trim().slice(0,24)+'»')}
for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){if(k[i].contains(k[j])||k[j].contains(k[i]))continue;const a=R(k[i]),z=R(k[j]);if(a.left<z.right-1&&z.left<a.right-1&&a.top<z.bottom-1&&z.top<a.bottom-1)o.push('наезд «'+k[i].textContent.trim().slice(0,18)+'»×«'+k[j].textContent.trim().slice(0,18)+'»')}
const st=[...t.querySelectorAll('h3,b')].filter(vis);for(const e of st){const nx=e.nextElementSibling;if(nx&&vis(nx)&&/^(P|SPAN)$/.test(nx.tagName)){const g=R(nx).top-R(e).bottom;if(g<8&&R(nx).left<R(e).right&&R(nx).top>=R(e).top)o.push('слиплось '+Math.round(g)+' «'+e.textContent.trim().slice(0,20)+'»')}}
const sib=t.matches('.c-stat')&&t.parentElement;if(sib)for(const q of sib.children)if(q!==t&&q.matches('.c-stat')&&Math.abs(R(q).top-r.top)<1){const d=Math.abs(R(q.querySelector('b')).top-R(t.querySelector('b')).top);if(d>1)o.push('цифры в ряду на разной высоте '+Math.round(d)+' «'+t.querySelector('b').textContent+'»')}
if(t.matches('.c-photo')){const c=t.querySelector('div.c-photo-t');if(c&&R(c).height>r.height*.62)o.push('текст закрывает фото '+Math.round(R(c).height/r.height*100)+'%')}}
// шрифт, курсив, подчёркивания, кириллица в EN, лиды
for(const e of document.querySelectorAll('body *')){const t=[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent).join('').trim();if(!t||!vis(e))continue;const c=getComputedStyle(e);if(!['400','500'].includes(c.fontWeight))o.push('вес '+c.fontWeight+' '+t.slice(0,16));if(!/Helvetica/.test(c.fontFamily))o.push('шрифт '+c.fontFamily.slice(0,16)+' '+t.slice(0,16));if(c.fontStyle!='normal')o.push('курсив '+t.slice(0,16));if(document.documentElement.lang=='en'&&/[А-Яа-яЁё]/.test(t)&&!e.closest('[data-lang-opt],.lang-menu,.lang'))o.push('кириллица '+t.slice(0,20));if(/ · /.test(t))o.push('точка-разделитель '+t.slice(0,20));if(e.closest('section')&&/[^.]\.$/.test(t)&&!/\. /.test(t)&&!/UNIT\.$|чел\.$|ос\.$|г\.$/.test(t)&&!e.closest('#faq'))o.push('точка в конце «'+t.slice(-24)+'»')}
for(const l of document.querySelectorAll('section .lead')){if(!vis(l))continue;const n=Math.round((R(l).height+6)/parseFloat(getComputedStyle(l).lineHeight));if(n>(innerWidth<900?3:2)&&!l.closest('#observatory'))o.push('лид '+n+' строк '+l.closest('section').id)}
for(const x of document.querySelectorAll('section h2')){const n=Math.round((R(x).height+8)/parseFloat(getComputedStyle(x).lineHeight));if(n>(innerWidth<900?3:2))o.push('h2 '+n+' строк '+x.textContent.slice(0,20))}
o.push('');const pins=document.querySelectorAll('#nuPins .nu-pin').length;if(pins<16)o.push('пинов '+pins);
return [...new Set(o)].filter(Boolean)});
total+=m.length+errs.length;console.log((path||'ru ')+w+'x'+h,m.length+errs.length?JSON.stringify([...m,...errs.slice(0,4)]):'ок');await pg.close()}
console.log('нарушений:',total);await b.close()})();
