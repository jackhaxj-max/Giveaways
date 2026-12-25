// Vercel build step: copy the Blitz figures next to the site so they load from our own domain.
// Never fails the build. Anything missing falls back to the original host in the browser.
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
const {base,files}=JSON.parse(await readFile('data/blitz-images.json','utf8'));
await mkdir('img/blitz',{recursive:true});
let ok=0,bad=[],q=[...files];
async function one(f){const to='img/blitz/'+f;if(await stat(to).catch(()=>0)){ok++;return}
 for(let k=0;k<3;k++)try{const r=await fetch(base+f,{signal:AbortSignal.timeout(15000)});if(!r.ok||!/^image\//.test(r.headers.get('content-type')||''))throw Error(r.status);await writeFile(to,Buffer.from(await r.arrayBuffer()));ok++;return}catch(e){if(k===2)bad.push(f+' '+e.message)}}
await Promise.all(Array.from({length:16},async()=>{while(q.length)await one(q.pop())}));
console.log(`Blitz images: ${ok} saved, ${bad.length} missing`);if(bad.length)console.log(bad.slice(0,5).join('\n'));
