"""Optional integration check. Needs Python Playwright and Chromium."""
import functools, json, shutil, subprocess, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    root=Path(tmp)
    (root/'oyun.json').write_text(json.dumps(dict(oyun='test',yollar=dict(kit='kit',oyun='game'),
        moduller=dict(glb3d=True),esyalar=['glb.pul.*','glb.piyon.*'])))
    (root/'index.html').write_text('<!doctype html><title>GLB test</title>')
    subprocess.run(['node',str(Path(__file__).resolve().parents[1]/'kur.js'),tmp],check=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=tmp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    page.goto('http://127.0.0.1:%s/'%server.server_port)
    count=page.evaluate("""async()=>{
      const {katalogAc}=await import('./kit/glb3d.js');
      const {Box3,Vector3,WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight}=await import('./kit/vendor/three.module.min.js');
      const all=await katalogAc();
      const scene=new Scene(),renderer=new WebGLRenderer(),camera=new PerspectiveCamera(45,1,.01,100);
      renderer.setSize(128,128);
      camera.position.set(0,2,4);camera.lookAt(0,.6,0);
      scene.add(new HemisphereLight(0xffffff,0xffffff,2));
      for(const {id} of all.liste){
        const m=await all.yukle(id,2);
        const box=new Box3().setFromObject(m);
        const size=box.getSize(new Vector3());
        const unit=id.startsWith('glb.piyon.')?size.y:Math.max(size.x,size.z);
        if(!Number.isFinite(unit)||Math.abs(unit-2)>.001||Math.abs(box.min.y)>.001)throw Error(id);
        if(id.includes('mughal')){
          const copy=await all.yukle(id);
          if(m===copy||copy.scale.x*2!==m.scale.x)throw Error(id);
          scene.add(m);renderer.render(scene,camera);scene.remove(m);
          if(!renderer.info.render.triangles)throw Error(id);
        }
      }
      await all.kapat();renderer.dispose();
      return all.liste.length;
    }""")
    assert count==156
    print(count,'GLB models loaded and normalized. Mughal meshes rendered.')
    browser.close()
    server.shutdown()
    server.server_close()
