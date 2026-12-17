from pathlib import Path
import tempfile, subprocess as sp, os, plistlib, json
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    (root/'oyun.json').write_text(json.dumps(dict(oyun="test",moduller={},yollar={"kit":"kit"})))
    def install():
        sp.run(['node','araclar/kur.js',tmp],check=True,stdout=sp.DEVNULL)
    install()
    tool=root/'tools/ios-sdk.py'
    assert not tool.exists()
    wf=root/'.github/workflows/ios-ipa.yml'
    wf.parent.mkdir(parents=True)
    wf.write_text("""    runs-on: macos-15
    steps:
      - name: Xcode ve SDK denetimi
        run: old
      - name: Release
        run: |
          xcodebuild -project App.xcodeproj -archivePath build/A.xcarchive archive | tail -40
          xcodebuild -exportArchive -archivePath build/A.xcarchive -exportOptionsPlist export.plist
""")
    install()
    body=wf.read_text()
    assert body.index('--active')<body.index('xcodebuild')<body.index('--archive')<body.index('-exportArchive')
    install()
    assert wf.read_text()==body
    env=dict(os.environ,PATH=tmp+':'+os.environ['PATH'],DEVELOPER_DIR='/test',GITHUB_ENV=tmp+'/env')
    def check(expected,*args):
        r=sp.run(['python3',tool,*args],capture_output=True,env=env)
        assert (r.returncode==0)==expected and (expected or b'ITMS-90725' in r.stderr),r
    for cmd,line in [('xcodebuild','echo Xcode "$XC"'),('xcrun','echo "$SDK"')]:
        (root/cmd).write_text('#!/bin/sh\n'+line+'\n')
        (root/cmd).chmod(0o700)
    for x,s,ok in [('26.2','27',False),('27','26.2',False),('27','',False),('27.1','27.0',True),('28','28',True)]:
        env.update(XC=x,SDK=s)
        check(ok,'--active')
    app=root/'Products/Applications/Game.app'
    app.mkdir(parents=True)
    def write(target,sdk,xcode):
        (target/'Info.plist').write_bytes(plistlib.dumps(dict(DTSDKName=sdk,DTXcode=xcode,MinimumOSVersion="15.5"),fmt=plistlib.FMT_BINARY))
    for s,x,ok in [('iphoneos26.2','2700',False),('iphoneos27.0','2620',False),('iphonesimulator27.0','2700',False),('','',False),('iphoneos27.0','2700',True)]:
        write(app,s,x)
        check(ok,'--archive',tmp)
    ext=app/'PlugIns/X.appex'
    ext.mkdir(parents=True)
    write(ext,'iphoneos26.2','2620')
    check(False,'--archive',tmp)
print('ITMS-90725 testleri geçti')
