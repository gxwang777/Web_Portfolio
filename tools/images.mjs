import { createRequire } from 'node:module';
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { projects, projectCover } from '../projects.js';
const sharp = createRequire(import.meta.url)('sharp');

export async function optimizeImages(out) {
  const covers = new Set(projects.map(projectCover));
  const files = readdirSync('assets/2026',{recursive:true}).map(f=>'assets/2026/'+f.replaceAll('\\','/'));
  const variants = {};
  let before=0, after=0, cards=0, thumbs=0;
  for (const file of files) {
    if (!/\.(jpg|webp)$/.test(file)) continue;
    const size=statSync(file).size;
    const image=sharp(file);
    const spread=file.includes('/page-');
    const info={};
    before+=size;
    let bytes=size;
    if (spread || size>220000) {
      const data=await image.clone().webp({quality:spread?83:80,effort:5}).toBuffer();
      if (data.length<size) {
        info.full=file.replace(/\.jpg$/,'.webp');
        writeFileSync(out+info.full,data);
        bytes=data.length;
      }
    }
    after+=bytes;
    if (covers.has(file) || file.endsWith('u10-poster.jpg')) {
      const path='thumb/'+file.replace(/\.jpg$/,'.webp');
      mkdirSync(dirname(out+path),{recursive:true});
      const data=await image.clone().resize({width:720,withoutEnlargement:true}).webp({quality:78}).toBuffer();
      if (data.length<bytes) {
        writeFileSync(out+path,data);
        info.thumb=path;
      }
      if(covers.has(file)){cards+=size; thumbs+=Math.min(bytes,data.length)}
    }
    if (spread && bytes>55000) {
      const data=await image.clone().resize({width:1080,withoutEnlargement:true}).webp({quality:81}).toBuffer();
      if(data.length<bytes*.85) {
        info.mobile=file.replace('.jpg','-1080.webp');
        writeFileSync(out+info.mobile,data);
      }
    }
    if(Object.keys(info).length) variants[file]=info;
  }
  console.log({before,after,cards,thumbs});
  return variants;
}
