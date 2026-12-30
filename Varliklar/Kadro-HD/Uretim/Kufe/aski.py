"""Derinin genişliğini omuzdan koltuk altına kadar sırt ve göğüs yüzeyine oturt."""
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter, gaussian_filter1d, distance_transform_edt
from scipy.spatial import cKDTree
from temel import ATLAS,KEMIK,birim,norm,kontrol,dizi,np,yuzey
from doku import KAYIS,ASTAR,TOKA,KOPRU,PED

def yumusak(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)

def satir(p):
    return np.r_[0.,np.cumsum(norm(np.diff(p,axis=0)))]

def ag_izgara(name,xyz,uv,ters=False):
    n,m=xyz.shape[:2]
    i=np.arange(n*m,dtype=np.int32).reshape(n,m)[:-1,:-1].ravel()
    tri=np.vstack([np.column_stack((i,i+m,i+1)),np.column_stack((i+1,i+m,i+m+1))])
    return yuzey(name,xyz.reshape(-1,3),tri[:,::-1] if ters else tri,uv.reshape(-1,2)/ATLAS)

def iz_koordinat(v,u,r):
    x,y,w,h=r
    return np.stack(np.broadcast_arrays(x+(w-x)*u[None,:],y+(h-y)*v[:,None]),axis=-1)

class Gogus:
    def __init__(self,d):
        self.d=d
        p,f=dizi(d)
        kontrol(.001>abs(np.ptp(p[:,1])-1.79),'K02 gövdesi 1,79 m olmalı.')
        back=p[(p[:,1]>1.05)&(p[:,1]<1.52)&(abs(p[:,0])<.205)]
        kontrol(len(back)>0 and back[:,2].min()>-.20,
                'Yüksüz HD K02 gerekli. Özgün küfeli hamalı girdi olarak kullanmayın.')
        tri=p[f]
        c=tri.mean(1)
        good=(c[:,1]>1.045)&(c[:,1]<1.545)&(abs(c[:,0])<.243)
        self.f=f[good]
        self.p=p
        self.tree=cKDTree(c[good])
        self.k=d.joints.index(d.keys[KEMIK]) if d.joints else None
        if self.k is not None:
            self.ids=d.attr('JOINTS_0').astype(int)
            self.weights=d.attr('WEIGHTS_0').astype(float)

    def derinlik(self,origin,direction):
        # Her kesitte askının içine bakan düzlemden gerçek giysi üçgenine güncel uzaklık.
        start=origin.reshape(-1,3)
        ray=direction.reshape(-1,3)
        best=np.full(len(start),-np.inf)
        hit=np.full(len(start),-1,dtype=int)
        # Küçük parçalar kullanmak, yaygın ölçüm sırasında bellek tüketimini sınırlar.
        for off in range(0,len(start),80):
            close=self.tree.query_ball_point(start[off:off+80],.045)
            ii=np.repeat(np.arange(len(close)),[len(c) for c in close])+off
            if not len(ii):continue
            k=np.concatenate(close).astype(int)
            a,b,c=self.p[self.f[k]].transpose(1,0,2)
            e1,e2=b-a,c-a
            s=start[ii]-a
            dot=lambda a,b:np.einsum('ij,ij->i',a,b)
            cross=np.cross(ray[ii],e2)
            det=dot(e1,cross)
            inv=1./np.where(abs(det)>1.e-13,det,1.)
            u=dot(s,cross)*inv
            q=np.cross(s,e1)
            v=dot(ray[ii],q)*inv
            t=dot(e2,q)*inv
            valid=(det<-1.e-13)&(abs(t)<.035)&(u>=-1.e-8)&(v>=-1.e-8)&(u+v<=1.00000001)
            np.maximum.at(best,ii[valid],t[valid])
            ok=valid&(best[ii]==t)
            hit[ii[ok]]=k[ok]
        return best.reshape(origin.shape[:-1]),hit.reshape(origin.shape[:-1])

    def kemikler(self,rings,hits,points,factor):
        if self.k is None:return
        # Giysinin koltuk, omuz ve kuşaktaki farklı burulmalarını her
        # kesitte dokuz noktadan oku. Yakın üçgene dik izdüşümün ağırlıkları
        # özgün ceketin sol ve sağdaki asimetrik bükülmelerini de taşır.
        n,m=points.shape[:2]
        mid=np.where(hits<0,0,hits)
        tri=self.f[mid]
        x,y,z=np.moveaxis(self.p[tri],2,0)
        u,v=y-x,z-x
        nrm=np.cross(u,v)
        dot=lambda a,b:np.einsum('ijk,ijk->ij',a,b)
        size=np.maximum(dot(nrm,nrm),1.e-24)
        s=dot(np.cross(points-x,v),nrm)/size
        t=dot(np.cross(u,points-x),nrm)/size
        coeff=np.clip(np.stack([1-s-t,s,t],axis=-1),0.,1.)
        coeff/=np.maximum(coeff.sum(2),1.e-12)[:,:,None]
        a=np.zeros((n,m,len(self.d.joints)))
        vertex=np.broadcast_to(np.arange(n)[:,None,None,None],(n,m,3,4))
        column=np.broadcast_to(np.arange(m)[None,:,None,None],vertex.shape)
        np.add.at(a,(vertex,column,self.ids[tri]),coeff[:,:,:,None]*self.weights[tri])
        # Baş ve üst kolun yelekte zaten bulunan küçük payları kaybolursa
        # askı, koşarken omuzda ve beklerken göğüste cekete gömülebilir.
        names=[self.d.nodes[k]['name'] for k in self.d.joints]
        supported=np.array([key in ('Spine01','Spine02','Waist','Hip','Head',
                'L_Clavicle','R_Clavicle','L_Upperarm','R_Upperarm','L_Thigh','R_Thigh') for key in names])
        a[:,:,~supported]=0.
        mask=(hits<0)|(a.sum(2)<.88)
        kontrol(not mask.all(),'Askı yelek yüzeyini bulamadı.')
        pos=distance_transform_edt(mask,return_distances=False,return_indices=True)
        a=a[pos[0],pos[1]]
        a=gaussian_filter(a,(1.9,1.1,0),mode='nearest')
        a/=a.sum(2)[:,:,None]
        side='R_' if points[0,4,0]<0 else 'L_'
        # Çevredeki yüzlerden beş veya altı eklem gelebilir. Dördüncü
        # etkiyi ansızın başka bir ekleme vermek, özellikle belde ve
        # tokadan sonra bir sırayı öbüründen ayırır. Doğal eklem geçişlerini
        # yakın omurlara yayarak tek kesitte en çok dört etki bırak.
        s=np.linspace(0.,117.,len(a))
        def fade(name,target,active):
            if name not in names:return
            src,dst=names.index(name),names.index(target)
            carry=a[:,:,src]*(1-active[:,None])
            a[:,:,src]-=carry
            a[:,:,dst]+=carry
        fade('Head','Spine02',1-yumusak((s-29)/7))
        fade('Spine01','Spine02',yumusak((s-36)/6))
        fade('Waist','Spine01',yumusak((s-57)/6))
        fade('Spine02','Spine01',1-yumusak((s-51)/6))
        fade(side+'Clavicle','Spine01',1-yumusak((s-68)/8))
        fade(side+'Thigh','Waist',yumusak((s-76)/5)*(1-yumusak((s-100)/4)))
        a*=factor[:,None,None]
        a[:,:,self.k]+=1-a.sum(2)
        rings.ekle(a)

class Bag:
    def __init__(self):
        self.a=None
    def ekle(self,a):
        self.a=a
    def uygula(self,ag,t,w=0.):
        if self.a is None:return ag
        v=t*(len(self.a)-1)
        i=np.minimum(v.astype(int),len(self.a)-2)
        u=(np.asarray(w)+1)*(self.a.shape[1]-1)*.5
        k=np.minimum(u.astype(int),self.a.shape[1]-2)
        def value(i):
            return self.a[i,k]+np.expand_dims(u-k,-1)*(self.a[i,k+1]-self.a[i,k])
        weights=value(i)+(v-i)[:,None]*(value(i+1)-value(i))
        j=np.argsort(-weights,axis=1)[:,:4]
        w=np.take_along_axis(weights,j,axis=1)
        w/=w.sum(1)[:,None]
        j[w<1.e-7]=0
        w[w<1.e-7]=0
        ag.j=j.astype(np.int32)
        ag.w=w/w.sum(1)[:,None]
        return ag

class Aski:
    def __init__(self,body,ayar,sign):
        self.sign=sign
        self.tag='L' if sign>0 else 'R'
        self.bag=Bag()
        self.ayar=ayar
        # Her satır sırasıyla X,Y,Z mm, kesit genişliği mm ve genişlik ekseninin
        # göğüsten yana doğru dönüş açısıdır. Uçlar deri kapağın 4 mm içinde.
        bas=ayar.arka(1.448)*1000-4
        son=ayar.arka(1.157)*1000-4
        grid=np.array([
            [127,1448,bas,42,0], [127,1453,-166,43,0], [127,1462,-130,43,0], [127,1477,-91,44,0],
            [124,1489,-46,44,0], [122,1485,-19,44,0], [121,1461,17,44,1],
            [120,1427,45,44,2], [121,1380,78,44,3], [126,1339,93,44,4],
            [121,1291,103,41,6], [122,1243,108,37,10], [137,1200,100,32,18],
            [154,1167,83,27,36], [174,1148,48,24,63], [184,1141,7,22,82],
            [183,1141,-32,22,92], [175,1143,-66,22,94], [154,1147,-101,22,94],
            [139,1151,-135,23,95], [128,1156,-168,24,94], [126,1157,son,25,92]],float)
        origin=grid[:,:3]*.001
        distance=satir(origin)
        step=np.linspace(0,distance[-1],118)
        self.step=step
        self.t=step/step[-1]
        spine=CubicSpline(distance,origin)
        center=spine(step)
        along=birim(spine(step,1))
        width=CubicSpline(distance,grid[:,3]*.001)(step)
        ang=np.deg2rad(CubicSpline(distance,grid[:,4])(step))
        guide=np.stack([np.cos(ang),np.sin(ang),np.zeros_like(ang)],axis=1)
        outer=birim(np.cross(along,guide))
        lateral=birim(np.cross(outer,along))
        w=np.linspace(-1,1,9)
        touch=center[:,None]+lateral[:,None]*(width[:,None,None]*.5*w[None,:,None])
        signs=np.array([sign,1.,1.])
        ray=np.broadcast_to(outer[:,None],touch.shape)
        dist,hits=body.derinlik(touch*signs,ray*signs)
        support=yumusak((step-.022)/.065)*yumusak((step[-1]-.022-step)/.085)
        correction=np.where(np.isfinite(dist),np.maximum(dist+.0038,-.012),0.)
        correction*=support[:,None]
        correction=gaussian_filter(correction,[1.15,.95],mode='nearest')
        # İki kenarı gerçek göğüs eğimine yatır. Ani yüksek bir düğmenin yanında
        # deriyi delmemek için iç ve dış katmanları birlikte uzaklaştır.
        for _ in range(3):
            need=np.where(np.isfinite(dist),np.maximum(dist+.0032-correction,0),0)
            correction+=gaussian_filter(need*support[:,None],[1.,.8])
        # Kol ile yelek arasındaki ince döngüyü çift katlı omuz parçasının
        # kalınlığında bırakma. Kayış ön plakada ve tokada daha kalındır.
        incel=yumusak((step-distance[12])/.135)*yumusak((step[-1]-.038-step)/.077)
        self.kalinlik=1.-.68*incel
        mid=touch+outer[:,None]*(correction[:,:,None]+.0028*self.kalinlik[:,None,None])
        # Yana döndüğü noktada deri genişlemesin. Dikişleri enine yüzey
        # yay uzunluğunda eşit aralığa getir ve gerçek dış normali ölç.
        for i,ring in enumerate(mid):
            s=satir(ring)
            target=s[4]+w*width[i]*.5
            mid[i]=np.column_stack([np.interp(target,s,ring[:,k]) for k in range(3)])
        along=birim(gaussian_filter1d(np.gradient(mid[:,4],axis=0),1.3,axis=0))
        normal=birim(np.cross(along,mid[:,-1]-mid[:,0]))
        # Koltuk altına kıvrılırken astarın en yakın yüzünü tekrar ölç.
        contact=mid-.0028*self.kalinlik[:,None,None]*normal[:,None]
        dist2,hits=body.derinlik(contact*signs,np.broadcast_to(normal[:,None],mid.shape)*signs)
        want=np.maximum(np.max(dist2,axis=1)+.003,0)*support
        lift=gaussian_filter1d(want,1.1)
        lift+=gaussian_filter1d(np.maximum(want-lift,0),.65)
        lift+=.00065*support-.0013*incel
        lift+=.00125*np.exp(-((step-distance[10])/.085)**2)
        # 752 anahtarın zorlandığı küçük bölgelerde derinin iki katını
        # birlikte kaldır. Sırt bağlantısına yaklaşırken yükselti sıfırlanır.
        for where,span,mm in [(34,6,1.6),(55,9,1.65),(62,7,1.7),
                              (77,5.5,1.85),(92,3.8,.8),(99,5.4,2.5)]:
            lift+=.001*mm*support*np.exp(-((117*self.t-where)/span)**2)
        mid+=normal[:,None]*lift[:,None,None]
        self.mid=mid
        self.outer=normal
        self.along=along
        self.lateral=birim(np.cross(normal,along))
        self.w=width
        self.signs=signs
        self.cross=w
        self.anchor=step[np.argmin(abs(step-distance[9]))]
        anchor=yumusak((step-.018)/.099)*yumusak((step[-1]-.015-step)/.084)
        body.kemikler(self.bag,hits,mid*signs,anchor)
        self.length=step[-1]
        bel_yolu(self,body)

    def yüz(self,w,h):
        # w enine [-1,1], h derinin orta katmanına göre metre.
        pts=np.stack([np.column_stack([np.interp(w,self.cross,ring[:,i]) for i in range(3)])
                      for ring in self.mid])
        return pts+self.outer[:,None]*np.asarray(h)[None,:,None]*self.kalinlik[:,None,None]

    def ana(self):
        w=np.array([-1.,-.98,-.92,-.75,-.5,-.25,0,.25,.5,.75,.92,.98,1.])
        hi=np.array([.7,2.05,2.75,2.94,3.05,3.11,3.13,3.11,3.05,2.94,2.75,2.05,.7])*.001
        top=self.yüz(w,hi)
        bot=self.yüz(w[::-1],-hi*.85)
        # Dış deri ve astar tek kesiti dolaşır. Uçlar kapak içinde kalır.
        xyz=np.concatenate([top,bot,top[:,:1]],axis=1)
        # İç yüzün geniş UV adasını ayırırken, köşeler aynı konumda kalır.
        surfaces=[]
        for key,pos,col,uv in [('dis',xyz[:,:len(w)],(w+1)*.5,KAYIS),
            ('ic',xyz[:,len(w)-1:],np.r_[0.,.022+.956*(1-w[::-1])*.5,1.],ASTAR)]:
            mesh=ag_izgara(self.tag+'_'+key,pos*self.signs,iz_koordinat(self.t,col,uv),self.sign<0)
            across=w if key=='dis' else np.r_[1.,w[::-1],-1.]
            surfaces.append(self.bag.uygula(mesh,np.repeat(self.t,len(col)),np.tile(across,len(self.t))))
        # Her uç kapağı tek bir kesit. Bağ yüzeyinin altında da su sızdırmaz olsun.
        for i in (0,-1):
            contour=xyz[i,:-1]
            q=np.vstack([contour,contour.mean(0)])*self.signs
            j=np.arange(len(contour),dtype=np.int32)
            f=np.stack([j,(j+1)%len(j),np.full_like(j,len(j))],axis=-1)
            if (self.sign>0)!=(i==0):f=f[:,::-1]
            uv=np.column_stack([(contour-contour.mean(0))@self.lateral[i],
                                (contour-contour.mean(0))@self.outer[i]])
            uv=(np.vstack([uv,[0.,0.]])*950+[200,1040])/ATLAS
            lid=yuzey(self.tag+'_uc',q,f,uv)
            surfaces.append(self.bag.uygula(lid,np.full(len(q),self.t[i])))
        return surfaces


# K02 hamal. Sırt kapağına ve göğüs tokasına dokunmadan kol altındaki
# kayışları kuşağın hizasına indir. K02’nin 752 hareket anahtarında ölçülen
# merkez düzeltmeleri milimetre, eklem payları yüzdedir. Sağ ve sol yelek
# kıvrımları ile hareketleri farklı olduğundan iki taraf ayrı yerleştirilir.
BEL_YOLU={
    'L':dict(
        kaydir=[
            [0.0, 0.0, 0.0137],
            [0.0, 0.0, 0.0275],
            [0.0, 0.0, 0.052],
            [-0.2617, -0.1777, 0.6253],
            [-1.0731, -0.8698, 2.008],
            [-1.98, -2.1571, 3.0966],
            [-2.7204, -3.6509, 3.6537],
            [-3.8027, -4.4245, 4.6807],
            [-3.8038, -4.5164, 5.8245],
            [-3.4017, -4.1559, 7.071],
            [-3.3085, -3.6745, 8.6725],
            [-3.1503, -3.0212, 10.6615],
            [-2.393, -2.2558, 12.7688],
            [-1.3351, -1.5831, 13.6735],
            [-0.5829, -1.2087, 12.0498],
            [-0.0458, -0.7251, 7.5471],
            [0.0, 0.0, 1.1682],
            [0.0, 0.0, 0.9618],
            [0.0, 0.0, 0.749],
            [0.0, 0.0, 0.5518],
            [0.0, 0.0, 0.3846],
            [0.0, 0.0, 0.2535],
            [0.0, 0.0, 0.1581],
            [0.0, 0.0, 0.0933],
            [0.0, 0.0, 0.052],
            [0.0, 0.0, 0.0275],
            [0.0, 0.0, 0.0137],
            [0.0, 0.0, 0.0065],
            [0.0, 0.0, 0.0029],
            [0.0, 0.0, 0.0012],
            [0.0, 0.0, 0.0005],
            [0.0, 0.0, 0.0002],
            [0.0, 0.0, 0.0001],
            [0.0, 0.0, 0.0],
            [0.0, 0.0, 0.0],
            [-0.1389, -1.4293, -0.5692],
            [-0.3571, -2.8464, -1.112],
            [-0.7158, -4.2334, -1.6144],
            [-1.2559, -5.5615, -2.0684],
            [-2.0149, -6.7878, -2.4632],
            [-3.0566, -7.8529, -2.7707],
            [-4.5276, -8.6972, -2.93],
            [-6.4272, -9.2217, -2.9603],
            [-8.5154, -9.2904, -2.9727],
            [-10.5033, -8.8198, -2.9693],
            [-12.1397, -7.8597, -2.9101],
            [-13.2723, -6.5405, -2.7725],
            [-13.8302, -5.0331, -2.5675],
            [-13.8022, -3.5009, -2.3315],
            [-13.1903, -2.0759, -2.0846],
            [-11.9966, -0.867, -1.8111],
            [-10.2517, 0.0308, -1.4868],
            [-8.0386, 0.5456, -1.1099],
            [-5.4907, 0.6591, -0.7074],
            [-2.7641, 0.4316, -0.327],
        ],
        oncesi=[
            [[67.3987, 0.4527, 24.9744], [66.296, 0.9634, 25.7784], [64.26, 2.099, 27.1391], [61.4974, 4.0819, 28.5498], [58.2808, 6.8623, 29.5157], [55.1115, 9.8861, 29.8297], [52.4877, 12.5785, 29.5934], [50.5552, 14.6981, 29.1308], [49.3587, 16.0571, 28.7843]],
            [[63.9434, 0.7175, 22.487], [62.8161, 1.3774, 23.1858], [60.8535, 2.685, 24.3398], [58.3623, 4.6874, 25.5368], [55.5895, 7.3162, 26.3805], [52.8835, 10.1534, 26.6582], [50.6695, 12.634, 26.4298], [49.1142, 14.471, 25.9936], [48.2197, 15.5756, 25.6446]],
            [[60.2556, 1.4698, 20.1669], [59.1744, 2.2934, 20.6494], [57.424, 3.7181, 21.4051], [55.3519, 5.6254, 22.1713], [53.1824, 7.9178, 22.7476], [51.1119, 10.3375, 22.9998], [49.4021, 12.451, 22.9287], [48.1909, 13.9871, 22.7079], [47.4996, 14.8862, 22.5055]],
            [[57.7003, 2.7859, 17.6225], [56.7741, 3.6925, 17.8613], [55.3949, 5.0658, 18.2083], [53.8613, 6.6943, 18.5427], [52.3359, 8.4699, 18.8294], [50.8978, 10.273, 19.0278], [49.6652, 11.8664, 19.1035], [48.7366, 13.0606, 19.101], [48.1694, 13.785, 19.0678]],
            [[55.6188, 4.6321, 14.8601], [54.9678, 5.4209, 14.927], [54.0783, 6.484, 15.014], [53.1392, 7.6217, 15.0897], [52.2396, 8.7447, 15.1787], [51.3951, 9.8216, 15.2863], [50.6349, 10.7848, 15.384], [50.0125, 11.5502, 15.4564], [49.5936, 12.0499, 15.4924]],
            [[53.5787, 5.6569, 12.1226], [53.2061, 6.2121, 12.1289], [52.7353, 6.8872, 12.1346], [52.2577, 7.5515, 12.1374], [51.8175, 8.1524, 12.1542], [51.4163, 8.6934, 12.1928], [51.0493, 9.177, 12.2428], [50.7303, 9.58, 12.2875], [50.4964, 9.861, 12.3116]],
            [[51.3355, 4.922, 9.6678], [51.1431, 5.2527, 9.6595], [50.9128, 5.6309, 9.647], [50.6877, 5.9886, 9.6332], [50.4949, 6.3028, 9.6256], [50.3393, 6.5805, 9.629], [50.2114, 6.8273, 9.6405], [50.102, 7.0329, 9.6521], [50.0159, 7.1792, 9.6573]],
            [[48.4629, 3.561, 7.5319], [48.381, 3.6935, 7.5178], [48.2802, 3.848, 7.4966], [48.179, 4.0001, 7.4713], [48.094, 4.1407, 7.4475], [48.033, 4.2705, 7.4293], [47.9919, 4.3877, 7.4166], [47.9614, 4.4844, 7.4071], [47.9368, 4.5525, 7.3992]],
            [[44.5173, 3.9566, 5.4676], [44.4974, 3.981, 5.4619], [44.4705, 4.012, 5.4528], [44.4409, 4.0457, 5.4411], [44.4138, 4.0793, 5.4287], [44.3924, 4.1114, 5.4173], [44.3764, 4.1404, 5.4076], [44.3641, 4.1644, 5.3998], [44.3548, 4.1813, 5.3942]],
        ],
        sonrasi=[
            [38.5409, 3.4578, 3.8922],
            [30.5333, 2.7127, 3.2214],
            [21.3599, 2.3683, 3.4761],
            [12.8662, 2.516, 3.7635],
            [6.7853, 3.1094, 3.3908],
            [3.3411, 3.5984, 2.545],
            [1.6518, 3.4842, 1.9007],
            [0.683, 1.8389, 1.022],
        ],
        sirt=[
            [2.2896, 1.1006],
            [4.8158, 2.1826],
            [7.6614, 3.2188],
            [10.8216, 4.1935],
            [14.1922, 5.0898],
            [17.5108, 5.8604],
            [21.4972, 6.3654],
            [26.6739, 6.4899],
            [32.4539, 6.2286],
            [38.5181, 5.6534],
            [44.7727, 4.8677],
            [51.1792, 3.9582],
            [57.7456, 3.0202],
            [64.4378, 2.1349],
            [71.1364, 1.357],
            [77.6765, 0.7287],
            [83.8837, 0.2875],
            [89.566, 0.0541],
            [94.4582, 0.0],
            [98.1365, 0.0],
        ],
    ),
    'R':dict(
        kaydir=[
            [0.0, 0.0, 0.0549],
            [0.0, 0.0, 0.1099],
            [0.0, 0.0, 0.2082],
            [0.1609, -0.001, 0.0637],
            [0.117, 0.164, -0.0259],
            [-2.0662, 0.2658, -0.991],
            [-4.6447, -0.9628, -0.6516],
            [-5.6852, -2.9937, 2.1313],
            [-3.6149, -3.4458, 7.2502],
            [-1.1095, -3.369, 10.9513],
            [0.8778, -3.117, 13.5413],
            [2.0882, -2.7638, 15.2047],
            [2.2841, -2.3835, 15.8672],
            [1.8871, -1.9496, 15.2861],
            [1.2601, -1.4573, 13.1203],
            [0.6134, -0.8139, 9.3948],
            [0.0, 0.0, 4.6728],
            [0.0, 0.0, 3.8471],
            [0.0, 0.0, 2.9961],
            [0.0, 0.0, 2.2073],
            [0.0, 0.0, 1.5383],
            [0.0, 0.0, 1.0141],
            [0.0, 0.0, 0.6324],
            [0.0, 0.0, 0.3731],
            [0.0, 0.0, 0.2082],
            [0.0, 0.0, 0.1099],
            [0.0, 0.0, 0.0549],
            [0.0, 0.0, 0.0259],
            [0.0, 0.0, 0.0116],
            [0.0, 0.0, 0.0049],
            [0.0, 0.0, 0.002],
            [0.0, 0.0, 0.0007],
            [0.0, 0.0, 0.0003],
            [0.0, 0.0, 0.0001],
            [0.0, 0.0, 0.0],
            [-0.924, -0.1502, -1.3204],
            [-1.951, -0.309, -2.5987],
            [-3.1771, -0.4865, -3.7901],
            [-4.6986, -0.6974, -4.8384],
            [-6.6147, -0.9555, -5.6693],
            [-8.9852, -1.2369, -6.2295],
            [-11.8488, -1.5286, -6.4792],
            [-15.1888, -1.735, -6.3785],
            [-18.7656, -1.5027, -6.0148],
            [-22.2471, -0.5309, -5.3635],
            [-25.2925, 1.2377, -4.3733],
            [-27.6678, 3.6563, -3.1079],
            [-29.2608, 6.4863, -1.8066],
            [-30.0, 9.4184, -0.7573],
            [-29.7707, 12.1172, -0.0152],
            [-28.1094, 14.093, 0.3215],
            [-24.5879, 14.6862, 0.2559],
            [-19.2518, 13.2658, 0.1022],
            [-12.9067, 9.9272, 0.1274],
            [-6.316, 5.2335, 0.174],
        ],
        oncesi=[
            [[63.1229, 2.2221, 28.3203], [61.5304, 3.4203, 29.0842], [59.102, 5.5536, 29.9113], [56.3893, 8.3323, 30.3858], [53.5042, 11.3491, 30.5402], [50.6502, 14.1802, 30.5718], [48.2936, 16.4216, 30.6577], [46.7037, 17.9216, 30.7667], [45.8421, 18.7704, 30.8018]],
            [[59.1465, 3.1018, 25.5646], [57.8428, 4.2947, 26.0942], [55.86, 6.3219, 26.6951], [53.688, 8.8585, 27.0651], [51.3535, 11.5605, 27.2178], [48.9463, 14.1036, 27.3251], [46.8889, 16.145, 27.53], [45.4873, 17.5328, 27.7085], [44.7437, 18.3217, 27.7355]],
            [[54.8784, 4.82, 22.5761], [53.8851, 5.9432, 22.8122], [52.4121, 7.6847, 23.117], [50.8333, 9.7307, 23.3505], [49.1673, 11.8505, 23.5111], [47.412, 13.8711, 23.7144], [45.8236, 15.5706, 24.0472], [44.6658, 16.7948, 24.3317], [44.0136, 17.5178, 24.4241]],
            [[52.4162, 6.7165, 19.2482], [51.7191, 7.6611, 19.2806], [50.7198, 8.988, 19.3668], [49.6485, 10.4438, 19.4803], [48.5435, 11.8924, 19.6094], [47.3784, 13.2831, 19.8145], [46.2616, 14.5228, 20.1424], [45.3775, 15.4871, 20.4362], [44.8374, 16.0904, 20.5683]],
            [[50.9165, 7.9477, 15.6527], [50.4699, 8.6127, 15.6214], [49.8566, 9.4776, 15.6191], [49.1899, 10.3772, 15.6508], [48.5109, 11.23, 15.6985], [47.8104, 12.0313, 15.7869], [47.1232, 12.7691, 15.9497], [46.5448, 13.3809, 16.1096], [46.1627, 13.7866, 16.191]],
            [[49.4247, 8.2744, 12.0216], [49.166, 8.6703, 11.9999], [48.8253, 9.1647, 11.9861], [48.4505, 9.6695, 11.9798], [48.0685, 10.134, 11.9677], [47.685, 10.5523, 11.9579], [47.3137, 10.9286, 11.9725], [46.9894, 11.2442, 11.9951], [46.7567, 11.4602, 12.0007]],
            [[47.875, 8.0956, 7.9176], [47.744, 8.3016, 7.9049], [47.5742, 8.5577, 7.8903], [47.3859, 8.8234, 7.8722], [47.1937, 9.073, 7.8483], [47.0057, 9.2974, 7.8228], [46.8287, 9.4918, 7.802], [46.672, 9.6467, 7.7839], [46.5517, 9.751, 7.7645]],
            [[46.3943, 6.6566, 6.5738], [46.3344, 6.7441, 6.5608], [46.2555, 6.855, 6.5441], [46.1675, 6.9742, 6.5251], [46.0807, 7.0921, 6.5075], [46.0025, 7.2038, 6.4961], [45.9349, 7.3031, 6.492], [45.8777, 7.3822, 6.4908], [45.8329, 7.4358, 6.4881]],
            [[44.3881, 4.4924, 6.3922], [44.3681, 4.5141, 6.3862], [44.341, 4.5424, 6.3788], [44.3102, 4.574, 6.3713], [44.2801, 4.6068, 6.3653], [44.2544, 4.6396, 6.3627], [44.2343, 4.6703, 6.3642], [44.2187, 4.6958, 6.3675], [44.2072, 4.7139, 6.3703]],
        ],
        sonrasi=[
            [40.4722, 1.3678, 2.7789],
            [34.7014, 1.0551, 0.9365],
            [27.3506, 1.3601, 0.6093],
            [19.5156, 1.8169, 1.0556],
            [12.966, 2.636, 1.9834],
            [8.4764, 3.242, 2.6439],
            [5.3888, 3.0472, 2.6237],
            [2.7161, 1.8699, 1.6915],
        ],
        sirt=[
            [0.0, 0.0],
            [0.0, 0.0],
            [0.0, 0.0234],
            [0.0, 0.2396],
            [0.1218, 0.693],
            [0.2878, 1.2997],
            [1.359, 1.8715],
            [4.1477, 2.2957],
            [8.113, 2.4623],
            [13.1881, 2.4311],
            [19.5026, 2.3311],
            [26.9344, 2.2068],
            [35.0028, 1.9893],
            [43.2552, 1.6432],
            [51.3539, 1.1595],
            [58.8229, 0.5303],
            [65.929, 0.0363],
            [73.7423, 0.0],
            [82.6284, 0.0],
            [91.815, 0.0],
        ],
    ),

}

def bel_yolu(aski,body):
    """Her uçtaki gömülü kapaklar, tokalar ve omuzlar özgün yerinde kalır."""
    a=aski
    kontrol(len(a.mid)==118 and a.mid.shape[1:]==(9,3),'K02 kayış kesitleri değişmiş.')
    veri=BEL_YOLU[a.tag]
    # X, Y, Z ve en milimetre. Dördüncü değer dış yönün yatay açısı.
    p=[[122,1270,106,22,35],[120,1230,112,23,34],[115,1192,118,24,32],[110,1150,128,25,29],
       [106,1112,136,26,26],[106,1080,145,25,23],[109,1051,135,24,22],
       [120,1030,121,29,21],[142,1021,108,42,20],[164,1019,85,51,20],
       [180,1016,61,62,20],[192,1014,32,76,20],[196,1013,3,89,20],
       [192,1014,-22,104,20],[184,1015,-42,117,20],[172,1016,-62,129,20],
       [154,1018,-83,138,20],[130,1021,-107,143,20],[113,1029,-127,151,21],
       [105,1048,-142,158,22],[105,1075,-154,158,22],[108,1105,-169,147,23],
       [116,1133,-183,125,24],[125,1152,-197,94,25],[127,1157,-212,91,25]]

    q=np.array(p,float)
    u=satir(q[:,:3])
    f=CubicSpline(u,q)
    query=np.linspace(0,u[-1],58)
    values=f(query)
    tangent=birim(f(query,1)[:,:3])
    angle=np.deg2rad(values[:,3])
    guide=np.column_stack((np.sin(angle),np.zeros(len(angle)),np.cos(angle)))
    normal=birim(guide-(guide*tangent).sum(1)[:,None]*tangent)
    cross=birim(np.cross(normal,tangent))
    center=values[:,:3]*.001
    width=values[:,4]*.0005
    ring=center[:,None,:]+cross[:,None,:]*(width[:,None,None]*a.cross[None,:,None])
    blend=yumusak(np.arange(58)/5.)*yumusak(np.arange(57,-1,-1)/2.)
    a.mid[60:]+=blend[:,None,None]*(ring-a.mid[60:])
    a.mid[61:116]+=.001*np.asarray(veri['kaydir'])[:,None,:]
    # Arka bölüm dönüşle birlikte sırt kapağını izler. En son halka
    # zaten eğime göre kurulmuştur, orijinaldeki gömülme değişmez.
    if a.sign>0:
        # Geriye 12° eğilmede dışa çıkan sol arka kuşak kıvrımı.
        bump=np.exp(-((np.arange(95,110)-102.)/3.)**2)
        a.mid[95:110]+=bump[:,None,None]*np.array([.0018,0.,-.0026])
    k=np.arange(110,117)
    s=yumusak((k-110.)/5.)*blend[k-60]
    a.mid[k,:,2]+=s[:,None]*(.00165-np.tan(np.deg2rad(a.ayar.egim))*(a.mid[k,:,1]-1.320))
    a.w[60:]+=blend*(2.*width-a.w[60:])
    a.outer[60:]=birim(a.outer[60:]+blend[:,None]*(normal-a.outer[60:]))
    a.lateral[60:]=birim(a.lateral[60:]+blend[:,None]*(cross-a.lateral[60:]))
    a.along[60:]=birim(a.along[60:]+blend[:,None]*(tangent-a.along[60:]))
    a.kalinlik[60:]+=blend*(.36-a.kalinlik[60:])
    if a.bag.a is None:return
    names=[body.d.nodes[k]['name'] for k in body.d.joints]
    waist,sp1,sp2,arm,clav=[names.index(x) for x in (
        'Waist','Spine01','Spine02',a.tag+'_Upperarm',a.tag+'_Clavicle')]
    b=a.bag.a
    b[60:116]=0.
    b[60:69,:,[sp1,arm,clav]]=np.asarray(veri['oncesi'])*.01
    b[69:77,:,[sp1,arm,clav]]=np.asarray(veri['sonrasi'])[:,None,:]*.01
    b[96:116,:,[sp2,sp1]]=np.asarray(veri['sirt'])[:,None,:]*.01
    b[60:116,:,waist]=1.-b[60:116].sum(2)
    kontrol(b[60:116].min()>=0.,'Kayışın bel eklemi payı geçersiz.')
