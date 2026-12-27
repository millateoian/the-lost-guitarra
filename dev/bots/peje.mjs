export default async (g,out)=>{ const r=await g.evaluate(async(SK)=>{ const res=[],T0=performance.now(); for(let run=0;run<30&&performance.now()-T0<38000;run++){ const K=new Set(); const key=(c,d)=>{ if(d&&!K.has(c)){K.add(c);dispatchEvent(new KeyboardEvent('keydown',{code:c}))} if(!d&&K.has(c)){K.delete(c);dispatchEvent(new KeyboardEvent('keyup',{code:c}))} };
 __g.start(2); __g.p.hp=__g.p.maxHp=60; let alT=-1,alert=true,hits=0; const D={}; let last=60,f=0,end='timeout',seen={},delay=[];
 for(;f<60*240;f+=3){ const s=__g.s,p=__g.p,w=__g.w,b=__g.boss; if(p.hp<last){hits+=last-p.hp;const k=b.st+(p.y>-60?'/pool':'');D[k]=(D[k]||0)+1;} last=p.hp; if(p.st==='dead'){end='dead boss='+b.hp;break;} if(!b.alive||s.scene!=='game'){end='WIN';break;}
  // human reaction: act on what was seen ~200 ms ago
  delay.push({st:b.st,x:b.x,y:b.y,t:b.t,vx:b.vx}); const o0=delay[Math.max(0,delay.length-7)]; seen[b.st]=1; const al=Math.floor(f/60); if(al!==alT){alT=al;alert=Math.random()<SK;} const o=alert||o0.st==='cats'?o0:{...o0,st:'idle'};
  const P=w.plats, pi=P.findIndex(q=>p.x>q.x-10&&p.x<q.x+q.w+10), near=x=>P.map((q,i)=>[Math.abs(q.x+q.w/2-x),i]).sort((a,c)=>a[0]-c[0])[0][1], bi=near(o.x); let goal=p.x, atk=false, jump=false, dash=false;
  const cat=o.st==='cats'?b.cats.find(c=>c.real&&c.alive):null; const clampTo=(x,i)=>Math.max(P[i].x+30,Math.min(P[i].x+P[i].w-30,x));
  if(cat){goal=clampTo(cat.x,near(cat.x));atk=Math.abs(cat.x-p.x)<100;}
  else if(o.st==='dizzy'||(o.st==='idle')||(o.st==='spit'&&Math.abs(o.x-p.x)<400)){ goal=clampTo(o.x-Math.sign(o.x-p.x||1)*80,bi); atk=Math.abs(o.x-p.x)<125&&Math.abs(o.y-p.y)<150; }
  else if(o.st==='swipe'){ const d=p.x-o.x; if(Math.abs(d)<280&&o.t<.75){ goal=o.x-Math.sign(d)*150; goal=clampTo(goal,bi); dash=o.t>.2&&o.t<.5; } }
  else if(['ball','rev','curl','leap'].includes(o.st)){ const i=pi<0?near(p.x):pi; const far=[0,1,2].sort((a,c)=>Math.abs(P[c].x+P[c].w/2-o.x)-Math.abs(P[a].x+P[a].w/2-o.x)); goal=clampTo(i===near(o.x)?P[far[0]].x+P[far[0]].w/2:p.x,i); if(Math.abs(o.x-p.x)<210&&Math.abs(o.y-p.y)<260) dash=true; }
  const gd=alert&&w.shots.find(q=>q.k==='glob'&&Math.abs(q.x-p.x)<150&&q.y<p.y); if(gd) goal=clampTo(p.x+(p.x<gd.x+gd.vx*.2?-90:90),pi<0?near(p.x):pi);
  const d=goal-p.x, dir=Math.sign(d), q=pi>=0?P[pi]:null; if(q&&p.on&&Math.abs(d)>12&&(p.x+dir*45<q.x||p.x+dir*45>q.x+q.w)) jump=true;
  const gi=near(goal); if(q&&p.on&&gi!==pi&&P[gi].y<P[pi].y-40&&Math.abs(d)<330) jump=true;
  key('KeyD',d>14); key('KeyA',d<-14); if(p.on){key('KeyW',jump&&f%6<3);} else if(p.vy>-150) key('KeyW',false); if(atk&&Math.sign((cat||o).x-p.x)!==p.face){key('KeyD',(cat||o).x>p.x);key('KeyA',(cat||o).x<p.x);}
  key('KeyJ',atk&&f%15<6); key('KeyL',p.meter>=5&&atk&&f%9<3); key('ShiftLeft',dash&&p.on&&f%45<3);
  __g.run(3); if(f%900===0) await new Promise(r=>setTimeout(r)); }
 for(const c of [...K]) key(c,0); res.push({hits,end,sec:Math.round(f/60),D,seen:Object.keys(seen).join(' ')}); } return res; },+(process.env.SK||.55)); r.forEach(x=>console.log(JSON.stringify(x))); await g.screenshot({path:out+'.png'}); }
