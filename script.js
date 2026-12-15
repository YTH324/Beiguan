/* 聲生不息｜聽見基隆北管 */
{
/* ---------------- data ---------------- */
const INST={
  gu:{name:'單皮鼓',img:'img/gu.webp',h:185,heroH:205,role:'頭手・帶頭',say:'我是頭手，跟著我！'},
  paiban:{name:'拍板',img:'img/paiban.webp',h:175,heroH:170,role:'打節拍',say:'啪！我管節拍'},
  suona:{name:'嗩吶',img:'img/suona.webp',h:205,heroH:228,role:'主旋律',say:'點我聽聽看！'},
  yehu:{name:'椰胡',img:'img/yehu.webp',h:250,heroH:275,role:'福路領奏',say:'我是福路派的'},
  luo:{name:'大鑼',img:'img/luo.webp',h:175,heroH:225,role:'撐氣勢',say:'鏘！氣勢交給我'}
};
const ORDER=['gu','paiban','suona','yehu','luo'];
const TOPICS=[
  {id:'about',name:'認識北管',en:'ABOUT',ch:'gu',seal:'入門'},
  {id:'sound',name:'聽見北管',en:'SOUND',ch:'suona',seal:'聽聲'},
  {id:'rivals',name:'西皮福祿',en:'RIVALS',ch:'yehu',seal:'對陣'},
  {id:'fest',name:'祭典出陣',en:'FESTIVAL',ch:'paiban',seal:'出陣'},
  {id:'map',name:'軒社地圖',en:'MAP',ch:'luo',seal:'軒社'}
];
const HERO=[ // left %, bottom px
  {k:'yehu',t:'rivals',x:17.4,b:118},{k:'suona',t:'sound',x:31.6,b:118},{k:'gu',t:'about',x:47.9,b:40},{k:'paiban',t:'fest',x:63.5,b:40},{k:'luo',t:'map',x:80.5,b:118}
];
const CARDS=[
  {id:'c1',t:'about',title:'北管是什麼？',ph:'排場照片',r:0,li:['北管是台灣傳統的音樂與戲曲。','迎神、廟會、婚喪喜慶都聽得到。','鑼鼓響亮，被叫做傳統音樂的「重金屬」。']},
  {id:'c2',t:'about',title:'出陣、排場、上棚',ph:'出陣隊伍',r:1,li:['出陣：跟著神明遶境遊行。','排場：不化妝，坐著演奏、清唱。','上棚：上戲台演戲，難度最高。']},
  {id:'c3',t:'sound',title:'北管樂器圖鑑',ph:'樂器合照',r:0,kind:'ins'},
  {id:'c4',t:'sound',title:'工尺譜怎麼讀？',ph:'工尺譜',r:1,kind:'gc',li:['北管用「工尺譜」記譜。','每個字代表一個音高，點點看：']},
  {id:'c5',t:'rivals',title:'旭川河兩岸的對決',ph:'旭川河',r:1,li:['基隆北管分兩派，以旭川河為界。','河西：福祿派「聚樂社」。','河東：西皮派「得意堂」。','以前兩派相遇，總要比人多、比技藝。']},
  {id:'c6',t:'rivals',title:'兩派拜的神不一樣',ph:'神像',r:0,kind:'cmp'},
  {id:'c7',t:'fest',title:'迎斗燈・兩派交陣',ph:'迎斗燈',r:1,li:['中元祭期間，農曆七月十三日迎斗燈。','北管子弟團走在隊伍前面開路。','這天看得到西皮、福祿在旭川河交界處交陣。']},
  {id:'c8',t:'fest',title:'西秦王爺聖誕',ph:'聖誕遶境',r:0,li:['農曆六月二十四日。','西秦王爺是福祿派供奉的戲神。','福祿派軒社從城隍廟出發，繞行市街祝壽。']},
  {id:'c9',t:'map',title:'軒社在哪裡？',ph:'軒社館址',r:0,kind:'map'},
  {id:'c10',t:'map',title:'軒社和廟的關係',ph:'廟口',r:1,li:['軒社常以廟宇為練習與出陣的據點。','得意堂長年和廟口的奠濟宮合作。','聚樂社在城隍廟設有公廳。']}
];
const GC=[['合',55],['士',57],['乙',59],['上',60],['尺',62],['工',64],['凡',65],['六',67],['五',69]];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const topicOf=id=>TOPICS.find(t=>t.id===id);

/* ---------------- progress ---------------- */
let seen=new Set();
try{seen=new Set(JSON.parse(localStorage.getItem('ssbx-seen')||'[]'))}catch(e){}
const saveSeen=()=>{try{localStorage.setItem('ssbx-seen',JSON.stringify([...seen]))}catch(e){}};
const done=t=>CARDS.filter(c=>c.t===t).every(c=>seen.has(c.id));
const doneCount=()=>TOPICS.filter(t=>done(t.id)).length;

/* ---------------- audio ---------------- */
let ctx,master,recDest,noise,gains={};
function initAudio(){
  if(ctx){ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination);
  try{recDest=ctx.createMediaStreamDestination();master.connect(recDest)}catch(e){}
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  ORDER.forEach(k=>{gains[k]=ctx.createGain();gains[k].connect(master)});
}
const mtof=m=>440*2**((m-69)/12);
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function nz(t,out,type,f,q,peak,dec){const s=ctx.createBufferSource();s.buffer=noise;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ctx.createGain();env(g,t,.002,peak,dec);s.connect(fl).connect(g).connect(out);s.start(t);s.stop(t+dec+.05)}
const SYN={
  gu(t,o){const os=ctx.createOscillator();os.type='triangle';os.frequency.setValueAtTime(560,t);os.frequency.exponentialRampToValueAtTime(190,t+.08);const g=ctx.createGain();env(g,t,.002,.9,.12);os.connect(g).connect(o);os.start(t);os.stop(t+.2);nz(t,o,'bandpass',3200,1.2,.45,.05)},
  paiban(t,o){nz(t,o,'bandpass',2300,7,1.4,.035);nz(t+.014,o,'bandpass',1900,7,1,.03)},
  luo(t,o){[180,263,341,452,610].forEach((f,i)=>{const os=ctx.createOscillator();os.frequency.setValueAtTime(f*1.02,t);os.frequency.exponentialRampToValueAtTime(f,t+.4);const g=ctx.createGain();env(g,t,.003,.3/Math.sqrt(i+1),1.5);os.connect(g).connect(o);os.start(t);os.stop(t+1.6)});nz(t,o,'lowpass',1400,.7,.3,.35)},
  suona(t,o,m,dur){const f=mtof(m),g=ctx.createGain(),bp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=.7;hp.type='highpass';hp.frequency.value=320;
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=5.6;lg.gain.value=18;lfo.connect(lg);
    ['sawtooth','square'].forEach((ty,i)=>{const os=ctx.createOscillator();os.type=ty;os.frequency.value=f;os.detune.value=i?7:-3;lg.connect(os.detune);os.connect(bp);os.start(t);os.stop(t+dur+.1)});
    bp.connect(hp).connect(g).connect(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.025);g.gain.setValueAtTime(.2,t+Math.max(.03,dur-.04));g.gain.linearRampToValueAtTime(0,t+dur+.05);lfo.start(t);lfo.stop(t+dur+.1)},
  yehu(t,o,m,dur){const f=mtof(m),os=ctx.createOscillator(),lp=ctx.createBiquadFilter(),pk=ctx.createBiquadFilter(),g=ctx.createGain();os.type='sawtooth';os.frequency.value=f;lp.type='lowpass';lp.frequency.value=2000;lp.Q.value=1.5;pk.type='peaking';pk.frequency.value=950;pk.gain.value=9;pk.Q.value=2;
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=6;lg.gain.value=22;lfo.connect(lg).connect(os.detune);
    os.connect(lp).connect(pk).connect(g).connect(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.07);g.gain.setValueAtTime(.22,t+Math.max(.08,dur-.06));g.gain.linearRampToValueAtTime(0,t+dur+.08);os.start(t);os.stop(t+dur+.12);lfo.start(t);lfo.stop(t+dur+.12)}
};
// 32-step (2 bars of 16ths) demo patterns — placeholders until real recordings arrive
const SONGS=[
  {gu:[0,4,6,8,12,14,16,20,22,24,26,28,30],paiban:[0,8,16,24],luo:[0,16,28],
   suona:[[0,74,2],[2,76,2],[4,74,2],[6,71,2],[8,69,4],[12,71,2],[14,74,2],[16,76,4],[20,79,2],[22,76,2],[24,74,4],[28,71,2],[30,69,2]],
   yehu:[[0,62,4],[4,59,4],[8,57,8],[16,64,4],[20,67,4],[24,62,8]]},
  {gu:[0,2,3,4,6,8,10,11,12,14,16,18,19,20,22,24,26,27,28,30],paiban:[0,6,8,16,22,24],luo:[0,8,16,24],
   suona:[[0,79,1],[1,76,1],[2,74,2],[4,76,2],[6,79,2],[8,81,4],[12,79,2],[14,76,2],[16,74,2],[18,71,2],[20,74,2],[22,76,2],[24,74,2],[26,71,2],[28,69,4]],
   yehu:[[0,55,4],[4,59,4],[8,62,4],[12,64,4],[16,62,4],[20,59,4],[24,57,8]]}
];
let song=0,bpm=100,playing=false,mode=null,step=0,nextT=0,timer=null,quizMissing=null;
const stepDur=()=>60/bpm/4;
function active(){
  if(mode==='hero')return ORDER;
  if(mode==='quiz')return ORDER.filter(k=>k!==quizMissing);
  let on=ORDER.filter(k=>place[k]!=null&&!muted.has(k));
  if(solo&&on.includes(solo))on=[solo];
  return on;
}
function volOf(k){if(mode!=='mixer'||place[k]==null)return 1;const y=LAY[scene][place[k]].y;return .35+.65*(y-25)/55}
function sched(k,t,s){const p=SONGS[song];const o=gains[k];
  if(k==='suona'||k==='yehu'){const n=p[k].find(e=>e[0]===s);if(n){SYN[k](t,o,n[1],n[2]*stepDur()*.95);pulse(k,t)}}
  else if(p[k].includes(s)){SYN[k](t,o);pulse(k,t)}}
function pulse(k,t){const ms=Math.max(0,(t-ctx.currentTime)*1000);setTimeout(()=>{$$(`[data-k="${k}"] img, .spot[data-k="${k}"] .ch`).forEach(el=>{el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')});const eq=$(`.spot[data-k="${k}"] .eq`);if(eq)[...eq.children].forEach(i=>i.style.height=(5+Math.random()*13)+'px')},ms)}
function tick(){while(nextT<ctx.currentTime+.12){const on=active();ORDER.forEach(k=>{gains[k].gain.setTargetAtTime(on.includes(k)?volOf(k):0,nextT,.02)});on.forEach(k=>sched(k,nextT,step));nextT+=stepDur();step=(step+1)%32}}
function start(m){initAudio();if(!ctx)return;stop();mode=m;playing=true;step=0;nextT=ctx.currentTime+.06;timer=setInterval(tick,25);tick();syncUI()}
function stop(){if(timer)clearInterval(timer);timer=null;playing=false;mode=null;if(ctx)ORDER.forEach(k=>gains[k].gain.setTargetAtTime(0,ctx.currentTime,.05));syncUI()}
function oneShot(k){initAudio();if(!ctx)return;const t=ctx.currentTime+.02,o=gains[k];o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(1,t);
  if(k==='gu')[0,.09,.18,.24,.3].forEach(d=>SYN.gu(t+d,o));else if(k==='paiban')[0,.28].forEach(d=>SYN.paiban(t+d,o));else if(k==='luo')SYN.luo(t,o);
  else{const ph=k==='suona'?[[74,.18],[76,.18],[79,.36]]:[[62,.3],[64,.3],[67,.5]];let d=0;ph.forEach(([m,l])=>{SYN[k](t+d,o,m,l);d+=l})}
  pulse(k,t);setTimeout(()=>{if(!playing)o.gain.setTargetAtTime(0,ctx.currentTime,.1)},1700)}

/* ---------------- nav / hero ---------------- */
$('#nav').innerHTML='<button class="on" data-go="top">首頁</button>'+TOPICS.map(t=>`<button data-topic="${t.id}">${t.name}</button>`).join('');
$('#cast').insertAdjacentHTML('beforeend',HERO.map(h=>{const I=INST[h.k],T=topicOf(h.t);return `<button class="who" data-k="${h.k}" data-topic="${h.t}" style="left:${h.x}%;bottom:${h.b}px" aria-label="${I.name}：${T.name}"><span class="bubble">${I.say}</span><img src="${I.img}" alt="" style="height:min(${I.heroH}px,${(I.heroH/9).toFixed(1)}vw)"><span class="sh"></span><span class="plate">${T.name}<small>${I.role}</small></span></button>`}).join(''));
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go){$('#'+go.dataset.go).scrollIntoView();$$('.view button').forEach(b=>b.classList.toggle('on',b.dataset.go===go.dataset.go));if(go.closest('nav'))filter('all');return}
  const tp=e.target.closest('[data-topic]');if(tp){if(tp.classList.contains('who'))oneShot(tp.dataset.k);filter(tp.dataset.topic);setTimeout(()=>$('#contents').scrollIntoView(),tp.classList.contains('who')?450:0)}
});

/* ---------------- contents ---------------- */
let cur='all';
function chips(){$('#chips').innerHTML=`<button class="pill chip ${cur==='all'?'on':''}" data-f="all">全部</button>`+TOPICS.map(t=>`<button class="pill chip ${cur===t.id?'on':''}" data-f="${t.id}"><img src="${INST[t.ch].img}" alt="">${t.name}</button>`).join('')}
function grid(){$('#grid').innerHTML=CARDS.filter(c=>cur==='all'||c.t===cur).map(c=>`<button class="card" data-c="${c.id}"><div class="thumb ${c.r?'r':''}"><span class="ph">${c.ph}</span></div>${seen.has(c.id)?'<span class="seen">✓ 已看</span>':''}<div class="meta"><div class="cat">${topicOf(c.t).name}</div><div class="title">${c.title}</div></div></button>`).join('')}
function filter(t){cur=t;chips();grid();$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.topic===t||(t==='all'&&b.dataset.go==='top')))}
$('#chips').onclick=e=>{const b=e.target.closest('[data-f]');if(b)filter(b.dataset.f)};
$('#grid').onclick=e=>{const b=e.target.closest('[data-c]');if(b)openCard(b.dataset.c)};

function cardBody(c){
  if(c.kind==='ins')return `<div class="ins">${ORDER.map(k=>`<button data-snd="${k}"><img src="${INST[k].img}" alt=""><div><b>${INST[k].name} ▸</b><span>${{gu:'又叫頭手鼓，打鼓的人是「頭手」，帶領全團',paiban:'頭手左手執板、右手打鼓，掌握節拍',suona:'聲音高亢，牌子音樂裡唯一的旋律樂器',yehu:'又叫殼仔弦，福路戲曲的領奏樂器',luo:'穿插在節奏縫隙，撐起整團氣勢'}[k]}</span></div></button>`).join('')}</div>`;
  if(c.kind==='cmp')return `<table class="cmp"><thead><tr><td></td><td>福祿派</td><td>西皮派</td></tr></thead><tbody><tr><td>拜的戲神</td><td>西秦王爺</td><td>田都元帥</td></tr><tr><td>領奏拉弦</td><td>殼仔弦（椰胡）</td><td>吊規仔</td></tr><tr><td>基隆代表</td><td>聚樂社</td><td>得意堂</td></tr></tbody></table>`;
  if(c.kind==='map')return `<div class="map"><div class="rv"><span>旭川河</span></div><div class="pin" style="left:24%;top:52%">聚樂社<br><small style="position:static;font-size:11px">福祿派</small><i></i></div><div class="pin" style="left:74%;top:60%">得意堂<br><small style="position:static;font-size:11px">西皮派</small><i></i></div><small>示意圖，非實際比例</small></div><div class="links"><a href="https://www.google.com/maps/search/%E5%9F%BA%E9%9A%86+%E8%81%9A%E6%A8%82%E7%A4%BE" target="_blank" rel="noopener">在地圖上找聚樂社 ↗</a><a href="https://www.google.com/maps/search/%E5%9F%BA%E9%9A%86+%E5%A5%A0%E6%BF%9F%E5%AE%AE" target="_blank" rel="noopener">在地圖上找奠濟宮（得意堂）↗</a></div>`;
  let h=`<ul>${c.li.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  if(c.kind==='gc')h+=`<div class="gc">${GC.map(([z,m])=>`<button data-gc="${m}">${z}</button>`).join('')}</div>`;
  return h;
}
let openId=null;
function openCard(id){
  const c=CARDS.find(x=>x.id===id);openId=id;
  const same=CARDS.filter(x=>x.t===c.t),i=same.indexOf(c),nxt=same[i+1];
  $('#mBody').innerHTML=`<div class="thumb ${c.r?'r':''}"><span class="ph">${c.ph}</span></div><div class="body"><div class="cat">${topicOf(c.t).name}</div><h3 id="mTitle">${c.title}</h3>${cardBody(c)}<div class="acts"><button data-close>關閉</button>${nxt?`<button class="nx" data-next="${nxt.id}">下一則 →</button>`:''}</div></div>`;
  $('#modal').classList.add('show');$('#modal .x').focus();
}
function closeCard(){if(!openId)return;const c=CARDS.find(x=>x.id===openId),before=done(c.t);seen.add(openId);saveSeen();openId=null;$('#modal').classList.remove('show');grid();collect();if(!before&&done(c.t))stampFx(topicOf(c.t))}
$('#modal').onclick=e=>{
  if(e.target===$('#modal')||e.target.closest('[data-close]'))return closeCard();
  const n=e.target.closest('[data-next]');if(n){const c=CARDS.find(x=>x.id===openId),before=done(c.t);seen.add(openId);saveSeen();grid();collect();if(!before&&done(c.t))stampFx(topicOf(c.t));openCard(n.dataset.next);return}
  const s=e.target.closest('[data-snd]');if(s)oneShot(s.dataset.snd);
  const g=e.target.closest('[data-gc]');if(g){initAudio();if(ctx){const o=gains.suona,t=ctx.currentTime+.02;o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(1,t);SYN.suona(t,o,+g.dataset.gc,.45);setTimeout(()=>{if(!playing)o.gain.setTargetAtTime(0,ctx.currentTime,.1)},700)}}
};
function stampFx(t){$('#stampTxt').innerHTML=t.seal[0]+'<br>'+t.seal[1];const fx=$('#stampFx');fx.classList.add('show');initAudio();if(ctx)SYN.gu(ctx.currentTime+.35,master);setTimeout(()=>fx.classList.remove('show'),1500)}

/* ---------------- mixer ---------------- */
const LAY=[ // x%, y% of floor (排場 half circle, 頭手 centre front / 出陣 procession)
  [{x:17,y:66},{x:33,y:40},{x:50,y:74},{x:67,y:40},{x:83,y:66}],
  [{x:14,y:28},{x:32,y:40},{x:50,y:52},{x:68,y:64},{x:86,y:76}]
];
let scene=0,place={},muted=new Set(),solo=null,openSpot=null;
const floor=$('#floor'),dock=$('#dock');
dock.insertAdjacentHTML('beforeend',ORDER.map(k=>`<div class="slot" data-slot="${k}"><div class="gh"></div><div class="dn">${INST[k].name}</div></div>`).join(''));
floor.insertAdjacentHTML('beforeend',LAY[0].map((p,i)=>`<div class="spot" data-i="${i}"></div>`).join(''));
const chImg=k=>`<img class="ch" data-k="${k}" src="${INST[k].img}" alt="${INST[k].name}" draggable="false" style="height:min(${INST[k].h}px,${(INST[k].h/7.5).toFixed(1)}vw)">`;
function render(){
  ORDER.forEach(k=>{const sl=$(`[data-slot="${k}"]`),gh=sl.querySelector('.gh'),inDock=place[k]==null;sl.classList.toggle('has',inDock);gh.innerHTML=inDock?chImg(k).replace('style="height:min(','style="height:min(').replace(/height:min\((\d+)px/,(m,h)=>`height:min(${Math.round(h*.68)}px`):''});
  $$('.spot').forEach((sp,i)=>{const p=LAY[scene][i];sp.style.left=p.x+'%';sp.style.top=p.y+'%';const k=ORDER.find(k=>place[k]===i);sp.className='spot'+(k?' on':'')+(k&&muted.has(k)?' muted':'')+(k&&openSpot===k?' open':'');sp.dataset.k=k||'';
    sp.innerHTML=k?`<div class="menu" style="bottom:${Math.round(Math.min(INST[k].h,innerWidth*INST[k].h/750))+34}px"><button data-act="solo" class="${solo===k?'on':''}">獨奏</button><button data-act="mute" class="${muted.has(k)?'on':''}">靜音</button><button data-act="off">下台</button></div>${chImg(k)}<div class="eq"><i></i><i></i><i></i><i></i><i></i></div>`:''});
  const n=ORDER.filter(k=>place[k]!=null).length;$('#onCnt').textContent=`台上 ${n} / 5`;$('#hint').style.display=n?'none':'';
}
let drag=null;
document.addEventListener('pointerdown',e=>{
  const im=e.target.closest('.ch');if(!im||e.target.closest('.menu'))return;
  e.preventDefault();drag={k:im.dataset.k,x:e.clientX,y:e.clientY,moved:false,from:place[im.dataset.k]};
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;const g=document.createElement('img');g.src=INST[drag.k].img;g.className='ghost';g.style.height=Math.min(INST[drag.k].h,window.innerWidth/7.5*INST[drag.k].h/100*7.5/1)+'px';document.body.appendChild(g);drag.g=g;openSpot=null;render()}
  if(drag.moved){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';const t=target(e);$$('.spot').forEach((s,i)=>s.classList.toggle('hot',i===t))}
});
function target(e){const r=floor.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top-40||e.clientY>r.bottom)return null;let best=null,bd=1e9;$$('.spot').forEach((s,i)=>{const b=s.getBoundingClientRect(),d=Math.hypot(e.clientX-(b.left+b.width/2),e.clientY-(b.top+b.height/2)-60);if(d<bd){bd=d;best=i}});return best}
document.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;drag=null;
  if(!d.moved){ // tap
    if(d.from==null){const free=[0,1,2,3,4].find(i=>!Object.values(place).includes(i));if(free!=null){place[d.k]=free;oneShot(d.k)}}
    else openSpot=openSpot===d.k?null:d.k;
    render();return;
  }
  d.g.remove();$$('.spot').forEach(s=>s.classList.remove('hot'));
  const t=target(e);
  if(t==null){place[d.k]=null;muted.delete(d.k);if(solo===d.k)solo=null}
  else{const other=ORDER.find(k=>k!==d.k&&place[k]===t);if(other)place[other]=d.from??null;place[d.k]=t;oneShot(d.k)}
  render();
});
floor.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const k=b.closest('.spot').dataset.k;
  if(b.dataset.act==='solo')solo=solo===k?null:k;if(b.dataset.act==='mute'){muted.has(k)?muted.delete(k):muted.add(k)}if(b.dataset.act==='off'){place[k]=null;muted.delete(k);if(solo===k)solo=null;openSpot=null}render()});
document.addEventListener('click',e=>{if(openSpot&&!e.target.closest('.spot')){openSpot=null;render()}},true);
$('#go').onclick=()=>{if(playing&&mode==='mixer')return stop();if(!ORDER.some(k=>place[k]!=null)){$('#hint').animate([{transform:'translate(-50%,-50%) scale(1.15)'},{transform:'translate(-50%,-50%)'}],400);return}start('mixer')};
$('#reset').onclick=()=>{place={};muted.clear();solo=null;openSpot=null;if(mode==='mixer')stop();render()};
function seg(id,fn){$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$$(id+' button').forEach(x=>x.classList.toggle('on',x===b));fn(+b.dataset.v)}}
seg('#song',v=>{song=v});seg('#tempo',v=>{bpm=v});seg('#scene',v=>{scene=v;render()});
function syncUI(){$('#go').textContent=playing&&mode==='mixer'?'■ 停止':'▶ 開始合奏';$('#mixer').classList.toggle('playing',playing&&mode==='mixer')}

/* record */
let mr=null,chunks=[];
async function saveFile(name,blob){
  try{const dl=window.claude&&await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:blob});return true}}catch(e){}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();return true}catch(e){return false}
}
if(!window.MediaRecorder)$('#rec').style.display='none';
$('#rec').onclick=()=>{
  initAudio();if(!recDest)return;
  if(mr){mr.stop();return}
  chunks=[];mr=new MediaRecorder(recDest.stream);mr.ondataavailable=e=>chunks.push(e.data);
  mr.onstop=()=>{saveFile('我的北管合奏.'+((mr.mimeType||'').includes('mp4')?'m4a':'webm'),new Blob(chunks,{type:mr.mimeType||'audio/webm'}));mr=null;$('#rec').classList.remove('on');$('#rec span').textContent='錄下我的合奏'};
  mr.start();$('#rec').classList.add('on');$('#rec span').textContent='停止並下載';
  if(!playing&&ORDER.some(k=>place[k]!=null))start('mixer');
};

/* quiz */
function quizNew(){quizMissing=ORDER[Math.floor(Math.random()*5)];$('#qRes').textContent='';$('#qz').innerHTML=ORDER.map(k=>`<button data-q="${k}"><img src="${INST[k].img}" alt="">${INST[k].name}</button>`).join('');start('quiz')}
$('#quizBtn').onclick=()=>{$('#quizOv').classList.add('show');quizNew()};
$('#qNext').onclick=quizNew;$('#qAgain').onclick=()=>start('quiz');
$('#qz').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const ok=b.dataset.q===quizMissing;b.classList.add(ok?'ok':'no');if(ok){$(`[data-q="${quizMissing}"]`).classList.add('ok');$('#qRes').textContent=`答對了！少了${INST[quizMissing].name}`;stop();oneShot(quizMissing)}else $('#qRes').textContent='再聽聽看～'};
$('#quizOv').onclick=e=>{if(e.target===$('#quizOv')||e.target.closest('[data-close]')){$('#quizOv').classList.remove('show');stop()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#modal').classList.contains('show'))closeCard();if($('#quizOv').classList.contains('show')){$('#quizOv').classList.remove('show');stop()}}});

/* ---------------- collect / certificate ---------------- */
function collect(){
  $('#seals').innerHTML=TOPICS.map(t=>`<div class="sl"><div class="sc ${done(t.id)?'f':''}">${t.seal[0]}<br>${t.seal[1]}</div><small>${t.name}</small></div>`).join('');
  $('#certSeals').innerHTML=TOPICS.map(t=>`<span class="ms ${done(t.id)?'f':''}">${t.seal[0]}<br>${t.seal[1]}</span>`).join('');
  const n=doneCount();$('#cnt').textContent=`${n} / 5`;
  $('#certMsg').textContent=n<5?`還差 ${5-n} 枚印章，就能下載證書`:'印章收集完成！輸入名字下載證書';
}
$('#nameIn').oninput=e=>{$('#certName').textContent=e.target.value.trim()};
const logoImg=new Image();logoImg.src='img/logo.webp';
$('#certBtn').onclick=async()=>{
  if(doneCount()<5){$('#certMsg').animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],300);return}
  const W=1320,H=930,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#f2cf84';g.fillRect(0,0,W,H);g.fillStyle='#fff8ea';g.fillRect(36,36,W-72,H-72);g.strokeStyle='#5b3a26';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72);
  g.textAlign='center';g.fillStyle='#9e2128';g.font='900 92px "Noto Sans TC",sans-serif';g.fillText('結 業 證 書',W/2,230);
  g.fillStyle='#74512e';g.font='900 36px "Noto Sans TC",sans-serif';g.fillText('基 隆 北 管 小 子 弟',W/2,300);
  g.fillStyle='#5b3a26';g.font='900 64px "Noto Sans TC",sans-serif';g.fillText($('#nameIn').value.trim()||'　',W/2,450);g.fillRect(W/2-300,480,600,4);
  g.font='700 30px "Noto Sans TC",sans-serif';g.fillText('完成「聲生不息」五大主題，特頒此證',W/2,560);
  TOPICS.forEach((t,i)=>{const x=W/2+(i-2)*150,y=700;g.save();g.translate(x,y);g.rotate(-.14);g.strokeStyle='#9e2128';g.lineWidth=6;g.beginPath();g.arc(0,0,58,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,48,0,7);g.stroke();g.fillStyle='#9e2128';g.font='900 32px "Noto Sans TC",sans-serif';g.fillText(t.seal[0],0,-6);g.fillText(t.seal[1],0,32);g.restore()});
  try{g.drawImage(logoImg,W-250,H-250,180,147)}catch(e){}
  const d=new Date();g.fillStyle='#74512e';g.font='700 24px "Noto Sans TC",sans-serif';g.textAlign='left';g.fillText(`${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日`,90,H-100);
  c.toBlob(b=>saveFile('北管小子弟結業證書.png',b).then(ok=>{$('#certMsg').textContent=ok?'證書已送出下載！':'這裡無法下載，請在瀏覽器開啟網站再試'}),'image/png');
};
$('#clearBtn').onclick=()=>{seen=new Set();saveSeen();grid();collect()};

/* ---------------- opening ---------------- */
const op=$('#opening');
const finish=()=>{op.classList.add('gone');document.body.classList.remove('intro')};
if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();
else{setTimeout(()=>op.classList.add('open'),450);setTimeout(()=>op.classList.add('gone'),1900);setTimeout(()=>document.body.classList.remove('intro'),3200);
  op.onclick=()=>{op.classList.add('open');setTimeout(finish,600)}}
filter('all');collect();render();
}
