#!/usr/bin/env python3
# Tanıtım betiğini bir oyuna kurar: motor + oyunun teması + çalıştırıcı -> <oyun>/tools/tanitim-gorsel.py
# Kullanım (çekirdek deposunun kökünden): python3 araclar/tanitim/kur-tanitim.py ../<oyun> <tema.py>
#   Tema dosyası verilmezse oyunun mevcut tools/tanitim-gorsel.py içindeki tema bölümü korunur (motor güncellenir).
# Ortak olan motor ve çalıştırıcıdır; tema oyuna özeldir ve oyunda kalır (disiplin/TANITIM.md).
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
IM, SON = '# ==== TEMA (oyuna özel) ====\n', '# ==== ÇALIŞTIRICI (çekirdekten) ====\n'
if len(sys.argv) < 2: sys.exit('kullanım: kur-tanitim.py <oyun klasörü> [tema.py]')
oyun = os.path.abspath(sys.argv[1]); hedef = os.path.join(oyun, 'tools', 'tanitim-gorsel.py')
motor, son = open(os.path.join(B, 'motor.py')).read(), open(os.path.join(B, 'son.py')).read()
if len(sys.argv) > 2:
    tema = open(sys.argv[2]).read()
elif os.path.exists(hedef) and IM in open(hedef).read():
    eski = open(hedef).read(); tema = eski.split(IM, 1)[1].split(SON, 1)[0]
else:
    sys.exit('tema yok: tema dosyası verin (örnek: araclar/tanitim/ornek-tema.py)')
os.makedirs(os.path.dirname(hedef), exist_ok=True)
open(hedef, 'w').write(motor.rstrip() + '\n\n' + IM + tema.strip() + '\n\n' + SON + son.strip() + '\n')
print('kuruldu:', hedef)
