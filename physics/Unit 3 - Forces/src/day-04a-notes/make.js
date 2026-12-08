const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,ImageRun,AlignmentType,ShadingType,VerticalAlign,LevelFormat}=require('docx');
const KEY=process.argv[2]==='key';
const F="Calibri";
const W=10800, CUE=2700, NOTE=W-CUE;
const line={style:BorderStyle.SINGLE,size:6,color:"000000"};
const borders={top:line,bottom:line,left:line,right:line};
// rich text: string parts; {b:'ans', w:n} blank; {i:'x'} italic; {sub:'1'}; {sup:'+'}; {bold:'x'}
function runs(parts,size=22){const out=[];for(const p of [].concat(parts)){
 if(typeof p==='string')out.push(new TextRun({text:p,font:F,size}));
 else if(p.b!==undefined){ if(KEY) out.push(new TextRun({text:' '+p.b+' ',font:F,size,bold:true,color:"C00000",underline:{}}));
   else out.push(new TextRun({text:'_'.repeat(p.w||Math.max(8,Math.round(p.b.length*1.6))),font:F,size}));}
 else if(p.bold)out.push(new TextRun({text:p.bold,font:F,size,bold:true}));
 else if(p.i)out.push(new TextRun({text:p.i,font:F,size,italics:true}));
 else if(p.sub)out.push(new TextRun({text:p.sub,font:F,size,subScript:true}));
 else if(p.sup)out.push(new TextRun({text:p.sup,font:F,size,superScript:true}));
 else if(p.key)out.push(new TextRun({text:KEY?p.key:'',font:F,size,italics:true,color:"C00000"}));
 } return out;}
const P=(parts,o={})=>new Paragraph({children:runs(parts,o.size),spacing:{after:o.after??80,before:o.before??0},alignment:o.align,numbering:o.bullet?{reference:"b",level:0}:o.num?{reference:o.num,level:0}:undefined,keepNext:o.keepNext});
const H=(t)=>new Paragraph({children:[new TextRun({text:t,font:F,size:24,bold:true})],spacing:{after:80}});
const gap=(n=1)=>Array.from({length:n},()=>new Paragraph({children:[new TextRun({text:'',font:F})],spacing:{after:90}}));
const img=(f,w,h)=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:80},children:[new ImageRun({type:'png',data:fs.readFileSync(f),transformation:{width:w,height:h}})]});
const cell=(children,w,o={})=>new TableCell({children,width:{size:w,type:WidthType.DXA},borders,margins:{top:80,bottom:80,left:120,right:120},shading:o.shade?{type:ShadingType.CLEAR,fill:o.shade,color:"auto"}:undefined,columnSpan:o.span,verticalAlign:o.va});
// cue: question or term with dash, space to write
const cueQ=(t)=>P([{bold:t}],{after:120});
const cueT=(t,def,lines=2)=>[P([{bold:t+' –'}],{after:40}), ...(KEY?[P([{key:def}],{after:160,size:20})]:gap(lines))];
const row=(cue,notes)=>new TableRow({cantSplit:true,children:[cell(cue,CUE),cell(notes,NOTE)]});
const band=(t)=>new TableRow({cantSplit:true,children:[cell([new Paragraph({children:[new TextRun({text:t,font:F,size:24,bold:true})]})],W,{span:2,shade:"D9D9D9"})]});
const full=(children)=>new TableRow({cantSplit:true,children:[cell(children,W,{span:2})]});
// a one-row-per-line strip table: rows of cells; a cell is a string (printed), {b:'ans',w:n} (blank / red in key)
function strip(rows,labelW,boldFirstCol=true){
 const n=rows[0].length-1, cw=Math.floor((NOTE-240-labelW)/n);
 const widths=[labelW,...Array(n).fill(cw)];
 return new Table({width:{size:labelW+cw*n,type:WidthType.DXA},columnWidths:widths,rows:rows.map((r,ri)=>new TableRow({cantSplit:true,children:r.map((c,ci)=>new TableCell({width:{size:widths[ci],type:WidthType.DXA},borders,margins:{left:60,right:60,top:40,bottom:40},shading:ri===0?{type:ShadingType.CLEAR,fill:"F2F2F2",color:"auto"}:undefined,children:[new Paragraph({alignment:ci===0?AlignmentType.LEFT:AlignmentType.CENTER,children:runs(ci===0&&boldFirstCol?[{bold:c}]:[].concat(c))})]}))}))});
}

// a check question at the foot of a part: thin rule above, numbered, small answer space
let QN=0;
const chk=(q,ans,lines=1)=>{QN++;return [new Paragraph({border:{top:{style:BorderStyle.SINGLE,size:4,color:"999999",space:4}},spacing:{before:120,after:40},children:runs([{bold:QN+'. '},q])}),...(KEY?[P([{key:ans}],{size:20})]:gap(lines))];};

const eq=(parts)=>P(parts,{before:40,after:80});
const ans=(t,lines=1)=>KEY?[P([{key:t}],{size:20,after:80})]:gap(lines);
const label=(t)=>P([{bold:t}],{before:100,after:40});
const drawbox=(h)=>new Table({width:{size:NOTE-240,type:WidthType.DXA},columnWidths:[NOTE-240],rows:[new TableRow({height:{value:h,rule:'atLeast'},children:[new TableCell({width:{size:NOTE-240,type:WidthType.DXA},borders:{top:{style:BorderStyle.DASHED,size:6,color:"777777"},bottom:{style:BorderStyle.DASHED,size:6,color:"777777"},left:{style:BorderStyle.DASHED,size:6,color:"777777"},right:{style:BorderStyle.DASHED,size:6,color:"777777"}},children:[new Paragraph({children:[]})]})]})]});
const header=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE-2700,2700],rows:[
 new TableRow({children:[cell([P([{bold:'Cornell Notes'}]),P(['Physics'],{size:20})],CUE,{shade:"D9D9D9"}),cell([P([{bold:'Topic: '},'Connected Objects, Part A']),P([{bold:'Unit 3: '},'Forces'],{size:20})],NOTE-2700),cell([P([{bold:'Name:'}]),P([{bold:'Date:'}])],2700)]}),
 new TableRow({children:[cell([P([{bold:'Essential question:'},' How do we draw two objects tied together so that we can write the 2nd law for each one?'],{size:24})],W,{span:3})]}),
 new TableRow({children:[cell([P([{bold:'Today I can: '},'(1) draw a free-body diagram for each object in a tied pair, (2) write ΣF = ma for each object, (3) use one of those equations to find the pull of the rope.'],{size:22,after:40}),P([{bold:'Memorize: SKETCH, SEPARATE, SUM.'}],{size:24,after:20})],W,{span:3,shade:"FFF2CC"})]})]});
const rowsMain=[
 row([P([{bold:'START'}],{size:20,after:40}),cueQ('Predict first')],[
  P(['You pull the front cart with 10 N. The rope pulls the back cart. Circle one.']),
  P([{bold:'The rope pulls the back cart with   more than   /   less than   /   the same as   10 N.'}],{before:40,after:60}),
  P(['Why do you think so?'],{after:40}),...ans('Less than 10 N. The 10 N has to speed up both carts, so the rope only needs to speed up the back one. (The check at the end gives 6.0 N.)',2)]),
 row([P([{bold:'THE METHOD'}],{size:20,after:40}),cueQ('Three steps for every tied pair')],[
  P([{bold:'S'},'KETCH. Draw the setup, show the ',{b:'rope'},', and mark the direction the objects ',{b:'speed up'},'. Call that direction +.'],{after:100}),
  P([{bold:'S'},'EPARATE. Draw ',{b:'one'},' box for each object. Put in only the forces acting ',{b:'on that object'},'.'],{after:100}),
  P([{bold:'S'},'UM. For each object write ',{b:'ΣF = ma'},'. Forces with the motion are ',{b:'+'},'. Forces against the motion are ',{b:'−'},'.'],{after:60})]),
 row([P([{bold:'PART 1: ONE OBJECT'}],{size:20,after:40}),cueQ('What does the 2nd law say?'),...cueT('Net force','the total of all the forces on one object, with direction',1)],[
  P(['Newton’s 2nd law: the ',{b:'net force'},' on an object equals its ',{b:'mass'},' times its ',{b:'acceleration'},'.']),
  eq([{bold:'ΣF = ma'},'. The net force and the acceleration point the ',{b:'same'},' way.']),
  label('Example'),P(['A 2.0 kg cart has a net force of 6.0 N. ',{i:'a'},' = 6.0 ÷ 2.0 = ',{b:'3.0 m/s²'},'.']),
  label('Your turn'),P(['A 1.5 kg cart has a net force of 6.0 N. Find ',{i:'a'},'.'],{after:40}),...ans('a = 6.0 ÷ 1.5 = 4.0 m/s².',1),
  P(['A cart speeds up at 3.0 m/s² under a net force of 12 N. Find its mass.'],{after:40}),...ans('m = 12 ÷ 3.0 = 4.0 kg.',1)]),
 row([P([{bold:'PART 2: SKETCH'}],{size:20,after:40}),cueQ('Which way is +?')],[
  P(['A hand pulls the front cart. The rope pulls the back cart along.']),
  img('setup.png',330,93),
  P(['The carts speed up to the ',{b:'right'},'. Draw an arrow under the picture pointing that way and write + beside it.'],{before:40,after:40}),
  ...ans('Arrow to the right, labeled +.',1)]),
 row([P([{bold:'PART 3: SEPARATE'}],{size:20,after:40}),cueQ('What goes in each box?'),...cueT('Free-body diagram','a picture of one object alone with an arrow for every force on it',2)],[
  P(['Each box holds one cart. A force goes in a box only if it acts ',{b:'on that cart'},'. Every cart has its weight ',{i:'W'},' pointing down and the normal force ',{i:'N'},' pointing up.']),
  label('Example: the back cart'),P(['Three arrows: ',{i:'W'},' down, ',{i:'N'},' up, and the rope pulling it forward with ',{i:'T'},'.']),
  label('Your turn: the front cart'),P(['Draw its ',{i:'W'},', ',{i:'N'},', the hand’s 10 N forward, and the rope pulling it ',{b:'backward'},' with ',{i:'T'},'. Then draw the back cart’s arrows.'],{after:60}),
  img(KEY?'fbd.png':'fbd_blank.png',330,136),
  P(['The two arrows marked ',{i:'T'},' point opposite ways. Which of Newton’s laws says they are equal?'],{before:40,after:40}),
  ...ans('The 3rd law: the rope pulls each cart with the same size force, in opposite directions.',1)]),
 row([P([{bold:'PART 4: SUM'}],{size:20,after:40}),cueQ('How do I write the equation for each cart?')],[
  P(['Up and down cancel on the table, so only the ',{b:'sideways'},' forces are left. Forward is +.']),
  label('Example: the back cart (3.0 kg)'),eq([{b:'T',w:4},' = 3.0 ',{i:'a'}]),
  P(['Only ',{i:'T'},' acts sideways on it, and it points forward.'],{size:20,after:60}),
  label('Your turn: the front cart (2.0 kg)'),P(['Forward forces are +, backward forces are −. Fill in:'],{after:40}),
  eq([{b:'10',w:4},' − ',{b:'T',w:4},' = ',{b:'2.0',w:4},' ',{i:'a'}]),
  P(['Next we solve these two equations together.'],{size:20,before:40})]),
 row([P([{bold:'PART 5: USE ONE EQUATION'}],{size:20,after:40}),cueQ('How hard does the rope pull?')],[
  P(['Suppose we are told the carts speed up at ',{i:'a'},' = 2.0 m/s². Use the ',{b:'back'},' cart’s equation.']),
  label('Example'),eq([{i:'T'},' = 3.0 × 2.0 = ',{b:'6.0 N'}]),
  label('Finish it'),P(['Check with the front cart: 10 − 6.0 = ',{b:'4.0'},' N, and 2.0 × 2.0 = ',{b:'4.0'},' N. They match, so ',{i:'T'},' is right.'],{after:60}),
  P(['Look back at your prediction. Was the rope’s pull more than 10 N, less, or the same? Why?'],{after:40}),...ans('Less: 6.0 N. The rope only has to speed up the back cart.',1),
  label('Your turn'),P(['Back cart 1.5 kg, front cart 2.5 kg, ',{i:'a'},' = 3.0 m/s². Find ',{i:'T'},' from the back cart.'],{after:40}),...ans('T = 1.5 × 3.0 = 4.5 N.',1),
  P(['Now use the front cart to find the hand’s pull ',{i:'F'},': ',{i:'F'},' − 4.5 = 2.5 × 3.0.'],{after:40}),...ans('F = 7.5 + 4.5 = 12 N.',1)]),
 row([P([{bold:'PART 6: A NEW PICTURE'}],{size:20,after:40}),cueQ('Same three steps, hanging mass')],[
  P(['A block sits on a frictionless table. A rope runs over a pulley to a hanging mass. The block moves toward the pulley and the hanging mass moves ',{b:'down'},'.']),
  img('setup2.png',230,128),
  label('SEPARATE'),P(['Draw each object alone. The hanging mass has only two forces.'],{after:40}),
  img(KEY?'fbd2.png':'fbd2_blank.png',330,136),
  label('SUM'),P(['Block: ',{b:'T',w:4},' = ',{i:'m'},{sub:'block'},' ',{i:'a'},'.   Hanging mass, down is +: ',{b:'W',w:4},' − ',{b:'T',w:4},' = ',{i:'m'},{sub:'hang'},' ',{i:'a'},'.'],{after:60}),
  P(['Why is the hanging mass’s equation ',{i:'W'},' − ',{i:'T'},' and not ',{i:'T'},' − ',{i:'W'},'?'],{after:40}),...ans('Down is the way it speeds up, so W (down) is + and T (up) is −.',1)]),
 row([P([{bold:'EXIT CHECK'}],{size:20,after:40}),cueQ('Show what you know')],[
  P(['Name the three steps in order.'],{num:'n1'}),...ans('Sketch, Separate, Sum.',1),
  P(['A rope pulls a 4.5 kg sled. The sled speeds up at 2.0 m/s². Write ΣF = ma and find the rope’s pull.'],{num:'n1'}),...ans('T = 4.5 × 2.0 = 9.0 N.',1),
  P(['A 6.0 kg cart on a frictionless table is pulled by a rope with a pull ',{i:'T'},'. Draw the cart’s free-body diagram.'],{num:'n1'}),
  ...(KEY?[P([{key:'Four arrows: W down, N up (equal), T forward.'}],{size:20})]:[drawbox(1500)]),
  P([{bold:'Summary. '},'Answer the essential question in two or three sentences. Use the words “free-body diagram” and “equation.”'],{before:120,after:40}),
  ...ans('Draw one free-body diagram for each object, with only the forces on that object. Then write ΣF = ma for each one, with the direction of motion as +.',2)]),
];

const body=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE],rows:rowsMain});
const num=(r,fmt,text)=>({reference:r,levels:[{level:0,format:fmt,text,alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:280}}}}]});
const doc=new Document({numbering:{config:[{reference:"b",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:240}}}}]},
 num("n1",LevelFormat.LOWER_LETTER,"%1."),num("s1",LevelFormat.DECIMAL,"Step %1.")]},
 styles:{default:{document:{run:{font:F,size:22}}}},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:720,bottom:720,left:720,right:720}}},
 children:[...(KEY?[P([{bold:'KEY'}],{size:24})]:[]),header,new Paragraph({children:[],spacing:{after:80}}),body]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(KEY?'day-04a-systems-picture-notes-key.docx':'day-04a-systems-picture-notes.docx',b));

