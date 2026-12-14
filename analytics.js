const id = document.currentScript.dataset.measurement;
const key = 'gw-analytics';
const panel = document.createElement('aside');
panel.id = 'analytics-choice';
panel.innerHTML = '<p></p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer"></a><button type="button"></button><button type="button"></button>';
const [message, privacy, decline, allow] = panel.children;
const settings = document.createElement('button');
settings.className = 'analytics-settings';
document.querySelector('footer').append(settings);
document.body.append(panel);
function translate() {
  const zh = document.documentElement.lang.startsWith('zh');
  settings.textContent = zh ? '统计设置' : 'Cookie settings';
  message.textContent = zh ? '允许 Google Analytics 使用 Cookie 统计访问来源、页面浏览和作品互动吗？可随时在页脚更改。' : 'Allow Google Analytics cookies to measure traffic sources, page views and project interactions? You can change this in the footer.';
  privacy.textContent = zh ? '数据用途' : 'How Google uses data';
  decline.textContent = zh ? '拒绝' : 'Decline';
  allow.textContent = zh ? '允许' : 'Allow';
}
translate();
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
settings.onclick = () => { panel.hidden=false; decline.focus(); };
let active=false;
function gtag(){ window.dataLayer.push(arguments); }
function start(){
  if(active)return;
  active=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=gtag;
  gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  gtag('js',new Date());
  gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(script);
}
function choose(value){
  localStorage.setItem(key,value);
  panel.hidden=true;
  if(value==='yes')start();
  else if(active){
    window['ga-disable-'+id]=true;
    active=false;
    for(const name of ['_ga','_ga_'+id.slice(2)])document.cookie=name+'=; Max-Age=0; Path=/';
    location.reload();
  }
}
allow.onclick=()=>choose('yes');
decline.onclick=()=>choose('no');
const choice=localStorage.getItem(key);
panel.hidden=choice==='yes'||choice==='no';
if(choice==='yes')start();
window.addEventListener('storage',e=>{if(e.key===key)location.reload()});
function track(name,params={}){
  if(active)gtag('event',name,{project_id:document.body.dataset.page,...params});
}
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('a[href^="mailto:"]'))track('contact_click');
  if(t.closest('[data-run].playing'))track('robot_run');
  if(t.closest('[data-view]'))track('robot_detail',{view_index:t.closest('[data-view]').dataset.view});
  if(t.closest('[data-zoom]'))track('garage_zoom');
});
let drag;
document.addEventListener('pointerdown',e=>{
  drag=e.target.closest('#garage-model canvas,.studio-stage canvas') ? [e.pointerId,e.clientX,e.clientY] : null;
},true);
document.addEventListener('pointerup',e=>{
  if(drag && drag[0]===e.pointerId && Math.hypot(e.clientX-drag[1],e.clientY-drag[2])>8)track('model_rotate');
  drag=null;
},true);
document.addEventListener('playing',e=>{
  if(e.target.matches('.project-film')&&!e.target.dataset.counted && active){
    e.target.dataset.counted='1';
    track('project_film_play',{autoplay_enabled:e.target.autoplay});
  }
},true);
