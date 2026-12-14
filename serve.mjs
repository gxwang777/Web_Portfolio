import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';

const compress=promisify(gzip);
const allowed = /^(?:index\.html|model\.js|gait\.js|assets\/2026\/compact\/\d{2}\.webp|assets\/2026\/racing(?:-v2|-rig)?\.glb|assets\/2026\/racing\/(?:sketch|render)-\d{2}\.webp|node_modules\/three\/examples\/jsm\/(?:controls\/OrbitControls|loaders\/GLTFLoader|utils\/BufferGeometryUtils|environments\/RoomEnvironment)\.js|assets\/2026\/(?:u10(?:-poster\.jpg|\.mp4)|MagicArmR1\.mp4)|(?:style\.css|gallery\.js|projects\.js|scene\.js)|assets\/2026\/(?:portrait|racing-(?:silver|dark|0[1-3]|process)|compact-(?:field|standard|white|blue|atom|vest|production)|page-(?:0[3-9]|[1-3][0-9]|4[0-6]))\.jpg|node_modules\/three\/build\/three\.(?:module|core)\.js)$/;
const types = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8', webp:'image/webp', jpg:'image/jpeg', mp4:'video/mp4', glb:'model/gltf-binary' };
createServer(async (req,res)=>{
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    const file = path==='/'?'index.html':path.slice(1);
    if (!allowed.test(file)) throw new Error('Unknown file');
    const url = new URL('./'+file,import.meta.url);
    if (file.endsWith('.mp4')) {
      const {size}=await stat(url);
      const range=req.headers.range?.match(/^bytes=([0-9]*)-([0-9]*)$/);
      const start=range ? (range[1] ? Number(range[1]) : Math.max(0,size-Number(range[2]))) : 0;
      const end=range?.[1] && range[2] ? Math.min(size-1,Number(range[2])) : size-1;
      if(start>end){
        res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
        return;
      }
      res.writeHead(range?206:200,{
        'Content-Type':types.mp4,'Accept-Ranges':'bytes','Content-Length':end-start+1,
        ...(range?{'Content-Range':`bytes ${start}-${end}/${size}`}:{})
      });
      if(req.method==='HEAD') return res.end();
      const stream=createReadStream(url,{start,end});
      res.on('close',()=>stream.destroy());
      stream.on('error',()=>res.destroy()).pipe(res);
      return;
    }
    const body = await readFile(url);
    if(file.endsWith('.glb') && req.headers['accept-encoding']?.includes('gzip')){
      const compressed=await compress(body,{level:4});
      res.writeHead(200,{'Content-Type':types.glb,'Content-Encoding':'gzip','Content-Length':compressed.length,'Vary':'Accept-Encoding','Cache-Control':'private, max-age=3600'});
      res.end(compressed);
      return;
    }
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-cache'});
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(Number(process.env.PORT || 4174),'127.0.0.1',function(){
  console.log('http://127.0.0.1:'+this.address().port);
});



