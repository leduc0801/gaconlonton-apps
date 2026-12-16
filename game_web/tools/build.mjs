// Đóng gói mã nguồn src/ thành file HTML chạy offline.
//   node tools/build.mjs            -> dist/PhiCongToanHoc.html (dùng thư mục assets/ bên cạnh) + chép assets
//   node tools/build.mjs --embed    -> dist/PhiCongToanHoc_1file.html (nhúng luôn hình PNG, chỉ 1 file)
//   node tools/build.mjs --app      -> www/index.html (bản nhúng hình cho app iOS qua Capacitor)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2), embed=args.includes('--embed')||args.includes('--app'), app=args.includes('--app');
let html=fs.readFileSync(path.join(root,'src/index.html'),'utf8');
const block=html.match(/<!--BUILD:SCRIPTS-->([\s\S]*?)<!--\/BUILD:SCRIPTS-->/)[1];
const files=[...block.matchAll(/src="([^"]+)"/g)].map(m=>m[1]);
const js=files.map(f=>`/* ===== ${f} ===== */\n`+fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n');
html=html.replace(/<!--BUILD:SCRIPTS-->[\s\S]*?<!--\/BUILD:SCRIPTS-->/,()=>`<script>\n${js}\n</script>`);
// Font Nunito: luôn nhúng base64 (Chrome chặn tải font từ file:// nên không dùng file rời)
const fdir=path.join(root,'fonts');let fcss=fs.readFileSync(path.join(fdir,'fonts.css'),'utf8').replace(/url\(([^)]+\.woff2)\)/g,(m,f)=>`url(data:font/woff2;base64,${fs.readFileSync(path.join(fdir,f)).toString('base64')})`);
html=html.replace('<!--BUILD:FONTS-->',()=>`<style>${fcss}</style>`);
let em='';
if(embed){const dir=path.join(root,'assets');const m={};const walk=(d,prefix='')=>{for(const f of fs.readdirSync(d)){const full=path.join(d,f),rel=path.posix.join(prefix,f);if(fs.statSync(full).isDirectory())walk(full,rel);else if(f.toLowerCase().endsWith('.png'))m[rel.replace(/\.png$/i,'')]='data:image/png;base64,'+fs.readFileSync(full).toString('base64')}};walk(dir);em=`<script>window.EMBED_ASSETS=${JSON.stringify(m)};</script>`;html=html.replace(/src="assets\/([^"]+\.png)"/g,(all,rel)=>`src="${m[rel.replace(/\.png$/i,'')]||('assets/'+rel)}"`)}
html=html.replace(/<!--DEV-->[\s\S]*?<!--\/DEV-->/g,'').replace('<!--BUILD:EMBED-->',()=>em);
const outDir=path.join(root,app?'www':'dist');fs.mkdirSync(outDir,{recursive:true});
const out=path.join(outDir,app?'index.html':(embed?'PhiCongToanHoc_1file.html':'PhiCongToanHoc.html'));
fs.writeFileSync(out,html);
if(!embed){const ad=path.join(outDir,'assets');const copyTree=(src,dst)=>{fs.mkdirSync(dst,{recursive:true});for(const f of fs.readdirSync(src)){const a=path.join(src,f),b=path.join(dst,f);if(fs.statSync(a).isDirectory())copyTree(a,b);else fs.copyFileSync(a,b)}};copyTree(path.join(root,'assets'),ad)}
console.log('Đã tạo',path.relative(root,out),(fs.statSync(out).size/1024).toFixed(0)+' KB');
