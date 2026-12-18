from pathlib import Path as P
import gzip,base64,json,re,subprocess,mimetypes,html
import sys,zipfile
web=P(sys.argv[1]).resolve()
out=P('Alpaybora.html')

games=['izkapan']+P('oyunlar.txt').read_text().split()
names=['İzkapan','Alquerque','Fanorona','Kōnane','Senet','Mū Tōrere','Ur Kraliyet Oyunu','Ay Halkası','Buz İzi','Fener Ağı','İkiz İz','Gelgit','Yıldız Dokusu','Hex']
data={}
def encode(b):return base64.b64encode(b).decode()
def put(k,b):
 if isinstance(b,str):b=b.encode()
 data[k]=encode(gzip.compress(b,6,mtime=0))
def uri(p):return 'data:'+mimetypes.guess_type(p)[0]+';base64,'+encode(p.read_bytes())
def bundle(src,code):
 return subprocess.check_output(['node_modules/.bin/esbuild','--bundle','--minify','--format=iife','--global-name=Models','--target=chrome100','--log-level=error','--sourcefile='+src.name],cwd=src.parent,input=code.encode(),executable=str(P('node_modules/.bin/esbuild').resolve())).decode()
src=web/'hex/kit/glb3d.js'
s=src.read_text()
s=s[:s.index('export async function katalogAc')]+"""export async function katalogAc(){
 const liste=window.pair;
"""+s[s.index(' const kayit='):]
s=s.replace('loader.loadAsync(new URL(item.url,root).href)',"parent.raw(id).then(bytes=>loader.parseAsync(new Uint8Array(bytes).slice().buffer,''))")
assert 'import.meta' not in s
put('shared',bundle(src,s))
src=web/'izkapan/game/iz3b/studio.js'
put('studio',bundle(src,src.read_text().replace('loader.loadAsync(src)',"parent.raw(src.split('/').pop()).then(bytes=>loader.parseAsync(new Uint8Array(bytes).slice().buffer,''))")))
for p in (web/'izkapan/game/ozel').glob('*-*.glb'):
 if not p.name.startswith('grid-'):put(p.name,p.read_bytes())
for p in (web/'hex/kit/ses').glob('*.mp3'):put(p.name,p.read_bytes())
for d in games:
 root=web/d
 iz=d=='izkapan'
 if iz:root=root/'game/iz3b'
 page=(root/'index.html').read_text()
 page=re.sub('<link rel="icon"[^>]*>','',page).replace('href="../../index.html"','href="#" onclick="parent.home();return false"')
 def style(m):
  p=root/m[1]
  css=re.sub(r'url\(([^)]+)\)',lambda u:'url('+uri(p.parent/u[1])+')',p.read_text())
  return '<style>'+css+'</style>'
 page=re.sub('<link rel="stylesheet" href="(.*?)">',style,page)
 if not iz:
  items=json.loads((root/'game/esya/katalog.json').read_text())
  for i in items:put(i['id'],(root/'game'/i['url']).read_bytes())
  page=page.replace('</head>','<script>window.pair='+json.dumps(items)+'</script></head>')
 def script(m):
  code=(root/m[2]).read_text()
  if m[2]=='kit/core.js':
   code=re.sub(r"fetch\(KIT_YOL .*?return r.arrayBuffer\(\); \}\)","parent.raw(d+'.mp3').then(b=>new Uint8Array(b).slice().buffer)",code)
   assert "fetch(KIT_YOL" not in code
  if m[2]=='game/game.js':
   code=code.replace("if(location.protocol!=='file:') import('../kit/glb3d.js')","Promise.resolve(Models)")
  if m[2]=='play.js':code=code.replace("await import('./studio.js')","Models")
  tag=('<script>@@MODELS@@</script>' if m[2] in ['game/game.js','play.js'] else '')
  return tag+'<script'+m[1]+'>'+code.replace('</script','<\\/script')+'\n</script>'
 page=re.sub('<script( type="module"|) src="([^"]+)"></script>',script,page)
 assert '@@MODELS@@' in page and ' src="' not in page[:400]
 put(d,page)
cards=''.join(f'<a href="#{d}"><small>{n:02}</small>{name}<b>↗</b></a>' for n,(d,name) in enumerate(zip(games,names),1))
payload=''.join(f'<script type="application/octet-stream" id="f-{k}">{v}</script>' for k,v in data.items())
licenses='\n'.join(p.read_text() for p in (web/'hex/kit/vendor').glob('*LICENSE*'))

out.write_text(P('shell.html').read_text().replace('@cards',cards).replace('@licenses',html.escape(licenses)).replace('@payload',payload))
with zipfile.ZipFile('Alpaybora-14.zip','w',zipfile.ZIP_DEFLATED) as archive:
 archive.write(out)
print(out.stat().st_size)
