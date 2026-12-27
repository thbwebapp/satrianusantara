# jaringan.py .5 3 putus|503 - separuh model dan gambar gagal 3 kali berturut-turut; penduduk, hewan, dan gambar yang tidak muncul harus kosong
import os, sys, random, time
from playwright.sync_api import sync_playwright
P=float(sys.argv[1]); KALI=int(sys.argv[2]) if len(sys.argv)>2 else 1; mode=sys.argv[3] if len(sys.argv)>3 else 'putus'
random.seed(5); gagal={}
p=sync_playwright().start(); b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
g=b.new_context(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True).new_page(); g.set_default_timeout(180000); log=[]
g.on('pageerror',lambda e:log.append('E '+str(e)[:160])); g.on('console',lambda m: m.type=='error' and log.append('C '+m.text[:160]))
def r(rt):
    u=rt.request.url.split('?')[0]
    if ('/model/' in u or '/gambar/' in u) and gagal.get(u,0)<KALI and (u in gagal or random.random()<P):
        gagal[u]=gagal.get(u,0)+1
        return rt.abort('connectionreset') if mode=='putus' else rt.fulfill(status=503,body='x')
    rt.continue_()
g.route('**/*',r)
g.goto('http://127.0.0.1:8123/index.html#uji'); t=time.time()
while time.time()-t<60 and not g.evaluate('()=>!!(window.SN&&SN.siap)'): time.sleep(.3)
if not g.evaluate('()=>!!(window.SN&&SN.siap)'): print('GAME TIDAK BISA MULAI:',g.evaluate("()=>document.getElementById('pesan').textContent")); print(log[:5]); sys.exit()
print('mulai:',g.evaluate("async()=>{SN.G.r.setAnimationLoop(null);try{return await Promise.race([SN.mulai(SN.dataBaru()).then(()=>'ok'),new Promise(r=>setTimeout(()=>r('MACET 40 dtk'),40000))])}catch(e){return 'GAGAL '+e.message}}"))
h=g.evaluate("""async()=>{ const G=SN.G,X=[]; if(!G.dunia) return ['dunia tidak ada']; G.mode='main'; for(const id in G.dunia.npc){const n=G.dunia.npc[id]; G.pemain.taruh(n.wx+2,n.wz+2); G.dunia.tik(.05);} for(const h of G.dunia.hewan){ G.pemain.taruh(h.ax,h.az); G.dunia.tik(.02);} 
 await new Promise(r=>setTimeout(r,14000)); const Y=[]; for(const id in G.dunia.npc){const n=G.dunia.npc[id]; if(!n.a||!n.a.model) X.push(id+':'+n.m);} const H=new Set(); for(const h of G.dunia.hewan) if(h.a&&!h.a.model) H.add(h.j); const I=[]; G.data.regu=['gatotkaca','srikandi','timun_mas']; for (const n of ['srikandi','timun_mas']) { try { await G.pemain.tambah(n);} catch { X.push('pahlawan '+n);} } G.ui.segarRegu(); G.ui.buka('regu'); await new Promise(r=>setTimeout(r,9000)); for(const i of document.images) if(i.getAttribute('src')&&(!i.complete||!i.naturalWidth)) I.push(i.getAttribute('src')); return {penduduk:X,hewan:[...H],gambar:[...new Set(I)]}; }""")
print('TIDAK MUNCUL:',h); print('permintaan yang sempat gagal:',len([k for k in gagal if gagal[k]<90])); print(len(log),'galat',log[:3]); b.close(); p.stop()
