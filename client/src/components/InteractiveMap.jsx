import React, {useState,useEffect,useMemo} from 'react';
import {aStar} from '../algorithms/aStar';
import {MapPin,Car,Zap} from 'lucide-react';

export default function InteractiveMap({slots,onSlotClick,autoNavigateTarget,surgeMultiplier=1,mode='demo'}){
 const [selectedId,setSelectedId]=useState(null);
 useEffect(()=>{if(autoNavigateTarget)setSelectedId(autoNavigateTarget.slotId);},[autoNavigateTarget]);
 const selected=slots.find(s=>s.slotId===selectedId);
 const route=useMemo(()=>{
  if(!selected||selected.status!=='available')return {path:[],visitedNodes:[]};
  // Entry is in the first aisle. Other parking bays are not through-roads.
  const obstacles=slots.filter(s=>s.slotId!==selected.slotId).map(s=>({x:s.x,y:s.y}));
  return aStar(5,5,{x:1,y:0},{x:selected.x,y:selected.y},obstacles);
 },[slots,selected]);
 const onPath=(x,y)=>route.path.some(p=>p.x===x&&p.y===y);
 return <div className="glass-panel p-3 sm:p-6 rounded-3xl min-w-0">
 <h3 className="text-xl font-bold flex items-center gap-2"><MapPin size={20}/>Parking navigation grid</h3>
 <p className="text-gray-400 text-sm mt-1">{mode==='demo'?'Simulation — select a bay to calculate a route.':'Database snapshot — read-only, not a booking.'}</p>
 <div className="flex flex-wrap gap-3 text-xs my-4"><span className="text-green-400">● Available</span><span className="text-red-400">● Occupied</span><span className="text-yellow-400">● Reserved</span><span className="text-cyan-400">● Route</span></div>
 <div className="grid grid-cols-5 gap-1 sm:gap-2 p-2 sm:p-4 rounded-xl bg-black/40 border border-gray-800">
 {Array.from({length:25},(_,i)=>{
  const x=i%5,y=Math.floor(i/5),slot=slots.find(s=>s.x===x&&s.y===y),highlight=onPath(x,y);
  const color=highlight?'border-cyan-400 bg-cyan-500/20':slot?.status==='available'?'border-green-500/40 bg-green-500/10':slot?.status==='occupied'?'border-red-500/40 bg-red-500/10':slot?'border-yellow-500/40 bg-yellow-500/10':'border-gray-800 bg-gray-900/40';
  return slot?<button type="button" key={i} onClick={()=>setSelectedId(slot.slotId)} aria-label={slot.slotId+' '+slot.status} aria-pressed={selectedId===slot.slotId} className={'min-w-0 min-h-14 sm:min-h-20 rounded-lg border flex flex-col items-center justify-center text-xs sm:text-sm gap-1 '+color+(selectedId===slot.slotId?' ring-2 ring-white':'')}>
  <strong>{slot.slotId}</strong>{slot.status==='occupied'?<Car size={15}/>:slot.type==='ev'?<Zap size={15}/>:slot.type==='disabled'?<span>♿</span>:<span className="text-[10px]">{slot.status==='reserved'?'Reserved':'Free'}</span>}</button>:<div key={i} className={'min-h-14 sm:min-h-20 rounded-lg border flex items-center justify-center text-[10px] text-gray-400 '+color}>{x===1&&y===0?'Entry':highlight?'●':x%2?'↕':''}</div>;
 })}
 </div>
 <div className="mt-4 p-3 rounded-xl border border-gray-700" aria-live="polite">
 {!selected?<p className="text-sm text-gray-400">Select a parking bay to inspect availability.</p>:<><strong>{selected.slotId} · {selected.status}</strong>
 {selected.status==='available'&&<p className="text-sm text-gray-300 mt-2">{route.path.length?'A* route: '+(route.path.length-1)+' grid steps · '+route.visitedNodes.length+' nodes explored.':'No reachable route from the entry.'}{mode==='demo'?' Example price: ₹'+(50*surgeMultiplier).toFixed(2):''}</p>}
 {mode==='demo'&&selected.status!=='reserved'&&<button type="button" className="mt-3 px-4 py-2 rounded-lg border border-cyan-500 text-cyan-300" onClick={()=>onSlotClick(selected)}>{selected.status==='available'?'Mark occupied (demo)':'Release bay (demo)'}</button>}
 </>}
 </div></div>;
}
