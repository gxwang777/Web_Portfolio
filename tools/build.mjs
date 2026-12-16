import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync, existsSync, unlinkSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { projects, projectCover, resume } from '../projects.js';
import { transformRig } from '../rig-codec.js';

import { optimizeImages } from './images.mjs';
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).href.replace(/\/$/, '') : '';
const out = 'dist/';
mkdirSync(out,{recursive:true});
const rigPath = 'assets/2026/racing-rig.glb';
cpSync('assets',out+'assets',{recursive:true,filter:path=>!path.endsWith('.glb')});
const variants = await optimizeImages(out);
const original = read(rigPath);
const packed = gzipSync(transformRig(new Uint8Array(original),false),{level:9});
if (!transformRig(gunzipSync(packed),true).equals(original)) throw Error('Rig roundtrip failed');
write(out+'assets/2026/rig-v1.bin',packed);
console.log('Rig verified:',original.length,'->',packed.length);

for (const path of ['LICENSE','build/three.module.min.js','build/three.core.min.js',
  'examples/jsm/loaders/GLTFLoader.js','examples/jsm/controls/OrbitControls.js',
  'examples/jsm/utils/BufferGeometryUtils.js']) {
  cpSync('node_modules/three/'+path,out+'vendor/three/'+path);
}
const source = path => read(path,'utf8').replaceAll('./node_modules/three/','./vendor/three/').replaceAll('three.module.js','three.module.min.js');
for (const file of ['style.css','gallery.js','projects.js','model.js','rig-codec.js','gait.js','scene.js']) {
  const text = source(file);
  write(out+file,file==='projects.js' ? text.replace('const variants = {};','const variants = '+JSON.stringify(variants)+';') : text);
}

const measurement = process.env.GA_MEASUREMENT_ID || '';
if (measurement && !/^G-[A-Z0-9]+$/.test(measurement)) throw Error('Invalid GA measurement ID');
if (measurement) cpSync('analytics.js',out+'analytics.js');
const template = source('index.html').replace('</body>',measurement
  ? '<script defer src="analytics.js" data-measurement="'+measurement+'"></script></body>' : '</body>');
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const author = {'@type':'Person',name:'Wang Gaoxiang',alternateName:'王高翔',jobTitle:'Automotive Exterior and Industrial Designer'};
const pages = ['index','about',...projects.map(p=>p.id)];
const url = id=>origin+'/'+(id==='index'?'':id+(process.env.GITHUB_ACTIONS ? '.html' : ''));
for (const id of pages) {
  const p = projects.find(item=>item.id===id);
  const home = id==='index';
  const title = p ? p.en+' | Wang Gaoxiang' : home ? 'Wang Gaoxiang | Automotive Exterior & Industrial Design Portfolio' : 'About Wang Gaoxiang | Industrial Designer';
  const description = p ? p.en+' — '+p.descriptionEn : home ? template.match(/name="description" content="([^"]+)"/)[1] : 'Explore Wang Gaoxiang’s work at MagicLab, CYBERSPACE and BYD, along with his education and contact information.';
  const originalImage = p ? projectCover(p) : home ? 'assets/garage-en.jpg' : 'assets/2026/portrait.jpg';
  const image = variants[originalImage]?.full ?? originalImage;
  if (!existsSync(out+image)) throw Error(image);
  const schema = {'@context':'https://schema.org','@type':p?'CreativeWork':home?'CollectionPage':'ProfilePage',
    name:title,description,author,image:origin+'/'+image,
    ...(origin && {url:url(id)}),...(id==='about' && {mainEntity:author})};
  const meta = `
<meta name="author" content="Wang Gaoxiang">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GW Design">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${origin}/${image}">
<meta name="twitter:card" content="summary_large_image">
${home ? `<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Wang Gaoxiang’s 3D Design Garage in dark mode, featuring automotive and robotics projects">
<meta name="twitter:image" content="${origin}/${image}">
<meta name="twitter:image:alt" content="Wang Gaoxiang’s 3D Design Garage in dark mode">` : ''}
${origin ? '<link rel="canonical" href="'+url(id)+'"><meta property="og:url" content="'+url(id)+'">' : ''}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`;
  const body = home ? '<h1>'+escape(title)+'</h1><p>'+description+'</p><ul>'+projects.map(item=>
    '<li><a href="./'+item.id+'.html">'+escape(item.en)+'</a> — '+escape(item.descriptionEn)+'</li>').join('')+'</ul>'
    : p ? '<h1>'+escape(p.en)+'</h1><p>'+escape(p.descriptionEn)+'</p><img loading="lazy" width="600" style="max-width:100%" src="'+image+'" alt="'+escape(p.en)+'">'
    : '<h1>Wang Gaoxiang</h1>'+resume.map(([heading,lines])=>'<h2>'+escape(heading[0])+'</h2>'+lines.map(line=>'<p>'+escape(line[0])+'</p>').join('')).join('');
  const html = template.replace('<body>','<body data-page="'+id+'">')
    .replace('href="#about"','href="./about.html"')
    .replaceAll('href="#',home?'href="#':'href="./#')
    .replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>')
    .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="'+escape(description)+'">'+meta)
    .replace('</main>',body+'</main>');
  write(out+id+'.html',html);
}
// Cloudflare Pages redirects .html requests to extensionless URLs.
write(out+'robots.txt','User-agent: *\nAllow: /\n'+(origin?'Sitemap: '+origin+'/sitemap.xml\n':''));
const sitemap = out+'sitemap.xml';
if (origin) write(sitemap,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(id=>'<url><loc>'+url(id)+'</loc></url>').join('')+'</urlset>');
else if (existsSync(sitemap)) unlinkSync(sitemap);
console.log(pages.length,'pages generated.',origin || 'Set SITE_URL to add canonical URLs and sitemap.');


