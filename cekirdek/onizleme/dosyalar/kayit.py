"""macOS: python3 araclar/onizleme/kayit.py gulbaha iphone tr"""
import argparse, json, os, plistlib, re, shutil, signal, subprocess as sp, sys, tempfile, time
from pathlib import Path
from kodla import HERE, kodla, BOYUT, dogrula

def run(*args, capture=False, cwd=None):
    return sp.run(args, stdout=sp.PIPE if capture else None, check=True,
                  cwd=cwd, text=True).stdout

def sim(*args):
    return run('xcrun','simctl',*args,capture=True).strip()

def cihaz_ac(tur):
    env=json.loads(sim('list','-j'))
    runtimes=[r for r in env['runtimes'] if r['isAvailable'] and '.iOS-' in r['identifier']]
    runtimes.sort(key=lambda r:tuple(map(int,r['version'].split('.'))),reverse=True)
    names = r'iPhone (16|17|18) Pro Max$' if tur=='iphone' else r'iPad Pro 13-inch'
    for rt in runtimes:
        for d in reversed(rt.get('supportedDeviceTypes') or env['devicetypes']):
            if re.match(names,d['name']):
                print(d['name'],rt['name'],flush=True)
                return sim('create','Vitrin-'+tur,d['identifier'],rt['identifier'])
    raise RuntimeError('Uygun iOS Simülatör aygıtı bulunamadı: '+tur)

def bekle(cache,name,timeout):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        for key in ['hata',name]:
            f=cache/('vitrin-'+key)
            if f.exists():
                try:
                    value=json.loads(f.read_text())
                except json.JSONDecodeError:
                    continue
                if key=='hata':
                    raise RuntimeError(str(value))
                return value
        time.sleep(.1)
    raise TimeoutError(name)

def kaydet(tmp, app, oyun, cihaz, dil, plan, renk, yazi):
    bundle=plistlib.loads((app/'Info.plist').read_bytes())['CFBundleIdentifier']
    uid=cihaz_ac(cihaz)
    try:
        sim('boot',uid)
        sim('bootstatus',uid,'-b')
        sim('install',uid,app)
        cache=Path(sim('get_app_container',uid,bundle,'data'))/'Library/Caches'
        sim('launch',uid,bundle,'-AppleLanguages','('+dil+')','-AppleLocale','tr_TR' if dil=='tr' else 'en_US')
        try:
            ready=bekle(cache,'hazir',75)
            dogrula(ready==dict(id=oyun,dil=dil),'Sahne doğrulanamadı')
        except Exception:
            sim('io',uid,'screenshot',tmp/'tani.png')
            raise
        raw=tmp/(cihaz+'-'+dil+'.mov')
        # UDID ile yalnız oluşturduğumuz aygıtı kaydet. Ekran hazır olmadan kayıt başlamaz.
        import threading
        oran=3 if oyun=='gulbaha' else 1
        started=threading.Event()
        proc=sp.Popen(['xcrun','simctl','io',uid,'recordVideo','--codec=h264','--mask=ignored',raw],stdout=sp.PIPE,stderr=sp.STDOUT,text=True)
        def oku():
            for line in proc.stdout:
                print(line.strip(),flush=True)
                if 'Recording started' in line: started.set()
        threading.Thread(target=oku,daemon=True).start()
        try:
            dogrula(started.wait(25), 'Simülatör kayıt başlatmadı')
            t0=time.monotonic()
            time.sleep(.6)
            dogrula(proc.poll() is None, 'Kayıt işlemi kapanmış')
            lead=time.monotonic()-t0
            (cache/'vitrin-basla').write_text(oyun)
            info=bekle(cache,'bitti',int(30*oran)+20)
            dogrula(info['id']==oyun and info['dil']==dil and info['iz'],'Eksik kayıt')
            print(json.dumps(info,ensure_ascii=False),flush=True)
            time.sleep(1.15)
        finally:
            if proc.poll() is None:
                proc.send_signal(signal.SIGINT)
                proc.wait(timeout=35)
        sure=plan['ms']/1000
        length=float(run('ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',raw,capture=True))
        dogrula(length>=sure*oran,'Eksik simülatör kaydı')
        print('Ham kayıt süresi',length,flush=True)
        start=max(0,min(lead-.22,length-sure*oran-.06))
        kodla(raw,oyun,cihaz,dil,start,sure,renk,yazi,oran)
    finally:
        sp.run(['xcrun','simctl','shutdown',uid],check=False)
        sim('delete',uid)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('oyun')
    parser.add_argument('cihaz',choices=[*BOYUT,'hepsi'],default='iphone',nargs='?')
    parser.add_argument('dil',choices=['tr','en','hepsi'],default='tr',nargs='?')
    parser.add_argument('--yazi',action='store_true',default=os.getenv('YAZI')=='true')
    args=parser.parse_args()
    dogrula(sys.platform=='darwin','macOS ve Xcode gerekir')
    for cmd in ('node','npm','npx','xcodebuild','xcrun','ffmpeg','ffprobe'):
        dogrula(shutil.which(cmd),cmd+' bulunamadı')
    run('node',HERE/'hazirla.cjs','--kontrol',args.oyun)
    run('node',HERE/'sina.cjs',args.oyun)
    spec=HERE/'senaryolar'/(args.oyun+'.json')
    plan=json.loads(spec.read_text()) if spec.is_file() else {'ms':26500}
    renk=json.loads(Path('capacitor.config.json').read_text())['backgroundColor']
    with tempfile.TemporaryDirectory(prefix='onizleme-') as folder:
        tmp=Path(folder)
        # Gerçek çalışma dizininin www ve iOS projesine dokunma.
        work=tmp/'oyun-kopya'
        work.mkdir()
        for name in ['package.json','package-lock.json','capacitor.config.json']:
            shutil.copy2(name,work/name)
        for name in ['oyun','tools','ios']:
            shutil.copytree(name,work/name,ignore=shutil.ignore_patterns('DerivedData','node_modules','.git','build'))
        if Path('node_modules/.bin/cap').exists():
            (work/'node_modules').symlink_to(Path('node_modules').resolve(),target_is_directory=True)
        else:
            run('npm','ci',cwd=work)
        for dil in (['tr','en'] if args.dil=='hepsi' else [args.dil]):
            run('npm','run','www',cwd=work)
            # Ayar asıl depoda, araç yalnız www altına yazar.
            for conf in ['oyun.json','tavla-ortak.json']:
                if Path(conf).exists(): shutil.copy2(conf,work/conf)
            run('node',HERE/'hazirla.cjs','--kayit',args.oyun,dil,cwd=work)
            run('npx','--no-install','cap','sync','ios',cwd=work)
            dd=tmp/('DerivedData-'+dil)
            run('xcodebuild','-quiet','-project','ios/App/App.xcodeproj','-scheme','App',
                '-configuration','Debug','-sdk','iphonesimulator','-destination','generic/platform=iOS Simulator',
                '-derivedDataPath',dd,'CODE_SIGNING_ALLOWED=NO','build',cwd=work)
            app,=(dd/'Build/Products/Debug-iphonesimulator').glob('*.app')
            for cihaz in (list(BOYUT) if args.cihaz=='hepsi' else [args.cihaz]):
                kaydet(tmp,app,args.oyun,cihaz,dil,plan,renk,args.yazi)

if __name__=='__main__':
    main()
