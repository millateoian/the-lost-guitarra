// level 16: the clumsy child fetches the materials, fights the scientists and hammers. SK = how alert
import fs from 'fs';
export default async (g,out)=>{ const r=await g.evaluate(async(N,SK,SHOTS)=>{ const res=[],pics={},K=new Set(); const key=(c,d)=>{ if(d&&!K.has(c)){K.add(c);dispatchEvent(new KeyboardEvent('keydown',{code:c}))} if(!d&&K.has(c)){K.delete(c);dispatchEvent(new KeyboardEvent('keyup',{code:c}))} };
 const snap=n=>{ if(SHOTS&&!pics[n]){ __g.run(1,true); pics[n]=document.querySelector('canvas').toDataURL('image/jpeg',.9).split(',')[1]; } };
 const T0=performance.now(); for(let n=0;n<N&&performance.now()-T0<40000;n++){ __g.start(16); let f=0,hits=0,deaths=0,last=5,end='timeout',al=true,alT=-1,when=[],stg=0;
  for(;f<60*400;f+=3){ const p=__g.p,w=__g.w,s=__g.site; if(__g.s.scene!=='game'){end='WON';break;} const at=Math.floor(f/60); if(at!==alT){alT=at;al=Math.random()<SK;}
   if(p.hp<last)hits+=last-p.hp; last=p.hp; if(s.stage!==stg){stg=s.stage;when.push(Math.round(f/60));}
   if(p.st==='dead'){ deaths++; for(const c of [...K])key(c,0); __g.run(130,false); key('Enter',1);__g.run(3,false);key('Enter',0);__g.run(100,false); last=__g.p.hp; f+=230; if(deaths>9){end='gave up';break;} continue; }
   if(s.won){ for(const c of [...K])key(c,0); if(s.won>1.6)snap('win'); __g.run(3,false); continue; }
   if(s.st==='build'&&s.part>.55&&s.foes.length)snap('s'+s.stage); if(s.st==='carry'&&s.foes.length)snap('c'+s.stage); if(w.shots.some(q=>q.k==='net'))snap('flask'); if(w.shots.some(q=>q.k==='acid'))snap('acid');
   const es=s.foes.filter(e=>e.alive&&e.x>0&&e.x<3000).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)),e=es[0],t=s.target(); let d,j=false,a=false;
   if(e&&(s.st==='build'||Math.abs(e.x-p.x)<260)){ d=e.x-p.x; a=Math.abs(d)<125; if(Math.abs(d)<75)d=Math.sign(d); } else if(t){ d=t[0]-p.x; if(t[1]<-280){ const st=w.plats.filter(q=>q.y>-200).sort((q,z)=>Math.abs(q.x+q.w/2-t[0])-Math.abs(z.x+z.w/2-t[0]))[0]; if(p.y>-90&&Math.abs(d)<600){ d=st.x+st.w/2-p.x; j=Math.abs(d)<st.w/2+90; } else if(p.y<-90&&p.y>-250)j=true; } } else { d=s.x+110-p.x; if(Math.abs(d)<60){a=true;d=0;} }
   const near=al&&(w.shots.some(q=>Math.abs(q.x-p.x)<110)||es.some(q=>q.st==='wind'&&Math.abs(q.x-p.x)<140&&q.t>.25));
   key('KeyD',d>18);key('KeyA',d<-18);key('KeyJ',a&&f%12<6);key('KeyL',p.meter>=5&&!!e&&Math.abs(e.x-p.x)<300&&f%9<3);key('KeyW',(near||j)&&f%36<21||(!p.on&&p.vy<-200&&j));key('ShiftLeft',near&&f%60<3); __g.run(3,false); if(f%900===0) await new Promise(r=>setTimeout(r)); }
  for(const c of [...K])key(c,0); res.push(JSON.stringify({end,sec:Math.round(f/60),hits,deaths,when})); } return [res,pics]; },+(process.env.N||6),+(process.env.SK||.55),!!process.env.SHOTS); r[0].forEach(x=>console.log(x)); for(const k in r[1])fs.writeFileSync(`${out}_h_${k}.jpg`,Buffer.from(r[1][k],'base64')); }
