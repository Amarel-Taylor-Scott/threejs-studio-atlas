'use strict';
const $=id=>document.getElementById(id);
const html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>'<svg class="ic" aria-hidden="true"><use href="#i-'+k+'"/></svg>';
const link=(href,child,cls='')=>'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+html(href)+'">'+child+'</a>';
const unpack=data=>data.rows.map(row=>Object.fromEntries(data.fields.map((v,i)=>[v,row[i]])));
const snap=JSON.parse($('index').textContent);$('index').remove();
const number=x=>x.toLocaleString('en-US'),fold=s=>String(s).toLowerCase().normalize('NFKD').replace(/\p{Mark}+/gu,'').replace(/([a-z])\.js\b/g,'$1js').replace(/[^+\p{L}\p{N}]+/gu,' ').trim();
const fmt=s=>String(s).replace(/^\d+_/,'').replaceAll('_',' ').replace(/\s+/g,' ').trim();
const label=s=>fmt(s).replace(/\b(?:webgpu|webgl|tsl|css3d|gltf|webxr|glsl|svg|hdr|gpu|pbr|ik|vr|ar|ao|bvh)\b/gi,v=>({webgpu:'WebGPU',webgl:'WebGL',gltf:'glTF',webxr:'WebXR'}[v.toLowerCase()]||v.toUpperCase())).replace(/^./,v=>v.toUpperCase());
const families=[
 ['Water','wave ocean foam simulation fluid tide tidepost boat flotation buoyancy spray sea caustic'],
 ['Shaders','material surface shading pbr normal roughness texture textures glsl tsl wgsl bsdf procedural fabric fur hair'],
 ['Animation','pose animation mixer walking walk run character skeletal rig rigging skeleton bone mocap gait stride foot skinning ik bvh retarget'],
 ['Games','game games engine interactive gameplay ecs sprite arcade racing driving collision control ragdoll'],
 ['Sound','voice voices audio sound synth speech tts narration waveform music score foley kokoro'],
 ['Physics','gravity destruction physics physical simulation rigid dynamics constraint rapier cloth contact particle particles softbody'],
 ['Video','movie video ffmpeg media cinema cinematic titles subtitles shot edit editing motion timeline explainer camera'],
 ['Models','geometry mesh triangle triangles polygon surface topology model modeling sculpt cad gltf glb usd lod csg'],
 ['Light','lighting light shadow color lights shadowmap raytrace radiance reflection environment hdri bloom ssr'],
 ['Landscape','terrain tree vegetation clouds weather wind grass water landscape biome noise erosion heightmap geology'],
 ['Checks','checks validation validate validator schema ontology constraint graph relationships test tests testing assurance'],
 ['Web','webgpu webgl webxr threejs browser rendering webxr react js javascript'],
 ['Tools','tools tool skill skills agent agents toolkit directory awesome'],
 ['Capture','photogrammetry reconstruction pointcloud splats splatting gaussian nerf scan']
];
const terms=families.map(([title,values])=>[title,values.split(' ')]);
const kindLabel={project:'Projects',example:'Three.js examples',technique:'Techniques'};
const root='https://github.com/',gallery='https://maniengine.com/threejsworld/';
const projects=unpack(snap.projects).map(v=>{
 const [owner,name]=v.name.split('/');
 return {...v,type:'project',key:'p'+v.id,title:name,owner,full:v.name,url:root+v.name,
  summary:[v.role||v.keywords.map(label).find(n=>n.length<32)||v.topics[0]||'Discovery',v.language,v.licence==='NOASSERTION'?'':v.licence].filter(Boolean).join('  ·  ')};
});
const examples=unpack(snap.examples).map(v=>({...v,type:'example',state:'Example',key:'e'+v.slug,full:v.slug,title:label(v.slug.replace(/^(webgpu|webgl|webaudio|webxr|misc|physics)_/i,'')),
 summary:[v.section,...v.tags].join('  ·  '),about:'Official Three.js example',keywords:v.tags}));
const pages=snap.techniques.map(v=>({...v,type:'technique',state:'Guide',key:'t'+v.url.split('/').at(-2),full:v.title,trial:v.task,
 summary:'Mani Engine  ·  Three.js World',section:'Techniques'}));
const all=[...projects,...examples,...pages],db=new Map();
const order=['mrdoob/three.js','BabylonJS/Babylon.js','wrong-nebula/sculta','doorlessai/explainer-video','gkjohnson/three-mesh-bvh','dimforge/rapier','hexgrad/kokoro','KhronosGroup/glTF-Validator','statelyai/xstate','pmndrs/react-three-fiber','boytchev/tsl-textures','AcademySoftwareFoundation/OpenPBR','cth9191/cpp-motion-guide','metavert-io/daedala','godotengine/godot','bevyengine/bevy','webgl_animation_walk','webgl_animation_skinning_blending','webgl_materials_physical_clearcoat','webgpu_compute_particles','webgl_water','webgl_animation_skinning_ik'];
for(const [i,v]of all.entries()){
 const priority=order.indexOf(v.full);
 v.rank=priority===-1?order.length+i:priority;
 v.search=fold([v.full,v.aliases,v.title,v.keywords,v.topics,v.owner,v.section,v.about,v.trial,v.role,v.state,v.observation,v.language,v.licence,v.source,v.summary].filter(Boolean).join(' '));
 v.words=new Set(v.search.split(' '));v.short=fold(v.full);
 v.subjects=terms.filter(([,t])=>t.some(q=>v.words.has(q))).map(f=>f[0]);
 db.set(v.key,v);
}
const evidenceNames={Used:'Production',Tested:'Lab check',Studio:'Studio library',Checkout:'Local source',Selected:'Curated trial',Lead:'Research lead',Example:'Three.js',Guide:'Technique'};
const saveKey='creative-atlas.20261215.v1';
let stored=true,saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(saveKey)||'[]').filter(k=>db.has(k)))}catch(e){stored=false}
let active='all',start=0,selected=null,last=[],opener=null,cooldown,timer;
const perPage=14;
const small=matchMedia('(max-width: 900px)');
const opts=(box,items)=>{for(let [key,lbl]of items){const item=new Option(lbl,key);box.add(item)}};
opts($('evidence'),[...Object.entries(evidenceNames).slice(0,6),['Trials','All 247 trials'],['Licences','Review licence'],['Archives','Archived'],['Copies','Source copies']]);
opts($('area'),terms.map(([s])=>[s,s]));
function message(str){
 clearTimeout(timer);$('flash').textContent=str;
 timer=setTimeout(()=>{$('flash').textContent=''},2900);
}
function staged(key){
 if(saved.has(key))saved.delete(key);else saved.add(key);
 try{localStorage.setItem(saveKey,JSON.stringify([...saved]))}catch(e){stored=false}
 if(active==='stars'&&selected===key&&!saved.has(key))closePanel(false);
 render();
 if(document.body.classList.contains('open'))$('info').querySelector('.star')?.focus({preventScroll:true});
 else document.querySelector('#results [data-star="'+key+'"]')?.focus({preventScroll:true});
 message((saved.has(key)?'Added to':'Removed from')+' shortlist'+(stored?'':' · Export to keep this list'));
}
const star=q=>'<button class="star" aria-label="'+(saved.has(q.key)?'Remove ':'Save ')+html(q.title)+'" data-star="'+html(q.key)+'" aria-pressed="'+saved.has(q.key)+'">'+icon('star')+'</button>';
const ext=(v,n)=>link(v.url,html(n)+icon('link'),'primary');
const linkTo=(v,name)=>link(root+v.full+'/tree/'+v.head,html(name));
const blank=val=>!val||val==='NOASSERTION';
const filenames=['all','project','example','technique','stars'];
const sourceDetails=v=>{
 if(v.type==='example')return link(v.source,'View example source ↗');
 if(v.type==='technique')return link(gallery+'#explore','Open the full directory ↗');
 const ss=v.source.map(q=>q.startsWith('list/')?link(root+q.slice(5),html(q.slice(5))):html(q));
 const alias=v.aliases.length?'<p>Also found as '+v.aliases.map(html).join(', ')+'.</p>':'';
 const parent=v.parent?'<p>Forked from '+ link(root+v.parent,html(v.parent))+'</p>':'';
 return '<details><summary>Provenance and versions</summary><p>GitHub ID '+v.id+' · '+html(v.branch)+'</p><p>Checked '+html(v.checked.slice(0,10))+' UTC. Last push recorded on '+html(v.pushed)+'.</p><p>'+ss.join(' · ')+'</p>'+parent+alias+(v.checkout?'<p>'+link(v.url+'/tree/'+v.checkout,'Local revision '+html(v.checkout.slice(0,10))+' ↗')+'</p>':'')+'<p>Repository metadata and the version in a working application can differ.</p></details>';
};
function show(q){
 const panel=$('info');
 if(!q){panel.innerHTML='<h2>Reference notes</h2><p>Choose a result to see its sources and suggested trial.</p>';return}
 const proj=q.type==='project',ex=q.type==='example';
 let flags=[];
 if(q.archive)flags.push('Archived upstream. Check the successor before starting a new project.');
 if(q.idChanged)flags.push('The current repository ID differs from the earlier record. Keep their histories separate.');
 if(proj&&blank(q.licence))flags.push('No classified licence tag. Review the terms before reuse.');
 const facts=proj?[q.language,q.fork?'Fork':'',blank(q.licence)?'Check licence':q.licence,q.section].filter(Boolean):[q.section,ex?'Official example':'External directory'];
 const sources=sourceDetails(q);
 const tags=[...new Set([...(q.topics||[]),...(q.keywords||[]),...q.subjects])].filter(s=>s.length>1&&s.length<=32).slice(0,6);
 const extra=q.observation?'<div class="observed"><div class="small">'+(q.state==='Used'?'In the studio':'Observed')+'</div><p>'+html(q.observation)+'</p></div>':'';
 let body='';
 if(ex)body='<p>Open this example in the Three.js browser or inspect the source. The live site may differ from the saved manifest.</p>';
 else if(proj&&q.about)body='<p>'+html(q.about)+'</p>';
 else if(q.state==='Studio')body='<p>A public repository on the studio account, included for its relevance to creative production.</p>';
 else if(q.state==='Checkout')body='<p>A local revision was identified. Check the revision and its requirements before building.</p>';
 else if(q.state==='Lead')body='<p>This project was discovered in earlier research or a source directory. Review its scope and licence before choosing it for a trial.</p>';
 if(q.readme)body+='<p>'+link(q.readme,'Source list ↗')+' · '+number(q.discovered)+' repository references in the sampled readme.</p>';
 let trial=q.trial;
 if(!trial&&q.type==='example')trial='Run the example first. Change one parameter and compare the same moment in both views.';
 const copy='<button class="secondary" id="copy">'+icon('copy')+' Copy link</button>';
 panel.innerHTML='<div class="kicker"><span class="small">'+html(evidenceNames[q.state])+'</span><div class="tools">'+star(q)+'<button class="close" aria-label="Close details">'+icon('close')+'</button></div></div>'+
  '<h2>'+html(q.title)+'</h2><div class="ownerLine">'+html(proj?q.owner:ex?q.slug:'Mani Engine · Three.js World')+'</div>'+
  '<div class="tagline">'+facts.map(s=>'<span>'+html(s)+'</span>').join('')+'</div>'+
  flags.map(v=>'<p class="warning">'+html(v)+'</p>').join('')+body+extra+
  (trial?'<h3>'+(q.type==='technique'?'Inspection question':'First trial')+'</h3><p>'+html(trial)+'</p>':'')+
  '<div class="actions">'+ext(q,proj?'Open GitHub':ex?'Run example':'Open technique')+copy+'</div>'+
  '<div class="stamp">'+(proj?'Revision '+linkTo(q,q.head.slice(0,10)+' ↗')+' &nbsp; / &nbsp; ID '+q.id:sources)+'</div>'+
  (tags.length?'<div class="more">'+tags.map(t=>'<button data-find="'+html(fmt(t))+'" class="chip">'+html(fmt(t))+'</button>').join('')+'</div>':'')+(proj?sources:'');
 panel.scrollTop=0;
}
function rating(v,query,related){
 if(!query.length)return 0;
 let total=0;
 for(let k of query){
  if(v.short===k.text)total+=120;
  else if(v.short.includes(k.text))total+=tally(v.short,k.text);
  else if(v.words.has(k.text))total+=10;
  else if(v.search.includes(k.text))total+=6;
  else if(related&&k.groups.some(g=>v.subjects.includes(g)))total+=1;
  else return -1;
 }
 return total;
}
function tally(s,t){return s.split(' ').includes(t)?31:19}
const groupMatch=(v,t)=>!t||t==='Trials'&&v.trial||t==='Licences'&&blank(v.licence)||t==='Archives'&&v.archive||t==='Copies'&&v.checkout||v.state===t;
function render(reset=false){
 if(reset){start=0;selected=null}
 const input=fold($('q').value),query=input.split(' ').filter(Boolean).map(text=>({text,groups:terms.filter(([,xs])=>xs.includes(text)).map(x=>x[0])}));
 const by=$('sort').value,more=$('expand').checked,area=$('area').value;
 const mode=$('evidence').value;
 const counts={project:0,example:0,technique:0,all:0};
 const rows=[];
 let related=0;
 for(let v of all){
  if(mode&&(v.type!=='project'||!groupMatch(v,mode)))continue;
  if(area&&!v.subjects.includes(area))continue;
  let rating0=rating(v,query,more);
  if(rating0<0)continue;
  if(input&&v.short.includes(input))rating0+=54;
  counts[v.type]++;counts.all++;
  if(active==='stars'?!saved.has(v.key):active!=='all'&&v.type!==active)continue;
  if(more&&query.length&&query.some(k=>!v.search.includes(k.text)))related++;
  rows.push({v,score:rating0});
 }
 rows.sort((a,b)=>by==='name'?a.v.full.localeCompare(b.v.full):by==='recent'?(b.v.pushed||'').localeCompare(a.v.pushed||'')||a.v.rank-b.v.rank:b.score-a.score||a.v.rank-b.v.rank);
 last=rows.map(x=>x.v);
 if(start>=last.length)start=last.length?Math.floor((last.length-1)/perPage)*perPage:0;
 const shown=last.slice(start,start+perPage);
 if(!shown.some(v=>v.key===selected))selected=shown[0]?.key??null;
 $('nStar').textContent=number(saved.size);
 $('collection').setAttribute('aria-pressed',String(active==='stars'));
 $('types').innerHTML=Object.entries({all:'All',...kindLabel}).map(([key,name])=>'<button data-tab="'+key+'" aria-pressed="'+(key===active)+'">'+name+'<span class="total">'+number(counts[key])+'</span></button>').join('');
 $('evidence').disabled=active==='example'||active==='technique';
 $('status').textContent=(active==='stars'?'Shortlist · ':'')+number(last.length)+' '+(last.length===1?'result':'results');
 $('scope').textContent=related?number(related)+' matches use related terms. Turn off related terms for literal matches.':'';
 $('pageNums').textContent=last.length?number(start+1)+'–'+number(start+shown.length)+' of '+number(last.length):'';
 $('results').innerHTML=shown.map(v=>'<div class="row'+(v.key===selected?' active':'')+'"><button class="item" data-pick="'+html(v.key)+'" aria-pressed="'+(v.key===selected)+'"><span><span class="title">'+(v.owner?'<span class="owner">'+html(v.owner)+'</span>':'')+'<b>'+html(v.title)+'</b></span><span class="brief">'+html(v.summary)+'</span></span><span class="badge '+v.state+'">'+html(v.state)+'</span></button>'+star(v)+'</div>').join('')||'<div class="empty"><h2>'+(active==='stars'&&!saved.size?'Your shortlist is empty':'No matching references')+'</h2><p>'+(active==='stars'&&!saved.size?'Save a result using the bookmark beside its name.':'Try a shorter search or remove filters.')+'</p><button data-tab="reset">Show all references</button></div>';
 $('prev').disabled=start===0;$('next').disabled=start+perPage>=last.length;
 $('current').textContent=last.length?'Page '+number(1+Math.floor(start/perPage))+' / '+number(Math.ceil(last.length/perPage)):'';
 $('download').textContent='';$('download').insertAdjacentHTML('afterbegin',icon('file')+(active==='stars'?' Export shortlist':' Export results')+' ('+number(last.length)+')');$('download').disabled=!last.length;
 show(db.get(selected));
}
function closePanel(restore=true){
 const opened=document.body.classList.contains('open');
 document.body.classList.remove('open');
 $('info').removeAttribute('role');$('info').removeAttribute('aria-modal');
 for(const el of document.querySelectorAll('header,.hero,#types,#list,.bottom'))el.inert=false;
 if(opened&&restore)opener?.focus({preventScroll:true});
}
function pick(btn){
 selected=btn.dataset.pick;opener=btn;
 for(let b of $('results').querySelectorAll('.item')){
  b.setAttribute('aria-pressed',String(b===btn));b.parentElement.classList.toggle('active',b===btn);
 }
 show(db.get(selected));
 if(small.matches){
  $('info').setAttribute('role','dialog');$('info').setAttribute('aria-modal','true');
  document.body.classList.add('open');
  for(const el of document.querySelectorAll('header,.hero,#types,#list,.bottom'))el.inert=true;
  $('info').querySelector('.close').focus({preventScroll:true});
 }
}
function reset(which='all',needle=''){
 closePanel(false);active=which;
 $('area').value='';$('evidence').value='';$('sort').value='rank';$('q').value=needle;$('expand').checked=true;
 clearTimeout(cooldown);render(true);
}
function page(step){
 start=Math.max(0,start+step*perPage);render();$('filters').scrollIntoView({block:'start'});
 $('results').querySelector('.item')?.focus({preventScroll:true});
}
function exportData(){
 const csv=v=>{v=String(v??'').replace(/"/g,'""');if(/^\s*[=+@-]/.test(v))v="'"+v;return '"'+v+'"'};
 const rows=[['name','type','url','status','section','SPDX tag','revision','source','exercise','observation','last check']];
 for(let q of last)rows.push([q.full,q.type,q.url,q.state,q.section,q.licence,q.head,Array.isArray(q.source)?q.source.join(' | '):q.source,q.trial,q.observation,q.checked]);
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(csv).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Studio-Atlas-'+(active==='stars'?'Shortlist':'Results')+'.csv';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b){if(document.body.classList.contains('open')&&!e.target.closest('#info'))closePanel();return}
 if(b.dataset.star){staged(b.dataset.star);return}
 if(b.dataset.pick){pick(b);return}
 if(b.hasAttribute('data-find')){reset('all',b.dataset.find);$('q').focus();return}
 if(b.dataset.tab){
  const t=b.dataset.tab;
  if(t==='reset')reset();
  else{
   active=t;
   if(['example','technique'].includes(t))$('evidence').value='';
   render(true);document.querySelector('[data-tab="'+t+'"]')?.focus({preventScroll:true});
  }
  return
 }
 if(b.classList.contains('close')){
  if(b.id==='dismiss')$('notice').close();else closePanel();return
 }
 if(b.id==='copy'){
  const url=db.get(selected).url;
  try{await navigator.clipboard.writeText(url);message('Link copied')}
  catch{const box=document.createElement('input');box.setAttribute('aria-label','Source URL');box.readOnly=true;box.value=url;box.style.width='100%';b.parentNode.append(box);box.select();message('Link ready to copy')}
 }
 if(b.id==='download')exportData();
 if(b.id==='prev')page(-1);
 if(b.id==='next')page(1);
 if(b.id==='reset')reset();
 if(b.id==='collection'){reset(active==='stars'?'all':'stars');$('types').scrollIntoView({block:'start'})}
 if(b.id==='about')$('notice').showModal();
});
document.addEventListener('keydown',e=>{
 if($('notice').open)return;
 if(e.key==='Escape'&&document.body.classList.contains('open')){closePanel();e.preventDefault();return}
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
  closePanel(false);e.preventDefault();$('q').focus();$('q').select();return
 }
 if(e.key==='Enter'&&e.target===$('q')){clearTimeout(cooldown);render(true);$('results').querySelector('.item')?.click()}
 if(e.target.classList.contains('item')&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();const other=e.key==='ArrowDown'?e.target.parentNode.nextElementSibling:e.target.parentNode.previousElementSibling;
  const next=other?.querySelector('button.item');if(next){next.focus();if(!small.matches)pick(next)}
 }
});
for(let k of ['sort','expand','area','evidence'])$(k).addEventListener('change',()=>render(true));
$('q').addEventListener('input',()=>{clearTimeout(cooldown);cooldown=setTimeout(()=>render(true),90)});
small.addEventListener('change',()=>closePanel(false));
render(true);
