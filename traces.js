// Teaching diagrams, separate from the editable Python runner.
function traceChart(k) {
 const receipt=k==='D099'
 const desc=receipt?'Read quantity, price and payment. Compute total. If payment covers the total, display change. Otherwise display the shortfall. Both paths end.':'Set the current value to start. If still inside the range, collect it, add the step and return to the test. Otherwise exit with the list.'
 const label=(x,y,t,ink='#102f50')=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="15" font-weight="600" fill="${ink}">${h(t)}</text>`
 const arrow=(name,d)=>`<path data-edge="${name}" d="${d}" marker-end="url(#traceArrow)" fill="none" stroke="#37678b" stroke-width="2"/>`
 const terminal=(x,y,t)=>`<rect x="${x-44}" y="${y-16}" width="88" height="32" rx="16" fill="#103764"/>${label(x,y+1,t,'white')}`
 const process=(x,y,w,t)=>`<rect x="${x-w/2}" y="${y-18}" width="${w}" height="36" fill="#e1efff" stroke="#3172b8"/>${label(x,y+1,t)}`
 const io=(x,y,w,t)=>`<path d="M${x-w/2+11} ${y-19}h${w-11}l-11 38h-${w-11}Z" fill="#def4ef" stroke="#0f7874"/>${label(x,y+1,t)}`
 const decision=(x,y,w,t)=>`<polygon data-symbol="decision" points="${x},${y-40} ${x+w},${y} ${x},${y+40} ${x-w},${y}" stroke="#a96505" fill="#fff1cf" stroke-width="1.7"/>${label(x,y+1,t,'#6f4000')}`
 const pieces=receipt?
 [terminal(200,22,'Start'),arrow('read','M200 38V55'),io(200,76,294,'Read quantity, price and paid'),
 arrow('total','M200 95V112'),process(200,132,212,'total = quantity × price'),
 arrow('test','M200 150V169'),decision(200,211,104,'paid ≥ total?'),
 arrow('yes','M96 211H82V287'),arrow('no','M304 211H318V287'),
 label(56,254,'Yes','#08614d'),label(341,254,'No','#994018'),
 io(82,309,158,'paid − total'),io(318,309,158,'total − paid'),
 label(127,269,'Change'),label(265,269,'Shortfall'),
 arrow('change-end','M82 328V356H153'),arrow('short-end','M318 328V356H247'),terminal(200,356,'End')]:
 [terminal(151,22,'Start'),arrow('initialise','M151 38V55'),process(151,75,206,'x = start, list = [ ]'),
 arrow('test','M151 93V115'),decision(151,158,105,'In range?'),
 arrow('no','M256 158H326V211'),label(293,144,'No','#994018'),
 io(326,232,137,'Return list'),arrow('exit','M326 251V281'),terminal(326,300,'End'),
 arrow('yes','M151 198V227'),label(126,212,'Yes','#08614d'),process(151,247,176,'Collect x'),
 arrow('next','M151 265V292'),process(151,312,176,'x = x + step'),
 arrow('return','M63 312H15V158H43'),label(88,344,'Test again','#1458ba')]
 return `<figure class="traceChart"><figcaption>${receipt?'Receipt · one order':'How list(range(…)) collects values'}</figcaption><svg role="img" viewBox="0 0 400 382" aria-label="${h(desc)}"><defs><marker id="traceArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#37678b"/></marker></defs>${pieces.join('')}</svg><p>${receipt?'The diamond selects one path. Both paths finish at End.':'Test x < stop for a positive step or x > stop for a negative step. Stop is excluded.'.replace('<','&lt;')}</p></figure>`
}
function receiptTrace(qty,price,paid){
 if(![qty,price,paid].every(v=>/^\d{1,4}$/.test(String(v))))throw Error('Use whole numbers from 0 to 9999.')
 const total=+qty*+price,difference=+paid-total
 return {total,yes:difference>=0,out:qty+' '+total+' '+(difference>=0?'change ':'short ')+Math.abs(difference)}
}
function rangeRows(start,stop,step){
 if(![start,stop,step].every(v=>/^-?\d{1,4}$/.test(String(v))))throw Error('Use small whole numbers.')
 let x=+start,b=+stop,d=+step,items=[],rows=[]
 if(!d)throw Error('Step cannot be zero. Choose a positive or negative step.')
 for(let i=0;i<=40;i++){
 const yes=d>0?x<b:x>b,test=x+(d>0?' < ':' > ')+b
 rows.push([test,yes?'Yes · collect '+x+' → test '+(x+d):'No · exit'])
 if(!yes)return {rows,out:'['+items.join(', ')+']'}
 items.push(x);x+=d
 }
 throw Error('Use a shorter range for this 40-value trace.')
}
