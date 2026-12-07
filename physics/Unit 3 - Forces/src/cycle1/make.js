const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,ImageRun,AlignmentType,ShadingType,VerticalAlign}=require('docx');
const MODE=process.argv[2]||"p1";
const F="Calibri", W=10800;
const line={style:BorderStyle.SINGLE,size:6,color:"000000"}, thin={style:BorderStyle.SINGLE,size:4,color:"999999"}, none={style:BorderStyle.NONE,size:0,color:"FFFFFF"};
const borders={top:line,bottom:line,left:line,right:line};
const RED="C00000";
// parts: strings, {b:'bold'}, {i:'italic'}, {r:'red'}, {sub:'x'}
function runs(parts,size=22){return [].concat(parts).map(p=>typeof p==='string'?new TextRun({text:p,font:F,size}):p.b!==undefined?new TextRun({text:p.b,font:F,size,bold:true}):p.i!==undefined?new TextRun({text:p.i,font:F,size,italics:true}):p.r!==undefined?new TextRun({text:p.r,font:F,size,color:RED}):new TextRun({text:p.sub,font:F,size,subScript:true}));}
const P=(parts,o={})=>new Paragraph({children:runs(parts,o.size),spacing:{after:o.after??80,before:o.before??0},indent:o.indent?{left:o.indent}:undefined,keepNext:o.keepNext,alignment:o.align});
const H=(t)=>new Paragraph({children:[new TextRun({text:t,font:F,size:26,bold:true})],spacing:{before:140,after:80},border:{bottom:{style:BorderStyle.SINGLE,size:8,color:"000000",space:2}},keepNext:true});
const ln=(n=1,after=170)=>Array.from({length:n},()=>new Paragraph({children:[new TextRun({text:'',font:F,size:22})],spacing:{before:140,after:after-100>0?after-100:0},border:{bottom:{style:BorderStyle.SINGLE,size:4,color:"777777",space:1}}}));
const gap=(h=100)=>new Paragraph({children:[],spacing:{after:h}});
const img=(f,w,h,al)=>new Paragraph({alignment:al||AlignmentType.LEFT,spacing:{after:60,before:40},children:[new ImageRun({type:'png',data:fs.readFileSync(f),transformation:{width:w,height:h}})]});
const cell=(children,w,o={})=>new TableCell({children,width:{size:w,type:WidthType.DXA},borders:o.borders||borders,margins:{top:60,bottom:60,left:100,right:100},shading:o.shade?{type:ShadingType.CLEAR,fill:o.shade,color:"auto"}:undefined,columnSpan:o.span,verticalAlign:o.va||VerticalAlign.CENTER});
function grid(rows,widths,o={}){return new Table({width:{size:widths.reduce((a,b)=>a+b,0),type:WidthType.DXA},columnWidths:widths,rows:rows.map((r,ri)=>new TableRow({cantSplit:true,height:o.rowH&&ri>0?{value:o.rowH,rule:"atLeast"}:undefined,children:r.map((c,ci)=>cell([P(c,{after:0,align:ri===0||o.center?AlignmentType.CENTER:AlignmentType.LEFT})],widths[ci],{shade:ri===0?"F2F2F2":undefined}))}))});}
const head=(title)=>[new Paragraph({children:[new TextRun({text:title,font:F,size:32,bold:true})],spacing:{after:40}}),new Paragraph({children:[new TextRun({text:'Name: ______________________________      Date: ______________',font:F,size:22})],spacing:{after:80}})];
const item=(n,parts,o={})=>P([{b:n+'.  '},...[].concat(parts)],{after:o.after??60,before:o.before??100,keepNext:true});
const page=(children,margin=720)=>({properties:{page:{size:{width:12240,height:15840},margin:{top:margin,bottom:margin,left:margin,right:margin}}},children});
const save=(sections,name)=>Packer.toBuffer(new Document({styles:{default:{document:{run:{font:F,size:22}}}},sections})).then(b=>fs.writeFileSync(name,b));
const NOWS={
 2:[ 'A book slides across a table. Is the friction on it static or kinetic?',
     'A box at rest is pushed with 12 N and does not move. How big is the friction on it?',
     'A 5.0 kg object has a net force of 20 N on it. Find its acceleration.',
     'Find the weight of a 3.0 kg bag.',
     'A book rests on a table. Name the third-law partner of the table’s upward push on the book.'],
 3:[ 'A 6.0 kg crate slides on a floor with μk = 0.35. How big is the friction?',
     'The same crate has μs = 0.50. It is pushed with 25 N and does not move. How big is the friction?',
     'A crate is pushed to the right and slides to the right. Which way does friction on it point?',
     'A 10 N force points 30° above the horizontal. Find its horizontal and vertical parts.',
     'A 2.0 kg object has a net force of 7.0 N on it. Find its acceleration.'],
 4:[ 'A block slides down a frictionless 18° ramp. Find its acceleration.',
     'On a ramp, which part of the weight presses into the ramp: mg sin θ or mg cos θ?',
     'A 7.0 kg box slides on a floor with μk = 0.40. How big is the friction?',
     'A box is pushed with 30 N and does not move. How big is the friction?',
     'Find the weight of a 2.5 kg book.']};
/* ---------------- do-nows: three strips on one page ---------------- */
function nows(){
 const strip=(d,items)=>{const c=[P([{b:'Do-now'},'      Name: ________________________'],{after:60}),...items.flatMap((t,i)=>[P([{b:(i+1)+'.  '},t],{after:20,before:50}),...ln(1,130)])];return c;};
 const kids=[2,3,4].map(d=>strip(d,NOWS[d]));
 const t=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[W],rows:kids.map(k=>new TableRow({cantSplit:true,children:[cell(k,W,{borders:{top:thin,bottom:thin,left:thin,right:thin},va:VerticalAlign.TOP})]}))});
 return save([page([t],400)],'cycle1-do-nows.docx');
}
/* ---------------- practice 1: friction ---------------- */
function p1(){
 const c=[...head('Practice 1: Friction'),
 H('Concepts'),
 item(1,'A student pushes an 11 kg crate harder and harder. The graph shows the friction on it. Use it to answer.'),
 img('fgraph.png',230,139),
 P(['(a)  The most static friction the floor can give:  __________      (b)  The kinetic friction once it slides:  __________'],{indent:360,after:60}),
 P(['(c)  μs = ____________            (d)  μk = ____________'],{indent:360,after:60}),
 item(2,'A brick lies on its big face and needs a push of 20 N to start sliding. It is turned onto its small face on the same floor. Does the push needed change? Explain.'),...ln(2,260),
 item(3,'A crate sits on a flatbed truck. The truck speeds up and the crate does not slide. Which way does friction on the crate point? What force makes the crate speed up?'),...ln(2,260),
 H('Practice'),
 item(4,'A 14 kg crate sits on a floor. μs = 0.55 and μk = 0.35.'),
 P(['(a)  Find the normal force and the largest static friction.'],{indent:360,after:0}),...ln(1,260),
 P(['(b)  It is pushed with 60 N. Does it move? How big is the friction?'],{indent:360,after:0}),...ln(1,260),
 P(['(c)  It is pushed with 95 N instead. Find the friction and the acceleration.'],{indent:360,after:0}),...ln(2,260),
 item(5,'A 22 kg trunk is dragged across a floor at a constant speed with a 54 N pull. Find the friction, then μk.'),...ln(2,260),
 H('Wet sand'),
 P(['Egyptian wall paintings show a worker pouring water on the sand in front of a sled that carries a statue. In 2014 physicists tested it: the right amount of water cuts the force needed to pull the sled by about half.'],{after:40,keepNext:true}),
 img('sled.png',300,102),
 P(['Suppose a statue and its sled have a mass of 2400 kg. On dry sand μk = 0.50. On damp sand μk = 0.30.'],{after:40}),
 item(6,'Find the pull needed to move the sled at constant speed on dry sand, and on damp sand.'),...ln(2,260),
 item(7,'Each worker pulls with 400 N. How many workers does the sled need on dry sand? On damp sand?'),...ln(2,260),
 item(8,'The water changed one number in f = μN and left the other alone. Which one changed? Which stayed?'),...ln(2,260),
 item(9,'A crate sits on a truck bed with μs = 0.60. What is the biggest acceleration the truck can have before the crate slips?'),...ln(3,260)];
 return save([page(c)],'cycle1-practice1-sheet.docx');
}
/* ---------------- practice 2: inclines ---------------- */
function p2(){
 const row=(l)=>[l,'',''];
 const tb=new Table({width:{size:7400,type:WidthType.DXA},columnWidths:[2000,1800,1800,1800],rows:[['','mg sin θ','mg cos θ','a'],['θ gets bigger','','',''],].map((r,ri)=>new TableRow({cantSplit:true,height:{value:ri?420:300,rule:"atLeast"},children:r.map((x,ci)=>cell([P(ri===0?[{b:x}]:x,{after:0,align:AlignmentType.CENTER})],[2000,1800,1800,1800][ci],{shade:ri===0||ci===0?"F2F2F2":undefined}))}))});
 const c=[...head('Practice 2: Inclines'),
 H('Concepts'),
 item(1,'A block slides down a frictionless ramp. As the ramp gets steeper, does each quantity get bigger, get smaller, or stay the same? Write bigger, smaller or same.'),
 tb,gap(40),
 P(['Also: as the ramp gets steeper, the normal force on the block  ____________'],{indent:360,after:60}),
 item(2,'A block is held at rest on the ramp by friction. Draw its forces and label each.'),
 img('ramp.png',190,120),
 item(3,'A student writes a = g cos θ for a block on a frictionless ramp. Put θ = 0° (a flat floor) and θ = 90° (a vertical wall) into it. What should a be in each case? Is the student right?'),...ln(3,260),
 H('Practice'),
 item(4,'A 7.0 kg block sits on a frictionless 38° ramp. Find the part of its weight along the ramp, the normal force and its acceleration.'),...ln(3,260),
 item(5,'A 6.5 kg block slides down a 42° ramp with μk = 0.30. Find the friction on it and its acceleration.'),...ln(3,260),
 item(6,'A crate stays at rest on a plank tilted at 24°. What is the smallest μs it could have?'),...ln(2,260),
 H('The wheelchair ramp'),
 P(['The rule for an accessible ramp: it may rise 1 unit for every 12 units along the ground, and no more.'],{after:40,keepNext:true}),
 img('ada.png',290,94),
 item(7,'Find the angle θ of the steepest ramp the rule allows.'),...ln(1,260),
 item(8,'A person and wheelchair have a mass of 110 kg. Find the part of their weight along the ramp. This is the push needed to keep them going up at a steady speed (rolling friction ignored).'),...ln(2,260),
 item(9,'A door sits 0.75 m above the ground. How long must the ramp be along the ground?'),...ln(1,260),
 item(10,'A builder makes the ramp twice as steep, a rise of 1 for every 6. Does the push needed double exactly? Find the new push and compare.'),...ln(3,260),
 item(11,'A crate starts to slide when a loading ramp reaches 27°. Find μs. Then, with μk = 0.40, find its acceleration once it is sliding at 27°.'),...ln(3,260)];
 return save([page(c)],'cycle1-practice2-sheet.docx');
}
/* ---------------- exit slips: page 1 practice 1, page 2 practice 2, four to a page ---------------- */
function slips(){
 const L=(t,after=170)=>P([t],{after:40,before:70});
 const s1=()=>[P([{b:'Exit check: friction'},'      Name: ________________________'],{after:100}),
  P(['A 16 kg crate sits on a floor. μs = 0.45 and μk = 0.30.'],{after:80}),
  P([{b:'1.  '},'It is pushed with 55 N. How big is the friction?'],{after:40}),...ln(1,170),
  P([{b:'2.  '},'It is pushed with 85 N instead. Find its acceleration.'],{after:40,before:80}),...ln(2,170),
  P([{b:'3.  '},'A different crate is pulled at a constant speed with 36 N. How big is the friction on it?'],{after:40,before:80}),...ln(1,170)];
 const s2=()=>[P([{b:'Exit check: inclines'},'      Name: ________________________'],{after:100}),
  P([{b:'1.  '},'A 3.5 kg block sits on a frictionless 33° ramp. Find the normal force and its acceleration.'],{after:40}),...ln(2,170),
  P([{b:'2.  '},'The ramp is made steeper. Does the normal force on the block get bigger, smaller or stay the same?'],{after:40,before:80}),...ln(1,170),
  P([{b:'3.  '},'A 4.5 kg block slides down a 26° ramp with μk = 0.25. Find its acceleration.'],{after:40,before:80}),...ln(2,170)];
 const cw=5400, mk=(f)=>cell(f(),cw,{borders:{top:thin,bottom:thin,left:thin,right:thin},va:VerticalAlign.TOP});
 const tbl=(f)=>new Table({width:{size:W,type:WidthType.DXA},columnWidths:[cw,cw],rows:[0,1].map(()=>new TableRow({cantSplit:true,height:{value:7100,rule:"atLeast"},children:[mk(f),mk(f)]}))});
 return save([page([tbl(s1)],500),page([tbl(s2)],500)],'cycle1-exit-slips.docx');
}
/* ---------------- the key ---------------- */
function key(){
 const a=(n,ans,err)=>[P([{b:n+'  '},{r:ans}],{after:20,before:60,keepNext:true}),...(err?[P([{i:'Likely error: '},err],{after:30,indent:360,size:20})]:[])];
 const T=(t)=>P([{b:t}],{size:24,before:120,keepNext:true});
 const c=[P([{b:'KEY'}],{size:28,after:20}),P([{b:'Cycle 1: friction and inclines'}],{size:30,after:100}),
 T('Do-now, Day 2 (practice 1)'),
 ...a('1–5','kinetic; 12 N; 4.0 m/s²; 29 N; the book’s downward push on the table.','Item 2: giving μsN as the friction; item 4: 3.0 kg (mass for weight).'),
 T('Do-now, Day 3 (inclines notes)'),
 ...a('1–5','20.6 N (0.35 × 58.8); 25 N (the limit is 29.4 N, so it holds and friction matches the push); left, against the sliding; 5.0 N up and 8.7 N across; 3.5 m/s².','Item 2: 29.4 N; item 4: sin and cos swapped.'),
 T('Do-now, Day 4 (practice 2)'),
 ...a('1–5','3.0 m/s² (9.8 sin 18°); mg cos θ; 27 N (0.40 × 68.6); 30 N; 25 N (2.5 × 9.8 = 24.5).','Item 1: 9.8 or 9.8 cos 18°; item 4: a bigger number from μsN.'),
 T('Practice 1: friction'),
 ...a('1.','(a) 65 N (the top of the climb). (b) 43 N (the flat part after the drop). (c) μs = 65 ÷ 107.8 = 0.60. (d) μk = 43 ÷ 107.8 = 0.40.','Using 65 N for both; dividing by 11 (mass) instead of 107.8 N.'),
 ...a('2.','No. f = μN and N = mg, so the area never appears; the brick weighs the same on either face.','“Small face, more pressure, more friction.”'),
 ...a('3.','Forward, the way the truck speeds up. Friction is the only horizontal force on the crate, so it is the force that speeds the crate up.','Backward, “friction always opposes motion.”'),
 ...a('4.','(a) N = 137.2 N; μsN = 75.5 N. (b) 60 N is less than 75.5 N: it holds, and friction = 60 N. (c) 95 N beats 75.5 N: it slides. fk = 0.35 × 137.2 = 48.0 N; a = (95 − 48.0) ÷ 14 = 3.4 m/s².','(b) 75.5 N or 48 N; (c) using μs, or 95 ÷ 14 = 6.8 m/s².'),
 ...a('5.','Constant speed means ΣF = 0, so friction = 54 N. N = 22 × 9.8 = 215.6 N; μk = 54 ÷ 215.6 = 0.25.','Treating the 54 N as the net force; μk = 54 ÷ 22.'),
 ...a('6.','mg = 23,520 N. Dry: 0.50 × 23,520 = 11,760 N. Damp: 0.30 × 23,520 = 7,056 N.','Using mass in place of weight (1,200 N).'),
 ...a('7.','Dry: 11,760 ÷ 400 = 29.4, so 30 workers. Damp: 7,056 ÷ 400 = 17.6, so 18 workers.','Rounding down to 29 or 17: the sled would not move.'),
 ...a('8.','μ changed (0.50 to 0.30). N stayed the same: the statue weighs the same.','Saying the water made the statue lighter.'),
 ...a('9.','The crate speeds up only because of static friction, at most μs mg. So a = μs g = 0.60 × 9.8 = 5.9 m/s².','Mass left in (and no answer in m/s²).'),
 T('Practice 2: inclines'),
 ...a('1.','mg sin θ: bigger. mg cos θ: smaller. a: bigger. The normal force: smaller.','“Normal force stays mg.”'),
 ...a('2.','Weight mg straight down; the normal force perpendicular to the ramp, away from it; static friction up the ramp, along the surface. The block is at rest, so friction up the ramp balances the part of the weight along it.','N straight up; friction down the ramp.'),
 ...a('3.','Flat floor (θ = 0°): a should be 0, but g cos 0° = 9.8. Vertical wall (90°): a should be g (free fall), but g cos 90° = 0. It is backwards: the correct rule is a = g sin θ.','Saying the student is right.'),
 ...a('4.','mg = 68.6 N. Along: 68.6 sin 38° = 42.2 N. N = 68.6 cos 38° = 54.1 N. a = 9.8 sin 38° = 6.0 m/s².','sin and cos swapped; N = mg.'),
 ...a('5.','mg = 63.7 N. N = 63.7 cos 42° = 47.3 N; fk = 0.30 × 47.3 = 14.2 N. a = 9.8(sin 42° − 0.30 cos 42°) = 9.8(0.669 − 0.223) = 4.4 m/s².','fk = μk mg (the floor’s N).'),
 ...a('6.','At the edge tan θ = μs, so μs = tan 24° = 0.45. It must be at least 0.45.','sin 24° = 0.41.'),
 ...a('7.','tan θ = 1 ÷ 12, θ = 4.8°.','Reading 1 ÷ 12 = 0.083 as degrees; using sin where the sides given are rise and run (tan).'),
 ...a('8.','mg = 1078 N. Along: 1078 sin 4.76° = 89.5 N, about 90 N.','Using mg cos θ (1074 N); using the whole weight.'),
 ...a('9.','12 × 0.75 = 9 m along the ground.','Using 0.75 ÷ 12.'),
 ...a('10.','1 in 6 gives θ = 9.46°, and mg sin θ = 1078 × 0.164 = 177 N. About double (89.5 × 2 = 179): not exactly, because sin θ is not exactly proportional to the angle, but it is close at small angles.','Saying exactly double, or that mass matters for the ratio.'),
 ...a('11.','tan 27° = 0.51, so μs = 0.51. Sliding: a = 9.8(sin 27° − 0.40 cos 27°) = 9.8(0.454 − 0.356) = 0.96 m/s².','Using the mass; μs = sin 27°.'),
 T('Exit slips: answers'),
 ...a('Friction 1.','55 N. μsN = 0.45 × 156.8 = 70.6 N; 55 N is less, so it holds and friction matches the push.','70.6 N or 47.0 N.'),
 ...a('Friction 2.','85 N beats 70.6 N: it slides. fk = 0.30 × 156.8 = 47.0 N. a = (85 − 47.0) ÷ 16 = 2.4 m/s².','85 ÷ 16 = 5.3 (no friction); using μs.'),
 ...a('Friction 3.','36 N. Constant speed: ΣF = 0.','Looking for μ first, or 0 N.'),
 ...a('Inclines 1.','N = 3.5 × 9.8 × cos 33° = 28.8 N. a = 9.8 sin 33° = 5.3 m/s².','N = 34.3 N; sin and cos swapped.'),
 ...a('Inclines 2.','Smaller (mg cos θ falls as θ rises).','Bigger, or the same as mg.'),
 ...a('Inclines 3.','a = 9.8(sin 26° − 0.25 cos 26°) = 9.8(0.438 − 0.225) = 2.1 m/s².','Leaving friction out (4.3 m/s²); fk = μk mg.'),
 T('The 4-of-5 decision'),
 P(['The cycle has no spare day, so the slips decide what the next day opens with. Sort the slips into all right and one or more missed.'],{after:40}),
 P([{b:'Friction slips (Day 2 → Day 3 notes). '},'4 of every 5 all right: start the inclines notes on time. Fewer: spend the first 8 minutes of Day 3 on the most-missed item (item 1: friction board frame 2; item 2: frame 4 and Friction Sandbox checkpoint 3; item 3: frame 4) and cut the notes day by the script’s “cut first” list.'],{indent:360,after:40}),
 P([{b:'Inclines slips (Day 4 → Day 5 quiz). '},'4 of every 5 all right: quiz as planned. Fewer: open Day 5 with a 10-minute reteach (item 1: inclines board frames 2 and 3; item 2: Ramp Sandbox, watch N as the angle rises; item 3: board frame 4), then give the quiz in the remaining 25 minutes; or move the quiz to the next day if the room needs it.'],{indent:360,after:40})];
 return save([page(c)],'cycle1-key.docx');
}
/* ---------------- the teacher run sheet: the whole cycle ---------------- */
function run(){
 const rows=[['Day','Do-now (first 5 min)','Main block','Exit'],
 ['1  Notes: friction','None yet (first day of the unit)','Day 1 notes and board (#lesson=friction), as built','Notes exit check'],
 ['2  Practice 1','Strip 2 on the do-nows sheet (2 on friction, 3 from earlier)','5:00–17:00 Friction Sandbox (physics/sandbox/friction-push.html): free play 4 min, then the friction graph and the climb, the top and the drop, then checkpoints 1 and 3. 17:00–43:00 Practice 1 sheet; wet sand at items 6 to 9. Finisher is item 9.','43:00–50:00 Friction exit slip, alone and silent'],
 ['3  Notes: inclines','Strip 3 (three friction items, two from earlier)','Day 2 notes and board (#lesson=inclines); the do-now takes 5 minutes, so use the script’s “cut first” list','Notes exit check'],
 ['4  Practice 2','Strip 4 (two inclines from yesterday, two friction from two days ago, one earlier)','5:00–17:00 Ramp and Pulley Sandbox (physics/sandbox/ramp-pulley.html), counterweight off: raise the ramp, watch the normal force fall and the acceleration rise; then μs 0.50 and find the angle where it slips. 17:00–43:00 Practice 2 sheet; the wheelchair ramp at items 7 to 10. Finisher is item 11.','43:00–50:00 Inclines exit slip'],
 ['5  Quiz','None: the quiz is the retrieval','0:00–25:00 cycle1-quiz.pdf, alone, calculators. The rest of the period: reteach the most-missed quiz items, or start the next topic.','The quiz']];
 const c=[P([{b:'Cycle 1: friction and inclines, run sheet'}],{size:30,after:60}),
 P(['Five days, no spare day: notes, practice, notes, practice, quiz. The do-now carries the spacing: every item is something the class saw one or two days ago, plus one or two from the unit before, so a skill comes back on days 2, 3 and 4 before the quiz on day 5.'],{after:100,size:20}),
 grid(rows,[1400,2400,4600,2400],{rowH:700}),
 P([{b:'Do-nows. '},'Hand out the strip as students walk in; five items, one minute each, no talking. At 4:30 give the answers aloud and have them mark in the margin. The sheet has three strips: cut them apart and keep Day 3 and Day 4 for later.'],{before:140,after:60}),
 P([{b:'Exit slips. '},'Four to a page, on paper, alone, silent. Sort the same afternoon: the key says what each pile decides for the next day.'],{after:60}),
 P([{b:'If a day runs short. '},'Never cut the exit slip. On Day 2 and Day 4 cut the sandbox to the graph or the slip angle, and drop the finisher.'],{after:60}),
 P([{b:'Values used. '},'The sled study is Bonn and colleagues, 2014 (Physical Review Letters): the right amount of water cuts the pull by about half. The 2400 kg load and the μk values of 0.50 and 0.30 are “suppose” numbers for practice. The 1-in-12 accessible-ramp rule is the maximum slope in US accessibility standards.'],{after:60})];
 return save([page(c)],'cycle1-run-sheet.docx');
}
({nows,p1,p2,slips,key,run})[MODE]();
