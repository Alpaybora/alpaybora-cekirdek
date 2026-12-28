# Oyuna özel içerik örneği. Kopyala, doldur, oyunun yanında sakla: uret.py bu dosyanın adını (uzantısız) ve oyun klasörünü alır.
O = {}
O['<oyun klasörü>'] = dict(kimlik='<tek sözcük>', aci='<strateji açısı; serideki başka oyunda kullanılmamış>',
 # zar=1,   # yalnız atışlı oyunda
 # an=6.0,  # açılış karesinin anı (sn); yazılmazsa sürenin %80'i
 tr=dict(ad='<≤30>', alt='<≤30>', tanitim='<≤170>', kisa='<≤80>', anahtar='<≤100>', metin='''<açıklama>'''),
 en=dict(ad='<≤30>', alt='<≤30>', tanitim='<≤170>', kisa='<≤80>', anahtar='<≤100>', metin='''<description>'''),
 # ilk kare açılıştır; ad: dosya adı, k: seviye, hamle: rakibin iki taraf için oynayacağı hamle sayısı, set: tahta kimliği
 cekim=[dict(ad='1_acilis', tip='acilis'), dict(ad='2_x', tip='oyun', k=5, hamle=12, set='<set>'), dict(ad='3_x', tip='oyun', k=9, hamle=20, set='<set>'), dict(ad='4_ders', tip='ders', k=2), dict(ad='5_x', tip='bulmaca')],
 baslik=[(('<TR başlık>', '<TR alt>'), ('<EN başlık>', '<EN alt>'))] * 5,   # her çekime ayrı başlık
 tema=dict(zemin=['#101820', '#203040'], cerceve='#c9a35a', yazi='#fff4dc', alt='#e0d2b0', font='serif-b', sus='ucgen', sus_renk='#c9a35a'),
 reklam=dict(tahta='<tahta tarifi>', taslar='<taş tarifi>', kurallar=['<kural>'], sahne=['<0-3>', '<3-7>', '<7-16>', '<16-25>', '<25-30>'], en=['"<yazı>"']))
