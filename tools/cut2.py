"""Second pass for drawings the general cutter cannot free (strong ghosts, page rim across the body): flood the paper from the box
rim and from hand-picked seeds in the holes. Writes art/cut/x<key>_0.png and adds them to index.json."""
import json, os, sys, numpy as np, cv2
sys.path.insert(0, 'tools'); from scipy import ndimage as ndi
# key: (page, box, seeds inside holes, ink lines that close a gap)
JOBS = {
 'sp1': ('8590',(728,848,1120,1146),[(882,985)],[((880,869),(900,860)),((900,860),(926,856))]),
 'sp2': ('8590',(1125,750,1430,1150),[(1215,790),(1310,810),(1350,900),(1200,965),(1238,1000),(1262,1005),(1235,940)],[]),
 'sp3': ('8590',(1465,775,1771,1130),[(1520,830),(1530,900),(1560,960),(1590,880),(1690,900),(1660,860),(1700,830),(1690,985),(1535,885)],[((1758,1035),(1758,1112))]),
 'rab': ('8605',(410,550,915,1180),[(785,885),(790,870)],[]),
 'rag': ('8605',(1130,565,1815,1195),[],[]),
 'cr1': ('8589',(1022,836,1345,1128),[],[]), 'cr2': ('8589',(1374,836,1700,1128),[],[]),
 'par': ('8605',(940,568,1208,962),[(1000,780),(1165,780),(1020,745),(1140,745),(1000,730),(1150,720),(1075,700),(1135,785)],[]),
}
PAGES = {'8589':[(699,595),(1761,595),(1761,1192),(699,1192)], '8590':[(699,593),(1761,593),(1761,1192),(699,1192)], '8605':[(573,552),(1685,570),(1677,1193),(564,1177)]} # paper corners
idx = json.load(open('art/cut/index.json')); pages = {}
for key,(name,(x0,y0,x1,y1),seeds,lines) in JOBS.items():
    if name not in pages:
        im = cv2.imread(f'art/capturas/IMG_{name}.PNG')[:,:,:3]; H,W = im.shape[:2]; P = np.array(PAGES[name],np.int32)
        page = np.zeros((H,W),np.uint8); cv2.fillPoly(page,[P],1); rim = np.zeros((H,W),np.uint8); cv2.polylines(rim,[P],True,1,7)
        if name=='8605': im = cv2.inpaint(im,rim,4,cv2.INPAINT_TELEA)
        pages[name] = im.astype(np.float32),page>0,rim>0
    im,page,rim = pages[name]; rm = rim[y0:y1,x0:x1]; c = im[y0:y1,x0:x1].copy(); pg = page[y0:y1,x0:x1]
    for a,b in lines: cv2.line(c,(a[0]-x0,a[1]-y0),(b[0]-x0,b[1]-y0),(0,0,0),6)
    mn,mx = c.min(2),c.max(2)
    purple = (c[:,:,0]>c[:,:,1]+70)&(c[:,:,2]>c[:,:,1]+40)
    ps = np.where(pg,(mn>118)|((mx>185)&(mn>45)&~purple),(np.abs(c-51).max(2)<9)|((mx<110)&(mn>45)&((mx-mn)<12)&(np.abs(c-51).max(2)<20)))
    ps |= rm&((mx-mn)<14)&(mn>42)
    if name=='8590': ps |= purple&(np.arange(y0,y1)[:,None]<905)&(np.arange(x0,x1)[None]<930) # the smoke over the first spirit
    lab,_ = ndi.label(ps); ids = set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    for sx,sy in seeds:
        q = lab[max(0,sy-y0-6):sy-y0+7,max(0,sx-x0-6):sx-x0+7]; q = q[q>0]
        if len(q): ids.add(np.bincount(q).argmax())
    ids.discard(0); bg = np.isin(lab,list(ids)); fg = ndi.binary_opening(~bg,iterations=1)
    cl,n = ndi.label(fg,np.ones((3,3))); m = cl==1+int(np.argmax(ndi.sum(fg,cl,range(1,n+1))))
    d = ndi.distance_transform_edt(m); do = ndi.distance_transform_edt(~m); lum = c.mean(2); al = np.where(m,1.,0.)
    band = (d<=2.2)&(do<=1.6)&((mx-mn)<60); al[band] = np.clip(1-lum[band]/np.where(pg,235.,60.)[band],0,1); al[band&m&~pg] = 1; col = c.copy(); col[band] = 0
    f = f'art/cut/x{key}_0.png'; cv2.imwrite(f,np.dstack([col,al*255]).clip(0,255).astype(np.uint8)); idx['x'+key] = [[f,x0,y0,x1-x0,y1-y0]]
# the burning crab: soft flames half on the paper, half on the dark table; everything that is colourful or ink stays
x0,y0,x1,y1 = 620,566,1020,966; p = cv2.imread('art/capturas/IMG_8589.PNG')[:,:,:3]; rim = np.zeros(p.shape[:2],np.uint8); cv2.polylines(rim,[np.array(PAGES['8589'],np.int32)],True,1,5); rim[720:965,699-4:699+4] = 1; c = cv2.inpaint(p[y0:y1,x0:x1],rim[y0:y1,x0:x1],4,cv2.INPAINT_TELEA).astype(np.float32); b,g,r = c[:,:,0],c[:,:,1],c[:,:,2]; mn,mx = c.min(2),c.max(2)
warm = np.clip((r-np.maximum(b,g*.9)-26)/60,0,1)*(r>g-4); core = (warm>.5)|(mx<34)
core = ndi.binary_fill_holes(ndi.binary_closing(core,iterations=3)); lab,n = ndi.label(core); core = lab==1+int(np.argmax(ndi.sum(core,lab,range(1,n+1)))); al = np.where(ndi.binary_erosion(core,iterations=2),1,np.where(ndi.binary_dilation(core,iterations=3),np.maximum(warm,mx<34),0))
yy,xx = np.mgrid[y0:y1,x0:x1]; al[((xx-829)/15)**2+((yy-896)/17)**2<1] = 1 # white heart of a flame
cv2.imwrite('art/cut/xburn_0.png',np.dstack([c,al*255]).clip(0,255).astype(np.uint8)); idx['xburn'] = [['art/cut/xburn_0.png',x0,y0,x1-x0,y1-y0]]
json.dump(idx,open('art/cut/index.json','w'),indent=0)
