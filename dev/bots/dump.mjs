// level 15: a clumsy child who builds the machine and waits for the trash monster. SK = how careful (0 to 1)
import fs from 'fs';
export default async (g,out)=>{ const N=+(process.env.N||6); const r=await g.evaluate(async(N,SK,SHOTS)=>{ const res=[],pics={}; const K=new Set(); const key=(c,d)=>{ if(d&&!K.has(c)){K.add(c);dispatchEvent(new KeyboardEvent('keydown',{code:c}))} if(!d&&K.has(c)){K.delete(c);dispatchEvent(new KeyboardEvent('keyup',{code:c}))} };
 const snap=n=>{ if(SHOTS&&!pics[n]){ __g.run(1,true); pics[n]=document.querySelector('canvas').toDataURL('image/jpeg',.9).split(',')[1]; } };
 const T0=performance.now(); for(let n=0;n<N&&performance.now()-T0<40000;n++){ __g.start(15); let f=0,out=0,hits=0,last=5,cuts=0,prev='up',end='timeout',al=true,alT=-1,why=[],when={};
  for(;f<60*400;f+=3){ const p=__g.p,w=__g.w,d=__g.dump; if(__g.s.scene!=='game'){end='WON';break;} const at=Math.floor(f/45); if(at!==alT){alT=at;al=Math.random()<SK;}
   if(p.hp<last)hits+=last-p.hp; last=p.hp;
   if(p.st==='dead'){ if(d.caught)out++; why.push(Math.round(p.x)+(d.caught?'M':'h')); snap('dead'); __g.run(100,false); snap('dead2'); for(const c of [...K])key(c,0); __g.run(20,false); key('Enter',1);__g.run(3,false);key('Enter',0);__g.run(100,false); last=__g.p.hp; f+=230; if(why.length>24){end='gave up';break;} continue; }
   if(d.won){ for(const c of [...K])key(c,0); if(d.won<.5){__g.run(14,false);snap('cut');} if(d.won>1.8)snap('win'); __g.run(3,false); continue; }
   for(const k of d.got)if(!when[k])when[k]=Math.round(f/60); if(d.got.length===3)snap('one'); if(d.carry.length===2)snap('two'); if(d.carry.includes('knife'))snap('knife'); if(d.ready&&p.y<-200)snap('ready'); if(d.st==='fall'&&prev!=='fall')cuts++; prev=d.st; if(d.m.st==='chase'&&Math.abs(d.m.x-p.x)<450)snap('chase');
   const hi=w.plats.filter(q=>q.y<-200),lo=w.plats.filter(q=>q.y>-200),m=d.m,dx=m.x-p.x,coming=dx*m.face<0,up=p.y<-200&&(p.on||p.vy>0); let tx=d.target()[0],need=d.target()[1]<-280&&d.target()[0]!==1960||d.ready,j=false,pu=false;
   const climb=(L)=>{ const st=lo.slice().sort((a,b)=>Math.abs(a.x+a.w/2-L.x)-Math.abs(b.x+b.w/2-L.x))[0],sx=st.x+st.w/2; if(p.y<-90&&!up){ tx=L.x+60; j=true; } else { tx=sx; j=Math.abs(p.x-sx)<st.w/2+90; } };
   const goal=need?hi.slice().sort((a,b)=>Math.abs(a.x+a.w/2-tx)-Math.abs(b.x+b.w/2-tx))[0]:null; const danger=al&&Math.abs(dx)<(coming?700:260);
   if(up){ if(d.ready&&Math.abs(p.x-tx)<60){ tx=p.x; pu=d.st==='up'&&Math.abs(m.x-1960)<(al?70:240)&&f%6<3; } else if(danger&&!(goal&&p.x>goal.x&&p.x<goal.x+goal.w)) tx=p.x; else if(goal&&!(p.x>goal.x-10&&p.x<goal.x+goal.w+10)&&Math.abs(goal.x+goal.w/2-p.x)>900) {} }
   else if(danger&&p.y>-200){ const L=hi.slice().sort((a,b)=>{const c=q=>Math.abs(q.x-p.x)+((q.x-p.x)*dx>0&&Math.abs(q.x-p.x)>Math.abs(dx)-150?2000:0);return c(a)-c(b)})[0]; climb(L); }
   else if(goal&&Math.abs(goal.x+goal.w/2-p.x)<420) climb(goal);
   else if(Math.abs(d.target()[0]-p.x)<110&&d.target()[0]===3960) { tx=p.x; pu=f%18<6; }
   const o=d.o; if(al&&!up&&Math.abs(o.x-p.x)<170&&o.stun<=0&&p.on)j=true;
   key('KeyD',tx-p.x>18);key('KeyA',tx-p.x<-18);key('KeyW',(j&&f%30<21)||(!p.on&&p.vy<-200));key('KeyJ',pu); __g.run(3,false); if(f%900===0) await new Promise(r=>setTimeout(r)); }
  for(const c of [...K])key(c,0); res.push(JSON.stringify({end,sec:Math.round(f/60),out,hits,cuts,why,when})); } return [res,pics]; },N,+(process.env.SK||.8),!!process.env.SHOTS); r[0].forEach(x=>console.log(x)); for(const k in r[1])fs.writeFileSync(`${out}_d_${k}.jpg`,Buffer.from(r[1][k],'base64')); }
