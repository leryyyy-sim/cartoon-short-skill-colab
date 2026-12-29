const {chromium}=require('playwright');const fs=require('fs');const [,,mode,a,b]=process.argv;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>ready);fs.mkdirSync(mode,{recursive:true});
const ts=mode=='still'?a.split(',').map(Number):Array.from({length:b-a},(_,i)=>(+a+i)/30);
for(let i=0;i<ts.length;i++){await p.evaluate(t=>{seek(t)},ts[i]);await p.screenshot({path:`${mode}/${mode=='still'?String(i).padStart(3,0):String(+a+i).padStart(5,0)}.jpg`,type:'jpeg',quality:mode=='still'?85:95})}
await br.close()})()
