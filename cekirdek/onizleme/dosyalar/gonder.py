"""Geçici Git diziniyle yalnız onizleme dalındaki seçilen dosyaları güncelle."""
import os, subprocess as sp, tempfile
from pathlib import Path
from denetle import BOYUT, KOK, denetle

def main():
    files=[]
    for dil in ['tr','en']:
        if os.environ['DIL'] not in [dil,'hepsi']: continue
        files.append(KOK/dil/'poster.jpg')
        for device in BOYUT:
            if os.environ['CIHAZ'] not in [device,'hepsi']: continue
            p=KOK/dil/(device+'.mp4')
            denetle(p)
            files.extend([p,p.with_name(device+'-poster.jpg')])
    if not files: raise ValueError('Çıktı yok')
    with tempfile.TemporaryDirectory() as tmp:
        env=dict(os.environ,GIT_INDEX_FILE=str(Path(tmp)/'index'))
        def git(*args):
            return sp.check_output(['git',*args],env=env,text=True).strip()
        parent=[]
        if git('ls-remote','origin','refs/heads/onizleme'):
            git('fetch','--depth=1','origin','refs/heads/onizleme')
            base=git('rev-parse','FETCH_HEAD')
            git('read-tree',base)
            parent=['-p',base]
            if os.environ['CIHAZ']=='ipad':
                files=[p for p in files if p.name!='poster.jpg' or not git('ls-files',str(p.parent/'iphone.mp4'))]
        else:
            git('read-tree','--empty')
        git('add','-f','--',*files)
        tree=git('write-tree')
        commit=git('-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com',
                   'commit-tree',tree,*parent,'-m','Önizleme '+git('rev-parse','--short','HEAD')+' [skip ci]')
        git('push','origin',commit+':refs/heads/onizleme')
if __name__=='__main__': main()
