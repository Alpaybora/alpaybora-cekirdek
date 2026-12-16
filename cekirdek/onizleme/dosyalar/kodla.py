import json, math, os, re, subprocess as sp, tempfile
from pathlib import Path
from denetle import BOYUT, KOK, denetle, dogrula
HERE = Path(__file__).resolve().parent

def sessiz(sure, dst):
    # Native AAC sessizliği çok düşük bit hızında kodlar. MPEG-4 AAC-LC
    # ID_FIL dolgu öğeleriyle örnek değerlerini değiştirmeden CBR sağla.
    raw=sp.check_output(['ffmpeg','-v','error','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t','0.2','-c:a','aac','-b:a','256k','-f','adts','-'])
    size=lambda x: ((x[3]&3)<<11)|(x[4]<<3)|(x[5]>>5)
    raw=raw[size(raw):]
    head=bytearray(raw[:7])
    bits=''.join(format(n,'08b') for n in raw[7:size(raw)]).rstrip('0')
    dogrula(bits.endswith('111') and head[1]&1,'AAC son öğesi')
    with dst.open('wb') as out:
        for i in range(round(sure*48000/1024)):
            # 256000 * 1024 / 48000 / 8 = 682 2/3 bayt
            n = (683,683,682)[i%3]
            fill=n-math.ceil((len(bits)+45)/8)
            s=bits[:-3]
            for count in [225,225,fill-450]:
                dogrula(15<=count<=269,'AAC dolgu sınırı')
                s+='1101111'+format(count-14,'08b')+'0'*(8*count)
            payload=int((s+'111').ljust(8*n,'0'),2).to_bytes(n,'big')
            length=n+7
            head[3]=head[3]&252|length>>11
            head[4]=(length>>3)&255
            head[5]=(head[5]&31)|((length&7)<<5)
            out.write(head+payload)

def kodla(src,oyun,cihaz,dil,baslangic,sure,renk,yazi=False,oran=1):
    dogrula(25<=sure<=28 and re.fullmatch('#[0-9a-fA-F]{6}',renk),'Plan süresi veya zemin')
    w,h=BOYUT[cihaz]
    dist=KOK/dil
    dist.mkdir(exist_ok=True,parents=True)
    poster=dist/(cihaz+'-poster.jpg')
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        audio=work/'sessiz.aac'
        track=work/'oyun.mp4'
        video=work/(cihaz+'.mp4')
        # Yazı varsa oyunun üstünde ayrı alan ayır. Zar ve tahta tamamen korunur.
        ust=round(h*.055/2)*2 if yazi else 0
        # 6,9 inç simülatörde yalnız sistem durum alanını çıkar. En üst
        # oyun düğmeleri 59 pt altında başlar. Yazı 52 pt'lik boşluğa sığar.
        crop='crop=iw:ih-156:0:156,' if cihaz=='iphone' else ''
        baslangic/=oran
        vf=f"setpts=(PTS-STARTPTS)/{oran},fps=30:start_time=0,trim=start_frame={round(baslangic*30)}:end_frame={round(baslangic*30)+round(sure*30)},setpts=PTS-STARTPTS,{crop}scale={w}:{h-ust}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,pad={w}:{h}:(ow-iw)/2:{ust}+({h-ust}-ih)/2:color=0x{renk[1:]},setsar=1"
        if yazi:
            kayit=HERE/'yazi'/(oyun+'.'+dil+'.json')
            metin=Path('docs/MAGAZA.md').read_text(encoding='utf8')
            magaza=metin.casefold()
            if kayit.is_file():
                rows=json.loads(kayit.read_text(encoding='utf8'))
            else:
                alan='Ad' if dil=='tr' else 'Name'
                match=re.search(r'^- \*\*'+alan+r' \(30\):\*\* (.{1,30})$',metin,re.M)
                dogrula(match,'Mağaza adı bulunamadı. Dile ait yazı dosyası gerekli.')
                rows=[[0.2,3.5,match.group(1)]]
                (work/(oyun+'.'+dil+'.json')).write_text(json.dumps(rows,ensure_ascii=False),encoding='utf8')
            dogrula(0<len(rows)<=4,'Yazı sayısı')
            end=0
            for i,(a,b,msg) in enumerate(rows):
                dogrula(end<=a<b<=sure and 0<len(msg)<=52 and '\n' not in msg and msg.casefold().strip('.') in magaza,'Mağaza metni veya zaman')
                end=b
                (work/f'{i}.txt').write_text(msg,encoding='utf8')
                size=min(36,int(w*1.48/len(msg)))
                vf+=f",drawtext=fontfile=/System/Library/Fonts/Supplemental/Arial.ttf:textfile={i}.txt:expansion=none:fontsize={size}:fontcolor=white:x=(w-tw)/2:y=({ust}-th)/2:enable='between(t,{a},{b})'"
        sp.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',Path(src).resolve(),
            '-map','0:v:0','-an','-map_metadata','-1','-vf',vf,'-r','30','-c:v','libx264',
            '-profile:v','high','-level:v','4.0','-preset','fast','-pix_fmt','yuv420p','-b:v','11M','-minrate','11M','-maxrate','11M',
            '-bufsize','11M','-x264-params','nal-hrd=cbr:force-cfr=1','-g','60',track],cwd=work,check=True)
        frames=int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',track]))
        print('Kayıt kareleri',frames, 'hedef', round(sure*30),flush=True)
        dogrula(25*30<=frames<=28*30 and abs(frames/30-sure)<.5,'Kesit süresi uyuşmuyor')
        sessiz(frames/30,audio)
        sp.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',track,'-i',audio,
            '-map','0:v:0','-map','1:a:0','-c','copy','-bsf:a','aac_adtstoasc','-movflags','+faststart',video],cwd=work,check=True)
        denetle(video)
        import shutil
        out=dist/video.name
        shutil.copyfile(video,out)
        sp.run(['ffmpeg','-v','error','-y','-ss','5','-i',out,'-frames:v','1','-q:v','2',poster],check=True)
        if cihaz=='iphone' or not (dist/'iphone-poster.jpg').exists():
            shutil.copyfile(poster,dist/'poster.jpg')
        return out
