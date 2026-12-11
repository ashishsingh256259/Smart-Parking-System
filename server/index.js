require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const apiRoutes = require('./routes/api');
const app = express();
const PORT = process.env.PORT || 5000;
mongoose.set('bufferCommands',false);
app.use(cors());
app.use(express.json({limit:'32kb'}));
// Liveness does not imply database readiness.
app.get('/',(req,res)=>res.json({service:'Smart Parking API',database:mongoose.connection.readyState===1?'connected':'unavailable'}));
app.get('/api/health',(req,res)=>{const ready=mongoose.connection.readyState===1;res.status(ready?200:503).json({ready,database:ready?'connected':'unavailable'});});
app.use('/api',(req,res,next)=>{
 if(mongoose.connection.readyState!==1)return res.status(503).json({error:'Parking database unavailable. Use local demo or retry later.'});
 next();
},apiRoutes);
let connecting=false, retry;
async function connect(){
 if(connecting||mongoose.connection.readyState===1)return;
 connecting=true;
 try{await mongoose.connect(process.env.MONGODB_URI||'mongodb://localhost:27017/smart-parking',{serverSelectionTimeoutMS:8000});console.info('Parking database connected');}
 catch(error){console.warn('Parking database unavailable:',error.name,error.code||'connection_failed');}
 finally{connecting=false;}
}
function start(){
 const server=app.listen(PORT,()=>console.info('Parking API listening'));
 connect();
 retry=setInterval(connect,30000);retry.unref();
 server.on('close',()=>clearInterval(retry));
 return server;
}
if(require.main===module)start();
module.exports={app,start};
