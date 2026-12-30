"""Kadro → sahne → yüz → harita zincirini gerçek teslim klasörü ile sına."""
from sina import *
import json

# Three.js'in kendi sahne gözlem olayını yalnız K06'nın HD sınama çerçevesinde dinle.
# Model yükleyiciye müdahale etmeden seçili konumun gerçek ağını ve komşularını oku.
STUDENT_PROBE=r"""(()=>{
    const link=window.frameElement?.bcScene;
    if(link?.key!=='K06'||!link.hd)return;
    const scenes=new Set(),events=window.__THREE_DEVTOOLS__=new EventTarget();
    events.addEventListener('observe',e=>{if(e.detail.isScene)scenes.add(e.detail)});
    window.studentCopies=()=>{
        const seen=new Set(),rows=[];
        for(const scene of scenes)scene.traverse(root=>{
            if(!['Hareket · student','Hareket · secilen:student'].includes(root.name))return;
            const m=root.parent.matrix.elements,bones=new Set();
            let tri=0;
            // CPU görünümünde de gizlenen asıl iskeletli ağın köşelerini say.
            root.traverse(o=>{
                if(!o.isSkinnedMesh)return;
                tri+=(o.geometry.index||o.geometry.attributes.position).count/3;
                for(const bone of o.skeleton.bones)bones.add(bone);
            });
            for(const bone of bones){
                if(seen.has(bone))throw Error('İki öğrenci aynı kemiği kullanıyor.');
                seen.add(bone);
            }
            rows.push({x:m[12],z:m[14],yaw:Math.atan2(m[8],m[10]),tri,joints:bones.size});
        });
        return {rows,nearby:document.body.dataset.nearby.trim().split(/\s+/).filter(Boolean)};
    };
})()"""

def student_meshes(state,spots,chosen,models,limit):
    others=state['nearby']
    assert len(set(others))==len(others)==limit and chosen not in others,others
    visible=set(others).intersection(spots)
    assert not limit or visible,('Yakında öğrenci yok',others)
    actual={}
    for row in state['rows']:
        matches=[k for k,p in spots.items() if all(abs(row[v]-p[v])<1e-4 for v in ('x','z','yaw'))]
        assert len(matches)==1 and matches[0] not in actual,('Öğrenci dönüşümü',row)
        k=matches[0]
        actual[k]=row['tri']
        expected=models['hd' if chosen==k else 'hafif']
        assert (row['tri'],row['joints'])==(expected['ucgen'],expected['eklem']),(k,chosen,row)
    assert set(actual)==visible|{chosen},(actual,others)
    assert sum(n==models['hd']['ucgen'] for n in actual.values())==1,actual

def check_students(tab,root,entries,check,cpu):
    spots={p['konum']:p for p in entries if p['kod']=='K06' and p['sahne']=='iznik'}
    order=['iznik-student-'+n for n in '23142']
    assert set(spots)==set(order),spots
    models=next(r for r in json.loads((root/'dizin.json').read_bytes())['kadro'] if r['kod']=='K06')
    assert models['hd']['ucgen']>models['hafif']['ucgen']
    tab.locator('[data-view=face]').click()
    tab.locator('#local').set_input_files(root/'Modeller/K06.glb')
    tab.wait_for_function("location.hash==='#K06/move'")
    tab.add_init_script(script=STUDENT_PROBE)
    tab.locator('[data-view=place]').click()
    scene=check('K06','iznik',order[0])
    body=scene.locator('body')
    assert set(scene.locator('#spot option').evaluate_all('xs=>xs.map(x=>x.value)'))==set(spots)
    def sample(chosen,limit):
        state=body.evaluate('()=>window.studentCopies()')
        student_meshes(state,spots,chosen,models,limit)
    sample(order[0],0)
    limit=1 if cpu else 3
    for i,chosen in enumerate(order):
        if i:
            scene.locator('#spot').select_option(chosen)
            check('K06','iznik',chosen)
        assert body.get_attribute('data-spot')==chosen
        # Aynı kamera ile dört öğrenci görünür, çiziciye göre 1 veya 3 komşu canlanır.
        scene.locator('#wide').evaluate("""b=>new Promise(done=>{
            b.click();
            for(let i=0;i<5;i++)document.getElementById('plus').click();
            requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)));
        })""")
        if not i:scene.locator('#nearby').click()
        scene.get_by_text(f'{limit} / {limit}',exact=True).wait_for()
        sample(chosen,limit)
    scene.locator('#nearby').click()
    scene.locator('body[data-nearby=""]').wait_for()
    sample(order[-1],0)
    print('İznik K06 · dört konum ve geri dönüşte tek HD, komşularda bağımsız hafif iskeletler doğrulandı.',flush=True)

DIMENSIONS=[(320,667),(360,742),(415,869),(430,864),(550,370),(601,880),(760,900),(844,390),(960,640),(1120,705),(1424,876)]
def check_layout(page):
    for w,h in DIMENSIONS:
        page.set_viewport_size({'width':w,'height':h})
        bad=page.evaluate("""()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
            const rect=el=>el.getBoundingClientRect(), box=rect(document.querySelector('.bar'));
            const out=[],all=[...document.querySelectorAll('.bar button,.bar a,.bar b')].map(rect).filter(r=>r.width);
            for(const [i,r] of all.entries()){
              if(r.left<-.1||r.right>innerWidth+.1||r.bottom>box.bottom+.1)out.push(i);
              for(const [j,d] of all.entries())if(j>i&&Math.min(r.right,d.right)>Math.max(r.left,d.left)+.9&&
                Math.min(r.bottom,d.bottom)>Math.max(r.top,d.top)+.9)out.push([i,j]);
            }
            done(out);
        })))""")
        assert not bad,(w,h,bad)
def test(root,out,cpu,all_codes,each,hd,full):
    root=root.resolve()
    data=json.loads((root/'Yerlesim.json').read_bytes())
    entries=[m for m in data['yerlesim'] if m['kod'] in data['hd']]
    codes=all_codes or sorted({p['kod'] for p in entries})
    out.mkdir(exist_ok=True,parents=True)
    prefix='cpu' if cpu else 'webgl'
    with serve(root/'Yerlesim.html') as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-webgl'] if cpu else ['--enable-unsafe-swiftshader'])
        errors=[];requests=[]
        tab=b.new_page(viewport={'width':1360,'height':850},reduced_motion='reduce')
        tab.set_default_timeout(80000)
        tab.on('pageerror',lambda e:errors.append(str(e)[:185]))
        tab.on('console',lambda m:errors.append(str(m.text)[:180]) if m.type=='error' else None)
        tab.on('response',lambda r:errors.append(str(r.status)+' '+r.url[:80]) if r.status>=400 else None)
        tab.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
        def check(code,site=None,spot=None):
            tab.wait_for_selector('#screen iframe')
            data=tab.frame_locator('#screen iframe')
            data.locator('body[data-ready="yes"] #actorName').wait_for(state='attached')
            actual=tab.locator('iframe').evaluate('f=>[f.bcScene.key,f.bcScene.place,f.bcScene.spot,f.bcScene.actor]')
            assert actual[0]==code and (not site or actual[1]==site) and (not spot or actual[2]==spot),actual
            assert tab.url.endswith('#'+code+'/place/'+actual[1]+'/'+actual[2]),tab.url
            assert data.locator('#cast').input_value()==actual[3] and data.locator('#spot').input_value()==actual[2]
            assert data.locator('body').get_attribute('data-renderer')==prefix
            assert len(data.locator('button[data-clip]').all())==4
            assert not errors,errors
            return data
        def save(key):
            tab.screenshot(path=out/(prefix+'-'+key+'.jpg'),quality=92)
        tab.goto(url+'#K06/iznik/iznik-student-3')
        tab.locator('#city').click()
        scene=check('K06','iznik','iznik-student-3')
        assert scene.locator('#spot option').count()==4
        scene.locator('#spot').select_option('iznik-student-2')
        check('K06','iznik','iznik-student-2')
        save('iznik')
        if scene.locator('#nearby').count():
            extra=scene.locator('#nearby')
            assert extra.get_attribute('aria-pressed')=='false'
            extra.click()
            scene.locator('body[data-nearby]:not([data-nearby=""])').wait_for()
            ids=scene.locator('body').get_attribute('data-nearby').split()
            assert len(ids)<= (1 if cpu else 3) and 'iznik-student-2' not in ids
            scene.locator('#toggle').click()
            scene.locator('body[data-motion="playing"]').wait_for()
            save('komsular')
            scene.locator('#toggle').click()
            extra.click()
            scene.locator('body[data-nearby=""]').wait_for()
            print(prefix,'Bekleme hareketindeki ek konumlar',ids,flush=True)
        tab.locator('[data-view=face]').click()
        assert tab.locator('#showPlace').get_attribute('href')=='Yerlesim.html#K06/iznik/iznik-student-2'
        tab.locator('[data-view=place]').click()
        check('K06','iznik','iznik-student-2')
        if hd:check_students(tab,root,entries,check,cpu)
        tab.evaluate("location.hash='K31/place/sogut/sogut-ayse-1'")
        tab.wait_for_function("document.querySelector('iframe')?.bcScene?.key==='K31'")
        scene=check('K31','sogut','sogut-ayse-1')
        save('sogut')
        scene.locator('#cast').select_option('selma')
        check('K33','sogut','sogut-selma-1')
        check_layout(tab)
        tab.set_viewport_size({'width':375,'height':812})
        save('dar')
        tab.set_viewport_size({'width':1360,'height':850})
        print(prefix,'Konum değiştirme, sekmeler, karakter seçimi ve 11 boyut geçti.',flush=True)
        if hd:
            tab.locator('[data-view=face]').click()
            tab.locator('#local').set_input_files(root/'Modeller/K33.glb')
            tab.wait_for_function("location.hash==='#K33/move'")
            tab.locator('[data-view=place]').click()
            scene=check('K33','sogut','sogut-selma-1')
            assert scene.locator('#castLabel').inner_text().lower().startswith('hd')
            save('hd')
        if each or full:
            n=0
            for k in codes:
                sites=[p for p in entries if p['kod']==k]
                assert sites,k
                for p in (sites if full else sites[-1:]):
                    target='#'+k+'/place/'+p['sahne']+'/'+p['konum']
                    tab.evaluate("hash=>location.hash=hash",target)
                    tab.wait_for_function("""q=>{const f=document.querySelector('iframe')?.bcScene;
                       return f?.key===q.kod&&f.place===q.sahne&&f.spot===q.konum}""",arg=p)
                    check(k,p['sahne'],p['konum'])
                    n+=1
                print(prefix,k,n,'konum geçti',flush=True)
        assert len([r for r in requests if r.endswith('/Sahne.js')])==1,requests
        local=url.rsplit('/',1)[0]+'/'
        allowed=r'(?:Sahne\.js|Kadro\.html|Yerlesim\.html|Onizleme/(?:K[0-9]{2}-[0-9a-f]{64}|Once/[a-z0-9-]+)\.js)'
        assert all(r.startswith(local) and re.fullmatch(allowed,r[len(local):]) for r in requests),requests
        tab.frame_locator('iframe').locator('#screen').press('Escape')
        tab.wait_for_function("!location.hash&&!document.querySelector('#detail').open")
        assert not errors,errors
        print(prefix,'Ana galeri ile sahne bağlantısı doğrulandı.',flush=True)
        b.close()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dizin',type=Path);p.add_argument('cikti',type=Path)
    p.add_argument('--cpu',action='store_true');p.add_argument('--hd',action='store_true')
    p.add_argument('--herkes',action='store_true');p.add_argument('--tum-konumlar',action='store_true')
    p.add_argument('--kod',nargs='+')
    a=p.parse_args();test(a.dizin,a.cikti,a.cpu,a.kod,a.herkes or a.kod,a.hd,a.tum_konumlar)
