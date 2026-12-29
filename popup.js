
const $=id=>document.getElementById(id), box=$('in');
const STOP=new Set('the a an and or but of to in on at for with is are was were be been being it its this that these those as by from has have had will would can could not no he she they we you i their his her our your them than then so if into about over more most also some such which who what when where how all any one new says said there after before just only very may might do does did'.split(' '));
const EX={
space:'Space agencies are planning a return to the Moon. The new missions aim to land astronauts near the lunar south pole. Scientists believe the south pole holds water ice in shadowed craters. That water ice could supply drinking water, oxygen and rocket fuel. Making fuel on the Moon would lower the cost of deeper space missions. Engineers still face hard problems with power, dust and extreme cold. Private companies are building landers to carry cargo to the Moon. If the missions succeed, the Moon could become a training ground for Mars.',
sleep:'Sleep is essential for memory and health. During deep sleep the brain sorts and stores what it learned during the day. Adults who sleep too little often struggle with attention and mood. Poor sleep is also linked to heart disease and weight gain. Screens late at night can delay sleep by keeping the mind alert. A regular bedtime helps the body clock stay steady. Caffeine taken in the afternoon may still disturb sleep at night. Small habits can improve sleep more than people expect.',
cities:'Cities are getting hotter every summer. Concrete and asphalt absorb heat during the day and release it at night. Trees can cool streets by providing shade and releasing moisture. Some cities are painting roofs white to reflect sunlight. Poorer neighbourhoods often have fewer trees and suffer more from heat. Planners now treat shade as basic public infrastructure. Cooling centres protect older residents during heat waves. Cheap changes made today could make cities much safer.'};
let n=4, hi=false, res={sum:'',terms:[],sents:[],pick:new Set(),conf:0};
const words=t=>t.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu)||[];
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
const store={get(){try{return JSON.parse(localStorage.getItem('gist'))||[]}catch{return[]}},set(v){try{localStorage.setItem('gist',JSON.stringify(v))}catch{}}};

function run(){
  const text=box.value.trim();
  const sents=(text.match(/[^.!?۔\n]+[.!?۔]*["'”’)]*/g)||[]).map(s=>s.trim()).filter(Boolean);
  const freq={};
  words(text).forEach(w=>{if(!STOP.has(w)&&w.length>2)freq[w]=(freq[w]||0)+1});
  const top=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,15);
  const score=(s,i)=>{const w=words(s);return w.reduce((a,x)=>a+(Object.hasOwn(freq,x)?freq[x]:0),0)/Math.sqrt(w.length||1)*(i?1:1.15)};
  const pick=new Set(sents.map((s,i)=>[i,score(s,i)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]));
  const sum=sents.filter((s,i)=>pick.has(i)).join(' ');
  const have=new Set(words(sum)), total=words(text).length, short=words(sum).length;
  const conf=top.length?Math.round(top.filter(w=>have.has(w)).length/top.length*100):0;
  res={sum,sents,pick,conf,terms:top.slice(0,6)};
  $('count').textContent=`${total} words, ${sents.length} sentences`;
  $('conf').textContent=conf+'%';$('conf').style.setProperty('--p',conf+'%');
  $('cut').textContent=(total?Math.round((1-short/total)*100):0)+'%';
  $('time').textContent=Math.ceil((total-short)/220)+' min';
  draw();
}
function draw(){
  const out=$('out');out.textContent='';
  if(!res.sum)out.append(el('small','Your summary will appear here once you add some text.'));
  else if(hi)res.sents.forEach((s,i)=>out.append(el(res.pick.has(i)?'mark':'span',s),' '));
  else res.sents.forEach((s,i)=>{if(res.pick.has(i))out.append(el('p',s))});
  $('terms').replaceChildren(...res.terms.map(t=>el('span',t,'tag')));
  $('vSum').className=hi?'':'on';$('vHi').className=hi?'on':'';
}
function history_(){
  const h=store.get();
  $('list').replaceChildren(...(h.length?h.map(x=>{const b=el('button',x.slice(0,110)+'…','item');b.onclick=()=>{box.value=x;run();show('tool')};return b}):[el('p','No summaries yet. Press Summarize to save one here.')]));
}
const say=t=>{$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',2000)};
let timer;
box.oninput=()=>{clearTimeout(timer);timer=setTimeout(run,200)};
$('len').onclick=e=>{if(!e.target.dataset.n)return;n=+e.target.dataset.n;[...$('len').children].forEach(b=>b.className=b===e.target?'on':'');run()};
document.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{box.value=EX[b.dataset.ex];run()});
$('save').onclick=()=>{const t=box.value.trim();if(!t){box.focus();return say('Add some text first.')}run();store.set([t,...store.get().filter(x=>x!==t)].slice(0,8));history_();say('Saved to history')};
$('clear').onclick=()=>{box.value='';run();box.focus()};
$('wipe').onclick=()=>{store.set([]);history_()};
$('file').onchange=async e=>{const f=e.target.files[0];if(f){box.value=await f.text();run()}e.target.value=''};
$('vSum').onclick=()=>{hi=false;draw()};
$('vHi').onclick=()=>{hi=true;draw()};
$('copy').onclick=()=>{run();if(!res.sum)return say('Nothing to copy yet.');navigator.clipboard.writeText(res.sum).then(()=>say('Copied'),()=>say('Copy failed. Select the text instead.'))};
$('down').onclick=()=>{run();if(!res.sum)return say('Nothing to download yet.');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([res.sum],{type:'text/plain'}));a.download='summary.txt';a.click();URL.revokeObjectURL(a.href)};
const setTheme=d=>{document.documentElement.dataset.theme=d?'dark':'light';$('theme').textContent=d?'Light':'Dark'};
setTheme(true);
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme!=='dark');
$('bul').onclick=()=>{run();if(!res.sum)return say('Nothing to copy yet.');navigator.clipboard.writeText(res.sents.filter((x,i)=>res.pick.has(i)).map(x=>'• '+x).join('\n')).then(()=>say('Copied'),()=>say('Copy failed.'))};
const voice=window.speechSynthesis;
const stop=()=>{if(voice)voice.cancel();$('speak').textContent='Read aloud'};
$('speak').onclick=()=>{if(!voice)return say('Read aloud is not supported in this browser.');if($('speak').textContent==='Stop reading')return stop();run();if(!res.sum)return say('Nothing to read yet.');const u=new SpeechSynthesisUtterance(res.sum);u.onend=u.onerror=()=>$('speak').textContent='Read aloud';voice.cancel();voice.speak(u);$('speak').textContent='Stop reading'};
const draft=()=>{try{localStorage.setItem('gist-draft',box.value)}catch{}};
addEventListener('pagehide',()=>{draft();stop()});
['input','click','change'].forEach(t=>document.addEventListener(t,()=>setTimeout(draft,300)));
box.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('save').click()}});
box.value=EX.cities;
try{box.value=localStorage.getItem('gist-draft')||EX.cities}catch{}
function show(id){['tool','hist','how'].forEach(x=>$(x).classList.toggle('off',x!==id));document.querySelectorAll('[data-go]').forEach(b=>b.className=b.dataset.go===id?'on':'');scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
$('list').addEventListener('click',e=>{if(e.target.closest('.item'))show('tool')});
function grabPage(){const sel=String(getSelection()).trim();if(sel)return sel;const r=document.querySelector('article')||document.querySelector('main')||document.body;const p=[...r.querySelectorAll('p')].map(x=>x.innerText.trim()).filter(t=>t.length>40);return p.length?p.join('\n'):r.innerText}
$('grab').onclick=async()=>{if(!globalThis.chrome?.scripting)return say('Install the extension first.');try{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:grabPage});if(!r.result?.trim())return say('No text found on this page.');box.value=r.result.trim();show('tool');run();draft();say('Article added')}catch{say('This page cannot be read.')}};
try{box.value=localStorage.getItem('gist-draft')||''}catch{}
run();history_();
