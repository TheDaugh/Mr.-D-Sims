const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,ImageRun,AlignmentType,ShadingType}=require('/opt/node22/lib/node_modules/docx');
const KEY=process.argv[2]==='key', F="Calibri", W=10800, CUE=2700, NOTE=W-CUE, FIG='/tmp/claude-0/b5/fig/';
const line={style:BorderStyle.SINGLE,size:6,color:"000000"}, borders={top:line,bottom:line,left:line,right:line};
const none={style:BorderStyle.NONE,size:0,color:"FFFFFF"}, nob={top:none,bottom:none,left:none,right:none};
function runs(parts,size=22){const o=[];for(const p of [].concat(parts)){
 if(typeof p==='string')o.push(new TextRun({text:p,font:F,size}));
 else if(p.bold)o.push(new TextRun({text:p.bold,font:F,size,bold:true}));
 else if(p.i)o.push(new TextRun({text:p.i,font:F,size,italics:true}));
 else if(p.b!==undefined)o.push(new TextRun({text:KEY?' '+p.b+' ':'_'.repeat(p.w||8),font:F,size,bold:KEY,color:KEY?"C00000":undefined,underline:KEY?{}:undefined}));
 else if(p.key)o.push(new TextRun({text:KEY?p.key:'',font:F,size,italics:true,color:"C00000"}));}
 return o;}
const P=(parts,o={})=>new Paragraph({children:runs(parts,o.size),spacing:{after:o.after??80,before:o.before??0},keepNext:o.keep});
const gap=(n=1)=>Array.from({length:n},()=>new Paragraph({children:[new TextRun({text:'',font:F})],spacing:{after:90}}));
const ans=(t,n=1)=>KEY?[P([{key:t}],{size:20,after:80})]:gap(n);
const img=(f,wIn,hIn,al=AlignmentType.LEFT)=>new Paragraph({alignment:al,spacing:{after:60},children:[new ImageRun({type:'png',data:fs.readFileSync(FIG+f+'.png'),transformation:{width:Math.round(wIn*96),height:Math.round(hIn*96)}})]});
const cell=(ch,w,o={})=>new TableCell({children:ch,width:{size:w,type:WidthType.DXA},borders:o.nob?nob:borders,columnSpan:o.span,margins:{top:80,bottom:80,left:120,right:120},shading:o.shade?{type:ShadingType.CLEAR,fill:o.shade,color:"auto"}:undefined});
const row=(cue,notes,split=false)=>new TableRow({cantSplit:!split,children:[cell(cue,CUE),cell(notes,NOTE)]});
const full=(ch)=>new TableRow({cantSplit:true,children:[cell(ch,W,{span:2})]});
const cueHead=(t,chip)=>[P([{bold:t}],{size:20,after:30}),...(chip?[img('chip'+chip,1.4,0.33)]:[])];
const cueQ=(t)=>P([{bold:t}],{after:100});
const term=(t,d)=>P([{bold:t+' – '},{i:d}],{size:19,after:70});
let QN=0;const chk=(q,opts,a)=>{QN++;return [new Paragraph({border:{top:{style:BorderStyle.SINGLE,size:4,color:"999999",space:4}},spacing:{before:100,after:30},children:runs([{bold:QN+'. '},q],19)}),...(opts||[]).map(o=>P([o],{size:19,after:10})),...(KEY?[P([{key:a}],{size:18,after:40})]:[])];};
const tag=(t)=>P([{bold:t}],{before:60,after:30});
const drawbox=(h)=>new Table({width:{size:NOTE-240,type:WidthType.DXA},columnWidths:[NOTE-240],rows:[new TableRow({height:{value:h,rule:'atLeast'},cantSplit:true,children:[new TableCell({width:{size:NOTE-240,type:WidthType.DXA},borders,children:[new Paragraph({children:[]})]})]})]});
// I do / We do / You do : 3 columns
function trio(cols){const n=cols.length,cw=Math.floor((NOTE-240)/n);return new Table({width:{size:cw*n,type:WidthType.DXA},columnWidths:Array(n).fill(cw),rows:[new TableRow({cantSplit:true,children:cols.map(c=>new TableCell({width:{size:cw,type:WidthType.DXA},borders:nob,margins:{top:40,bottom:40,left:60,right:60},children:c}))})]});}
function trio3(cols,w){const n=cols.length,cw=Math.floor((NOTE-240)/n),mk=(ch)=>ch.map(c=>new TableCell({width:{size:cw,type:WidthType.DXA},borders:nob,margins:{top:30,bottom:30,left:60,right:60},children:c}));
 return new Table({width:{size:cw*n,type:WidthType.DXA},columnWidths:Array(n).fill(cw),rows:[new TableRow({cantSplit:true,children:mk(cols.map(c=>[head(c[0]),P([c[1]],{size:19,after:20})]))}),new TableRow({cantSplit:true,children:mk(cols.map(c=>c[2]))})]});}
const boxW=(h)=>new Table({width:{size:2380,type:WidthType.DXA},columnWidths:[2380],rows:[new TableRow({height:{value:h,rule:'atLeast'},cantSplit:true,children:[new TableCell({width:{size:2380,type:WidthType.DXA},borders,children:[new Paragraph({children:[]})]})]})]});
const head=(t,c)=>P([{bold:t}],{size:22,after:30});
const hdr=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE-2700,2700],rows:[
 new TableRow({children:[cell([P([{bold:'Cornell Notes'}]),P(['Physics'],{size:20})],CUE,{shade:"D9D9D9"}),cell([P([{bold:'Topic: '},'Connected Objects, Part A']),P([{bold:'Unit 3: '},'Forces'],{size:20})],NOTE-2700),cell([P([{bold:'Name:'}]),P([{bold:'Date:'}])],2700)]}),
 new TableRow({children:[cell([P([{bold:'Essential question:'},' When one cart pulls another, how hard does the rope pull?'],{size:26})],W,{span:3})]}),
 new TableRow({children:[cell([P([{bold:'Learning targets'}],{size:20}),P(KEY?[{key:'1. Draw each tied object in its own free-body diagram.   2. Write ΣF = ma for each object.   3. Use one equation to find the rope’s pull.'}]:['1.'],{after:60}),...(KEY?[]:[P(['2.'],{after:60}),P(['3.'],{after:60})])],W,{span:3,shade:"FFF2CC"})]})]});
const warm=full([P([{bold:'WARM-UP'}],{after:60}),
 P(['1.  What is the weight of a 4.0 kg cart?'],{after:30}),...ans('W = mg = 4.0 × 9.8 ≈ 39 N',2),
 P(['2.  You push a wall with 30 N. How hard does the wall push back? Which law is that?'],{after:30}),...ans('30 N. Newton’s 3rd law.',2),
 P(['3.  A 2.5 kg cart has a net force of 10 N. Find its acceleration.'],{after:30}),...ans('a = 10 ÷ 2.5 = 4.0 m/s²',2)]);
const start=row([P([{bold:'START'}],{size:20,after:40}),cueQ('Think, Pair, Share')],[
 P(['Two carts are tied together by a rope. You pull the front cart with 10 N. The rope pulls the back cart.']),
 P([{bold:'The rope pulls the back cart with   more than   /   less than   /   the same as   10 N.'}],{before:40,after:60}),
 P([{bold:'Think: '},'Why do you think so?'],{after:40}),...ans('Less than 10 N: the 10 N speeds up both carts, the rope only the back one.',2),
 P([{bold:'Pair: '},'What did your partner predict, and why?'],{after:40}),...gap(1),
 P([{bold:'Share: '},'What did the class decide?'],{after:40}),...gap(1)]);
const method=full([P([{bold:'THE METHOD'}],{after:60}),img('method',7.1,2.35,AlignmentType.CENTER)]);
// PART 1
const p1=row([...cueHead('PART 1: SKETCH',1),cueQ('Which way is +?'),term('Positive direction','the way the objects speed up. We mark it +.'),...chk('Only the front cart is pulled by the hand. Why does the back cart speed up too?',['A. The rope pulls it','B. The floor pushes it','C. It has no weight'],'A')],[
 P(['Draw: all objects, components (like the rope), with their forces and net force w/ direction.'],{after:50}),
 trio3([['I do','Two carts are attached by a rope and rest on a frictionless surface. A hand pulls the front cart. The rope pulls the back cart along.',[boxW(1500)]],
  ['We do','A tugboat pulls a barge to the right with a rope.',[boxW(1500),...(KEY?[P([{key:'+ arrow points right'}],{size:18})]:[])]],
  ['You do','A truck tows a trailer to the left.',[boxW(1500),...(KEY?[P([{key:'+ arrow points left'}],{size:18})]:[])]]])]);
// PART 2
const f2=(a,b,c)=>[a,b,c];
const p2=row([...cueHead('PART 2: SEPARATE',2),cueQ('What goes in each box?'),term('Free-body diagram','one object alone, with an arrow for every force on it.'),term('Weight (W)','Earth pulls it down.'),term('Normal force (N)','the surface pushes it up.'),term('Tension (T)','the rope pulls.'),...chk('The two arrows marked T point opposite ways. Which of Newton’s laws says they are equal?',[],'3rd law')],[
 P(['One box per object. A force goes in a box only if it acts ',{bold:'on that object'},'. Every cart has W down and N up.'],{after:50}),
 trio3([['I do','Back cart: the rope pulls it forward.',[boxW(2000)]],
  ['We do','Front cart: add the hand’s 10 N forward and the rope’s T backward.',[img(KEY?'fbd_front_key':'fbd_front_blank',1.65,1.39)]],
  ['You do','The trailer from Part 1. Draw it alone. Label every arrow.',[KEY?img('fbd_trailer_key',1.65,1.39):boxW(2000)]]])]);
// PART 3
const p3=row([...cueHead('PART 3: SUM',3),cueQ('How do I write the equation for each object?'),term('Sum of forces (ΣF)','add the forces on one object. With the motion +, against it −.'),...chk('Which cart’s equation has the hand’s pull in it? A. back  B. front',[],'B, the front cart'),...chk('W and N do not show up in the equations. Why? A. They cancel  B. They are zero',[],'A: up and down cancel on the table')],[
 P(['W and N cancel on the table, so only the sideways forces are left. [+] direction is the way they speed up.'],{after:40}),
 trio3([['I do','Back cart.',[img('eq3_ido',1.7,2.39)]],
  ['We do','Fill in the front cart.',[img(KEY?'eq3_wedo_key':'eq3_wedo',1.7,2.39)]],
  ['You do','Use your trailer drawing from Part 2. 800 kg truck, 200 kg trailer, engine pushes the truck 3000 N.',[img(KEY?'eq3_you_key':'eq3_you',1.7,2.39)]]]),
 P([{bold:'Mark it up: '},'circle every force that points against +.'],{size:19,before:40,after:20})]);
// PART 4
const p4=row([...cueHead('PART 4: USE ONE EQUATION'),cueQ('How hard does the rope pull?'),...chk('The rope’s pull on the back cart is ___ the hand’s pull. A. more than  B. less than  C. equal to',[],'B')],[
 P(['The carts speed up at 2.0 m/s². Use the back cart’s equation, then check with the front cart.'],{after:40}),
 head('We do'),img(KEY?'p4_key':'p4_blank',4.6,2.39),
 P([{i:'Did you know? In a freight train, the coupler right behind the locomotive pulls hardest, because it drags every car behind it.'}],{size:19,after:60}),
 new Table({width:{size:NOTE-240,type:WidthType.DXA},columnWidths:[NOTE-240],rows:[new TableRow({cantSplit:true,children:[new TableCell({width:{size:NOTE-240,type:WidthType.DXA},borders,margins:{top:60,bottom:60,left:100,right:100},children:[
  P([{bold:'Assess your prediction'}],{after:40}),
  P(['My prediction was   ☐ right   ☐ wrong.   The rope pulled ',{b:'6.0',w:6},' N.'],{after:40}),
  P(['That is   ☐ more than   ☐ less than   10 N, because the rope only has to speed up the ',{b:'back',w:8},' cart.'],{after:20})]})]})]}),
 head('You do'),P(['Back cart 1.5 kg, front cart 2.5 kg, a = 3.0 m/s². Find T from the back cart.'],{size:19,after:20}),...ans('T = 1.5 × 3.0 = 4.5 N',2),
 P(['Now use the front cart to find the hand’s pull F:  F − 4.5 = 2.5 × 3.0.'],{size:19,after:20}),...ans('F = 7.5 + 4.5 = 12 N',2)]);
// PART 5
const p5=row([...cueHead('PART 5: A NEW PICTURE'),cueQ('Which object’s equation starts with W?'),...chk('Which object’s equation starts with W? A. the block  B. the hanging mass',[],'B'),...chk('Why is the hanging mass’s equation W − T and not T − W?',[],'Down is the way it speeds up, so W (down) is + and T (up) is −.')],[
 P(['A block sits on a frictionless table. A rope runs over a pulley to a hanging mass. The block moves toward the pulley and the hanging mass moves down.'],{after:40}),
 head('SKETCH'),img('setup2',2.7,1.47),
 head('SEPARATE'),new Paragraph({spacing:{after:60},children:[...['block','hang'].map(n=>new ImageRun({type:'png',data:fs.readFileSync(FIG+(KEY?`fbd_${n}_key`:(n==='block'?'fbd_block_blank':'fbd_hang_blank'))+'.png'),transformation:{width:168,height:141}}))]}),
 head('SUM'),img(KEY?'p5_key':'p5_blank',4.6,1.77)]);
const app=row([P([{bold:'APPLICATION'}],{size:20,after:40}),cueQ('Where do tied objects speed up together?')],[
 P(['A truck pulling a trailer.   A locomotive pulling train cars.   A tugboat pulling a barge.   A ski lift pulling chairs up the hill.']),
 P([{bold:'Choose: '},'Pick one or come up with one example. Sketch it as two boxes and a connection (it’s not always a rope). Mark [+] the way they speed up. Label the “front cart” and the “back cart.”'],{after:60}),drawbox(1300)]);
const ex2=(h)=>new Table({width:{size:W-240,type:WidthType.DXA},columnWidths:[(W-240)/2,(W-240)/2],rows:[
 new TableRow({cantSplit:true,children:['SKETCH','SEPARATE'].map(t=>new TableCell({width:{size:(W-240)/2,type:WidthType.DXA},borders,margins:{top:50,bottom:50,left:100,right:100},children:[P([{bold:t}],{after:20}),...(KEY&&t==='SKETCH'?[P([{key:'Back 2.0 kg, rope, front 4.0 kg, hand 10 N. + to the right.'}],{size:18})]:[]),...(KEY&&t==='SEPARATE'?[P([{key:'Back: W, N, T forward. Front: W, N, F forward, T backward.'}],{size:18})]:[]),new Paragraph({children:[]}),...gap(h)]}))}),
 new TableRow({cantSplit:true,children:['SUM','SOLVE'].map(t=>new TableCell({width:{size:(W-240)/2,type:WidthType.DXA},borders,margins:{top:50,bottom:50,left:100,right:100},children:[P([{bold:t}],{after:20}),...(KEY&&t==='SUM'?[P([{key:'Back: T = 2.0 a.   Front: F − T = 4.0 a.'}],{size:18})]:[]),...(KEY&&t==='SOLVE'?[P([{key:'T = 2.0 × 3.0 = 6.0 N.   F − 6.0 = 4.0 × 3.0, so F = 18 N.'}],{size:18})]:[]),...gap(h)]}))})]});
const exit=full([P([{bold:'EXIT CHECK'}],{after:60}),
 P(['1.  Name the three steps in order.   ',{key:'Sketch, Separate, Sum.'}],{after:60}),
 P(['2.  Two carts are tied by a rope on a frictionless floor. A hand pulls the 4.0 kg front cart. The 2.0 kg back cart follows. They speed up at 3.0 m/s² to the right. Find the rope’s pull T and the hand’s pull F.'],{after:50}),
 ex2(3),
 P([{bold:'Summary. '},'When one cart pulls another, how hard does the rope pull? Answer in two or three sentences. Use the words “free-body diagram” and “equation.”'],{before:100,after:30}),
 ...ans('Less than the hand, because the hand speeds up both carts and the rope only the back one. Draw a free-body diagram for each cart, then write an equation for each.',3)]);
const body=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE],rows:[warm,start,method,p1,p2,p3,p4,p5,app,exit,...(KEY?[]:[full([P(['✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  second copy  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'],{size:14,after:0})]),exit])]});
const doc=new Document({styles:{default:{document:{run:{font:F,size:22}}}},sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:720,bottom:720,left:720,right:720}}},
 children:[...(KEY?[P([{bold:'KEY'}],{size:24})]:[]),hdr,new Paragraph({children:[],spacing:{after:80}}),body]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(KEY?'final-key.docx':'final-notes.docx',b));
