import math
"""art/cut + art/gen -> public/img/*.webp + src/atlas.json. Coordinates are the pixels of the original screenshots."""
import json, numpy as np, cv2, os
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
idx=json.load(open('art/cut/index.json')); atlas={}
os.makedirs('public/img',exist_ok=True)
def get(name):
    n,k=name.split('_')
    for f,x,y,w,h in idx[n]:
        if f.endswith(f'/{name}.png'): return Image.open(f).convert('RGBA'),x,y
def save(key,im,x,y,s=.6,q=90):
    bb=im.getchannel('A').getbbox(); im=im.crop(bb); x+=bb[0]; y+=bb[1]
    w,h=im.size; r=im.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    r.save(f'public/img/{key}.webp',quality=q,method=4); atlas[key]=[x,y,w,h]
def mask(im,x,y,poly=None,ell=None,erase=None):
    m=Image.new('L',(im.width*3,im.height*3),0); d=ImageDraw.Draw(m); S=lambda p:[((a-x)*3,(b-y)*3) for a,b in p]
    if poly: d.polygon(S(poly),fill=255)
    if ell: cx,cy,rx,ry=ell; d.ellipse(S([(cx-rx,cy-ry),(cx+rx,cy+ry)]),fill=255)
    if erase: d.polygon(S(erase),fill=0)
    m=np.array(m.resize(im.size,Image.LANCZOS)).astype(float)/255
    a=np.array(im); a[:,:,3]=(a[:,:,3]*m).astype(np.uint8); return Image.fromarray(a)
def rect(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def part(key,name,s=.6,**k):
    im,x,y=get(name); save(key,mask(im,x,y,**k) if k else im,x,y,s)
def nopurple(key,name,s=.6,**k):
    im,x,y=get(name); im=mask(im,x,y,**k); a=np.array(im); r,g,b=[a[:,:,i].astype(int) for i in range(3)]
    p=ndi.binary_dilation((b>r+25)&(b>150)&(g<120),iterations=2); keep=~p; l,n=ndi.label((a[:,:,3]>60)&keep)
    sz=ndi.sum(np.ones_like(l),l,range(1,n+1)); big=l==1+int(np.argmax(sz)); big=ndi.binary_dilation(big)&keep
    if key!='a_glove': st=np.hypot(*np.mgrid[-9:10,-9:10])<=9; big&=ndi.binary_dilation(ndi.binary_opening(a[:,:,3]*big>90,st),iterations=2)
    a[:,:,3]=np.where(big,a[:,:,3],0); save(key,Image.fromarray(a),x,y,s)
# --- Alvaro
nopurple('a_head','8569_0',poly=rect(455,600,705,879))
nopurple('a_grin','8569_1',ell=(1030,727,150,136))
nopurple('a_punch','8569_2',ell=(1629,719,133,129))
nopurple('a_worry','8573_3',poly=[(1632,560),(1880,560),(1880,740),(1808,822),(1790,827),(1632,827)])
nopurple('a_angry','8573_1',poly=rect(690,515,938,781))
nopurple('a_mad','8573_2',poly=rect(1100,560,1345,827))
part('a_boot','8569_0',poly=rect(585,1246,706,1312))
nopurple('a_glove','8569_0',ell=(761,941,48,49))
part('a_hurt','8574_0'); part('a_ko','8574_1'); part('a_super','8574_2'); part('a_win','8569_1'); part('a_scared','8573_0'); part('a_full','8569_0')
# --- Fabrizio, guitar
for k,n in dict(f_stand='8571_0',f_cloud='8571_3',f_guitar='8571_4',f_walk='8572_1',f_run='8572_3',guitar='8571_2',evilbot='8571_1').items(): part(k,n)
im=Image.open('art/cut/aura.png'); save('aura',im,1055,495,.4)
# --- robot friend
for i,k in enumerate(['r_ok','r_calm','r_happy','r_mad']): part(k,f'8576_{i}',.4)
# --- luchador
part('l_head','8579_0',poly=[(440,660),(705,660),(705,850),(655,872),(640,884),(500,890),(485,884),(440,850)])
part('l_gloveB','8579_0',ell=(320,1129,68,52))
im,x,y=get('8579_0'); im=mask(im,x,y,ell=(846,1082,70,79)); a=np.array(im).astype(int); gr=(np.ptp(a[:,:,:3],axis=2)<14)&(a[:,:,0]>60); a[ndi.binary_dilation(gr,iterations=1),3]=0; save('l_gloveF',Image.fromarray(a.astype(np.uint8)),x,y)
part('l_ko','8591_3',1); part('l_kick','8578_0')
# --- pejelagarto
im,x,y=get('8586_0')
arm=[(1258,722),(1290,690),(1440,498),(1460,510),(1552,650),(1552,750),(1435,750),(1440,640),(1436,562),(1395,640),(1335,742),(1318,772),(1290,770)]
legL=[(1244,1026),(1290,1016),(1300,1060),(1315,1180),(1290,1240),(1215,1240),(1215,1170),(1244,1165)]
legR=[(1318,1003),(1356,985),(1380,1050),(1408,1140),(1385,1205),(1312,1190),(1312,1140),(1340,1130)]
tail=[(1397,874),(1420,905),(1500,1015),(1620,1060),(1680,1110),(1640,1180),(1560,1215),(1520,1270),(1470,1262),(1470,1155),(1560,1160),(1600,1110),(1560,1090),(1480,1090),(1420,1010),(1388,925),(1388,905)]
jaw=[(1190,812),(1168,823),(1130,832),(1070,868),(1006,916),(985,935),(1000,952),(1060,930),(1110,905),(1165,872),(1196,835)]
save('p_claw',mask(im,x,y,poly=[(1462,640),(1500,632),(1552,650),(1552,750),(1435,750),(1440,672)]),x,y,.85); save('p_arm',mask(im,x,y,poly=arm),x,y,.85); save('p_legL',mask(im,x,y,poly=legL),x,y,.85); save('p_legR',mask(im,x,y,poly=legR),x,y,.85)
save('p_tail',mask(im,x,y,poly=tail),x,y,.85); save('p_jaw',mask(im,x,y,poly=jaw),x,y,.85)
b=im
for p in (arm,legL,legR,tail): b=mask(b,x,y,poly=[(x-9,y-9),(x+2000,y-9),(x+2000,y+2000),(x-9,y+2000)],erase=p)
# take the jaw out of the body: chin becomes plain body green, the rest transparent
a=np.array(b); jm=np.array(mask(Image.new('RGBA',b.size,(255,)*4),x,y,poly=jaw))[:,:,3]>40
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; chin=(xx+x)>1064+(925-(yy+y))*.25
a[jm&chin]=(32,128,0,255); a[jm&~chin]=0
op=ndi.binary_opening(a[:,:,3]>90,iterations=6); l,n=ndi.label(op); op=l==1+int(np.argmax(ndi.sum(op,l,range(1,n+1)))); a[~ndi.binary_dilation(op,iterations=9),3]=0
save('p_body',Image.fromarray(a),x,y,.85)
part('p_ball','8587_0',.85); part('p_full','8586_0',.7); part('c_1','8585_0',.7); part('c_2','8585_1',.7)
# --- worlds 2-4
def white(im):
    a=np.array(im); f=ndi.binary_fill_holes(a[:,:,3]>110)&(a[:,:,3]<200); al=a[:,:,3:4]/255.; a[f]=np.dstack([a[:,:,:3]*al+250*(1-al),np.full(al.shape,255)])[f]; return Image.fromarray(a.astype(np.uint8))
def fillmask():  # the sand spirit wears 82 as a mask: his white shell had a see-through hole at the bottom (Alvaro asked to fill it)
    for k,pts in dict(s_2=[(57,125)],s_3=[(64,68),(98,81)]).items():
        f=f'public/img/{k}.webp'; a=np.array(Image.open(f).convert('RGBA')); lab,_=ndi.label(a[:,:,3]<140); m=np.zeros(lab.shape,bool)
        for x,y in pts:
            if lab[y,x] and (lab==lab[y,x]).sum()<6000: m|=lab==lab[y,x]
        g=ndi.binary_dilation(m,iterations=2); u=a[:,:,3:]/255.; b=a.copy(); b[:,:,:3]=(a[:,:,:3]*u+240*(1-u)).round(); b[:,:,3]=255; a[g]=b[g]; Image.fromarray(a).save(f,quality=92,method=4); print(k,m.sum())
part('s_1','xsp1_0',.85); part('s_2','xsp2_0',.85); 
im,x,y=get('xsp3_0'); q=Image.new('RGBA',(im.width+20,im.height)); q.paste(im.crop((0,0,1753-x,im.height)),(0,0)); d=ImageDraw.Draw(q); e=[(1753-x+int(17*np.sin(t)),int(1076-y-37*np.cos(t))) for t in np.linspace(0,np.pi,24)]; d.polygon(e,fill=(128,125,0,255)); d.line(e,fill=(0,0,0,255),width=7,joint='curve'); save('s_3',q,x,y,.85)  # the drawing runs off the page here: close the shape
fillmask()
im,x,y=get('8603_3')
gA=[(705,930),(780,890),(850,850),(925,858),(946,893),(925,925),(903,935),(895,960),(880,995),(830,1010),(800,1045),(705,1045)]
gB=[(1314,892),(1336,864),(1400,865),(1470,925),(1540,955),(1540,1055),(1440,1055),(1370,1010),(1345,960),(1320,918)]
gL=[(1020,1066),(1064,1074),(1068,1250),(925,1255),(925,1190),(985,1190),(980,1120)]; gR=[(1137,1082),(1172,1066),(1205,1078),(1245,1275),(1140,1275),(1128,1150)]; gH=rect(1040,570,1220,763)
for k,p in dict(g_armL=gA,g_armR=gB,g_legL=gL,g_legR=gR,g_head=gH).items(): save(k,white(mask(im,x,y,poly=p)) if k=='g_head' else mask(im,x,y,poly=p),x,y,.8)
b=im
for p in (gA,gB,gL,gR,gH): b=mask(b,x,y,poly=rect(x-9,y-9,x+2000,y+2000),erase=p)
a=np.array(b); l,n=ndi.label(a[:,:,3]>40); a[~ndi.binary_dilation(l==1+int(np.argmax(ndi.sum(a[:,:,3]>0,l,range(1,n+1)))),iterations=2),3]=0; save('g_body',Image.fromarray(a),x,y,.8)
im,x,y=get('8602_0'); save('g_open',white(mask(im,x,y,poly=rect(1010,825,1180,1014))),x,y,1)
part('w_1','xrab_0',.8); part('w_2','xrag_0',.8); part('w_par','xpar_0',.7); part('w_a','8605_9',.8); part('w_b','8605_8',.8); part('w_c','8606_5',.8)
im,x,y=get('8606_5'); wa=[(x+a/1.6,y+b/1.6) for a,b in [(313,300),(311,262),(328,190),(331,150),(345,100),(420,0),(500,0),(500,130),(330,310)]]  # the smiling rabbit's throwing arm
save('w_arm',mask(im,x,y,poly=wa),x,y,.8); save('w_bust',mask(im,x,y,poly=rect(x-9,y-9,x+2000,y+2000),erase=wa),x,y,.8)
part('m_body','8606_8',1); part('m_seg','8606_10',1); part('m_knee','8606_11',1); part('m_foot','8606_9',1); part('laser','8598_0',.8)
for i,k in enumerate(['k_rad','k_ice','k_car','k_ray']): part(k,f'8606_{i}',.8)
part('k_skull','8606_4',.8); part('k_bat','8606_6',.8); part('k_dyn1','8605_0',.7); part('k_dyn2','8605_1',.7); part('k_gun','8605_2',.8)
part('pres_1','xcr1_0',.75); part('pres_2','xcr2_0',.75); part('pres_cart','8589_0',.8); part('pres_burn','xburn_0',.9); im,x,y=get('8589_0'); save('cart',mask(im,x,y,poly=[(x+56,y+186),(x+150,y+185),(x+274,y+181),(x+290,y+225),(x+262,y+240),(x+215,y+325),(x+90,y+325),(x+50,y+235)]),x,y,.8)
# the judge: spring and wig, empty desk, hammer (his arms are thin ink lines, the right one is redrawn in the game so that it can swing)
im,x,y=get('8593_3'); im=mask(im,x,y,poly=rect(x-9,y-9,1712,884),erase=rect(1629,789,1790,884)); a=np.array(im).astype(float); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; lum=a[:,:,:3].mean(2); q=(lum>8)&(np.ptp(a[:,:,:3],axis=2)<40)&(((xx+x<1528)&(yy+y>804)&(lum>160))|((xx+x>1600)&(yy+y>855)&(lum>165))); a[ndi.binary_dilation(q,iterations=1)&(lum>60)&((lum<146)|(lum>160)),3]=0; save('j_top',Image.fromarray(a.astype(np.uint8)),x,y,1)
part('j_desk','8593_1',.8)
rw=Image.open('art/capturas/IMG_8593.PNG').convert('RGBA').crop((1680,700,1790,850)); save('j_ham',mask(rw,1680,700,poly=[(1719,721),(1727,717),(1737,715.5),(1746,717),(1755,723),(1762,729.5),(1764.5,737.5),(1769.5,736.5),(1775,740),(1777.5,744),(1775,751),(1768,760.5),(1765.5,761.5),(1759,756),(1757.5,751),(1749,754),(1744,760),(1732,779),(1719,806),(1705,833),(1700,837),(1694,835),(1691.5,829),(1694,822),(1712,791),(1725,773),(1738.5,749),(1738,740),(1740.5,730.5),(1734,725.5),(1727,722.5),(1720,723)]),1680,700,1.6)
part('e_on','8598_4',.7); part('e_off','8598_5',.7)
part('lp_head','8580_0',poly=[(440,500),(700,500),(700,850),(655,872),(640,884),(500,890),(485,884),(440,850)]); part('lp_ko','8610_2',.8); im,x,y=get('xsp1_0'); save('s_hand',mask(im,x,y,poly=[(745,955),(800,955),(868,1046),(850,1082),(745,1035)]),x,y,1); part('lp_badge','8580_0',poly=rect(510,915,580,997))
# the red and the blue one of level 2: thin pale seams inside the body painted over, the blue hood completed from the page
def body(key,name,col,s=.8,hood=None):
    im,x,y=get(name); a=np.array(im)
    if hood:
        x0,y0,x1,y1=hood; pg=np.array(Image.open('art/capturas/IMG_'+name[:4]+'.PNG').convert('RGB'))[y0:y1,x0:x1].astype(int); mx,mn=pg.max(2),pg.min(2); al=np.where(mn<20,255,np.clip((235-mn)*1.6,0,255))
        a[y0-y:y1-y,x0-x:x1-x]=np.dstack([np.where((al<250)[:,:,None],np.array([18,8,18]),pg),al]).astype(np.uint8)
    m=cv2.medianBlur(a[:,:,:3],15); C=np.array(col); near=np.abs(m.astype(int)-C).max(2)<40; q=near&(a[:,:,3]>120)&(a[:,:,:3].min(2)>30)&(np.abs(a[:,:,:3].astype(int)-C).max(2)>8); a[q,:3]=C; save(key,Image.fromarray(a),x,y,s)
body('red_1','8612_0',(245,0,0)); body('red_2','8584_0',(245,0,0)); body('blue_1','8612_1',(0,103,245),hood=(1300,231,1440,420)); body('blue_2','8584_1',(0,103,245)); part('stick','8584_2',.8)
# the wrestler king: robe and staff arm apart, so that he can swing it. The robe gets its edge back where the sleeve was
def king(n,name,arm,edge,sleeve,fix=None):
    if fix: body('tmp',name,(75,68,107),1); q=Image.open('public/img/tmp.webp').convert('RGBA'); a,b=atlas.pop('tmp')[:2]; im,x,y=get(name); r=(a-x,b-y); im.paste(q.crop((340-r[0],330-r[1],470-r[0],580-r[1])),(340,330)); os.remove('public/img/tmp.webp')
    else: im,x,y=get(name)
    P=lambda q:[(x+a,y+b) for a,b in q]
    b=mask(im,x,y,poly=rect(x-9,y-9,x+2000,y+2000),erase=P(arm)); q=b.resize((b.width*3,b.height*3)); d=ImageDraw.Draw(q); d.line([(a*3,c*3) for a,c in edge],fill=(18,8,18,255),width=15,joint='curve'); save(f'rey{n}',q.resize(b.size,Image.LANCZOS),x,y,.9)
    r=mask(im,x,y,poly=P(arm)); q=Image.new('RGBA',(r.width*3,r.height*3)); d=ImageDraw.Draw(q); S=[(a*3,c*3) for a,c in sleeve]; d.line(S+[S[0]],fill=(18,8,18,255),width=15,joint='curve'); d.polygon(S,fill=(75,68,107,255)); q=q.resize(r.size,Image.LANCZOS); q.alpha_composite(r); save(f'rey{n}_arm',q,x,y,.9)
king(1,'8592_0',[(-9,-9),(158,-9),(158,240),(167,285),(170,330),(173,366),(168,392),(110,400),(75,606),(-9,606)],[(170,280),(170,330),(173,370),(174,400)],[(164,300),(205,300),(205,366),(164,364)])
king(2,'8592_1',[(-9,-9),(168,-9),(168,170),(203,266),(227,318),(243,352),(250,372),(248,386),(190,412),(201,500),(201,640),(-9,640)],[(229,316),(245,352),(254,384)],[(234,324),(268,330),(276,376),(238,388)],True)
# --- generated art
def unkey(p,connected=False):
    im=np.array(Image.open(p).convert('RGB')).astype(np.float32); K=np.median(im[:40].reshape(-1,3),0)
    d=np.abs(im-K).max(2); al=np.clip((d-28)/110,0,1)
    if connected:
        l,n=ndi.label(al<.35); big=[i+1 for i,s in enumerate(ndi.sum(al<.35,l,range(1,n+1))) if s>250]; near=ndi.binary_dilation(np.isin(l,big),iterations=5)
        al=np.where(near,al,1)
    c=np.where(al[:,:,None]>.02,(im-(1-al[:,:,None])*K)/np.maximum(al[:,:,None],.02),0).clip(0,255)
    fr=(al<1)|ndi.binary_dilation(al<.5,iterations=2); m=np.minimum(c[:,:,0],c[:,:,2])-c[:,:,1]; ex=np.where(fr,np.clip(m-20,0,None),0)
    c[:,:,0]-=ex; c[:,:,2]-=ex
    if 'fore' in p: c[:]=(58,22,58)
    return Image.fromarray(np.dstack([c.clip(0,255),al*255]).astype(np.uint8))
def bgsave(key,im,h,q=82):
    im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS); im.save(f'public/img/{key}.webp',quality=q,method=4); atlas[key]=[0,0,*im.size]
G='art/gen/'
def split(src,names,h,order):
    im=unkey(G+src); a=np.array(im)[:,:,3]>90; lab,n=ndi.label(ndi.binary_dilation(a,iterations=9)); ob=[(o,i+1) for i,o in enumerate(ndi.find_objects(lab)) if (lab[o]==i+1).sum()>20000]
    ob.sort(key=lambda t:order(t[0])); print(src,len(ob))
    for nm,(o,i) in zip(names,ob):
        r=im.crop((o[1].start,o[0].start,o[1].stop,o[0].stop)); r=r.crop(r.getchannel('A').getbbox()); f=h
        if nm=='m_plank': r=r.crop((0,0,r.width,round(r.height*.33)))   # only the top of the table: it hangs from ropes
        if nm=='b_slab': r=r.crop((0,0,r.width,round(r.height*.45)))
        if nm=='j_barrel': r=r.crop((0,0,r.width,round(r.height*.52)))
        r=r.resize((round(r.width*f),round(r.height*f)),Image.LANCZOS); r.save(f'public/img/{nm}.webp',quality=88,method=6); atlas[nm]=[0,0,*r.size]
def JAIL():
    od=lambda o:(o[0].start>850,o[1].start)
    for k in ('mine','prison'): i=Image.open(G+k+'.jpg').convert('RGB'); bgsave(k,i.crop((int(i.width*.022),int(i.height*.035),int(i.width*.978),int(i.height*.965))),860,80)
    for k,m in (('mexit',.01),('court',.01),('cell',.05)): i=Image.open(G+k+'.jpg').convert('RGB'); bgsave(k,i.crop((int(i.width*m),int(i.height*m),int(i.width*(1-m)),int(i.height*(1-m)))),800)
    for k,t in (('mground',.2),('jground',.05)): i=Image.open(G+k+'.jpg').convert('RGB'); bgsave(k,i.crop((int(i.width*.025),int(i.height*t),int(i.width*.975),int(i.height*.97))),240)
    i=Image.open(G+'shed.jpg').convert('RGB'); bgsave('shed',i.crop((int(i.width*.03),int(i.height*.045),int(i.width*.97),int(i.height*.955))),860); split('bags.jpg',['bags'],.6,lambda o:0); split('shack.jpg',['shack'],.6,lambda o:0)
    split('mprops.jpg',['m_rock','m_crate','m_ball','m_plank'],.45,od); split('jprops.jpg',['j_cart','j_lock','j_barrel','j_beam'],.45,od); split('cage.jpg',['cage'],.6,lambda o:0)
def BANK():  # levels 11 and 12
    for k,m,b in (('bank',.012,.845),('ring',.012,.7)): i=Image.open(G+k+'.jpg').convert('RGB'); bgsave(k,i.crop((int(i.width*m),int(i.height*.03),int(i.width*(1-m)),int(i.height*b))),860,82)
    for k,t,bt in (('bground',.17,.95),('rground',.245,.95)): i=Image.open(G+k+'.jpg').convert('RGB'); bgsave(k,i.crop((int(i.width*.025),int(i.height*t),int(i.width*.975),int(i.height*bt))),240)
    a=np.array(Image.open(G+'bprops.jpg').convert('RGB')); K=np.median(a[:40].reshape(-1,3),0); H,W=a.shape[:2]; a[H//2-24:H//2+24]=K; a[:,W//2-24:W//2+24]=K; Image.fromarray(a).save('bprops_tmp.png')
    od=lambda o:(o[0].start>H/2,o[1].start); split('../../bprops_tmp.png',['b_1','b_2','b_3','b_slab'],.45,od); os.remove('bprops_tmp.png')
    split('bpaint.jpg',['b_vault','b_safe','b_bomb','b_desk','b_4','b_panel'],.6,od)  # painted like the background (the owner's wish); the pile of gold is not used
    for k in ('b_1','b_2','b_3','b_4'): atlas.pop(k); os.remove(f'public/img/{k}.webp')
    i=Image.open('public/img/b_bomb.webp').transpose(Image.ROTATE_90); i.save('public/img/b_bomb.webp',quality=90,method=6); atlas['b_bomb']=[0,0,*i.size]
if not os.environ.get('SKIPBG'):
    bgsave('wall1',unkey(G+'wall1.jpg'),760); bgsave('wall2',unkey(G+'wall2.jpg'),760)
    bgsave('sky',Image.open(G+'sky1.jpg').convert('RGB'),800)
    g=Image.open(G+'ground1.jpg').convert('RGB'); bgsave('ground',g.crop((8,42,g.width-8,g.height-6)),240)
    a=Image.open(G+'arena.jpg').convert('RGB'); bgsave('arena',a.crop((130,95,3040,1262)),960)
    bgsave('campus',Image.open(G+'campus.jpg').convert('RGB').crop((120,70,2632,1466)),800); bgsave('cuarto',Image.open(G+'cuarto.jpg').convert('RGB').crop((140,90,2610,1440)),800)
    bgsave('stage',Image.open(G+'stage.jpg').convert('RGB'),860)
    l=unkey(G+'logo.jpg'); bgsave('logo',l.crop(l.getchannel('A').getbbox()),560,90)
    split('props.jpg',['dumpster','crates2','trashcan','boxes','amp','crate'],.5,lambda o:(o[0].start>900,o[1].start))
    split('plat.jpg',['awning','balcony','plank'],.5,lambda o:o[0].start)
    sw=Image.open(G+'sewer.jpg').convert('RGB'); bgsave('sewer',sw.crop((130,70,sw.width-130,sw.height-70)),960)
    split('pipe.jpg',['pipe'],.6,lambda o:0); split('floor.jpg',['floor'],.6,lambda o:0)
    split('fore.jpg',['fg_lamp','fg_cable','fg_trash','fg_hyd','fg_weed'],1,lambda o:o[1].start)
    for k in ('desert','temple','plant','reactor','forest','camp'):
        i=Image.open(G+k+'.jpg').convert('RGB'); m=.022 if k!='reactor' else .035; bgsave(k,i.crop((int(i.width*m),int(i.height*m*1.6),int(i.width*(1-m)),int(i.height*(1-m*1.6)))),860,80)
    for k,t,bt in (('dground',.235,.8),('pground',.17,.98),('cground',.2,.98),('fground',.27,.9)):
        i=Image.open(G+k+'.jpg').convert('RGB'); A=np.array(i)
        if k=='cground': q=ndi.binary_dilation((A.min(2)>205)&(np.arange(A.shape[0])[:,None]<A.shape[0]*.5),iterations=4); A[q]=(62,38,26); i=Image.fromarray(A)
        bgsave(k,i.crop((int(i.width*.025),int(i.height*t),int(i.width*.975),int(i.height*bt))),240)
    od=lambda o:(o[0].start>850,o[1].start)
    split('dprops.jpg',['d_block','d_col','d_pot','d_slab'],.45,od); split('pprops.jpg',['p_barrel','p_barrel2','p_cube','p_wash','p_beam'],.45,od); split('fprops.jpg',['f_stump','f_rock','f_logs','f_log'],.45,od); split('bear.jpg',['bear1','bear2'],.5,lambda o:o[1].start); split('fire.jpg',['fire'],.45,lambda o:0); split('cprops.jpg',['c_bags','c_crate','c_hay','c_plank'],.45,od)
    json.dump(atlas,open('src/atlas.json','w'))
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='jail':  # levels 5 and 6: mine, court, prison
    JAIL()
# the Three Eyes (drawing 8604) in pieces: two jaws, three eyes with their crowns, two tentacles, the ball with the star; the column is drawn by the game
def EYES():
    pg=np.array(Image.open('art/capturas/IMG_8604.PNG').convert('RGB')); X0,Y0=540,500; a=pg[Y0:1290,X0:1640].copy(); H,W=a.shape[:2]; K=(18,8,18); GR=(100,100,100)
    pale=a.min(2)>132; lab,n=ndi.label(pale); bgd=lab==lab[3,3]
    for k in range(1,n+1):   # the faint drawing of the page before, seen through the paper
        q=lab==k; m=a[q].astype(int).mean(0)
        if q.sum()>60 and not (m.min()>238 and 740<np.where(q)[1].mean()+X0<1060 and 740<np.where(q)[0].mean()+Y0<1030): bgd|=q
    al=np.where(bgd,0,255).astype(np.uint8); al=cv2.GaussianBlur(cv2.erode(al,np.ones((2,2),np.uint8)),(3,3),0)
    poly=lambda P:np.array(Image.fromarray(np.zeros((H,W),np.uint8)).copy()) if not P else (lambda i:(ImageDraw.Draw(i).polygon([(x-X0,y-Y0) for x,y in P],fill=255),np.array(i))[1])(Image.new('L',(W,H),0))
    def out(key,rgb,m): save(key,Image.fromarray(np.dstack([rgb,np.minimum(m,al if m is not al else al)]).astype(np.uint8)),X0,Y0,.8)
    def pen(rgb,P,w=5.5,close=False):
        i=Image.fromarray(rgb).resize((W*3,H*3)); d=ImageDraw.Draw(i); q=[((x-X0)*3,(y-Y0)*3) for x,y in P]; d.line(q+(q[:2] if close else []),fill=K,width=round(w*3),joint='curve'); return np.array(i.resize((W,H),Image.LANCZOS))
    # each eye: its own pixels, the hidden side of the ball completed, and only the coloured parts of its crown
    ell=lambda cx,cy,rx,ry:(((np.arange(W)+X0-cx)/rx)**2+((np.arange(H)[:,None]+Y0-cy)/ry)**2)<1
    col=((a.max(2).astype(int)-a.min(2))>70)&(np.abs(a.astype(int)-(255,120,250)).max(2)>16)
    def eye(key,el,crown,other,own=None):
        cx,cy,rx,ry=el; b=[(cx-rx-X0)*3,(cy-ry-Y0)*3,(cx+rx-X0)*3,(cy+ry-Y0)*3]; base=Image.new('RGB',(W*3,H*3),(253,252,251)); ImageDraw.Draw(base).ellipse(b,outline=K,width=17); base=np.array(base.resize((W,H),Image.LANCZOS)); em=Image.new('L',(W*3,H*3),0); ImageDraw.Draw(em).ellipse(b,fill=255); em=np.array(em.resize((W,H),Image.LANCZOS))
        hid=np.zeros((H,W),bool)
        for q in other: hid|=q
        cr=poly(crown)>0; c0=ndi.binary_opening(col&cr); near=cv2.dilate(c0.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))>0; cr=c0|(near&cr&(a.max(2)<110)); cr=ndi.binary_closing(cr,iterations=1)
        ring=~ell(cx,cy,rx-7,ry-7) if own is None else np.zeros((H,W),bool); o=np.where(((hid|ring)&~cr)[:,:,None],base,a); em=em if own is None else cv2.GaussianBlur(own.astype(np.uint8)*255,(3,3),0); fr=cv2.GaussianBlur(np.where(cr,255,0).astype(np.uint8),(3,3),0); A=np.maximum(em,fr)
        save(key,Image.fromarray(np.dstack([o,A]).astype(np.uint8)),X0,Y0,.8)
    l,_=ndi.label(a.min(2)>200); w3=cv2.dilate(ndi.binary_fill_holes(cv2.morphologyEx((l==l[1000-Y0,930-X0]).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25)))).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))>0
    CR1=[(714,738),(752,738),(764,700),(784,696),(800,712),(806,698),(830,700),(850,775),(782,802)]; CR2=[(908,684),(936,684),(944,656),(970,656),(990,680),(996,662),(1018,664),(1012,700),(1004,752),(934,752)]; CR3=[(880,798),(910,798),(914,778),(940,778),(944,802),(962,796),(994,798),(996,830),(972,836),(966,880),(896,880)]
    e3=(cv2.dilate(w3.astype(np.uint8),np.ones((9,9)))>0)|(poly(CR3)>0)|ell(980,880,12,22); eye('o_e1',(843,845,76,83),CR1,[e3]); eye('o_e2',(977,822,76,81),CR2,[e3,ell(843,845,80,87)]); eye('o_e3',(934,942,80,82),CR3,[],w3)
    # upper jaw: paint over the crowns that cover it
    t=a.copy(); LO=[(704,694),(716,714),(740,729),(780,735),(820,737),(840,736),(890,733),(940,736),(980,737),(1000,736),(1040,733),(1090,727),(1134,717)]; PK=[(757,690),(764,700),(780,704),(820,712),(850,716),(900,716),(930,715),(1000,713),(1040,710),(1085,705),(1093,704)]
    jaw=poly([(700,500),(1150,500),(1150,722),(1138,722)]+[(x,y+4) for x,y in LO[::-1]]+[(700,700)]); hole=(poly([(756,696),(790,696),(832,702),(842,745),(764,745)])|poly([(906,684),(944,656),(1016,662),(1012,700),(1004,745),(930,745),(904,712)]))>0
    pk=poly([(700,500),(1150,500),(1150,704)]+PK[::-1]+[(700,699)])>0; t[hole&pk]=(255,120,250); t[hole&~pk]=GR; t2=pen(pen(t,PK),LO); t=np.where(cv2.dilate(hole.astype(np.uint8),np.ones((5,5)))[:,:,None]>0,t2,t); A=np.where(hole&(jaw>0),255,np.minimum(jaw,al)); save('o_top',Image.fromarray(np.dstack([t,A]).astype(np.uint8)),X0,Y0,.8)
    out('o_low',a,poly([(700,1066),(740,1055),(798,1044),(860,1035),(905,1033),(950,1032),(1000,1022),(1040,1017),(1090,1019),(1130,1030),(1150,1060),(1150,1256),(700,1256)]))
    out('o_t1',a,poly([(550,836),(660,836),(690,930),(740,920),(757,858),(770,852),(774,882),(740,990),(550,990)])); out('o_t2',a,poly([(1044,874),(1048,852),(1056,858),(1070,920),(1110,950),(1100,880),(1140,850),(1180,860),(1180,995),(1080,990),(1040,900)]))
    b=poly([(1380,760),(1610,760),(1610,1000),(1380,1000)]); l,_=ndi.label((al>0)&(b>0)); k=l[880-Y0,1450-X0] or l[880-Y0,1494-X0]; save('o_ball',Image.fromarray(np.dstack([a,np.where(ndi.binary_fill_holes(l==k),255,0)]).astype(np.uint8)),X0,Y0,.6)
def LAIR():
    bgsave('malo',Image.open('art/posters/alvaro_malo.png').convert('RGB'),900,84)
    i=Image.open(G+'lair.jpg').convert('RGB'); bgsave('lair',i.crop((int(i.width*.03),int(i.height*.05),int(i.width*.97),int(i.height*.9))),860,82)
    i=Image.open(G+'laground.jpg').convert('RGB'); bgsave('laground',i.crop((int(i.width*.02),int(i.height*.1),int(i.width*.98),int(i.height*.97))),240)
if not os.environ.get('ONLY') or os.environ.get('ONLY')=='eyes': EYES()
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='eyes': LAIR()
def JUNGLE():  # level 13
    i=Image.open(G+'jungle.jpg').convert('RGB'); bgsave('jungle',i.crop((int(i.width*.012),int(i.height*.02),int(i.width*.988),int(i.height*.93))),860,82)
    i=Image.open(G+'juground.jpg').convert('RGB'); bgsave('juground',i.crop((int(i.width*.02),int(i.height*.25),int(i.width*.98),int(i.height*.98))),240)
    a=np.array(Image.open(G+'jupaint.jpg').convert('RGB')); K=np.median(a[:30,:300].reshape(-1,3),0); a[ndi.binary_dilation(a.min(2)>238,iterations=5)]=K; Image.fromarray(a).save('ju_tmp.png')
    split('../../ju_tmp.png',['g_block','g_cage','g_box','g_plank'],.6,lambda o:(o[0].start>a.shape[0]*.5,o[1].start)); os.remove('ju_tmp.png')
    split('gorila.jpg',['g_sad','g_happy','g_hit'],.55,lambda o:o[1].start)
def DUMP():  # level 15: Alvaro's trash monster and opossum (drawing 8607), the dump and the machine
    i=Image.open(G+'dump.jpg').convert('RGB'); bgsave('dump',i.crop((int(i.width*.01),0,int(i.width*.99),int(i.height*.86))),860,82)
    i=Image.open(G+'duground.jpg').convert('RGB'); bgsave('duground',i.crop((int(i.width*.01),int(i.height*.085),int(i.width*.99),int(i.height*.98))),240)
    im=np.array(unkey(G+'dupaint.jpg',True)); k=1.0845
    def put(key,r,h): r=r.crop(r.getchannel('A').getbbox()); r=r.resize((round(r.width*h/r.height),h),Image.LANCZOS); r.save(f'public/img/{key}.webp',quality=88,method=6); atlas[key]=[0,0,*r.size]
    def warp(q,w,h): return Image.fromarray(cv2.warpPerspective(im,cv2.getPerspectiveTransform(np.float32([(x*k,y*k) for x,y in q]),np.float32([(0,0),(w,0),(w,h),(0,h)])),(w,h),flags=cv2.INTER_AREA))
    crop=lambda x0,y0,x1,y1: Image.fromarray(im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)])
    put('t_fridge',warp([(283,938),(546,903),(538,1452),(284,1548)],260,560).rotate(90,expand=True),200); put('t_beam',warp([(1563,186),(2136,80),(2136,238),(1563,308)],640,120),110)   # the painter drew them at an angle: straightened here
    put('t_post',warp([(1992,252),(2124,240),(2124,948),(1992,934)],96,520),480); put('t_plank',warp([(1493,1434),(2148,1258),(2148,1284),(1493,1478)],660,42),42)
    put('t_gear',crop(40,90,610,780),300); put('t_motor',crop(640,180,1195,690),230); put('t_knife',crop(1230,100,1490,870).rotate(90,expand=True),190); put('t_tyres',crop(650,990,1115,1545),300); im[int(1290*k):,int(1470*k):]=0; put('t_sign',crop(1150,940,1570,1575),480)
    pg=np.array(Image.open('art/capturas/IMG_8607.PNG').convert('RGB'))
    # the opossum
    x0,y0=1190,960; a=pg[y0:1210,x0:1940].copy(); q=np.zeros(a.shape[:2],np.uint8); q[:,482:489]=255; a=cv2.inpaint(a,q,3,cv2.INPAINT_TELEA); H,W=a.shape[:2]
    P=[(1217,1122),(1250,1080),(1285,1030),(1310,1008),(1350,1015),(1420,993),(1500,986),(1580,1000),(1640,1025),(1690,1050),(1790,1072),(1870,1085),(1910,1078),(1908,1090),(1860,1094),(1780,1084),(1690,1070),(1648,1105),(1640,1130),(1672,1155),(1668,1166),(1600,1140),(1560,1138),(1525,1150),(1500,1182),(1460,1187),(1458,1175),(1478,1160),(1450,1140),(1400,1140),(1340,1155),(1290,1165),(1245,1168),(1243,1155),(1300,1135),(1280,1125),(1225,1131)]
    i=Image.new('L',(W,H),0); ImageDraw.Draw(i).polygon([(x-x0,y-y0) for x,y in P],fill=255); m=np.array(i)>0; g=np.where(ndi.binary_erosion(m,iterations=7),1,np.where(~ndi.binary_dilation(m,iterations=7),0,np.where(m,3,2))).astype(np.uint8)
    cv2.grabCut(cv2.cvtColor(a,cv2.COLOR_RGB2BGR),g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); m=(g&1)>0
    pale=(a.min(2)>222)|((np.abs(a.astype(int)-51).max(2)<10)&(np.arange(W)>488)); l,n=ndi.label(pale|~m); ed=set(l[~m&~pale])|set(l[~m]); m&=~(np.isin(l,list(ed-{0}))&pale); l,n=ndi.label(m); m=l==np.argmax(np.bincount(l.ravel())[1:])+1
    al=cv2.GaussianBlur(cv2.erode(np.where(m,255,0).astype(np.uint8),np.ones((2,2),np.uint8)),(3,3),0); save('t_opo',Image.fromarray(np.dstack([a,al])),0,0,.5)
    # the monster: body and both arms apart, so that they can swing
    a=pg[300:1200,530:1240].copy(); H,W=a.shape[:2]
    def P(q): i=Image.new('L',(W,H),0); ImageDraw.Draw(i).polygon([(x/2,y/2) for x,y in q],fill=255); return np.array(i)>0
    q=np.zeros((H,W),np.uint8); q[175:186,62:640]=255; a=cv2.inpaint(a,q,4,cv2.INPAINT_TELEA)
    A=a.astype(int); mx=A.max(2); flat=np.abs(A-51).max(2)<9; free=~((mx<85)&~flat); l,n=ndi.label(free); ed=(set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1])|{l[450,180]})-{0}; m=~np.isin(l,list(ed)); l,n=ndi.label(m); m=l==l[600,300]
    m|=P([(125,138),(138,60),(158,38),(174,48),(166,95),(155,115),(200,110),(270,130),(308,98),(420,205),(468,298),(400,330),(240,330),(232,310),(250,297),(182,293),(175,262),(203,200),(212,172),(165,168),(135,146)])&~(np.abs(A-49).max(2)<11)
    m|=P([(140,790),(310,790),(310,1190),(136,1190)])|P([(780,206),(860,222),(1180,316),(1255,345),(1255,430),(780,430)])|ndi.binary_closing((A[:,:,2]-A[:,:,0]>35)&P([(30,1330),(215,1330),(215,1620),(30,1620)]),iterations=3)
    m|=P([(1235,1022),(1258,985),(1275,1012),(1330,1012),(1368,1045),(1378,1090),(1382,1130),(1358,1165),(1340,1205),(1333,1257),(1245,1258),(1195,1222),(1170,1195)])
    al=cv2.GaussianBlur(np.where(m,255,0).astype(np.uint8),(3,3),0).astype(float); top=P([(780,160),(1200,160),(1200,320),(1180,316),(860,222),(780,206)])&~m; al=np.where(top,np.maximum(al,np.clip((mx-62)/95,0,1)*255),al); a[top]=np.maximum(a[top],175)
    GR=tuple(int(q) for q in np.median(a[600:700,250:300].reshape(-1,3),0)); RG=np.dstack([a,al]).astype(np.uint8)
    aL=P([(0,700),(132,700),(250,770),(366,800),(362,900),(355,1040),(370,1200),(440,1390),(482,1500),(458,1660),(455,1800),(0,1800)])
    R=P([(1048,470),(1080,600),(1080,760),(1050,810),(1041,1120),(975,1250),(972,1350),(935,1400),(945,1455),(1004,1462),(988,1525),(1028,1545),(1034,1580),(1100,1616),(1178,1580),(1200,1560),(1275,1490),(1330,1565),(1420,1565),(1420,400),(1180,400)])
    def cut(q): o=RG.copy(); o[:,:,3]=np.where(q,o[:,:,3],0); return Image.fromarray(o)
    bd=RG.copy(); bd[:,:,3]=np.where(aL&~P([(100,600),(420,600),(372,830),(300,850),(170,820),(134,740)]),0,bd[:,:,3]); low=ndi.binary_dilation(R,iterations=8)&P([(880,830),(1420,830),(1420,1800),(880,1800)]); z=3
    i=Image.new('RGBA',(W*z,H*z)); d=ImageDraw.Draw(i); s=lambda q:[(x/2*z,y/2*z) for x,y in q]; e=[(1262,430),(1270,700),(1255,900),(1230,1100),(1205,1300),(1190,1480),(1182,1585),(1200,1620)]
    d.polygon(s([(860,430)]+e+[(1180,1670),(860,1670)]),fill=GR+(255,)); d.line(s(e),fill=(4,4,4,255),width=5*z,joint='curve'); bd[low]=np.array(i.resize((W,H),Image.LANCZOS))[low]
    save('t_body',Image.fromarray(bd),0,0,.62); save('t_armL',cut(aL),0,0,.62); save('t_armR',cut(ndi.binary_dilation(R,iterations=4)),0,0,.62)
    put('t_apple',cut(P([(816,580),(850,540),(960,530),(1045,625),(1062,690),(1040,750),(945,806),(885,740),(870,670),(822,620)])),120); put('t_can',cut(P([(120,30),(180,30),(170,110),(310,95),(470,300),(240,322),(170,300),(170,170),(120,150)])),140)
def SITE():  # level 16: the engineer (drawing 8595), the scientists (8594), the house in layers and the building lot
    i=Image.open(G+'site.jpg').convert('RGB'); bgsave('site',i.crop((int(i.width*.01),0,int(i.width*.99),int(i.height*.93))),860,82)
    i=Image.open(G+'siground.jpg').convert('RGB'); i=i.crop((int(i.width*.01),int(i.height*.13),int(i.width*.99),int(i.height*.86))); g=np.array(i); t=g[:60]; t[t[:,:,2]>62]=(38,84,20); g[:60]=t; bgsave('siground',Image.fromarray(g),240)  # the paper between the blades of grass turns green
    k=3.584; P=lambda q:[(x*k,y*k) for x,y in q]
    ho=unkey(G+'sihouse.jpg',True); fr=unkey(G+'siframe.jpg'); W,H=ho.size; box=tuple(int(v*k) for v in (60,20,610,464)); hh=760
    def lay(key,im,keep): m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); keep(d); a=np.array(im); a[:,:,3]=np.minimum(a[:,:,3],np.array(m.filter(ImageFilter.GaussianBlur(1)))); r=Image.fromarray(a).crop(box); r=r.resize((round(r.width*hh/r.height),hh),Image.LANCZOS); r.save(f'public/img/{key}.webp',quality=86,method=6); atlas[key]=[0,0,*r.size]
    HOLES=[(178,160,311,254),(359,160,492,254),(139,335,272,420),(397,335,531,420),(294,329,377,470)]; IN=[(58,185),(80,193),(110,191),(335,53),(560,191),(592,193),(612,185)]
    lay('h_frame',fr,lambda d:d.rectangle((0,0,W,H),fill=255))
    def walls(d): d.polygon(P([(100,194),(335,47),(570,194),(570,470),(100,470)]),fill=255); [d.rectangle(P([(a,b),(c,e)])[0]+P([(a,b),(c,e)])[1],fill=0) for a,b,c,e in HOLES]
    lay('h_wall',ho,walls); lay('h_open',ho,lambda d:[d.rectangle(P([(a,b),(c,e)])[0]+P([(a,b),(c,e)])[1],fill=255) for a,b,c,e in HOLES])
    lay('h_roof',ho,lambda d:d.polygon(P(IN+[(612,0),(58,0)]),fill=255))
    im=unkey(G+'sipaint.jpg',True)
    def put(key,q,h): r=im.crop(tuple(int(v*k) for v in q)); r=r.crop(r.getchannel('A').getbbox()); r=r.resize((round(r.width*h/r.height),h),Image.LANCZOS); r.save(f'public/img/{key}.webp',quality=88,method=6); atlas[key]=[0,0,*r.size]
    put('h_wood',(5,40,205,172),190); put('h_brick',(212,45,350,170),220); put('h_door',(358,30,505,180),240); put('h_tile',(510,42,655,170),220)
    put('h_crate',(30,185,190,345),260); put('h_mixer',(258,195,405,340),280); put('h_bags',(445,220,645,332),220); put('h_plank',(288,382,655,445),76)
    # the scientist in pieces: his own spare parts, and the angry head from the whole figure (cut with the shape of the loose head)
    full,X,Y=get('8594_5'); full=white(full); hd,_,_=get('8594_0'); A=np.array(full); h=(np.array(hd)[:,:,3]>120).astype(np.uint8); h=ndi.binary_fill_holes(h)
    g=np.zeros(A.shape[:2],np.float32); g[:]=(A[:,:,3]>120); T=np.array(hd)[:,:,:3].astype(np.float32); r=cv2.matchTemplate(A[:,:,:3].astype(np.float32),T,cv2.TM_SQDIFF,mask=np.dstack([h.astype(np.float32)]*3)); _,_,(mx,my),_=cv2.minMaxLoc(r); print('head at',mx,my)
    m=np.zeros(A.shape[:2],np.uint8); hh2,ww2=h.shape; m[my:my+hh2,mx:mx+ww2]=h[:A.shape[0]-my,:A.shape[1]-mx]; o=A.copy(); o[:,:,3]=np.where(cv2.GaussianBlur(m*255,(3,3),0)>0,np.minimum(o[:,:,3],cv2.GaussianBlur(m*255,(3,3),0)),0)
    save('sc_head',Image.fromarray(o),0,0,.6); save('sc_full',full,0,0,.6)
    im2,x,y=get('8594_1'); save('sc_body',white(im2),0,0,.6); im2,x,y=get('8594_2'); save('sc_leg',im2,0,0,.6); im2,x,y=get('8594_3'); save('sc_arm',white(im2),0,0,.6)
    # the engineer: body without arms, both gloves
    en,x,y=get('8595_1'); en=white(en); 
    save('en_body',mask(en,0,0,poly=[(-5,-5),(345,-5),(345,46),(292,48),(296,172),(236,184),(238,322),(216,326),(216,470),(160,470),(160,330),(124,336),(115,186),(62,168),(62,46),(-5,46)]),0,0,.8)
    save('en_gl',mask(en,0,0,poly=[(-5,266),(70,266),(70,340),(-5,340)]),0,0,.8); save('en_gr',mask(en,0,0,poly=[(284,256),(359,256),(359,330),(284,330)]),0,0,.8)
def CIRCUS():  # level 17 (the clown Yingim) and level 18 (the zombie city, Alvaro as a zombie)
    i=Image.open(G+'circus.jpg').convert('RGB'); bgsave('circus',i.crop((int(i.width*.01),0,int(i.width*.99),int(i.height*.95))),860,82)
    i=Image.open(G+'zcity.jpg').convert('RGB'); bgsave('zcity',i.crop((int(i.width*.028),int(i.height*.04),int(i.width*.975),int(i.height*.86))),860,82)
    w,h=1400,240; f=Image.new('RGB',(w,h),(150,28,34)); d=ImageDraw.Draw(f); rng=np.random.RandomState(4)  # the ring floor is painted by hand: sawdust, a golden trim and stars
    d.rectangle((0,0,w,46),fill=(226,178,92)); 
    for _ in range(1500): x,y=rng.randint(0,w),rng.randint(5,46); d.line((x,y,x+rng.randint(-9,9),y+rng.randint(-3,4)),fill=[(246,208,128),(196,144,66),(238,192,104)][rng.randint(3)],width=2)
    for x in range(0,w,200): d.rectangle((x,64,x+100,h),fill=(178,38,42))
    for y,c in ((46,(18,8,18)),(52,(240,190,70)),(64,(18,8,18)),(196,(18,8,18)),(202,(240,190,70)),(214,(18,8,18))): d.rectangle((0,y,w,y+(12 if c[0]>200 else 6)),fill=c)
    for x in range(50,w,100):
        p=[(x+math.cos(-math.pi/2+k*math.pi/5)*(32 if k%2==0 else 14),132+math.sin(-math.pi/2+k*math.pi/5)*(32 if k%2==0 else 14)) for k in range(10)]; d.line(p+[p[0],p[1]],fill=(18,8,18),width=9,joint='curve'); d.polygon(p,fill=(255,243,214))
    d.rectangle((0,0,w,5),fill=(18,8,18)); bgsave('ciground',f.filter(ImageFilter.GaussianBlur(.6)),240)
    i=Image.open('public/img/ground.webp').convert('RGB'); g=np.array(i).astype(np.float32)*np.array([.78,.86,.8]); bgsave('zground',Image.fromarray(g.clip(0,255).astype(np.uint8)),240)
    od=lambda o:(o[0].start>900,o[1].start); split('yingim.jpg',['y_open','y_throw','y_laugh','y_ko','y_box1','y_box2','y_ball','y_beach'],.5,od)
    for k in ('y_open','y_throw','y_laugh','y_ko','y_box1','y_box2','y_ball','y_beach'):  # drop the bits of the neighbours
        a=np.array(Image.open(f'public/img/{k}.webp').convert('RGBA')); lab,n=ndi.label(a[:,:,3]>20); z=np.bincount(lab.ravel()); z[0]=0; a[lab!=z.argmax(),3]=0; Image.fromarray(a).save(f'public/img/{k}.webp',quality=88,method=6)
    # Alvaro as a zombie: his own angry head (three times bigger), green, one eye gone and the mouth melted
    J=json.load(open('src/atlas.json')); im=Image.open('public/img/a_mad.webp').convert('RGBA'); w,h=im.size; im=im.resize((w*3,h*3),Image.LANCZOS); a=np.array(im).astype(np.float32); r,g,b=a[:,:,0].copy(),a[:,:,1].copy(),a[:,:,2].copy(); tan=(r>g)&(g>b)&(r-b>28); a[tan,:3]=np.stack([r*.6,g*.9,b*1.08],2)[tan]; wh=(r>195)&(b>185); a[wh,:3]=np.array([236,222,150])
    P=90; z=Image.new('RGBA',(w*3+2*P,h*3+2*P)); z.alpha_composite(Image.fromarray(a.clip(0,255).astype(np.uint8)),(P,P)); d=ImageDraw.Draw(z); K=(8,5,8,255); SK=(133,153,104,255); DK=(96,116,76,255); Q=lambda pts:[(P+x*3,P+y*3) for x,y in pts]
    def blob(pts,fill,lw=0,ol=K):  # a closed smooth shape through the points
        n=len(pts); o=[]
        for i in range(n):
            p0,p1,p2,p3=[pts[(i+k)%n] for k in (-1,0,1,2)]
            for t in np.linspace(0,1,10,endpoint=False): o.append(tuple(.5*(2*p1[q]+(p2[q]-p0[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t*t+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*t**3) for q in (0,1)))
        o=Q(o); d.polygon(o,fill=fill)
        if lw: d.line(o+o[:2],fill=ol,width=lw,joint='curve')
    for x,y,q in ((30,60,9),(24,100,7),(92,40,8),(48,38,6)): blob([(x-q,y),(x,y-q*.7),(x+q,y+1),(x+1,y+q*.8)],DK)
    blob([(99,52),(114,46),(131,52),(136,70),(128,88),(112,92),(99,82),(95,66)],SK); d.line(Q([(125,34),(132,48),(137,64),(139,80),(137,98)]),fill=K,width=17,joint='curve'); blob([(101,56),(115,50),(130,56),(133,70),(126,84),(112,87),(101,78),(98,66)],K); blob([(107,62),(116,58),(126,64),(125,76),(115,81),(106,74)],(92,14,20,255)); blob([(110,66),(117,63),(122,69),(117,75),(111,73)],(30,4,8,255))  # the empty socket
    for x,l,q in ((106,34,2.6),(115,48,3.4),(124,28,2.4)): d.line(Q([(x,80),(x-1,84+l)]),fill=K,width=int(q*6)+7); d.line(Q([(x,80),(x-1,84+l)]),fill=(128,18,24,255),width=int(q*6)); c=Q([(x-1,84+l)])[0]; e=q*3+3; d.ellipse((c[0]-e-3,c[1]-e-3,c[0]+e+3,c[1]+e+3),fill=K); d.ellipse((c[0]-e,c[1]-e,c[0]+e,c[1]+e),fill=(128,18,24,255))
    blob([(36,112),(52,106),(78,109),(106,113),(124,122),(122,134),(98,133),(74,130),(48,128),(35,122)],SK)
    blob([(38,116),(56,110),(80,112),(104,116),(120,124),(119,141),(112,139),(108,157),(100,160),(96,143),(86,143),(82,170),(73,172),(69,146),(58,142),(54,158),(46,157),(44,136),(37,128)],K); blob([(43,119),(58,114),(80,116),(102,120),(114,127),(112,134),(96,136),(74,137),(56,134),(44,128)],(104,16,22,255))
    for x,y,l in ((50,116,11),(60,114,14),(71,115,10),(82,116,15),(93,118,11),(104,121,12)): d.polygon(Q([(x-4,y),(x+5,y+1),(x+1.5,y+l)]),fill=(228,214,150,255),outline=K,width=4)
    for x,y0,y1,q in ((47,112,150,3.6),(66,111,158,3),(77,113,166,4),(89,114,140,2.6),(103,117,154,3.6)):  # the lips run down like wax
        d.line(Q([(x,y0),(x+1,(y0+y1)/2),(x-.5,y1)]),fill=K,width=int(q*6)+9); 
    for x,y0,y1,q in ((47,112,150,3.6),(66,111,158,3),(77,113,166,4),(89,114,140,2.6),(103,117,154,3.6)):
        c=Q([(x-.5,y1)])[0]; e=q*3+3; d.ellipse((c[0]-e-5,c[1]-e-5,c[0]+e+5,c[1]+e+5),fill=K); d.ellipse((c[0]-e,c[1]-e,c[0]+e,c[1]+e),fill=SK); d.line(Q([(x,y0-3),(x+1,(y0+y1)/2),(x-.5,y1)]),fill=SK,width=int(q*6))
    z.save('public/img/z_head.webp',quality=90,method=6); q=J['a_mad']; e=P/3*q[2]/w; atlas['z_head']=[q[0]-e,q[1]-e,q[2]+2*e,q[3]+2*e]
    for k in ('l_head','l_ko','l_gloveF','l_gloveB'):  # the zombies are bitten Luchadores
        a=np.array(Image.open(f'public/img/{k}.webp').convert('RGBA')).astype(np.float32); a[:,:,:3]*=np.array([.93,1.12,.74]); Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'public/img/z{k}.webp',quality=88,method=6); atlas['z'+k]=J[k]
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='site': SITE()
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='dump': DUMP()
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='jungle': JUNGLE()
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='bank': BANK()
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='circus': CIRCUS()
def FINAL():  # level 19: the three guards, the ice scientists, the spiked cart and the ice machine, all Alvaro's drawings
    for i in range(3): part(f'v_g{i}',f'8596_{i}',.62)
    part('v_sci','8599_0',.62); part('v_ice','8599_1',.62); part('v_blob','8598_2',1); part('v_cart','8598_1',.8); part('v_pick','8598_3',.8)
    def white(k,x0,y0,x1,y1):  # teeth and guitar plates came out see-through: paint them white again
        f=f'public/img/{k}.webp'; a=np.array(Image.open(f).convert('RGBA')).astype(float); h,w=a.shape[:2]; lab,n=ndi.label(a[:,:,3]<235); out=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]); m=np.zeros((h,w),bool)
        for i in range(1,n+1):
            q=lab==i; ys,xs=np.where(q)
            if i not in out and x0*w<=xs.min() and xs.max()<=x1*w and y0*h<=ys.min() and ys.max()<=y1*h: m|=q
        m=ndi.binary_dilation(m); u=a[:,:,3:]/255; b=np.dstack([a[:,:,:3]*u+244*(1-u),np.full((h,w),255.)]); a[m]=b[m]; Image.fromarray(a.round().astype(np.uint8)).save(f,quality=92,method=4)
    for i in range(3): white(f'v_g{i}',0,.1,.75,.36)
    for k in ('v_sci','v_ice'): white(k,.36,.55,.72,.9)
    im,x,y=get('8597_0'); save('v_st',im,x,y,2)  # the statue: src/final.ts blows up this very drawing into 3D
    im,x,y=get('8600_0'); a=np.array(im); a[600:705,1236:1600]=0; save('v_mach',Image.fromarray(a),x,y,.5)
if not os.environ.get('SKIPBG') or os.environ.get('ONLY')=='final': FINAL()
if os.environ.get('SKIPBG'):
    old=json.load(open('src/atlas.json')); old.update(atlas); json.dump(old,open('src/atlas.json','w'))
print({k:v for k,v in atlas.items()})
A=json.load(open('src/atlas.json')); json.dump({k:v for k,v in A.items() if os.path.exists(f'public/img/{k}.webp')},open('src/atlas.json','w'))  # forget pictures that were removed
