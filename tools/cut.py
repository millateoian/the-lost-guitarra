"""Cut every drawing out of the FlipaClip screenshots: art/capturas/IMG_x.PNG -> art/cut/x_n.png (+ sheets to look at)."""
import sys, glob, os, json, numpy as np, cv2
from scipy import ndimage as ndi
os.makedirs('art/cut', exist_ok=True)
def page_lines(im):
    m = (im.min(2) > 225).astype(np.uint8); m[:135] = 0; m[1437:] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9,9)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); i = 1+np.argmax(st[1:,4]); x,y,w,h,_ = st[i]
    return x,y,x+w,y+h
def load(name):
    im = cv2.imread(f'art/capturas/IMG_{name}.PNG')[:,:,:3].astype(np.float32)
    H,W = im.shape[:2]; x0,y0,x1,y1 = page_lines(im)
    # wipe the thin page border line (the page is slightly skewed, so fit it)
    g = im.mean(2)
    def fit(horizontal, at):
        pts=[]
        rng = range(x0+20,x1-20,3) if horizontal else range(y0+20,y1-20,3)
        for t in rng:
            v = g[at-9:at+10,t] if horizontal else g[t,at-9:at+10]
            lo,hi = v[0],v[-1]
            if min(lo,hi)<60 and min(lo,hi)>44 and max(lo,hi)>240:
                w = np.where((v>62)&(v<215))[0]
                if len(w) and w[-1]-w[0]<5: pts.append((t, at-9+w.mean()))
        if len(pts)<20: return None
        return np.polyfit(*np.array(pts).T,1)
    for hz,at in ((0,x0),(0,x1),(1,y0),(1,y1)):
        k = fit(hz,at)
        if k is None: continue
        for t in range((x0 if hz else y0)-8,(x1 if hz else y1)+8):
            c = int(round(np.polyval(k,t))); r=2
            if hz: a_,b_ = im[c-r-1,t].copy(),im[c+r+1,t].copy()
            else:  a_,b_ = im[t,c-r-1].copy(),im[t,c+r+1].copy()
            for d in range(-r,r+1):
                f=(d+r+1)/(2*r+2); same = np.abs(a_-b_).max()<60
                v = a_*(1-f)+b_*f if same else (a_ if d<0 else b_)
                if hz: im[c+d,t]=v
                else: im[t,c+d]=v
    if name=='8574':  # take the red "super" veil off: seen = (drawing + pure red)/2
        reg = np.zeros((H,W),np.uint8); reg[495:1006,1058:1876]=1
        veil = (im[:,:,2]>im[:,:,0]+60)&(np.abs(im[:,:,0]-im[:,:,1])<200)&(reg>0)
        pale = (im[:,:,2]>248)&(np.abs(im[:,:,0]-128)<14)&(np.abs(im[:,:,1]-128)<14)&(reg>0)
        v = cv2.morphologyEx((im[:,:,0]<150).astype(np.uint8)*reg,cv2.MORPH_OPEN,np.ones((5,5)))
        l,_ = ndi.label(v); m = l==l[520,1650]; m = ndi.binary_fill_holes(m)
        cv2.imwrite('art/cut/aura.png', np.dstack([np.zeros((H,W)),np.zeros((H,W)),np.full((H,W),255),m*255]).astype(np.uint8)[495:1006,1055:1876])
        o = im*2-np.array([0,0,255.]); im = np.where(m[:,:,None], o.clip(0,255), im)
        e = m ^ ndi.binary_erosion(m,iterations=3); im[ndi.binary_dilation(e,iterations=2)] = 253
    page = np.zeros((H,W),bool); page[y0:y1,x0:x1] = True
    ui = np.zeros((H,W),bool); ui[:136]=1; ui[1436:]=1; ui[505:1372,:132]=1; ui[262:385,1405:1892]=1
    return im,page,ui
def cut(name, minarea=2500):
    im,page,ui = load(name)
    mn,mx = im.min(2),im.max(2)
    trav = np.where(page, mn>150, (mx<105)&(mn>22)) | ui
    # these pages show strong ghosts of the previous page: anything half white is paper there
    if name in ('8590','8605'): trav = np.where(page, (mx>185)&(mn>45)&~((im[:,:,0]>im[:,:,1]+70)&(im[:,:,2]>im[:,:,1]+40)), trav) | ui
    if name=='8571':
        strict = (mn>236)&(mx-mn<9)
        for (xa,ya,xb,yb) in ((830,408,1025,850),(1925,676,2040,790)): trav[ya:yb,xa:xb] = strict[ya:yb,xa:xb]
    lab,n = ndi.label(trav)
    ids = set(np.unique(lab[ui]))|set(np.unique(np.r_[lab[137],lab[1435],lab[:,0],lab[:,-1]])); 
    # page background: every traversable region touching the page rim
    ys,xs = np.where(page); y0,y1,x0,x1 = ys.min(),ys.max(),xs.min(),xs.max()
    for e in (lab[y0+8,x0:x1],lab[y1-8,x0:x1],lab[y0:y1,x0+8],lab[y0:y1,x1-8]): ids |= set(np.unique(e))
    ids.discard(0); bg = np.isin(lab,list(ids))
    fg = ndi.binary_opening(~bg, iterations=1) & ~ui
    cl,cn = ndi.label(fg, np.ones((3,3))); out=[]
    for i,sl in enumerate(ndi.find_objects(cl),1):
        m = cl[sl]==i
        if m.sum()<minarea: continue
        out.append((i,sl,m.sum()))
    holes=[]
    res=[]
    out.sort(key=lambda t:t[1][1].start)
    for k,(i,sl,a) in enumerate(out):
        p=4; ys0,ys1=max(0,sl[0].start-p),sl[0].stop+p; xs0,xs1=max(0,sl[1].start-p),sl[1].stop+p
        c = im[ys0:ys1,xs0:xs1]; m = cl[ys0:ys1,xs0:xs1]==i; pg = page[ys0:ys1,xs0:xs1]
        d_in = ndi.distance_transform_edt(m); d_out = ndi.distance_transform_edt(~m)
        lum = c.mean(2); B = np.where(pg,252.,51.)
        al = np.where(m,1.,0.)
        band = (d_in<=2)&(d_out<=1.6)&((c.max(2)-c.min(2))<40)
        al[band] = np.clip(1-lum[band]/B[band],0,1)
        col = c.copy(); col[band]=0
        al = np.where((d_in>2),1,al)
        # holes: enclosed areas that show the textured paper (or a ghost of the previous page), not a flat painted white
        hl,hn = ndi.label((c.min(2)>150)&(al>.5)&pg)
        for q in range(1,hn+1):
            r_ = hl==q
            if r_.sum()<60: continue
            core = ndi.binary_erosion(r_,iterations=3 if r_.sum()>400 else 1)
            if core.sum()<8: continue
            px = c[core]; sd = float(np.abs(px-np.median(px,0)).mean()); md=np.median(px,0)
            flat = float((np.abs(px-md).max(1)<=1).mean())
            if '-v' in sys.argv: print(name,k,int(r_.sum()),'sd %.2f flat %.2f'%(sd,flat),md)
            if flat<.8 and (name!='8571' or md.min()>246):
                ring = ndi.binary_dilation(r_,iterations=2); near = ring&~r_
                gray = (c.max(2)-c.min(2))<60
                al[r_]=0; f_ = near&gray&(lum<150); al[f_]=np.clip(1-lum[f_]/252,0,1); col[f_]=0
                e_ = r_&~ndi.binary_erosion(r_,iterations=2)&gray; al[e_]=np.clip(1-lum[e_]/245,0,1); col[e_]=0
        rgba = np.dstack([col,al*255]).clip(0,255).astype(np.uint8)
        f=f'art/cut/{name}_{k}.png'; cv2.imwrite(f,rgba); res.append((f,xs0,ys0,xs1-xs0,ys1-ys0))
    return res
if __name__=='__main__':
    names = [a for a in sys.argv[1:] if a!='-v'] or sorted(os.path.basename(f)[4:8] for f in glob.glob('art/capturas/IMG_*.PNG'))
    idx={}
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(8) as ex:
        for n,r in zip(names, ex.map(cut,names)):
            idx[n]=r; print(n,[(os.path.basename(f),x,y,w,h) for f,x,y,w,h in r])
    old = json.load(open('art/cut/index.json')) if os.path.exists('art/cut/index.json') else {}
    old.update(json.loads(json.dumps(idx,default=int))); json.dump(old,open('art/cut/index.json','w'),indent=0)
