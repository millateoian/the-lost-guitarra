import p from 'puppeteer-core'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [,,url,out,vp='1280x720',touch='0',script]=process.argv; const [w,h]=vp.split('x').map(Number);
const b=await p.launch({executablePath:process.env.CHROME_PATH||['/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f)),headless:true,args:['--no-sandbox','--mute-audio','--autoplay-policy=no-user-gesture-required','--no-first-run']});
const g=await b.newPage(); g.on('pageerror',e=>console.log('PAGEERR',e.message)); g.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))console.log('ERR',m.text())}); g.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
await g.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:touch==='1',isMobile:touch==='1',isLandscape:true}); await g.goto(url,{waitUntil:'networkidle0',timeout:30000}); await g.waitForFunction(()=>!window.__g||window.__g.s.scene==='title',{timeout:20000}).catch(()=>{}); await new Promise(r=>setTimeout(r,800));
if(script){ const m=await import(pathToFileURL(path.resolve(script)).href); await m.default(g,out);} else await g.screenshot({path:out});
await b.close();
