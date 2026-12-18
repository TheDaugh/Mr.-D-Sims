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
const cueHead=(t,chip)=>[P([{bold:t}],{size:20,after:30}),...(chip?[img('chip'+chip,1.4,0.33)]:[])];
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

const hdr=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE-2700,2700],rows:[
 new TableRow({children:[cell([P([{bold:'Cornell Notes'}]),P(['Chemistry'],{size:20})],CUE,{shade:"D9D9D9"}),cell([P([{bold:'Topic: '},'Physical and Chemical Change']),P([{bold:'Unit 5: '},'Chemical Reactions'],{size:20})],NOTE-2700),cell([P([{bold:'Name:'}]),P([{bold:'Date:'}])],2700)]}),
 new TableRow({children:[cell([P([{bold:'Essential question:'},' How can I tell if something new was made?'],{size:26})],W,{span:3})]}),
 new TableRow({children:[cell([P([{bold:'Learning targets'}],{size:20}),P(KEY?[{key:'1. Name the five signs of a chemical change.   2. Use a particle picture to tell same particles from new ones.   3. Decide if a change is physical or chemical.'}]:['1.'],{after:60}),...(KEY?[]:[P(['2.'],{after:60}),P(['3.'],{after:60})])],W,{span:3,shade:"FFF2CC"})]})]});
const warm=full([P([{bold:'WARM-UP'}],{after:60}),
 P(['1.  Ice turns into liquid water. What is this phase change called?'],{after:30}),...ans('Melting (solid to liquid).',2),
 P(['2.  In a gas, are the particles close together or far apart?'],{after:30}),...ans('Far apart.',2),
 P(['3.  How many atoms are in one H₂O molecule? Which ones?'],{after:30}),...ans('3 atoms: 2 H and 1 O.',2)]);
const start=row([P([{bold:'START'}],{size:20,after:40}),cueQ('Think, Pair, Share')],[
 P(['You tear one sheet of paper into tiny pieces. You burn a second sheet until only ash and smoke are left.']),
 P([{bold:'Which one is still paper?     the torn sheet   /   the burned sheet   /   both   /   neither'}],{before:40,after:60}),
 P([{bold:'Think: '},'Why do you think so?'],{after:40}),...ans('The torn sheet. The pieces are smaller, but they are still paper. The burned sheet became ash, smoke and gases.',2),
 P([{bold:'Pair: '},'What did your partner predict, and why?'],{after:40}),...gap(1),
 P([{bold:'Share: '},'What did the class decide?'],{after:40}),...gap(1)]);
const method=full([P([{bold:'THE METHOD'}],{after:60}),img('method',7.1,2.35,AlignmentType.CENTER)]);
// PART 1: LOOK
const p1=row([...cueHead('PART 1: LOOK',1),cueQ('What can I see when something new forms?'),
 term('Chemical change','new substances form. The atoms join up in a new way.'),
 term('Physical change','same substance. Only its size, shape or phase changes.'),
 term('Sign','something you can see or feel that tells you a new substance may have formed.'),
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
 ...chk('In a physical change, the molecules…',['A. break apart into atoms','B. stay the same, they just move'],'B'),
 ...chk('Count the atoms in the We do picture. Were any lost?',['A. yes   B. no'],'B: 2 Cu and 4 Cl before and after.')],[
 P(['Red = oxygen (O), white = hydrogen (H), brown = copper (Cu), green = chlorine (Cl).'],{after:40}),
 trio3([['I do','Ice melts.',[img('p2_ido',1.75,1.7),sameNew(false)]],
  ['We do','Copper(II) chloride breaks into copper and chlorine. Circle one new particle.',[img(KEY?'p2_wedo_key':'p2_wedo',1.75,1.7),sameNew(true)]],
  ['You do','Water boils. Draw the after box with the same number of molecules.',[img(KEY?'p2_you_key':'p2_you',1.75,1.7),sameNew(false)]]])]);
// PART 3: DECIDE
const tw=[2000,1800,1500,2560],th=(t,i)=>new TableCell({width:{size:tw[i],type:WidthType.DXA},borders,shading:{type:ShadingType.CLEAR,fill:"F2F2F2",color:"auto"},children:[P([{bold:t}],{size:19,after:0})]});
const tc=(t,i,k)=>new TableCell({width:{size:tw[i],type:WidthType.DXA},borders,margins:{top:40,bottom:40,left:80,right:80},children:[P(i===0?[t]:[{key:k}],{size:19,after:0})]});
const decide=[['I do: Water boils','gas (bubbles)','no','physical'],['We do: Sugar dissolves in tea','none, it seems to vanish','no','physical'],['You do: Toast burns black','color','yes','chemical'],['You do: An egg cooks','color (clear to white)','yes','chemical'],['You do: A light bulb glows','light','no','physical']];
const dtab=new Table({width:{size:tw.reduce((a,b)=>a+b),type:WidthType.DXA},columnWidths:tw,rows:[new TableRow({children:['Change','Sign I see','New substance?','Physical or chemical'].map(th)}),...decide.map(r=>new TableRow({height:{value:420,rule:'atLeast'},children:r.map((t,i)=>tc(t,i,t))}))]});
const p3=row([...cueHead('PART 3: DECIDE',3),cueQ('Is a sign enough?'),
 term('Clue, not proof','a sign tells you to look closer. Boiling water bubbles, but it is still water.'),
 term('Reversible','easy to undo. Physical changes usually are; chemical changes usually are not.'),
 ...chk('Bubbles form in a pot of water on the stove. Is that proof of a chemical change? No, because…',[],'No: boiling makes bubbles of steam, and steam is still water.')],[
 P(['Ask the DECIDE question every time: was a ',{bold:'new substance'},' made?'],{after:40}),dtab,
 new Paragraph({children:[],spacing:{after:60}}),
 new Table({width:{size:NOTE-240,type:WidthType.DXA},columnWidths:[NOTE-240],rows:[new TableRow({cantSplit:true,children:[new TableCell({width:{size:NOTE-240,type:WidthType.DXA},borders,margins:{top:60,bottom:60,left:100,right:100},children:[
  P([{bold:'Assess your prediction'}],{after:40}),
  P(['My prediction was   ☐ right   ☐ wrong.   The torn pieces are still ',{b:'paper',w:8},', so tearing is a ',{b:'physical',w:9},' change.'],{after:40}),
  P(['Burning made new substances like ',{b:'ash and smoke',w:12},', so burning is a ',{b:'chemical',w:9},' change.'],{after:20})]})]})]})]);
const app=row([P([{bold:'APPLICATION'}],{size:20,after:40}),cueQ('Where do I see changes at home?')],[
 P(['Toast in a toaster.   Butter melting in a pan.   A cake baking.   Bleach spots on a shirt.   Ice in a drink.   A rusty bike chain.']),
 P([{bold:'Choose: '},'Pick one or come up with your own.'],{after:40}),
 P(['My change: ',{b:'a cake baking',w:20},'     Sign I see: ',{b:'gas (it rises), color',w:18}],{after:40}),
 P(['New substance?   ',{box:'yes',on:true},{box:'no'},'     So it is a   ',{box:'physical'},{box:'chemical',on:true},' change.'],{after:20})]);
const ex3=new Table({width:{size:W-240,type:WidthType.DXA},columnWidths:[2400,2400,2400,3360],rows:[new TableRow({cantSplit:true,children:[
 new TableCell({width:{size:2400,type:WidthType.DXA},borders:nob,children:[img('exit_pic',1.6,1.55)]}),
 ...[['1 LOOK','Sign: gas (it fizzes).'],['2 ZOOM IN','New particles: H₂O and O₂ were not there before.'],['3 DECIDE','New substance, so chemical.']].map(([t,k],i)=>new TableCell({width:{size:i===2?3360:2400,type:WidthType.DXA},borders,margins:{top:50,bottom:50,left:100,right:100},children:[P([{bold:t}],{after:20}),...(KEY?[P([{key:k}],{size:18})]:gap(3))]}))]})]});
const exit=full([P([{bold:'EXIT CHECK'}],{after:60}),
 P(['1.  Name the five signs.   ',{key:'Gas, color change, solid forms, temperature change, light.'}],{after:KEY?60:240}),
 P(['2.  Hydrogen peroxide on a cut fizzes. The picture shows its particles before and after. Fill in each step.'],{after:50}),ex3,
 P([{bold:'Summary. '},'How can I tell if something new was made? Answer in two or three sentences. Use the words “sign” and “new substance.”'],{before:100,after:30}),
 ...ans('Look for a sign: gas, color change, a solid, a temperature change or light. A sign is only a clue, so ask if a new substance formed. If it did, the change is chemical; if the particles are the same, it is physical.',3)]);
const rows=[warm,start,method,p1,p2,p3,app,exit];
if(process.env.TWO_EXITS&&!KEY)rows.push(full([P(['✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  second copy  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'],{size:14,after:0})]),exit);
const body=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[CUE,NOTE],rows});
const doc=new Document({styles:{default:{document:{run:{font:F,size:22}}}},sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:720,bottom:720,left:720,right:720}}},
 children:[...(KEY?[P([{bold:'KEY'}],{size:24})]:[]),hdr,new Paragraph({children:[],spacing:{after:80}}),body]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(path.join(OUT,KEY?'day-01-change-notes-key.docx':'day-01-change-notes.docx'),b));
