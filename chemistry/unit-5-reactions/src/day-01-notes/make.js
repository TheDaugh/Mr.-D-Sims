// Unit 5 Day 1 Cornell notes, physics-exemplar layout. Run: python3 figs.py; node make.js; node make.js key
const fs=require('fs'),path=require('path');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,ImageRun,AlignmentType,ShadingType}=require(process.env.DOCX_MOD||'/opt/node22/lib/node_modules/docx');
const KEY=process.argv[2]==='key', F="Calibri", W=10800, CUE=2700, NOTE=W-CUE;
const FIG=process.env.FIG_OUT||'/tmp/claude-0/u5/fig/', OUT=process.env.DOC_OUT||path.join(__dirname,'../..');
const line={style:BorderStyle.SINGLE,size:6,color:"000000"}, borders={top:line,bottom:line,left:line,right:line};
const none={style:BorderStyle.NONE,size:0,color:"FFFFFF"}, nob={top:none,bottom:none,left:none,right:none};
function runs(parts,size=22){const o=[];for(const p of [].concat(parts)){
 if(typeof p==='string')o.push(new TextRun({text:p,font:F,size}));
 else if(p.bold)o.push(new TextRun({text:p.bold,font:F,size,bold:true}));
 else if(p.i)o.push(new TextRun({text:p.i,font:F,size,italics:true}));
 else if(p.b!==undefined)o.push(new TextRun({text:KEY?' '+p.b+' ':'_'.repeat(p.w||8),font:F,size,bold:KEY,color:KEY?"C00000":undefined,underline:KEY?{}:undefined}));
 else if(p.key)o.push(new TextRun({text:KEY?p.key:'',font:F,size,italics:true,color:"C00000"}));
 else if(p.box!==undefined)o.push(new TextRun({text:(KEY&&p.on?'☒':'☐')+' '+p.box+'   ',font:F,size,color:KEY&&p.on?"C00000":undefined,bold:KEY&&p.on}));}
 return o;}
const P=(parts,o={})=>new Paragraph({children:runs(parts,o.size),spacing:{after:o.after??80,before:o.before??0},keepNext:o.keep,alignment:o.al});
const gap=(n=1)=>Array.from({length:n},()=>new Paragraph({children:[new TextRun({text:'',font:F})],spacing:{after:90}}));
const ans=(t,n=1)=>KEY?[P([{key:t}],{size:20,after:80})]:gap(n);
const img=(f,wIn,hIn,al=AlignmentType.LEFT)=>new Paragraph({alignment:al,spacing:{after:60},children:[new ImageRun({type:'png',data:fs.readFileSync(FIG+f+'.png'),transformation:{width:Math.round(wIn*96),height:Math.round(hIn*96)}})]});
const cell=(ch,w,o={})=>new TableCell({children:ch,width:{size:w,type:WidthType.DXA},borders:o.nob?nob:borders,columnSpan:o.span,margins:{top:80,bottom:80,left:120,right:120},shading:o.shade?{type:ShadingType.CLEAR,fill:o.shade,color:"auto"}:undefined});
const row=(cue,notes)=>new TableRow({cantSplit:true,children:[cell(cue,CUE),cell(notes,NOTE)]});
const full=(ch)=>new TableRow({cantSplit:true,children:[cell(ch,W,{span:2})]});
const cueHead=(t,chip)=>[P([{bold:t}],{size:20,after:30}),...(chip?[img('chip'+chip,1.4,0.41)]:[])];
const cueQ=(t)=>P([{bold:t}],{after:100});
const term=(t,d)=>P([{bold:t+' – '},{i:d}],{size:19,after:70});
let QN=0;const chk=(q,opts,a)=>{QN++;return [new Paragraph({border:{top:{style:BorderStyle.SINGLE,size:4,color:"999999",space:4}},spacing:{before:100,after:30},children:runs([{bold:QN+'. '},q],19)}),...(opts||[]).map(o=>P([o],{size:19,after:10})),...(KEY?[P([{key:a}],{size:18,after:40})]:gap(1))];};
const head=(t)=>P([{bold:t}],{size:22,after:30});
const boxW=(h,w=2380)=>new Table({width:{size:w,type:WidthType.DXA},columnWidths:[w],rows:[new TableRow({height:{value:h,rule:'atLeast'},cantSplit:true,children:[new TableCell({width:{size:w,type:WidthType.DXA},borders,children:[new Paragraph({children:[]})]})]})]});
function trio3(cols){const n=cols.length,cw=Math.floor((NOTE-240)/n),mk=(ch)=>ch.map(c=>new TableCell({width:{size:cw,type:WidthType.DXA},borders:nob,margins:{top:30,bottom:30,left:60,right:60},children:c}));
 return new Table({width:{size:cw*n,type:WidthType.DXA},columnWidths:Array(n).fill(cw),rows:[new TableRow({cantSplit:true,children:mk(cols.map(c=>[head(c[0]),P([c[1]],{size:19,after:20})]))}),new TableRow({cantSplit:true,children:mk(cols.map(c=>c[2]))})]});}
// five-sign checklist; on = signs ticked on the key; pre = ticked on both sheets
const SIGNS=['gas','color','solid','temperature','light'];
const signList=(on=[],pre=[])=>SIGNS.map(s=>P([{box:s,on:on.includes(s)||pre.includes(s)}].map(b=>pre.includes(s)&&!KEY?{box:s}:b),{size:19,after:10})).map((p,i)=>pre.includes(SIGNS[i])&&!KEY?P(['☒ '+SIGNS[i]],{size:19,after:10}):p);
const sameNew=(isNew)=>P([{box:'same',on:!isNew},{box:'new',on:isNew}],{size:18,after:20});

const TEALB={style:BorderStyle.SINGLE,size:12,color:"0B7285"};
const hdr=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE-2700,2700],rows:[
 new TableRow({children:[cell([P([{bold:'Cornell Notes'}]),new Paragraph({children:[new TextRun({text:'⚗ CHEMISTRY',font:F,size:20,bold:true,color:"0B7285"})]})],CUE,{shade:"E6FCF5"}),cell([P([{bold:'Topic: '},'From Change to Equations (review)']),P([{bold:'Unit 5: '},'Chemical Reactions'],{size:20})],NOTE-2700),cell([P([{bold:'Name:'}]),P([{bold:'Date:'}])],2700)]}),
 new TableRow({children:[cell([P([{bold:'Essential question:'},' How does an equation show what happens to the atoms?'],{size:26})],W,{span:3})]}),
 new TableRow({children:[cell([P([{bold:'Learning targets'}],{size:20}),P(KEY?[{key:'1. Spot the signs of a chemical change.   2. Count the atoms in a particle picture, before and after.   3. Read an equation: reactants, products, coefficients, subscripts, states.'}]:['1.'],{after:60}),...(KEY?[]:[P(['2.'],{after:60}),P(['3.'],{after:60})])],W,{span:3,shade:"FFF2CC"})]})]});
const warm=full([P([{bold:'WARM-UP'}],{after:60}),
 P(['1.  Name two signs of a chemical change.'],{after:30}),...ans('Any two: gas, color change, solid forms, temperature change, light.',2),
 P(['2.  Ice melts. Physical or chemical? How do you know?'],{after:30}),...ans('Physical: it is still water, no new substance.',2),
 P(['3.  How many atoms are in one H₂O molecule? Which ones?'],{after:30}),...ans('3 atoms: 2 H and 1 O.',2)]);
const start=row([P([{bold:'START'}],{size:20,after:40}),cueQ('Think, Pair, Share')],[
 P(['A big log burns in a campfire all night. In the morning only a small pile of ash is left.']),
 P([{bold:'Where did most of the log go?    it was destroyed   /   it became gases in the air   /   it turned into heat'}],{before:40,after:60}),
 P([{bold:'Think: '},'Why do you think so?'],{after:40}),...ans('It became gases (carbon dioxide and water vapor) that went into the air. The atoms were not destroyed.',2),
 P([{bold:'Pair: '},'What did your partner predict, and why?'],{after:40}),...gap(1),
 P([{bold:'Share: '},'What did the class decide?'],{after:40}),...gap(1)]);
const method=full([P([{bold:'THE METHOD'}],{after:60}),img('method',7.1,2.35,AlignmentType.CENTER)]);
// PART 1: LOOK
const p1=row([...cueHead('PART 1: LOOK',1),cueQ('What can I see when something new forms?'),
 term('Chemical change','new substances form. The atoms join up in a new way.'),
 term('Physical change','same substance. Only its size, shape or phase changes.'),
 term('Sign','a clue that a new substance formed. A clue, not proof: boiling water bubbles but is still water.'),
 ...chk('Which one is NOT a sign of a chemical change?',['A. A gas forms','B. The shape changes','C. Light is given off'],'B')],[
 P(['Five signs. Label each picture.'],{after:30}),img(KEY?'signs_key':'signs',4.7,1.25),
 P(['Tick every sign you see.'],{before:40,after:30}),
 trio3([['I do','Baking soda is dropped into vinegar. It fizzes and the cup feels cold.',signList(['gas','temperature'])],
  ['We do','A match is struck. It flares up and gets hot.',signList(['light','temperature'],['light'])],
  ['You do','A glow stick is bent. It starts to glow green.',signList(['light'])]])]);
// PART 2: ZOOM IN
const p2=row([...cueHead('PART 2: ZOOM IN',2),cueQ('Same particles, or new ones?'),
 term('Atom','one ball in the picture. Each element has its own color.'),
 term('Molecule','atoms stuck together, like H₂O.'),
 term('Particle diagram','a picture of the atoms and molecules before and after.'),
 term('Count','in a chemical change the atoms rearrange. None are made or lost.'),
 ...chk('In a physical change, the molecules…',['A. break apart into atoms','B. stay the same, they just move'],'B'),
 ...chk('Count the atoms in the We do picture. Were any lost?',['A. yes   B. no'],'B: 2 Cu and 4 Cl before and after.')],[
 P(['Red = oxygen (O), white = hydrogen (H), brown = copper (Cu), green = chlorine (Cl).'],{after:40}),
 trio3([['I do','Ice melts.',[img('p2_ido',1.75,1.7),sameNew(false)]],
  ['We do','Copper(II) chloride breaks into copper and chlorine. Circle one new particle.',[img(KEY?'p2_wedo_key':'p2_wedo',1.75,1.7),sameNew(true)]],
  ['You do','Water boils. Draw the after box with the same number of molecules.',[img(KEY?'p2_you_key':'p2_you',1.75,1.7),sameNew(false)]]])]);
// PART 3: WRITE
const tw=[2700,1550,1550,2160],th=(t,i)=>new TableCell({width:{size:tw[i],type:WidthType.DXA},borders,shading:{type:ShadingType.CLEAR,fill:"F2F2F2",color:"auto"},children:[P([{bold:t}],{size:19,after:0})]});
const tc=(t,i,k)=>new TableCell({width:{size:tw[i],type:WidthType.DXA},borders,margins:{top:40,bottom:40,left:80,right:80},children:[P(i===0?[t]:[{key:k}],{size:19,after:0})]});
const eqs=[['I do:  CuCl₂(s) → Cu(s) + Cl₂(g)','CuCl₂','Cu, Cl₂','Cu 1 | 1,  Cl 2 | 2'],['We do:  2H₂O₂(aq) → 2H₂O(l) + O₂(g)','H₂O₂','H₂O, O₂','H 4 | 4,  O 4 | 4'],['You do:  CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)','CH₄, O₂','CO₂, H₂O','C 1|1, H 4|4, O 4|4'],['You do:  2Na(s) + Cl₂(g) → 2NaCl(s)','Na, Cl₂','NaCl','Na 2 | 2,  Cl 2 | 2']];
const dtab=new Table({width:{size:tw.reduce((a,b)=>a+b),type:WidthType.DXA},columnWidths:tw,rows:[new TableRow({children:['Equation','Reactant(s)','Product(s)','Atoms: left | right'].map(th)}),...eqs.map(r=>new TableRow({height:{value:440,rule:'atLeast'},children:r.map((t,i)=>tc(t,i,t))}))]});
const p3=row([...cueHead('PART 3: WRITE',3),cueQ('How do I read an equation?'),
 term('Reactants','what you start with, on the left.'),
 term('Products','the new substances, on the right.'),
 term('Coefficient','the big number in front: how many molecules.'),
 term('Subscript','the small number: how many atoms in one molecule.'),
 term('State','(s) solid, (l) liquid, (g) gas, (aq) dissolved in water.'),
 ...chk('In 3H₂O, how many molecules? How many H atoms in all?',[],'3 molecules; 3 × 2 = 6 H atoms.'),
 ...chk('Which side are the products on?',['A. left   B. right'],'B')],[
 P(['Label the equation. Use the words in the left column as your word bank.'],{after:30}),img(KEY?'eqlabel_key':'eqlabel',4.7,1.55),
 P(['The I do is the copper chloride picture from Part 2, written as an equation. Count each element on both sides.'],{before:40,after:40}),dtab,
 new Paragraph({children:[],spacing:{after:60}}),
 new Table({width:{size:NOTE-240,type:WidthType.DXA},columnWidths:[NOTE-240],rows:[new TableRow({cantSplit:true,children:[new TableCell({width:{size:NOTE-240,type:WidthType.DXA},borders,margins:{top:60,bottom:60,left:100,right:100},children:[
  P([{bold:'Assess your prediction'}],{after:40}),
  P(['My prediction was   ☐ right   ☐ wrong.   The log’s atoms became ',{b:'gases like CO₂ and H₂O',w:16},' in the air.'],{after:40}),
  P(['In an equation, those gases are the ',{b:'products',w:9},'. The atoms on the left ',{b:'equal',w:7},' the atoms on the right.'],{after:20})]})]})]})]);
const app=row([P([{bold:'APPLICATION'}],{size:20,after:40}),cueQ('Where do gases I can’t see go?')],[
 P(['A candle burning.   A car engine.   A gas stove.   Your own breathing.   A campfire.']),
 P(['Each one turns a fuel and oxygen into carbon dioxide and water vapor, which float away.'],{after:40}),
 P([{bold:'Choose: '},'Pick one and write it as a word equation.'],{after:40}),
 P([{b:'candle wax',w:14},' + oxygen  →  ',{b:'carbon dioxide',w:14},' + ',{b:'water',w:12}],{after:20})]);
const ex3=new Table({width:{size:W-240,type:WidthType.DXA},columnWidths:[2400,2400,2400,3360],rows:[new TableRow({cantSplit:true,children:[
 new TableCell({width:{size:2400,type:WidthType.DXA},borders:nob,children:[img('exit_pic',1.6,1.55)]}),
 ...[['1 LOOK','Sign: gas (it fizzes).'],['2 ZOOM IN','H: 4 before, 4 after. O: 4 before, 4 after. Nothing lost.'],['3 WRITE','Reactant: H₂O₂. Products: H₂O and O₂. The 2 in 2H₂O means two molecules.']].map(([t,k],i)=>new TableCell({width:{size:i===2?3360:2400,type:WidthType.DXA},borders,margins:{top:50,bottom:50,left:100,right:100},children:[P([{bold:t}],{after:20}),...(KEY?[P([{key:k}],{size:18})]:gap(3))]}))]})]});
const exit=full([P([{bold:'EXIT CHECK'}],{after:60}),
 P(['1.  In 4CO₂, what does the 4 mean? What does the 2 mean?   ',{key:'4 molecules; 2 oxygen atoms in each molecule.'}],{after:KEY?60:240}),
 P(['2.  Hydrogen peroxide on a cut fizzes:  2H₂O₂(aq) → 2H₂O(l) + O₂(g).  The picture shows the particles. Fill in each step.'],{after:50}),ex3,
 P([{bold:'Summary. '},'How does an equation show what happens to the atoms? Answer in two or three sentences. Use the words “reactants” and “products.”'],{before:100,after:30}),
 ...ans('The reactants on the left are what we start with; the products on the right are the new substances. The atoms rearrange, so each element has the same count on both sides.',3)]);
const rows=[start,method,p1,p2,p3,app,exit];  // no warm-up: the review game opens every class
if(process.env.TWO_EXITS&&!KEY)rows.push(full([P(['✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  second copy  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'],{size:14,after:0})]),exit);
const body=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE],rows});
const doc=new Document({styles:{default:{document:{run:{font:F,size:22}}}},sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:720,bottom:720,left:720,right:720}}},
 children:[...(KEY?[P([{bold:'KEY'}],{size:24})]:[]),hdr,new Paragraph({children:[],spacing:{after:80}}),body]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(path.join(OUT,KEY?'day-01-equations-notes-key.docx':'day-01-equations-notes.docx'),b));
