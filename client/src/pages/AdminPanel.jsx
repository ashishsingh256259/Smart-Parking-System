import React,{useState,useEffect} from 'react';
import axios from 'axios';
import {makeDemoSlots,summarizeSlots} from '../utils/parkingDemo.mjs';
export default function AdminPanel(){
 const [mode,setMode]=useState('demo'),[snapshot,setSnapshot]=useState(null),[error,setError]=useState('');
 const demo=summarizeSlots(makeDemoSlots());
 useEffect(()=>{
  if(mode!=='live')return;
  let active=true,busy=false;const controller=new AbortController();
  async function refresh(){
   if(busy)return;busy=true;
   try{const {data}=await axios.get((import.meta.env.VITE_API_URL||'http://localhost:5000')+'/api/analytics',{signal:controller.signal,timeout:8000});if(active){if(data.source!=='database_snapshot')throw Error('Unverified analytics');setSnapshot(data);setError('');}}
   catch{if(active){setSnapshot(null);setError('Database analytics unavailable. No mock data substituted.');}}finally{busy=false;}
  }
  refresh();const timer=setInterval(refresh,5000);return()=>{active=false;controller.abort();clearInterval(timer);};
 },[mode]);
 const counts=mode==='demo'?[demo.available,demo.occupied,demo.reserved]:snapshot?[snapshot.totalAvailable,snapshot.totalOccupied,snapshot.totalReserved]:null;
 const total=counts?.reduce((a,b)=>a+b,0)||0;
 return <main className="pt-24 px-4 sm:px-8 pb-12 max-w-6xl mx-auto">
 <h1 className="text-3xl sm:text-5xl font-black">Parking <span className="text-gradient">Analytics</span></h1>
 <p className="text-gray-400 mt-2">Read-only occupancy analysis. No measured sensor accuracy or revenue data is available.</p>
 <div className="flex flex-wrap gap-3 my-6" role="group" aria-label="Analytics mode">{['demo','live'].map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{if(mode!==m){setSnapshot(null);setError('');setMode(m);}}} className="glass-panel px-4 py-3 rounded-xl">{m==='demo'?'Example grid':'Database snapshot'}</button>)}</div>
 {mode==='demo'&&<p className="text-yellow-300 mb-4">Educational example — not actual facility statistics.</p>}
 {error&&<p role="alert" className="text-yellow-300">{error}</p>}
 {!counts&&!error&&<p role="status">Loading database snapshot…</p>}
 {counts&&<><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{['Available','Occupied','Reserved','Total'].map((label,i)=><div key={label} className="glass-panel rounded-2xl p-4"><p className="text-gray-400">{label}</p><strong className="text-3xl">{i===3?total:counts[i]}</strong></div>)}</div>
 <div className="glass-panel rounded-2xl p-5 mt-6"><h2 className="font-bold text-xl mb-4">Bay distribution</h2>{['Available','Occupied','Reserved'].map((label,i)=><div key={label} className="my-4"><div className="flex justify-between text-sm"><span>{label}</span><span>{counts[i]} / {total}</span></div><div className="h-3 bg-gray-800 rounded-full mt-2 overflow-hidden"><div className={'h-full '+['bg-green-400','bg-red-400','bg-yellow-400'][i]} style={{width:(total?counts[i]/total*100:0)+'%'}}/></div></div>)}</div></>}
 </main>;
}
