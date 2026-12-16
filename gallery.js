import { projects, resume, spreads, projectCover, designNotes, fullImage, thumbnail, mobileImage } from './projects.js';

const app = document.querySelector('#app');
const nav = document.querySelector('#nav');
const language = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
let dark = localStorage.getItem('garage-theme') !== 'light';
document.documentElement.dataset.theme = dark ? 'dark' : 'light';

let chinese = localStorage.getItem('garage-language') === 'zh';
let cleanup;
let activeProject;
let lastRoute;
const tr = (en, zh) => chinese ? zh : en;
const name = project => tr(project.en,project.zh);
const type = project => {
  if (project.student) return tr('Student work','学生作品');
  if (['auto','suv'].includes(project.kind)) return tr('Vehicle','汽车');
  if (['dog','humanoid'].includes(project.kind)) return tr('Robot','机器人');
  return tr('Product / model','产品 / 模型');
};
const picture = (src,alt) => '<img src="'+src+'" alt="'+alt+'" loading="lazy" draggable="false">';
const page = document.body.dataset.page;
function imageSource(src) {
  const mobile = mobileImage(src);
  const full = fullImage(src);
  const responsive = mobile ? ' srcset="'+mobile+' 1080w, '+full+' '+(Number(src.slice(-6,-4))>=30?2400:2200)+'w" sizes="100vw"' : '';
  return 'src="'+full+'"'+responsive;
}
const link = project => page ? './'+project.id+'.html' : '#project/'+project.id;
const homeLink = page && page !== 'index' ? './' : '';

const officialLinks = {
  u10: ['https://www.yangwangauto.com/dingyao.html','YANGWANG Dingyao · Official page','仰望鼎曜 · 官方页面'],
  bao5: ['https://www.fangchengbao.com/bao5','Bao 5 · Official page','豹 5 · 官方页面'],
  tai3: ['https://www.fangchengbao.com/tai3','Tai 3 · Official page','钛 3 · 官方页面'],
  u7: ['https://www.yangwangauto.com/c-u7','YANGWANG U7 · Official page','仰望 U7 · 官方页面'],
  qinl: ['https://prod2.byd.com/cn/dynasty-home/models/qin/qin-l-dm-i','Qin L DM-i · Official page','秦 L DM-i · 官方页面'],
  magicdog: ['https://www.magiclabglobal.com/products/magicdog-y1/','MagicDog Y1 · Official page','MagicDog Y1 · 官方页面'],
  magichand: ['https://www.magiclab.top/en/parts/hand','MagicHand · Official page','MagicHand · 官方页面'],
  'robot-arm': ['https://www.magiclab.top/en/magicarm-r1','MagicLab · Related product: MagicArm R1','魔法原子 · 相关产品 MagicArm R1']
};



function officialLink(project) {
  const entry=officialLinks[project.id];
  if (!entry) return '';
  const [url,en,zh]=entry;
  return `<p class="official"><a href="${url}" target="_blank" rel="noopener noreferrer">${tr(en,zh)} ↗</a></p>`;
}

const features = [
  [0,16,'YANGWANG','仰望','U10 Concept','U10 概念车'],
  [5,5,'MagicLab','魔法原子','MagicDog Y1','MagicDog Y1'],
  [1,19,'FANGCHENGBAO','方程豹','Bao 5','豹 5'],
  [3,26,'YANGWANG','仰望','U7','U7']
];
let selected = 0;
let filter = 0;
const category = p => p.personal ? 3 : ['auto','suv'].includes(p.kind) ? 1 : 2;
const arrow = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';

// Extend the empty grid between B and C in two-cell strips, keeping every figure at its original scale.
function compactCover(){
  const label=tr('Concepts A, B and C','方案 A、B、C 对比');
  const strip='<span class="grid-extension"></span>'.repeat(12);
  return `<div class="compact-cover" role="img" aria-label="${label}">
    ${strip}<span class="concept-trio"></span>${strip}
  </div>`;
}

function indexGrid(){
  const groups = [tr('All','全部'),tr('Automotive','汽车'),tr('Industrial','工业设计'),tr('Personal','个人项目')];
  const divider = `<h3 class="personal-divider" ${filter?'hidden':''}>${tr('Personal Projects','个人项目')}</h3>`;
  return `<section class="index"><div class="index-head"><h2>${tr('Project index','项目索引')}<sup>${projects.length}</sup></h2>
    <div class="filters">${groups.map((label,i)=>`<button data-filter="${i}" aria-pressed="${filter===i}">${label}</button>`).join('')}</div></div>
    <div class="cards">${projects.map((p,i)=>`${p.personal && !projects[i-1]?.personal ? divider : ''}<a class="card" href="${link(p)}" data-group="${category(p)}" ${filter && filter!==category(p)?'hidden':''}>
      <figure class="protected project-cover">${picture(thumbnail(projectCover(p)),name(p))}</figure>
      <div class="card-caption"><span class="tag">${p.number}</span><h3>${name(p)}</h3><span aria-hidden="true">↗</span></div>
    </a>`).join('')}</div></section>`;
}

function slide(){
  const [id,page,en,zh,model,local] = features[selected];
  const film=projects[id].film;
  const media=film
    ? `<video muted playsinline preload="none" poster="${film.poster}" src="${film.src}" aria-hidden="true"></video>`
    : `<img fetchpriority="high" ${imageSource(spreads(page))} alt="">`;
  return `<a class="visual protected slide-${page}" href="${link(projects[id])}" aria-label="${name(projects[id])}">${media}</a>
    <div class="copy"><p class="kicker">${id===5?tr('Industrial design','工业设计'):tr('Automotive exterior','汽车外观设计')}</p>
    <h1><b>${tr(en,zh)}</b><br>${tr(model,local)}</h1>
    <a class="cta" href="${link(projects[id])}">${tr('View project','查看项目')}${arrow}</a></div>`;
}

function showcase(){
  return `<section id="work" class="showcase" aria-label="${tr('Featured work','精选作品')}">
    <div class="slide" aria-live="polite">${slide()}</div>
    <div class="deck"><div class="step"><button aria-label="${tr('Previous','上一个')}" data-step="-1">${arrow}</button>
    <button aria-label="${tr('Next','下一个')}" data-step="1">${arrow}</button>
    <button data-rotation type="button"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path/></svg></button>
    <span class="count">0${selected+1}</span><span class="track" style="--progress:${25*(selected+1)}%"></span>04</div>
    <div class="thumbs">${features.map(([id,page],i)=>`<button class="protected" data-select="${i}" aria-label="${name(projects[id])}" aria-pressed="${i===selected}">${picture(thumbnail(projects[id].film?.poster ?? spreads(page)),'')}</button>`).join('')}</div></div>
  </section>${indexGrid()}`;
}

function bindWork(disposers){
  const hero=app.querySelector('.showcase');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=hero?.querySelector('[data-rotation]');
  let visible=false, paused=reduced.matches, timer, generation=0;
  function syncPlayback(){
    clearTimeout(timer);
    const current=++generation;
    const video=hero.querySelector('video');
    const label=paused?tr('Play slideshow','播放轮播'):tr('Pause slideshow','暂停轮播');
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
    toggle.querySelector('path').setAttribute('d',paused?'M5 2L16 9 5 16Z':'M4 3h4v12H4zM11 3h4v12h-4z');
    if(!visible || paused || document.hidden){
      video?.pause();
      return;
    }
    const advance=()=>{if(current===generation) show(selected+1)};
    function schedule(delay){
      if(current!==generation) return;
      clearTimeout(timer);
      timer=setTimeout(advance,delay);
    }
    if(!video) return schedule(5000);
    if(video.ended) return advance();
    video.onended=advance;
    video.onerror=()=>schedule(5000);
    video.onplaying=()=>{if(current===generation) clearTimeout(timer)};
    video.onwaiting=()=>schedule(12000);
    if(video.paused){
      schedule(12000);
      video.play().catch(()=>schedule(5000));
    }
  }
  function applyMotionPreference(){
    paused=reduced.matches;
    syncPlayback();
  }
  function show(i){
    selected=(i+features.length)%features.length;
    hero.querySelector('video')?.pause();
    hero.querySelector('.slide').innerHTML=slide();
    syncPlayback();
    hero.querySelector('.count').textContent='0'+(selected+1);
    hero.querySelector('.track').style.setProperty('--progress',25*(selected+1)+'%');
    hero.querySelectorAll('[data-select]').forEach((b,j)=>b.setAttribute('aria-pressed',j===selected));
  }
  if(hero){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(hero);
    toggle.onclick=()=>{paused=!paused;syncPlayback()};
    syncPlayback();
    reduced.addEventListener('change',applyMotionPreference);
    document.addEventListener('visibilitychange',syncPlayback);
    disposers.push(()=>{
      observer.disconnect();
      generation++;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',syncPlayback);
      reduced.removeEventListener('change',applyMotionPreference);
      hero.querySelector('video')?.pause();
    });
    hero.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(selected+Number(b.dataset.step)));
    hero.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>show(Number(b.dataset.select)));
    hero.onkeydown=e=>{
      if(e.key==='ArrowRight') show(selected+1);
      if(e.key==='ArrowLeft') show(selected-1);
    };
    let start;
    hero.ontouchstart=e=>start=e.touches[0];
    hero.ontouchend=e=>{
      const t=e.changedTouches[0],dx=t.clientX-start.clientX;
      if(Math.abs(dx)>Math.max(45,Math.abs(t.clientY-start.clientY))) show(selected-Math.sign(dx));
    };
  }
  const buttons=app.querySelectorAll('[data-filter]');
  buttons.forEach((b,i)=>b.onclick=()=>{
    filter=i;
    app.querySelector('.personal-divider').hidden=filter!==0;
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
    app.querySelectorAll('.card').forEach(a=>a.hidden=!!i && Number(a.dataset.group)!==i);
  });
}

const venue = () => dark ? tr('3D Garage','3D 车库') : tr('3D Park','3D 公园');
const homeTitle = () => dark ? tr("GW's Design Garage","王高翔的设计车库") : tr("GW's Design Park","王高翔的设计公园");

function home() {
  return `<section class="garage"><div class="heading"><div><p class="tag">${tr('AUTOMOTIVE EXTERIOR / INDUSTRIAL DESIGN','汽车外观 / 工业设计')}</p><h1>${homeTitle().replace('王高翔的','<span class="park-owner">王高翔的</span>')}</h1></div><p class="edition">WANG GAOXIANG <span> / </span> 2026</p></div>
  <div class="viewport"><div class="hud"><span><i></i> ${venue().toUpperCase()}</span><div><button data-sound type="button" aria-pressed="false" title="${tr('Toggle sound effects','切换音效')}">${tr('Sound','音效')}</button></div></div>
  <div id="garage-model" aria-hidden="true"></div><div id="garage-pins">${dark?`<button class="park-exit" type="button" hidden aria-label="${tr('Exit to 3D Park','前往浅色 3D 公园')}" title="${tr('Exit to 3D Park','前往浅色 3D 公园')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2h4v12h2v-2h2v-2h3v5h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3v-5h3v2h2v2h2z"/></svg></button>`:''}</div><p id="fallback" class="fallback">${tr('Browse the project index below.','请使用下方项目索引。')}</p>
  <div class="zoom"><button data-zoom="1.25" aria-label="${tr('Zoom in','放大')}">+</button><button data-zoom="0.8" aria-label="${tr('Zoom out','缩小')}">−</button><button data-zoom="0" aria-label="${tr('Reset view','复位')}">⟲</button></div><div class="scene-footer"><span>${tr('Drag to rotate · Select a model','拖动旋转 · 点击模型查看详情')}</span><span>${projects.length} ${tr('EXHIBITS','件展品')}</span></div></div>
  ${showcase()}</section>`;
}

// Original 1920 × 1080 slide coordinates followed by optional crop percentages (L,T,R,B).
const compactLayouts={
  1: [[1,856,1002,209,53,21.077,0.0,22.842,0.0]],
  3: [[4,0,0,1920,1080]],
  4: [[5,1618,532,292,510],[6,1618,22,292,510],[7,688,532,289,510],[8,8,-70,667,1176],[9,688,30,289,510],[10,1030,22,585,1023]],
  5: [[11,0,4,1920,1072]],
  8: [[1,856,1002,209,53,21.077,0.0,22.842,0.0]],
  9: [[28,-195,169,1620,911,13.665,0.0,0.0,14.581],[29,1134,519,924,561,8.543,0.0,0.0,1.33],[30,1501,-4,519,530],[31,1134,-5,378,532]],
  10: [[32,0,0,1920,1080]],
  11: [[33,541,171,435,737],[34,79,171,434,737],[35,1004,171,404,737],[36,1436,171,404,737]],
  12: [[37,0,0,1920,1080]],
  13: [[38,0,0,1920,1080]],
  14: [[39,0,0,1920,1080]],
  15: [[1,856,1002,209,53,21.077,0.0,22.842,0.0]],
  16: [[40,-134,224,1145,856,5.057,34.45,0.0,0.0],[41,1504,498,416,582,17.081,8.148,0.0,25.561],[42,947,-2,784,508],[43,947,504,576,576],[44,1519,-57,424,563]],
  17: [[45,0,0,1920,1080]],
  18: [[46,0,0,733,1080],[47,629,0,733,1080],[48,1310,0,733,1080]],
  19: [[49,0,4,1920,1072]],
  20: [[50,0,4,1927,1076]],
};

function compactImage([id,x,y,w,h,l=0,t=0,r=0,b=0]){
  const box=`left:${x/19.2}%;top:${y/10.8}%;width:${w/19.2}%;height:${h/10.8}%`;
  const crop=`width:${10000/(100-l-r)}%;height:${10000/(100-t-b)}%;transform:translate(-${l}%,-${t}%)`;
  return `<span data-art="${id}" style="${box}"><img src="assets/2026/compact/${String(id).padStart(2,'0')}.webp" style="${crop}" alt="" loading="lazy" draggable="false"></span>`;
}

function compactGallery(){
  const plans=[
    ['A','Atom','原子',1,
      tr('A distinctive light symbol for a general-purpose robot with a neutral personality.','泛用外观，以原子灯效强化视觉记忆与交互。高识别度，弱角色个性。')],
    ['B','Mountaineer','攀登者',8,
      tr('Robust volumes and tactical details for outdoor guiding and rescue.','户外导览与救援，以战术机能风格强化体量感。强健、可靠。')],
    ['C','Butler','阿尔弗雷德',15,
      tr('Refined detailing for indoor tours and event reception in upscale venues.','室内导览与活动接待，以精致科技感匹配高端场所。精致、轻奢、得体。')]
  ];
  const captions=[
    [null,tr('Atom sketches','原子概念草图'),tr('Blue light studies','蓝色灯效推敲'),tr('Full-body views','整机多视图')],
    [tr('Strength and reliability','强健、可靠'),tr('Outdoor equipment sketches','户外装备造型草图'),tr('Rescue light studies','救援灯效设计'),tr('Camouflage views','迷彩多视图'),tr('Earth-tone views','大地色多视图'),tr('Mountain guide','山地导览场景')],
    [tr('Refinement and understated luxury','精致、轻奢、得体'),tr('Torso sketches','躯干草图'),tr('Visor and shell studies','面罩与外壳推敲'),tr('Full-body views','整机多视图'),tr('Reception scene','接待场景')]
  ];
  return `<figure class="protected compact-lead">${compactCover()}</figure>`+plans.map(([letter,en,zh,start,brief],index)=>{
    const title=tr(en,zh);
    const board=page=>{
      const caption=captions[index][page-start-1];
      return `<figure class="compact-board protected board-${page}" role="img" aria-label="${title} · ${caption}">
        ${compactLayouts[page].map(compactImage).join('')}
        ${page===start+1?`<figcaption>${caption}</figcaption>`:''}
      </figure>`;
    };
    const studies=letter==='A'?[3,4]:[start+1,start+2];
    const renders=letter==='A'?[5]:letter==='B'?[11,12,13,14]:[18,19,20];
    return `<section class="compact-plan">
      <header><div><span>PLAN ${letter}</span><h2>${title}</h2></div>
      <p>${brief}</p><div class="compact-mark">${compactLayouts[start].map(compactImage).join('')}</div></header>
      <div class="compact-studies" role="region" tabindex="0" aria-label="${title} · ${tr('References and sketches','参考图与草图')}">
        ${studies.map(board).join('')}
      </div>
      ${renders.map(board).join('')}
    </section>`;
  }).join('');
}

const racingPlates={
  'render-05': [2560,1440,'Front, side and three-quarter views','正面、侧面和四分之三视角'],
  'render-06': [1125,2000,'Chest graphic and shoulder motor','胸甲编号与肩部电机'],
  'render-08': [1125,2000,'Overhead view of head and chest','头部与胸甲俯视'],
  'render-07': [1125,2000,'Back and shoulder assembly','背部与肩部结构'],
  'render-03': [2560,1440,'From concept sketches to the 3D form','从草图到三维形态'],
  'render-04': [2560,1440,'Three-view line study','三视图线稿'],
  'sketch-07': [1600,1078,'Aircraft studies','飞机造型参考'],
  'sketch-08': [682,974,'Racing livery','赛车涂装参考'],
  'sketch-09': [960,540,'Sports car bodywork','跑车车身参考'],
  'sketch-14': [960,640,'Cybertruck profile','Cybertruck 侧面参考'],
  'render-11': [1125,2000,'Front view','正视图'],
  'render-10': [1125,2000,'Side profile','侧视图'],
  'render-09': [1125,2000,'Three-quarter view','四分之三视角'],
  'render-12': [1125,2000,'Upper body from above','上身俯视'],
  'render-13': [1125,2000,'Head ring and torso','头环与躯干'],
  'sketch-20': [2560,1440,'Three racing concepts','三套竞速设计方向'],
  'sketch-11': [2560,1440,'Booster proportions','推进器比例推敲'],
  'sketch-12': [1522,1455,'Booster shoulder study','推进器肩部造型'],
  'sketch-13': [2057,1505,'Booster in magenta','品红推进器'],
  'sketch-15': [2560,1440,'Geometry Metal views','几何金属多视图'],
  'sketch-16': [1738,1779,'Chest volume study','胸甲体量研究'],
  'sketch-17': [951,1647,'Silver body study','银色全身草图'],
  'sketch-18': [2560,1440,'Speed Machine proportions','速度机械多视图'],
  'sketch-19': [955,982,'Speed Machine in orange','橙色速度机械']
};

function racingPlate(type,n,crop='',alt=''){
  const key=type+'-'+String(n).padStart(2,'0');
  const [width,height,label,local]=racingPlates[key];
  return `<figure class="protected ${crop}"><img src="assets/2026/racing/${key}.webp" alt="${alt||tr(label,local)}" width="${width}" height="${height}" loading="lazy" draggable="false"></figure>`;
}

function sketchSheet(){
  const sketch=(...args)=>racingPlate('sketch',...args);
  const studies=[
    ['A','Booster','推进器',
      `<div class="inspiration">${sketch(8)}${sketch(7,'engine',tr('Jet exhaust','喷气尾口参考'))}${sketch(9)}</div>`,
      sketch(11),sketch(12),sketch(13)],
    ['B','Geometry Metal','几何金属',
      `<div class="inspiration">${sketch(7,'aircraft',tr('Aircraft silhouettes','飞机轮廓参考'))}${sketch(14)}</div>`,
      sketch(15),sketch(16),sketch(17)],
    ['C','Speed Machine','速度机械',
      sketch(18),sketch(18,'torso',tr('Upper body study','上半身推敲')),sketch(19)]
  ];
  return `<div class="sketch-sheet">${studies.map(([id,en,zh,...panels])=>
    `<div class="study study-${id}"><h3><span>${id}</span>${tr(en,zh)}</h3>
      <div class="study-panels">${panels.join('')}</div></div>`).join('')}</div>`;
}

function racingGallery(){
  const sections=[
    ['Geometry Metal','几何金属',[[5],[6,8,7],[3],[4]]],
    ['Crystal Ring','水晶之环',[[11,10,9],[12,13]]],
    ['Concept sketches','概念草图',[[20]]]
  ];
  return sections.map(([en,zh,rows],i)=>`<section><h2>${tr(en,zh)}</h2>
    ${i===2?sketchSheet():''}
    ${rows.map(row=>`<div class="plate-row" style="--columns:${row.length}">
      ${row.map(n=>racingPlate(i===2?'sketch':'render',n)).join('')}
    </div>`).join('')}</section>`).join('');
}

// Keep the original U10 artwork intact and typeset its corrected captions at the board scale.
function boardCaption(src) {
  const caption = {
    'assets/2026/page-11.jpg': [1119, 718, 'Sketch research'],
    'assets/2026/page-12.jpg': [134, 524, 'Side view'],
    'assets/2026/page-13.jpg': [230, 137, 'Front &amp; rear design']
  }[src];
  if (!caption) return '';
  const [x,y,label] = caption;
  const second = label === 'Sketch research' ? '' : '<text y="34">Sketch research</text>';
  return '<svg class="board-caption" viewBox="0 0 2200 777" aria-hidden="true"><g transform="translate('+x+' '+y+')"><rect x="-6" y="-6" width="200" height="'+(second?48:27)+'" fill="black"/><text y="13">'+label+'</text>'+second+'</g></svg>';
}

function projectImages(p) {
  const pages=Array.from({length:p.last-p.first+1},(_,i)=>p.first+i);
  const first=p.id==='u10'?p.first:p.cover;
  return [first,...pages.filter(page=>page!==first)].map(page=>[
    spreads(page),name(p)+' · '+(page-p.first+1)
  ]);
}

function projectFilm(p) {
  if (!p.film) return '';
  const autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<video class="project-film" controls playsinline muted ${autoplay?'autoplay':''}
    width="${p.film.width}" height="${p.film.height}" preload="metadata" ${p.film.poster?`poster="${p.film.poster}"`:''} src="${p.film.src}"
    aria-label="${name(p)} · ${tr('Concept film','概念影片')}">
    <a href="${p.film.src}">${tr('Watch the film','观看影片')}</a>
  </video>`;
}

function modelViewer(){
  return `<section class="studio" aria-label="${tr('Interactive 3D model','交互式三维模型')}">
    <div class="studio-stage" tabindex="0" aria-label="${tr('Use arrow keys to rotate, plus or minus to zoom','方向键旋转，加减键缩放')}"></div>
    <div class="studio-title"><i></i> ${tr('3D MODEL','三维模型')} <span>/ 07</span></div>
    <div class="studio-presets" hidden>${[tr('Full body','全身'),tr('Head','头部'),tr('Knee','膝关节'),tr('Chest','胸甲'),tr('Motor','电机')].map((v,i)=>`<button data-view="${i}" aria-pressed="${i===0}">${v}</button>`).join('')}</div>
    <div class="gait" hidden>
      <button data-run data-play="${tr('Run','跑步')}" data-pause="${tr('Pause','暂停')}" data-resume="${tr('Resume','继续')}"><span></span>${tr('Run','跑步')}</button>
      <button data-speed aria-label="${tr('Slow motion','慢动作')}" aria-pressed="false">0.5×</button>
    </div>
    <div class="studio-tools" hidden><button data-action="in" aria-label="${tr('Zoom in','放大')}">+</button><button data-action="out" aria-label="${tr('Zoom out','缩小')}">−</button><button data-action="reset" aria-label="${tr('Reset view','复位')}">⟲</button></div>
    <p class="studio-hint">${tr('Drag to orbit · Pinch or scroll to zoom','拖动旋转 · 双指或滚轮缩放')}</p>
    <p role="status" data-error="${tr('3D view unavailable. See the gallery below.','三维预览暂不可用，请查看下方图集。')}">${tr('Loading model…','模型加载中…')}</p>
  </section>`;
}

function collaborator(){
  return `<aside class="collaborator">
    <a href="https://www.instagram.com/varyho29/" target="_blank" rel="noopener noreferrer">
      <span><small>${tr('Collaborating designer','合作设计师')}</small>
      <strong>@varyho29</strong>
      <span class="designer-link">Instagram ${arrow}</span></span>
      <svg class="designer-qr" viewBox="-4 -4 37 37" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="currentColor" d="M0 0h7v1H0zM10 0h1v1H10zM15 0h2v1H15zM18 0h3v1H18zM22 0h7v1H22zM0 1h1v1H0zM6 1h1v1H6zM9 1h1v1H9zM12 1h1v1H12zM17 1h2v1H17zM22 1h1v1H22zM28 1h1v1H28zM0 2h1v1H0zM2 2h3v1H2zM6 2h1v1H6zM8 2h1v1H8zM10 2h1v1H10zM14 2h1v1H14zM16 2h1v1H16zM19 2h2v1H19zM22 2h1v1H22zM24 2h3v1H24zM28 2h1v1H28zM0 3h1v1H0zM2 3h3v1H2zM6 3h1v1H6zM8 3h1v1H8zM10 3h3v1H10zM17 3h1v1H17zM19 3h1v1H19zM22 3h1v1H22zM24 3h3v1H24zM28 3h1v1H28zM0 4h1v1H0zM2 4h3v1H2zM6 4h1v1H6zM8 4h1v1H8zM13 4h3v1H13zM17 4h3v1H17zM22 4h1v1H22zM24 4h3v1H24zM28 4h1v1H28zM0 5h1v1H0zM6 5h1v1H6zM8 5h2v1H8zM11 5h7v1H11zM20 5h1v1H20zM22 5h1v1H22zM28 5h1v1H28zM0 6h7v1H0zM8 6h1v1H8zM10 6h1v1H10zM12 6h1v1H12zM14 6h1v1H14zM16 6h1v1H16zM18 6h1v1H18zM20 6h1v1H20zM22 6h7v1H22zM8 7h1v1H8zM12 7h2v1H12zM16 7h1v1H16zM20 7h1v1H20zM0 8h1v1H0zM2 8h5v1H2zM9 8h2v1H9zM14 8h1v1H14zM17 8h1v1H17zM19 8h1v1H19zM22 8h5v1H22zM3 9h3v1H3zM7 9h2v1H7zM10 9h1v1H10zM12 9h1v1H12zM17 9h8v1H17zM28 9h1v1H28zM3 10h1v1H3zM5 10h2v1H5zM9 10h4v1H9zM15 10h2v1H15zM20 10h3v1H20zM2 11h1v1H2zM4 11h2v1H4zM7 11h2v1H7zM11 11h2v1H11zM14 11h2v1H14zM23 11h1v1H23zM25 11h1v1H25zM27 11h1v1H27zM1 12h3v1H1zM6 12h4v1H6zM11 12h1v1H11zM16 12h3v1H16zM25 12h2v1H25zM1 13h1v1H1zM5 13h1v1H5zM7 13h1v1H7zM9 13h2v1H9zM13 13h2v1H13zM17 13h6v1H17zM24 13h1v1H24zM28 13h1v1H28zM1 14h1v1H1zM5 14h2v1H5zM9 14h1v1H9zM13 14h3v1H13zM17 14h1v1H17zM22 14h2v1H22zM25 14h2v1H25zM0 15h2v1H0zM5 15h1v1H5zM8 15h3v1H8zM13 15h1v1H13zM19 15h1v1H19zM21 15h4v1H21zM27 15h1v1H27zM0 16h1v1H0zM4 16h3v1H4zM11 16h2v1H11zM14 16h4v1H14zM20 16h1v1H20zM23 16h1v1H23zM25 16h2v1H25zM0 17h1v1H0zM3 17h2v1H3zM9 17h1v1H9zM19 17h2v1H19zM22 17h3v1H22zM26 17h1v1H26zM28 17h1v1H28zM0 18h1v1H0zM2 18h1v1H2zM4 18h3v1H4zM8 18h1v1H8zM11 18h2v1H11zM15 18h3v1H15zM20 18h2v1H20zM23 18h1v1H23zM26 18h1v1H26zM0 19h1v1H0zM4 19h2v1H4zM7 19h3v1H7zM11 19h2v1H11zM14 19h1v1H14zM16 19h1v1H16zM18 19h3v1H18zM22 19h3v1H22zM27 19h1v1H27zM0 20h1v1H0zM2 20h2v1H2zM5 20h4v1H5zM10 20h2v1H10zM17 20h1v1H17zM20 20h5v1H20zM26 20h3v1H26zM8 21h2v1H8zM13 21h2v1H13zM16 21h1v1H16zM18 21h1v1H18zM20 21h1v1H20zM24 21h5v1H24zM0 22h7v1H0zM9 22h2v1H9zM13 22h3v1H13zM18 22h3v1H18zM22 22h1v1H22zM24 22h3v1H24zM0 23h1v1H0zM6 23h1v1H6zM8 23h3v1H8zM12 23h2v1H12zM15 23h1v1H15zM19 23h2v1H19zM24 23h1v1H24zM28 23h1v1H28zM0 24h1v1H0zM2 24h3v1H2zM6 24h1v1H6zM8 24h2v1H8zM14 24h1v1H14zM17 24h1v1H17zM20 24h5v1H20zM26 24h2v1H26zM0 25h1v1H0zM2 25h3v1H2zM6 25h1v1H6zM8 25h2v1H8zM12 25h2v1H12zM16 25h1v1H16zM19 25h1v1H19zM23 25h1v1H23zM25 25h4v1H25zM0 26h1v1H0zM2 26h3v1H2zM6 26h1v1H6zM8 26h5v1H8zM15 26h4v1H15zM22 26h6v1H22zM0 27h1v1H0zM6 27h1v1H6zM11 27h1v1H11zM14 27h2v1H14zM18 27h1v1H18zM20 27h1v1H20zM23 27h1v1H23zM25 27h1v1H25zM27 27h1v1H27zM0 28h7v1H0zM8 28h1v1H8zM11 28h2v1H11zM14 28h1v1H14zM16 28h2v1H16zM19 28h1v1H19zM21 28h1v1H21zM23 28h4v1H23z"/>
      </svg>
    </a>
  </aside>`;
}

function projectPage(p) {
  const nextProject = projects[(projects.indexOf(p)+1)%projects.length];
  return `<article class="project"><a class="back" href="${homeLink}#garage">← ${dark ? tr('Back to garage','返回车库') : tr('Back to park','返回公园')}</a><p class="tag">${p.number} / ${type(p)}</p><h1>${name(p)}<span>.</span></h1>
  ${projectFilm(p)}${p.id==='racing'?modelViewer():''}${p.id==='u10'?'<div class="u10-info"><div>':''}
  <p class="intro">${tr(p.descriptionEn,p.descriptionZh)}</p>
  ${officialLink(p)}${p.id==='u10'?`</div>${collaborator()}</div>`:''}${designNotes[p.id] ? `<section class="design-note"><h2>${tr('Design','设计说明')}</h2><p>${tr(...designNotes[p.id])}</p></section>` : ''}<section class="project-stream${p.id==='racing'?' racing-gallery':''}" aria-label="${tr('Project gallery','项目图集')}">
    ${p.id==='racing'?racingGallery():p.id==='compact'?compactGallery():projectImages(p).map(([src,label],i)=>`<figure class="protected"><img ${imageSource(src)} alt="${label}" loading="${i===0?'eager':'lazy'}" draggable="false">${boardCaption(src)}</figure>`).join('')}
  </section>
  <a class="next-project" href="${link(nextProject)}">${tr('Next project','下一个项目')} · ${name(nextProject)} →</a></article>`;
}

function about() {
  const sections = resume.map(([title,lines])=>`<section><h2>${tr(...title)}</h2><ul>${lines.map(line=>`<li>${tr(...line)}</li>`).join('')}</ul></section>`);
  return `<article class="about resume-sheet"><section class="resume-identity">
    <figure class="protected">${picture('assets/2026/portrait.jpg',tr('Wang Gaoxiang with a Fangchengbao vehicle','Wang Gaoxiang 与方程豹车型合影'))}</figure>
    <h1>Wang Gaoxiang</h1><h2>${tr('About me','关于我')}</h2>
    <p>${tr('Automotive Exterior & Industrial Designer','汽车外观与工业设计师')}</p>
    <a href="mailto:cottom@foxmail.com">cottom@foxmail.com ↗</a>
  </section><div>${sections.slice(1).join('')}</div><div>${sections[0]}</div></article>`;
}
const initialRoute = page === 'about' ? '#about' : page && page !== 'index' ? '#project/'+page : '';
async function render(route = location.hash || initialRoute) {
  cleanup?.();
  cleanup = undefined;
  document.documentElement.lang = tr('en','zh-CN');
  nav.setAttribute('aria-label',tr('Main navigation','主导航'));
  nav.querySelector('[href$="#garage"]').textContent = venue();
  nav.querySelector('[href$="about.html"],[href="#about"]').textContent = tr('About','关于');
  nav.querySelector('[href$="#work"]').textContent=tr('Work','作品');
  language.lang = tr('zh-CN','en');
  language.textContent = tr('中文','English');
  updateThemeButton();
  activeProject = projects.find(p=>route==='#project/'+p.id);
  app.innerHTML = activeProject ? projectPage(activeProject) : route==='#about' ? about() : home();
  document.title = activeProject ? name(activeProject)+' | Wang Gaoxiang'
    : route==='#about' ? tr('About Wang Gaoxiang | Industrial Designer','关于王高翔 | 工业设计师')
    : tr('Wang Gaoxiang | Automotive Exterior & Industrial Design Portfolio','王高翔 | 汽车外观与工业设计作品集');
  document.querySelector('meta[name="description"]').content = activeProject
    ? name(activeProject)+' — '+tr(activeProject.descriptionEn,activeProject.descriptionZh)
    : route==='#about' ? tr('Explore Wang Gaoxiang’s work at MagicLab, CYBERSPACE and BYD, along with his education and contact information.','王高翔的工作经历、教育背景和联系方式。曾就职于魔法原子、超境汽车及比亚迪。')
    : tr('Explore Wang Gaoxiang’s automotive exterior and industrial design portfolio, from BYD and YANGWANG vehicles to humanoid robots and interactive 3D models.','王高翔的汽车外观与工业设计作品集，涵盖仰望、方程豹、比亚迪车型、人形机器人及交互式三维模型。');
  if (lastRoute !== undefined && route !== lastRoute) window.scrollTo(0,0);
  if(route==="#work" && lastRoute!==route) document.querySelector("#work").scrollIntoView();
  lastRoute = route;

  const studio=app.querySelector('.studio');
  const disposers=[];
  bindWork(disposers);
  cleanup=()=>disposers.forEach(dispose=>dispose());
  if(studio){
    import('./model.js').then(({mountStudio})=>{
      if(studio.isConnected) disposers.push(mountStudio(studio));
    }).catch(()=>{
      const status=studio.querySelector('[role=status]');
      status.textContent=status.dataset.error;
    });
  }
  const host = document.querySelector('#garage-model');
  if (host) {
    const exit=app.querySelector('.park-exit');
    if(exit) exit.onclick=()=>{
      if(location.hash!=='#garage') history.replaceState(null,'','#garage');
      setTheme(false);
      window.scrollTo(0,0);
    };
    try {
      const { mountGarage } = await import('./scene.js');
      if (host?.isConnected) disposers.push(mountGarage(host,projects,name,link,dark,tr('Personal Projects','个人项目')));
    } catch {
      // The project index and image boards remain usable without WebGL.
    }
  }
}

for (const action of ['contextmenu','dragstart']) {
  document.addEventListener(action,event=>{
    if (event.target.closest?.('.protected')) event.preventDefault();
  });
}
function updateThemeButton() {
  themeButton.textContent = dark ? tr('Light','浅色') : tr('Dark','深色');
  themeButton.setAttribute('aria-pressed',String(dark));
}
themeButton.onclick = () => setTheme(!dark);
function setTheme(nextDark){
  dark = nextDark;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  localStorage.setItem('garage-theme',dark?'dark':'light');
  render();
};
language.onclick = () => {
  chinese = !chinese;
  localStorage.setItem('garage-language',tr('en','zh'));
  render();
};
window.addEventListener('hashchange',()=>render());
render();



let captureTimer;
function updateCaptureGuard() {
  document.documentElement.classList.toggle('capture-guard',document.hidden || Boolean(captureTimer));
}
document.addEventListener('visibilitychange',updateCaptureGuard);
document.addEventListener('keydown',event=>{
  if (event.key!=='PrintScreen') return;
  clearTimeout(captureTimer);
  captureTimer=setTimeout(()=>{
    captureTimer=undefined;
    updateCaptureGuard();
  },900);
  updateCaptureGuard();
});










