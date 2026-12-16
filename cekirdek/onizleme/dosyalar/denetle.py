"""python3 araclar/onizleme/denetle.py [dosya.mp4 ...]"""
import json, sys, subprocess as sp
from pathlib import Path
from fractions import Fraction

BOYUT = {'iphone':(886,1920), 'ipad':(1200,1600)}
KOK = Path('magaza-gorselleri/onizleme')
def dogrula(ok, msg):
    if not ok:
        raise ValueError(msg)

def denetle(p):
    p = Path(p)
    def bak(ok,msg):
        dogrula(ok, str(p)+' — '+msg)
    bak(p.is_file() and p.suffix=='.mp4' and p.stem in BOYUT, 'Dosya veya aygıt adı geçersiz')
    res = sp.check_output(['ffprobe','-v','error','-of','json','-show_format','-show_streams',p])
    data = json.loads(res)
    streams = data['streams']
    bak(len(streams)==2 and data['format']['tags'].get('major_brand') in ('isom','mp41','mp42','avc1'), 'MP4, bir video ve bir ses izi gerekir')
    v,a = sorted(streams,key=lambda x:x['codec_type'],reverse=True)
    bak((v['width'],v['height'])==BOYUT[p.stem] and v['sample_aspect_ratio']=='1:1','Çözünürlük veya piksel oranı')
    bak(v['codec_name']=='h264' and v['profile']=='High' and v['level']==40 and v['field_order']=='progressive' and v['pix_fmt']=='yuv420p','H.264 High 4.0 ilerlemeli olmalı')
    bak(not any(x.get('rotation') for x in v.get('side_data_list',[])), 'Döndürme')
    bak(all(Fraction(v[f])==30 for f in ['r_frame_rate','avg_frame_rate']),'30 fps')
    sec=float(v['duration'])
    print('Süreler (video, ses, mp4)',sec,a['duration'],data['format']['duration'],flush=True)
    bak(15<=sec<=30 and 15<=float(data['format']['duration'])<=30 and abs(sec-float(a['duration']))<.03,'Süre')
    bak(10e6<=int(v['bit_rate'])<=12e6,'Video bit hızı')
    bak(a['codec_name']=='aac' and a['channels']==2 and a['channel_layout']=='stereo' and int(a['sample_rate'])==48000 and abs(int(a['bit_rate'])-256000)<1500,'AAC stereo 48 kHz 256 kbps')
    pts=sorted(int(x['pts']) for x in json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_packets','-show_entries','packet=pts','-of','json',p]))['packets'])
    bak(len(pts)==round(sec*30) and all(Fraction(v['time_base'])*t*30==i for i,t in enumerate(pts)),'Kare zamanı düzensiz')
    pcm=sp.check_output(['ffmpeg','-v','error','-xerror','-i',p,'-map','0:a','-f','s16le','-'])
    bak(len(pcm)>=round((sec-.03)*48000)*4 and not any(pcm),'Ses izi sessiz olmalı')
    print(f"{p}: {sec:.3f} s, {len(pts)} kare, {v['width']}×{v['height']}, 30 fps, H.264 High 4.0, {int(v['bit_rate'])/1e6:.2f} Mbps, AAC {int(a['bit_rate'])/1000:.1f} kbps 48 kHz stereo, sessiz ✓")

if __name__=='__main__':
    files=sys.argv[1:] or [KOK/lang/(device+'.mp4') for lang in ['tr','en'] for device in BOYUT]
    for f in files:
        denetle(f)
