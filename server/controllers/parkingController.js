const ParkingSlot = require('../models/ParkingSlot');
const validId=id=>/^A(?:[1-9]|1[0-5])$/.test(id);
exports.getSlots=async(req,res)=>{
 try{res.json(await ParkingSlot.find().select('slotId status predictionPercentage x y type lastUpdated -_id').lean());}
 catch{res.status(503).json({error:'Database unavailable'});}
};
exports.seedSlots=async(req,res)=>{
 try{
  await ParkingSlot.init();
  const ops=[];let id=1;
  for(const x of [0,2,4])for(let y=0;y<5;y++){
   const slotId='A'+id;
   ops.push({updateOne:{filter:{slotId},update:{$setOnInsert:{slotId,x,y,status:'available',type:id<=2?'disabled':id<=5?'ev':'regular',predictionPercentage:100,lastUpdated:new Date()}},upsert:true}});id++;
  }
  const result=await ParkingSlot.bulkWrite(ops,{ordered:false});
  res.json({message:'Missing demo grid bays initialized; existing bays preserved',inserted:result.upsertedCount});
 }catch{res.status(503).json({error:'Grid initialization unavailable'});}
};
exports.findPath=(req,res)=>res.status(501).json({error:'Route calculation is performed by the client A* visualizer'});
async function changeStatus(req,res,from,to){
 const id=req.params.id;
 if(!validId(id))return res.status(400).json({error:'Invalid bay ID'});
 try{
  const slot=await ParkingSlot.findOneAndUpdate({slotId:id,status:from},{$set:{status:to,lastUpdated:new Date()}},{new:true,runValidators:true});
  if(slot)return res.json(slot);
  const exists=await ParkingSlot.exists({slotId:id});
  return res.status(exists?409:404).json({error:exists?'Bay status changed or transition prohibited':'Bay not found'});
 }catch{return res.status(503).json({error:'Database unavailable'});}
}
exports.occupySlot=(req,res)=>changeStatus(req,res,'available','occupied');
exports.freeSlot=(req,res)=>changeStatus(req,res,'occupied','available');
exports.getAnalytics=async(req,res)=>{
 try{
  const counts=await ParkingSlot.aggregate([{$group:{_id:'$status',count:{$sum:1}}}]);
  const data={totalOccupied:0,totalAvailable:0,totalReserved:0};
  const names={occupied:'totalOccupied',available:'totalAvailable',reserved:'totalReserved'};
  for(const c of counts)if(Object.hasOwn(names,c._id))data[names[c._id]]=c.count;
  res.json({...data,source:'database_snapshot',revenueSimulation:null,peakUsageTime:null,averageWaitTime:null});
 }catch{res.status(503).json({error:'Database unavailable'});}
};
