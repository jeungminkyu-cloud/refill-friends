// web/ 폴더의 화면과 src/native.js를 합쳐 www/를 만든다
import {build,transform} from 'esbuild';import fs from 'fs';
fs.rmSync('www',{recursive:true,force:true});fs.mkdirSync('www',{recursive:true});
await build({entryPoints:['src/native.js'],bundle:true,minify:true,format:'iife',target:'chrome80',outfile:'www/native.js'});
for(const f of ['app.js','items.js','chars.js','partner.js','motion.js','letter.js'])// 오래된 안드로이드 화면 엔진에서도 돌아가게 문법을 낮춘다
 fs.writeFileSync('www/'+f,(await transform(fs.readFileSync('web/'+f,'utf8'),{target:'chrome80',charset:'utf8'})).code);
for(const f of ['privacy.html','licenses.html','ad.js'])fs.copyFileSync('web/'+f,'www/'+f);
fs.cpSync('web/fonts','www/fonts',{recursive:true});
let h=fs.readFileSync('web/index.html','utf8');
h=h.replace('<!--native-->','<script src="ad.js"></script><script src="native.js"></script>');
if(/googleapis/.test(h)||!/native\.js/.test(h))throw Error('index.html 변환 실패');
fs.writeFileSync('www/index.html',h);console.log('www 완성');
