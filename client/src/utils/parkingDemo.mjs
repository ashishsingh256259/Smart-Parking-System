// Isolated educational simulator; never writes to the shared parking API.
export function makeDemoSlots(){
 const slots=[];let id=1;
 for(const x of [0,2,4])for(let y=0;y<5;y++){
  slots.push({slotId:'A'+id,x,y,type:id<=2?'disabled':id<=5?'ev':'regular',status:id%7===0?'reserved':id%3===0?'occupied':'available',predictionPercentage:60+(id*13)%41});id++;
 }
 return slots;
}
export function toggleDemoSlot(slots,id){
 return slots.map(s=>s.slotId===id&&s.status!=='reserved'?{...s,status:s.status==='available'?'occupied':'available'}:s);
}
export function summarizeSlots(slots){
 const total=slots.length,available=slots.filter(s=>s.status==='available').length,occupied=slots.filter(s=>s.status==='occupied').length,reserved=slots.filter(s=>s.status==='reserved').length;
 const values=slots.filter(s=>s.status==='available'&&Number.isFinite(s.predictionPercentage)).map(s=>s.predictionPercentage);
 return {total,available,occupied,reserved,occupancyRate:total?Math.round((occupied+reserved)/total*100):0,avgConfidence:values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):0,waitTime:available>5?'1 min':available>0?'3 mins':'15+ mins'};
}
