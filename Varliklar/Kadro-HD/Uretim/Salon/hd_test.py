"""HD oynat ve Hafif sürüme dön düğmelerini yerel Chromium ile sına.

python3 -B Varliklar/Kadro-HD/Uretim/Salon/hd_test.py Teslim/Kadro-HD
python3 -B hd_test.py /teslim/Kadro-HD --kod K20 --salon /depo/Varliklar/Kadro-HD/Uretim/Salon

Varsayılan ilk kart K31. İkinci kart dizindeki sıradaki kişi. İki kişinin de
teslim edilmiş HD dosyası gerekir. GLB ve HTML dosyaları diskte değişmez.
"""
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import shutil
import sys

sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
DESKTOP={'width':1280,'height':840}

def require(condition,reason):
    if not condition:raise AssertionError(reason)

def helpers(salon,directory=None):
    rel=Path('Varliklar/Kadro-HD/Uretim/Salon')
    roots=[salon] if salon else [HERE,Path.cwd()/rel,*(p/rel for p in HERE.parents)]
    # Teslim ve kaynak depo aynı çalışma alanında, bu dosya ise geçici
    # bir dizinde olabilir. Birden çok kaynak varsa --salon ile seçilir.
    if not salon and directory and directory.parent.name=='Teslim':
        workspace=directory.parent.parent
        if workspace!=workspace.parent:
            sources=list(workspace.glob('*/'+rel.as_posix()))
            if len(sources)==1:roots.extend(sources)
    selected=next((p for p in roots if all((p/name).is_file() for name in ('sina.py','etkilesim.py'))),None)
    if selected is None:raise FileNotFoundError('sina.py ve etkilesim.py için --salon dizinini belirt.')
    sys.path.insert(0,str(selected.resolve()))
    from sina import serve,sync_playwright
    from etkilesim import player
    return serve,sync_playwright,player

# Bir sonraki seçili HD isteğine özel müdahale. Gerçek yerel GLB'nin boyutu
# ve başlığı korunur. Bozuk örnekte yalnız son bayt değişir. Geç örnekte
# tarayıcının aktarımı iptal etmesi halinde bile eldeki tam yanıt geri verilir.
# Doğrulamadan sonraki olay turu beklenir. Sabit gecikme kullanılmaz.
FAULT=r"""({code,size,kind})=>{
 const url=new URL('Modeller/'+code+'.glb',document.baseURI).href;
 const real=window.fetch;
 const state=window.__hdTest={url,size,kind,ready:false,aborted:false,done:false};
 window.fetch=async function(input,init){
   const requested=new URL(input instanceof Request?input.url:input,document.baseURI).href;
   if(requested!==url)return real.call(this,input,init);
   window.fetch=real;
   const res=await real.call(this,input,init);
   if(!res.ok)throw Error('HD test kaynağı okunamadı');
   const data=new Uint8Array(await res.arrayBuffer());
   if(data.byteLength!==size)throw Error('HD test kaynağı güncel değil');
   if(kind==='broken'){
     data[data.length-1]^=1;
     state.ready=true;
   }else{
     init?.signal?.addEventListener('abort',()=>{state.aborted=true},{once:true});
     await new Promise(resolve=>{state.release=resolve;state.ready=true});
     // Doğru SHA-256 sonucu aynen kullanılır. Oyuncunun bu sonucu işlemesi
     // bitince yeni kartın durumunu denetleyebilmek için yalnız zamanı izle.
     const original=crypto.subtle.digest;
     crypto.subtle.digest=async function(algorithm,payload){
       if(payload.byteLength!==size)return original.call(this,algorithm,payload);
       delete crypto.subtle.digest;
       const result=await original.call(this,algorithm,payload);
       setTimeout(()=>{state.done=true},0);
       return result;
     };
   }
   return new Response(data,{status:200,headers:{'Content-Type':'model/gltf-binary'}});
 };
}"""

# Yüzler panelinde dikey kaydırma normaldir. Düğmelerin kendi satırlarında
# tamamen görünür olması ve merkezlerinin başka bir öğeyle örtülmemesi gerekir.
FIT=r"""async ()=>{
 const area=document.querySelector('#faces'),foot=area.querySelector('.detailFoot');
 const keys=['#useFile','#mode','#directHD'];
 const els=keys.map(k=>area.querySelector(k));
 foot.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 const parent=area.getBoundingClientRect(), bad=[];
 const boxes=els.map(el=>el.getBoundingClientRect());
 for(let i=0;i<els.length;i++){
   const el=els[i],r=boxes[i],k=keys[i];
   if(el.hidden||!r.width||!r.height||getComputedStyle(el).visibility!=='visible')bad.push(k+' gizli');
   if(r.left<Math.max(0,parent.left)-1||r.right>Math.min(innerWidth,parent.right)+1||
      r.top<Math.max(0,parent.top)-1||r.bottom>Math.min(innerHeight,parent.bottom)+1)
     bad.push(k+' sınır dışında');
   if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push(k+' taşma');
   if(!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))bad.push(k+' örtülü');
   for(let j=0;j<i;j++){
      const v=boxes[j];
      if(Math.min(r.right,v.right)-Math.max(r.left,v.left)>1&&Math.min(r.bottom,v.bottom)-Math.max(r.top,v.top)>1)
        bad.push(keys[j]+' × '+k);
   }
 }
 return {bad,width:innerWidth,boxes:boxes.map(r=>[r.x,r.y,r.width,r.height])};
}"""

def narrow(tab,label):
    try:
        for w,h in ((320,640),(390,844),(640,360)):
            tab.set_viewport_size({'width':w,'height':h})
            report=tab.evaluate(FIT)
            require(not report['bad'],(label,w,h,report))
            require(tab.locator('#directHD').inner_text()==label,(label,w,h))
    finally:tab.set_viewport_size(DESKTOP)

def run(directory,code='K31',salon=None):
    file=directory.resolve()/'Kadro.html'
    if not file.is_file():raise FileNotFoundError(file)
    serve,sync_playwright,player=helpers(salon,file.parent)
    with serve(file) as url,sync_playwright() as pw:
        host=urlsplit(url)
        require(host.hostname=='127.0.0.1','Yalnız yerel sınama yapılabilir.')
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-webgl','--disable-background-networking'])
        try:
            context=browser.new_context(viewport=DESKTOP,reduced_motion='reduce',service_workers='block')
            errors=[];requests=[]
            def intercept(route):
                u=urlsplit(route.request.url)
                if u.scheme!=host.scheme or u.netloc!=host.netloc:
                    errors.append('Yerel dışı istek '+u.netloc);route.abort();return
                if u.path.startswith('/Modeller/'):requests.append(u.path)
                route.continue_()
            context.route('**/*',intercept)
            tab=context.new_page()
            tab.set_default_timeout(120000)
            tab.on('pageerror',lambda e:errors.append(str(e)[:200]))
            tab.goto(url,wait_until='domcontentloaded')
            button=tab.locator('#directHD')
            require(button.count()==1,'Bu Kadro.html derlemesinde HD oynat düğmesi yok.')
            require(tab.evaluate('!!(window.isSecureContext && crypto.subtle && window.AbortController)'),
                    'Yerel güvenli bağlam ve doğrulama desteği gerekli.')
            people=tab.evaluate("JSON.parse(document.getElementById('index').textContent)")
            keys=[row['code'] for row in people]
            require(len(keys)>=2 and code in keys,('En az iki kart ve seçilen kod gerekli',code,keys))
            i=keys.index(code);a=people[i];b=people[(i+1)%len(people)]
            for person in (a,b):
                path=file.parent/'Modeller'/(person['code']+'.glb')
                require(person['mini']!=person['tri'] and person['new']['sha']!=person['full']['sha'],
                        ('İki ayrı sürüm gerekli',person['code']))
                require(path.stat().st_size==person['size']==person['full']['size'],('HD boyutu',path))
            def identity(person,view):
                k=person['code']
                require(tab.url.endswith('#'+k+'/'+view),(k,view,tab.url))
                require(tab.locator('#who').text_content()==person['name'],('Yanlış kart',k))
                require(tab.locator('#high').get_attribute('href')=='Modeller/'+k+'.glb',('Yanlış HD bağlantısı',k))
            def playback(person,hd):
                fr=player(tab)
                identity(person,'move')
                expected=person['full' if hd else 'new']
                models=fr.evaluate('window.ayse.state().models')
                require(len(models)==2,('Model sayısı',len(models)))
                for actual,meta in zip(models,(person['old'],expected)):
                    require((actual['sha'],actual['size'])==(meta['sha'],meta['size']),
                            (person['code'],'Oynatılan dosya farklı',actual['sha'],meta['sha']))
                require(models[1]['tri']==person['tri' if hd else 'mini'],
                        (person['code'],'Üçgen sayısı',models[1]['tri'],hd))
                status=person['code']+' · '+('HD' if hd else 'Önizleme')
                require(fr.locator('.name span').first.text_content()==status,('Oynatıcı etiketi',status))
                require(tab.locator('#issue').is_hidden(),('Oynatma hatası',person['code']))
                require(not errors,errors)
            def face(person,hd=False,open_tab=True):
                if open_tab:tab.locator('[data-view="face"]').click()
                identity(person,'face')
                label='Hafif sürüme dön' if hd else 'HD oynat'
                require(button.is_visible() and button.is_enabled() and button.inner_text()==label,
                        (person['code'],label,button.text_content()))
                require(tab.locator('#hdInfo').is_visible(),('HD durum metni yok',person['code']))
                require(tab.locator('#issue').is_hidden(),('Beklenmeyen hata',person['code']))
                return label
            def fault(person,kind):
                tab.evaluate(FAULT,{'code':person['code'],'size':person['size'],'kind':kind})
                button.click()
            def path(person):return '/Modeller/'+person['code']+'.glb'
            tab.locator('#card-'+code).click()
            playback(a,False)
            narrow(tab,face(a))
            require(not requests,('HD erken istendi',requests))
            button.click();playback(a,True)
            require(requests==[path(a)],requests)
            narrow(tab,face(a,True))
            button.click();playback(a,False)
            require(requests==[path(a)],('Hafif sürüme dönerken HD yeniden istendi',requests))
            print(code,'hafif → HD → hafif ve üç dar ekran geçti',flush=True)
            face(a);fault(a,'broken')
            issue=tab.locator('#issue');issue.wait_for(state='visible')
            reason=issue.inner_text()
            require('Dosya özeti uyuşmuyor' in reason and code+'.glb' in reason,('Bozuk yanıt',reason))
            require(tab.evaluate('window.__hdTest.ready') and button.is_enabled() and button.inner_text()=='HD oynat',
                    'Bozuk yanıt sonrası yeniden deneme etkin değil.')
            identity(a,'face')
            require(not tab.locator('#screen iframe').count(), 'Bozuk model oynatıldı.')
            fault(a,'late')
            tab.wait_for_function('window.__hdTest.ready===true')
            require(button.is_disabled() and button.inner_text()=='Açılıyor…' and issue.is_hidden(),
                    'İstek sırasında düğme ve hata durumu doğru değil.')
            require(a['name'] in tab.locator('#hdInfo').inner_text(),'Yüklenen karakter adı görünmüyor.')
            require(requests==[path(a)]*3,requests)
            tab.locator('#later').click()
            face(b,open_tab=False)
            require(tab.evaluate('window.__hdTest.aborted'),'Önceki karakterin HD isteği iptal edilmedi.')
            tab.evaluate('window.__hdTest.release()')
            tab.wait_for_function('window.__hdTest.done===true')
            face(b,open_tab=False)
            require(not tab.locator('#screen iframe').count(),'Eski yanıt yeni karta taşındı.')
            tab.locator('#mode').click();playback(b,False)
            print(code,'bozuk dosya reddi ve gecikmiş yanıt sonrası',b['code'],'hafif sürümü geçti',flush=True)
            face(b);button.click();playback(b,True)
            tab.locator('#earlier').click();playback(a,False)
            require(requests==[path(a)]*3+[path(b)],('Seçim dışı HD isteği',requests))
            face(a);tab.locator('#back').click()
            require(not errors,errors)
            print(b['code'],'HD ve',code,'kartına hafif dönüş geçti',flush=True)
        finally:browser.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('dizin',type=Path)
    ap.add_argument('--kod',default='K31')
    ap.add_argument('--salon',type=Path)
    ns=ap.parse_args()
    run(ns.dizin,ns.kod,ns.salon)
