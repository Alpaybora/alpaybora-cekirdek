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
  // Kısa, yalıtılmış konumlar. Birkaç oyunda ortak olan hamle tek kez tanımlanır.
  function strike(die,verb){
    const cells=['R','','R','','',''];
    const src=die===2?4:6, dest=src-die;
    cells[6-dest]='B';
    const t=verb||['Mavi pulu kır.','Hit the blue checker.'];
    return line(['Zar '+die+'. '+t[0],'Roll '+die+'. '+t[1]],cells,
      [6,4].map(n=>n+' → '+(n-die)),src===6?0:1,
      ['Mavi pulun olduğu haneye in.', 'Land on the blue point.']);
  }
  function run(d){
    const cells=['R','','','','',''];
    return line(['Zar '+d+'. Kırmızı pulu küçük sayıya doğru ilerlet.',
      'Roll '+d+'. Move red towards the lower numbers.'],cells,
      ['6 → '+(6-d),'6 → '+(5-d)],0,['Başlangıç hanesini sayma.','Skip the starting point.']);
  }
  // Numara, doğrudan dokunulabilen hedefi gösterir. İkinci konum yatay yansır.
  function diagram(text,rows,tip,kind='grid',paint='R',remove=[]){
    const make=flip=>{
      const cells=rows.map(s=>flip?Array.from(s).reverse().join(''):s).join('').split('').map(c=>c==='.'?'':c);
      const result=cells.map(c=>c==='1'?paint:c==='2'||remove.includes(c)?'':c);
      return {kind,text,cells,choices:['1','2'],answer:0,tip,result};
    };
    const a=make(false), b=make(true);
    // Yer aynı kalsa bile doğru numara ikinci görevde değişir.
    b.cells=b.cells.map(c=>c==='1'?'2':c==='2'?'1':c); b.answer=1;
    return [a,b];
  }
  const jump=(text)=>diagram(text,['.2...','.PB1.','.....'],
    ['Mavinin hemen ötesine atla.', 'Jump just beyond blue.'],'grid','P',['P','B']);
  const flank=()=>diagram(['Sarı taşı kaydır. Maviyi iki yandan sar.', 'Slide gold to trap blue between two pieces.'],
    ['..2..','RB1.P','.....'],['Maviyle aynı sırada kal.', 'Stay in the blue piece’s row.'],'grid','R',['P','B']);
  const capture=['Sarı taşla mavinin üzerinden atla.', 'Jump gold over blue.'];
  const safe=['Kırmızı taşları bağla.', 'Join the red pieces.'];
  const gap=['Aradaki boşluğu doldur.', 'Fill the gap.'];
  const straight=['Düz bir çizgi boyunca ilerle.', 'Move in a straight line.'];
  function counts(t,u,values,options,a,tip){
    return {kind:'row',text:[t,u],cells:values,choices:options,answer:a,tip};
  }
  function roll(d){
    return counts('1 ve 2 geldi. Hangi ek atışı seçebilirsin?', 'You rolled 1 and 2. Choose a bonus roll.',
      ['1','2','→','?','?'],[d+' • '+d,d+' • '+(d+1)],0,['Bir çift seç.', 'Choose a double.']);
  }
  function sow(n){
    return counts('Son taşı hangi kuyuya bırakırsan sayı çift olur?', 'Drop the last stone to make an even count.',
      ['P','→',String(n),'·',String(n+1)],[String(n),String(n+1)],n%2?0:1,
      ['Tek sayıya bir ekle.', 'Add one to an odd number.']);
  }
  function route(n){
    return counts('Sarıdan '+n+' adım sağa ilerle.', 'Move '+n+' spaces right from gold.',
      ['P','1','2','3','4'],['2','3'],n-2,['İlk durak 1.', 'First stop is 1.']);
  }
  const more=[
    ['hapis',...[1,2].map(d=>strike(d,['Mavi pulu hapset.', 'Pin the blue checker.']))],
    ...['limuzin','kovalama','rustavlasi','hypergammon','nackgammon'].map(id=>[id,strike(1),strike(2)]),
    ['uzunnardi',block(1,[6,3],5),block(2,[6,3],1)],
    ['trictrac',...[1,2].map(d=>strike(d,['Maviye vurup puan al.', 'Hit blue for points.']))],
    ['ikibir',roll(3),roll(5)],
    ...['brade','jacquet','tabula','hollanda'].map(id=>[id,run(2),run(4)]),
    ['komikan',...jump(['Pumayla mavi köpeği yakala.', 'Take the blue dog with the puma.'])],
    ['adugo',...jump(['Jaguarla mavi köpeği yakala.', 'Take the blue dog with the jaguar.'])],
    ['tilkikaz',...jump(['Tilkiyle mavi kazı yakala.', 'Take the blue goose with the fox.'])],
    ...['alquerque','pretwa','yote','konane'].map(id=>[id,...jump(capture)]),
    ...['mingmang','hasamishogi'].map(id=>[id,...flank()]),
    ['bizingo',...diagram(['Mavinin üçüncü yanını kapat.', 'Cover the third side of blue.'],['..1..','.RBR.','...2.'],
      ['Kırmızılarla üçgen kur.', 'Form a triangle with red.'])],
    ['surakarta',...diagram(['Sarı taşı halkadan geçir. Hangi yol?', 'Send gold through a loop. Which route?'],
      ['.╭─╮.','P1.│.','.2.B.'],['Kıvrımı takip et.', 'Follow the bend.'],'grid','P',['P'])],
    ['fanorona',...diagram(['Sarıyla yaklaşarak iki mavi taşı al.', 'Approach with gold to take both blue stones.'],
      ['.2...','.P1BB','.....'],['Mavi sıraya doğru ilerle.', 'Move towards the blue row.'],'grid','P',['P','B'])],
    ['ayhalkasi',...[2,3].map(n=>counts('Rakibi '+n+' bölge ileri gönder. Hangi sayıyı seçersin?',
      'Send your rival '+n+' sectors ahead. Choose a number.',['P','→','→',String(n),'★'],['2','3'],n-2,
      ['Sayı ile adım sayısı eşittir.', 'The number gives the distance.']))],
    ['buzizi',...diagram(['Sarı piyonla kristale doğru kay.', 'Slide gold towards the crystal.'],
      ['.2...','.P1.◆','.....'],straight,'grid','P',['P'])],
    ['feneragi',...diagram(safe,['.2...','RR1RR','.....'],gap)],
    ['ikiziz',...diagram(['Merkezin dört yanını kırmızıyla tamamla.', 'Complete the four red points around the centre.'],
      ['..R..','.R.R.','.21..'],gap)],
    ['gelgit',...diagram(['Kenarından it. Yıldıza ulaş.', 'Push from the edge to reach the star.'],
      ['2....','1★B..','.....'],['Maviyle aynı sıradan gir.', 'Enter on the blue piece’s row.'])],
    ['yildizdokusu',...diagram(['Tek renkli üçgeni tamamla.', 'Complete a single-colour triangle.'],
      ['..1..','.R.R.','2...B'],['İki kırmızı köşeyi bul.', 'Find the two red corners.'])],
    ['bizanssatranci',...diagram(['Fil ile çapraz iki kare sıçra.', 'Leap two squares diagonally with the bishop.'],
      ['..1..','.2...','P....'],['İki yukarı, iki yana.', 'Two up and two across.'],'grid','P',['P'])],
    ['toguzkorgool',sow(3),sow(6)],
    ['dortmuhur',match(1,2,3),match(2,3,4)],
    ['senet',route(2),route(3)],
    ['mutorere',...diagram(['Sarı taşı komşu boşluğa kaydır.', 'Slide gold into the adjacent gap.'],
      ['....2','.P1..','.....'],['En yakın hedefi seç.', 'Choose the nearest target.'],'grid','P',['P'])],
    ['ur',route(3),route(2)],
    ['temas',match(1,3,4),match(2,3,5)],
    ['ucyol',...diagram(['Sarı piyonu düz kaydır. Maviyi geçemezsin.', 'Slide gold straight without crossing blue.'],
      ['.1...','.PB2.','.....'],straight,'grid','P',['P'])],
    ['zincirleme',...diagram(['Lazeri yıldıza ulaştıracak yolu tamamla.', 'Complete the laser path to the star.'],
      ['..2..','P─1─★','.....'],gap,'grid','─')]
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
    if(x.kind!=='line') return x;
    const v=x.choices[x.answer], result=x.cells.slice();
    if(v.includes('→')){
      const [a,b]=v.split(' → ').map(Number);
      result[6-a]=''; result[6-b]=result[6-b]==='R'?'●':'R';
    }else result.fill('');
    return Object.assign({},x,{result});
  }
  const catalog = list.map(([id,a,b]) => {
    a=finish(a);b=finish(b);
    // Aynı düğmeyi ezberlemek yerine her iki konumu okumak gerekir.
    const swap = Object.assign({},b,{choices:b.choices.slice(1).concat(b.choices.slice(0,1)),
      answer:(b.answer+b.choices.length-1)%b.choices.length});
    return {id, A:[a,swap], B:[swap,a]};
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else root.AlpayboraSenaryolar = catalog;
})(typeof window === 'undefined' ? {} : window);
