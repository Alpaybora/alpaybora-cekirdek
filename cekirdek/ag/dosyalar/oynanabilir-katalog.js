/* Veriler ağdaki oyun kimliğiyle eşleşir. Her adımda tek doğru seçenek var.
   A ve B ayrı başlangıç konumlarıdır. Gizli oyunları burada tanımlamak yayına açmaz. */
(function (root) {
  'use strict';
  const line = (text, cells, choices, answer, tip) => ({ kind: 'line', text, cells, choices, answer, tip });
  function block(die, from, enemy) {
    const cells = ['','','','','',''];
    from.forEach(n => { cells[6-n] = 'R'; });
    cells[6-enemy] = 'B';
    const open = from.find(n => n-die !== enemy);
    return line(['Zar ' + die + '. Hangi kırmızı pul ilerleyebilir?', 'Roll ' + die + '. Which red checker can move?'],
      cells, from.map(n => n + ' → ' + (n-die)), from.indexOf(open),
      ['Tek mavi pul bile haneyi kapatır.', 'Even one blue checker blocks a point.']);
  }
  function reverse(far, d) {
    const cells = ['','','','','',''];
    cells[6-far] = cells[6-d] = 'R';
    return line(['Son zar ' + d + '. İki pulu da tahtada tut.', 'Last die ' + d + '. Keep both checkers on the board.'],
      cells, [d + ' → ↑', far + ' → ' + (far-d)], 1,
      ['İlk bitiren kaybeder. Pulu toplamadan ilerle.', 'Finishing first loses. Move without bearing off.']);
  }
  function pair(x,y) {
    const cells = ['','','','','',''];
    cells[6-x] = cells[6-y] = 'R';
    const choices = [(x+1)+' • '+(y-1), x+' • '+y, '1 • 1'];
    if (x===4) choices.reverse();
    return line(['Son iki pulu hangi atış toplar?', 'Which roll bears off both checkers?'],
      cells, choices, 1, ['Önce pulların bulunduğu hanelere bak.', 'Look at the two occupied points.']);
  }
  function match(a,b,c) {
    return { kind:'tile', text:['Üst kenardaki iki sayıyı eşleştir.', 'Match both numbers along the top edge.'],
      cells:[a,b], choices:[[a,0,c],[a,b,c],[0,b,c]], answer:1,
      tip:['İki köşe de aynı olmalı.', 'Both corners must match.'] };
  }
  function trap(mirror) {
    return {kind:'triangle', text:['Sarı piyonu hangi boşluğa götürürsen oyun biter?', 'Where can the gold pawn move to end the round?'],
      cells:['1',mirror?'B':'P',mirror?'P':'B','B','2','R','R','','R','B'],choices:['1','2'],answer:0,
      result:['P',mirror?'B':'R',mirror?'R':'B','B','','R','R','','R','B'],
      tip:['Tepeye gidince iki komşu da dolu.', 'At the tip both neighbours are occupied.']};
  }
  function path(mirror) {
    return {kind:'hex', text:['Kırmızıyı yukarıdan aşağıya bağla.', 'Connect red from top to bottom.'],
      cells:mirror?['B','','R','1','2','B','R','','B']:['','R','B','B','1','2','B','R',''],
      choices:['1','2'],answer:mirror?1:0, result:mirror?['B','','R','','R','B','R','','B']:['','R','B','B','R','','B','R',''], tip:['Kenarları birbirine değen taşlar bağlanır.', 'Connect cells that share a side.']};
  }
  // İlk satır üstte. Noktalar boştur. 1 ve 2 doğrudan oynanabilen hedeflerdir.
  function board(kind,text,diagram,after,tip,answer=0){
    const parse=s=>Array.from(s.split('/').join(''),v=>v==='.'?'':v);
    return {kind,text,cells:parse(diagram),choices:['1','2'],answer,tip,result:parse(after)};
  }
  function scene(text,diagram,after,tip,kind='grid'){
    const a=board(kind,text,diagram,after,tip);
    const mirror=s=>s.split('/').map(row=>Array.from(row).reverse().join('').replace(/[╭╮]/g,c=>c==='╭'?'╮':'╭')).join('/');
    const b=board(kind,text,mirror(diagram).replace(/[12]/g,n=>n==='1'?'2':'1'),mirror(after),tip,1);
    return [a,b];
  }
  function hit(d,from,target,task,how='hit'){
    const cells=Array(6).fill('');
    from.forEach(n=>cells[6-n]='R');
    cells[6-target]='B';
    const answer=from.indexOf(target+d),res=cells.slice();
    if(answer<0||cells.filter(c=>c==='R').length!==2)throw Error('Hatalı konum');
    if(how!=='score'){
      res[6-from[answer]]='';res[6-target]=how==='pin'?'H':'R';
    }
    const x=line(['Zar '+d+'. '+task[0],'Roll '+d+'. '+task[1]],cells,
      from.map(n=>n+' → '+(n-d)),answer,['Mavi pulun olduğu haneye in.', 'Land on the blue checker.']);
    x.result=res;if(how==='score')x.glow=6-target;
    return x;
  }
  function row(text,cells,choices,answer,tip,result){
    return {kind:'row',text,cells:Array.from(cells),choices,answer,tip,result:Array.from(result)};
  }
  function advance(d,src,txt){
    const cells=Array(6).fill('');cells[6-src]='R';
    return line(txt,cells,[src+' → '+(src-d),src+' → '+(src-d-1)],0,
      ['Başlangıç hanesini sayma.','Skip the starting point.']);
  }
  function sow(n){
    return row(['Son taşı ekle. Hangi kuyudaki sayı çift olur?', 'Add the last stone. Which pit will have an even count?'],
      'P→'+n+'·'+(n+1),[String(n),String(n+1)],n%2?0:1,
      ['Tek sayıya bir ekle.', 'Add one to an odd number.'],n%2?'·→'+(n+1)+'·'+(n+1):'·→'+n+'·'+(n+2));
  }
  function tileGame(a,b,c,text,tip){
    return Object.assign(match(a,b,c),{text,tip});
  }
  const pin=['Tek mavi pulu hapset.','Pin the lone blue checker.'];
  const point=['Maviye vur, pulunu kaldırmadan puan al.', 'Score a hit without removing blue.'];
  const rush=['Şoförden önce mavi pulu kır.', 'Hit blue before the chauffeur does.'];
  const chase=['Kaçan mavi pulu yakala.', 'Catch the fleeing blue checker.'];
  const race=['Aynı yöndeki rakibini arkadan kır.', 'Hit your rival from behind.'];
  const blitz=['Şimşek gibi vur. Açık mavi pulu kır.', 'Strike fast. Hit the exposed blue checker.'];
  const edge=['İki mührü de üst kenara uydur.', 'Match both seals on the top edge.'];
  const seals=['İki köşenin de mührü eşleşmeli.', 'Match the seals on both corners.'];
  const jumpTip=['Mavinin hemen ötesine atla.', 'Jump just beyond blue.'];
  const straight=['Düz bir çizgi boyunca ilerle.', 'Move in a straight line.'];
  const gap=['Aradaki boşluğu doldur.', 'Fill the gap.'];
  const more=[
    ['hapis',hit(1,[6,4],5,pin,'pin'),hit(2,[6,5],3,pin,'pin')],
    ['limuzin',hit(2,[5,4],3,rush),hit(1,[6,3],2,rush)],
    ['kovalama',hit(3,[6,5],2,chase),hit(1,[5,2],4,chase)],
    ['rustavlasi',hit(2,[6,3],4,race),hit(3,[6,4],1,race)],
    ['hypergammon',hit(1,[5,3],2,blitz),pair(3,2)],
    ['nackgammon',
      ...scene(['Siper kur. İki kırmızının arasını kapat.', 'Build a blockade. Close the gap between reds.'],
        '.B.../R1R.2/....B','.B.../RRR../....B',gap)],
    ['uzunnardi',block(1,[6,3],5),block(2,[5,4],3)],
    ['trictrac',hit(1,[6,3],5,point,'score'),hit(2,[5,4],2,point,'score')],
    ['ikibir',...[3,5].map(d=>row(['1 ve 2 geldi. Şimdi bir çift seç.', 'You rolled 1 and 2. Choose a double.'],
      '12→??',[d+' • '+d,d+' • '+(d+1)],0,['İki zar da aynı olmalı.', 'Both dice must match.'],'12→'+d+d))],
    ['brade',...scene(['Son açık girişi kapat. Mavi içeri giremesin.', 'Block the last entry to keep blue out.'],
      '...2./RR1RR/..B..','...../RRRRR/..B..',['Kırmızı sırayı tamamla.', 'Complete the red row.'])],
    ['jacquet',...[2,3].map(d=>advance(d,5,['Zar '+d+'. Öncüyü son bölgeye doğru ilerlet.', 'Roll '+d+'. Advance your courier towards home.']))],
    ['tabula',...[2,3].map(d=>advance(d,6,['İki zarı kullandın. Son zar '+d+'. Kırmızıyı ilerlet.', 'Two dice used. Move red with the last die, '+d+'.']))],
    ['hollanda',...scene(['Son pulunu içeri al. Maviyi kırmadan boş haneyi seç.', 'Enter without hitting. Find the open point.'],
      '.2.../B1BBB/..P..','...../BRBBB/.....',['Mavilerin arasındaki boşluğu bul.', 'Look for a gap in the blue row.'])],
    ['komikan',...scene(['Pumayla çapraz sıçra. Mavi köpeği yakala.', 'Leap diagonally with the puma to catch the dog.'],
      '..1.2/.B.../P....','..P../...../.....',jumpTip)],
    ['adugo',...scene(['Jaguarla dikey sıçra ve köpeği yakala.', 'Jump vertically with the jaguar to take the dog.'],
      '.1..2/.B.../.P...','.P.../...../.....',jumpTip)],
    ['tilkikaz',...scene(['Tilkiyle kazın üzerinden sağa ya da sola atla.', 'Jump the fox sideways over a goose.'],
      '..2../.1BP./..B..','...../.P.../..B..',jumpTip)],
    ['alquerque',...scene(['Alma zorunlu. Altın taşla çapraz atla.', 'You must capture. Jump diagonally with gold.'],
      '.P.../..B../.2.1.','...../...../...P.',jumpTip)],
    ['pretwa',...scene(['Halka üzerinde maviyi aş. Merkeze girme.', 'Jump blue along the ring. Stay on the rim.'],
      'PB1...../2','..P...../.',['Çemberde iki durak ilerle.', 'Advance two stops on the rim.'],'ring')],
    ['yote',...scene(['Maviyi atla. Bir rakip taşı daha kaldır.', 'Jump blue and remove one extra opponent.'],
      '.2..B/PB1../.....','...../..P../.....',jumpTip)],
    ['konane',...scene(['Düz atlayışla mavi taşı al.', 'Capture blue with a straight jump.'],
      '...P./...B./.2.1.','...../...../...P.',jumpTip)],
    ['mingmang',...scene(['Altın taşı kaydır. Arada kalan iki mavi renk değiştirsin.', 'Slide gold to turn both trapped blues red.'],
      '...2./RBB1P/.....','...../RRRR./.....',['Mavileri iki uçtan sar.', 'Flank the blue row at both ends.'])],
    ['hasamishogi',...scene(['Altın taşı sür. Maviyi kıstırıp al.', 'Slide gold to sandwich and capture blue.'],
      '.2.../RB1.P/.....','...../R.R../.....',['Maviyle aynı sırada kal.', 'Stay in the blue piece’s row.'])],
    ['bizingo',...scene(['Mavinin üçüncü yanını kapat.', 'Cover the third side of blue.'],
      '..1../.RBR./...2.','..R../.R.R./.....',['Kırmızılarla üçgen kur.', 'Form a triangle with red.'])],
    ['surakarta',...scene(['Altın taşı kıvrımdan geçirip maviyi al.', 'Take blue with gold by following the bend.'],
      '.╭─╮./P1.│./.2.B.','.╭─╮./.│.│./...P.',['Halkanın girişini bul.', 'Find the entrance to the loop.'])],
    ['fanorona',...scene(['Altın taşla yaklaşarak iki maviyi birden al.', 'Approach with gold to take both blue stones.'],
      '.2.../.P1BB/.....','...../..P../.....',['Mavi sıraya doğru ilerle.', 'Move towards the blue row.'])],
    ['ayhalkasi',
      board('ring',['Saat yönünde iki bölge ilerle.', 'Move clockwise by two sectors.'],'P.12..../.','..P...../.',['Tepeden sağa doğru say.', 'Count to the right from the top.']),
      board('ring',['Saat yönünde üç bölge ilerle.', 'Move clockwise by three sectors.'],'..P.21../.','.....P../.',['Sağ uçtan aşağıya doğru say.', 'Count down from the right.'])],
    ['buzizi',...scene(['Altın piyonla kristale doğru kay.', 'Slide gold towards the crystal.'],
      '.2.../.P1.◆/.....','...../.···P/.....',straight)],
    ['feneragi',...scene(['Üç feneri tek kırmızı zincirle bağla.', 'Link three beacons with one red chain.'],
      '..★2./★R1R★/.....','..★../★RRR★/.....',gap)],
    ['ikiziz',...scene(['Merkezin dört yanını kırmızıyla tamamla.', 'Complete the four red points around the centre.'],
      '..R../.R.R./.21..','..R../.R.R./..R..',gap)],
    ['gelgit',...scene(['Kenardan it. Maviyi yıldızın üstüne sür.', 'Push from the edge to move blue onto the star.'],
      '2..../1B★../.....','...../RRB../.....',['Mavinin olduğu sıradan gir.', 'Enter on the blue row.'])],
    ['yildizdokusu',...scene(['Tek renkli üçgeni tamamla.', 'Complete a single-colour triangle.'],
      '..1../.R.R./2...B','..R../.R.R./....B',['İki kırmızı köşeyi bul.', 'Find the two red corners.'])],
    ['bizanssatranci',...scene(['Fil ile çapraz iki kare sıçra.', 'Leap two squares diagonally with the bishop.'],
      '..1../.2.../P....','..P../...../.....',['İki yukarı, iki yana.', 'Two up and two across.'])],
    ['toguzkorgool',sow(3),sow(6)],
    ['dortmuhur',tileGame(1,2,3,edge,seals),tileGame(2,3,4,edge,seals)],
    ['senet',...scene(['Üç adım ilerle. Maviyle yer değiştir.', 'Move three steps and trade places with blue.'],
      '...1./P..B./.2...','...../B..P./.....',['Mavinin hizasındaki hedefi seç.', 'Choose the target aligned with blue.'])],
    ['mutorere',...scene(['Altın taşı çemberdeki komşu boşluğa kaydır.', 'Slide gold to the neighbouring gap on the rim.'],
      'P1RBRBRB/2','.PRBRBRB/.',['Merkez yerine çemberi izle.', 'Stay on the rim.'],'ring')],
    ['ur',...scene(['Rozete ulaşmak için yıldız yolunu seç.', 'Find the route to the rosette.'],
      '.2.../.P1.★/.....','...../....P/.....',['Yıldızla aynı hizada kal.', 'Stay in line with the star.'])],
    ['temas',...scene(['İki kırmızı temasla maviyi çevir.', 'Add a second red contact to turn blue.'],
      '.2.../.RB1./.....','...../.RRR./.....',['Mavinin öteki yanını kapat.', 'Cover the opposite side of blue.'])],
    ['ucyol',...scene(['Altın piyonu düz kaydır. Maviyi geçemezsin.', 'Slide gold straight without crossing blue.'],
      '.1.../.PB2./.....','.P.../.RB../.....',straight)],
    ['zincirleme',...scene(['Lazeri yıldıza ulaştıracak yolu tamamla.', 'Complete the laser path to the star.'],
      '..2../P─1─★/.....','...../P───★/.....',gap)],
    ['kuraldisi',...scene(['Odayı doğru yöne çevir: top hedefe yuvarlansın.', 'Turn the room the right way: roll the ball to the goal.'],
      '..2../P.1.★/.....','...../....P/.....',['Top, yerçekiminin gösterdiği yöne gider.', 'The ball goes where gravity points.'])],
    ['bezik',...scene(['Bezik kur: ◆ Karo Valeyi mor Maça Kızın hemen yanına koy.', 'Make bezique: put the ◆ Jack of Diamonds right beside the purple Queen of Spades.'],
      '..2../.P1../.....','...../.P◆../.....',['Vale, Kızın yanındaki boşluğa.', 'The Jack goes in the gap beside the Queen.'])]
  ];
  const list = [
    ...more,
    ['gulbaha',block(2,[6,3],1),block(1,[5,3],2)],
    ['terstavla',reverse(5,2),reverse(6,2)],
    ['tintema',match(2,4,5),match(1,3,5)],
    ['alpgammon',pair(5,3),pair(4,2)],
    ['zarve2121',
      {kind:'triangle',text:['Hangi boşluk 3–2–1 piramidinin tepesini tamamlar?', 'Which gap completes the peak of the 3–2–1 pyramid?'],
       cells:['1','R','R','R','R','R','','2','',''],choices:['1','2'],answer:0,
       result:['R','R','R','R','R','R','','','',''],tip:['Üst sıraya tek pul koy.', 'Place one checker in the top row.']},
      {kind:'triangle',text:['Piramidin orta sırasına bir pul ekle.', 'Add one checker to the middle row of the pyramid.'],
       cells:['R','R','1','R','R','R','','','2',''],choices:['1','2'],answer:0,
       result:['R','R','R','R','R','R','','','',''],tip:['Üç taban pulunun üstünde iki pul olmalı.', 'The row above the three base checkers needs two checkers.']}],
    ['izkapan',trap(false),trap(true)],
    ['hex',path(false),path(true)]
  ];
  function finish(x) {
    if(x.kind!=='line'||x.result) return x;
    const v=x.choices[x.answer], result=x.cells.slice();
    if(v.includes('→')){
      const [a,b]=v.split(' → ').map(Number);
      result[6-a]=''; result[6-b]=result[6-b]==='R'?'●':'R';
    }else result.fill('');
    return Object.assign({},x,{result});
  }
  const endings={
    gulbaha:["Tek pul bile rakibin yolunu keser.", "One checker can block an entire point."],
    hapis:["Mavi pul sen kalkana kadar hapiste.", "Blue stays pinned until you move."],
    terstavla:["İki pulun da hâlâ tahtada.", "Both your checkers are still in play."],
    limuzin:["Şoförü geride bıraktın.", "You outplayed the chauffeur."],
    brade:["Girişler kapalı. Vikingler hazır.", "All entries closed. The Vikings are ready."],
    trictrac:["Vuruşun puan getirdi. Mavi yerinde kaldı.", "A scoring hit. Blue stays in place."],
    jacquet:["Öncün son bölgeye yaklaştı.", "Your courier is closer to home."],
    tabula:["Üçüncü zarı da kullandın.", "You used the third die."],
    kovalama:["Kaçan pulu yakaladın.", "You caught the runaway checker."],
    ikibir:["Ek çiftini seçtin. Sıra yine sende.", "Bonus double chosen. Take another move."],
    rustavlasi:["Rakibe arkadan yetiştin.", "You caught up from behind."],
    hypergammon:["Şimşek hızında iki hamle.", "Two lightning-fast moves."],
    nackgammon:["Siper tamam. Sıra savunmada.", "The blockade is in place."],
    alpgammon:["Zarlarını seçtin, iki pulu da topladın.", "Your dice cleared the last two checkers."],
    hollanda:["Son pulun da oyunda.", "Your last checker is in play."],
    uzunnardi:["Kırmadan yolu açık tuttun.", "You kept the path open without hitting."],
    zarve2121:["3–2–1 piramidini tamamladın.", "You built the 3–2–1 pyramid."],
    tintema:["İki köşe de tam oturdu.", "Both corners fit perfectly."],
    izkapan:["Sarı piyon kıstırıldı. Raunt bitti.", "Gold is trapped. The round is over."],
    bizingo:["Üç yanını sardın ve taşı aldın.", "Three sides closed. Stone captured."],
    komikan:["Puma çapraz sıçradı.", "The puma leapt across the diagonal."],
    adugo:["Jaguar avını yakaladı.", "The jaguar caught its prey."],
    mingmang:["İki mavi taş artık senin.", "Both blue stones are now yours."],
    pretwa:["Halkadan ayrılmadan taşı aldın.", "You captured without leaving the ring."],
    yote:["Tek atlayışta iki taşı aldın.", "Two stones captured in one jump."],
    surakarta:["Halkayı dolaştın ve maviyi aldın.", "You looped around to capture blue."],
    hex:["İki kenar tek zincirle birleşti.", "One chain connects both sides."],
    alquerque:["Zorunlu atlayışı buldun.", "You spotted the forced jump."],
    fanorona:["Tek adımda bütün sırayı aldın.", "One step captured the whole row."],
    ayhalkasi:["Halkada tam hedefe ulaştın.", "You landed on the right sector."],
    buzizi:["Kristali aldın. Arkandaki buz kırıldı.", "Crystal collected. The ice behind you broke."],
    feneragi:["Üç fener tek ağda birleşti.", "All three beacons are connected."],
    ikiziz:["Dört komşu tamam. Baklava kapandı.", "The fourth point closed the diamond."],
    gelgit:["Akıntıyı yönlendirdin.", "You turned the tide."],
    yildizdokusu:["Üç köşe de aynı renk.", "All three corners share a colour."],
    bizanssatranci:["Fil iki kareyi tek sıçrayışta geçti.", "The bishop leapt two squares."],
    toguzkorgool:["Çift sayıyı yakaladın.", "You made an even count."],
    tilkikaz:["Tilki boşluğu buldu.", "The fox found its opening."],
    hasamishogi:["Maviyi iki yandan kıstırdın.", "You trapped blue on both sides."],
    dortmuhur:["İki mühür de eşleşti.", "Both seals match."],
    konane:["Doğru atlayışla taşı aldın.", "You found the capturing jump."],
    senet:["Rakiple yer değiştirdin.", "You traded places with your rival."],
    mutorere:["Çemberdeki boşluğu doldurdun.", "You filled the gap on the rim."],
    ur:["Rozete ulaştın. Bir atış daha senin.", "You reached the rosette. Roll again."],
    temas:["İki temasla rengi değiştirdin.", "Two contacts turned the tile."],
    ucyol:["Ardında kırmızı bir iz bıraktın.", "You left a red trail."],
    zincirleme:["Devre tamam. Işın yıldıza ulaştı.", "Path complete. The beam reached the star."],
    bezik:["Bezik! Kız ile Vale 40 puan getirdi.", "Bezique! Queen and Jack score 40."],
    kuraldisi:["Kanun büküldü. Top hedefte.", "Law bent. The ball is home."]
  };
  const catalog = list.map(([id,a,b]) => {
    a=finish(a);b=finish(b);
    // Aynı düğmeyi ezberlemek yerine her iki konumu okumak gerekir.
    const swap = b.answer!==a.answer?b:Object.assign({},b,{choices:b.choices.slice(1).concat(b.choices.slice(0,1)),
      answer:(b.answer+b.choices.length-1)%b.choices.length});
    return {id,end:endings[id],A:[a,swap],B:[swap,a]};
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else root.AlpayboraSenaryolar = catalog;
})(typeof window === 'undefined' ? {} : window);
