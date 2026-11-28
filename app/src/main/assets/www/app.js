const canvas=document.getElementById('art'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const palettes={
 aurora:['#20d9f4','#a34bff','#ff57bb','#ffca53'],
 sunset:['#ffdf6b','#ff7b42','#d52e8a','#8c3bd1'],
 ocean:['#8bf5ed','#1489dc','#5264d8','#b2f2ff'],
 forest:['#e4ed86','#4fc58b','#176b58','#c9a45c'],
 mono:['#ffffff','#b7b7c8','#77778b','#eeeeee']
};
let style='circular',palette='aurora',sensitivity=55,complexity=70,stream=null,audioCtx=null,analyser=null,data=null,raf=0,start=0,elapsed=0,level=0,seed=0;
let gallery=[];
function draw(t=0,staticMode=false){
 const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2;ctx.fillStyle='#03040a';ctx.fillRect(0,0,w,h);
 const cols=palettes[palette],bins=data&& !staticMode?data.length:128;
 let vals=[];
 if(data&&!staticMode){analyser.getByteFrequencyData(data);for(let i=0;i<bins;i++) vals.push(data[i]/255)}
 else for(let i=0;i<bins;i++) vals.push(.18+.12*Math.sin(i*.31+seed));
 const count=Math.round(24+complexity*.62),base=Math.min(w,h)*(.12+level*.035),amp=Math.min(w,h)*(.22+level*.22);
 ctx.save();ctx.translate(cx,cy);ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 for(let layer=0;layer<4;layer++){
  ctx.beginPath();
  const points=style==='circular'?count*3:count*5;
  for(let i=0;i<=points;i++){
   const a=i/points*Math.PI*2,idx=Math.floor(i/points*(bins-1)),v=vals[idx]||.1;
   const harmonic=Math.sin(a*(style==='circular'?count/3:5)+layer*.7+t*.0004);
   const r=base+layer*19+amp*(.16+v*(sensitivity/55))*(.72+.28*harmonic);
   const x=Math.cos(a)*r,y=Math.sin(a)*r*(style==='freeform'?(.76+.22*Math.sin(a*3+layer)):1);
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.strokeStyle=cols[layer%cols.length];ctx.globalAlpha=.45-layer*.07;ctx.lineWidth=2.2+layer*.35;ctx.shadowColor=cols[layer%cols.length];ctx.shadowBlur=17;ctx.stroke();
 }
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2,idx=Math.floor(i/count*(bins-1)),v=vals[idx]||.1,r=base+amp*(.45+v);
  ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,2+v*5,0,Math.PI*2);ctx.fillStyle=cols[i%cols.length];ctx.globalAlpha=.75;ctx.fill();
 }
 ctx.restore();ctx.globalAlpha=1;ctx.shadowBlur=0;
 if(!staticMode && stream){raf=requestAnimationFrame(draw)}
}
function updateMeter(){if(!analyser)return;analyser.getByteTimeDomainData(data);let sum=0;for(const x of data){const v=(x-128)/128;sum+=v*v}level=Math.min(1,Math.sqrt(sum/data.length)*4);$('meterFill').style.width=Math.round(level*100)+'%'}
function tick(){if(!stream)return;elapsed=Math.floor((Date.now()-start)/1000);$('timer').textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0');updateMeter();raf=requestAnimationFrame(tick)}
async function listen(){
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  audioCtx=new (window.AudioContext||window.webkitAudioContext)();const src=audioCtx.createMediaStreamSource(stream);analyser=audioCtx.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.72;src.connect(analyser);data=new Uint8Array(analyser.frequencyBinCount);
  start=Date.now()-elapsed*1000;$('statusText').textContent='Listening to your surroundings';$('statusDot').classList.add('active');$('canvasLabel').textContent='LIVE SOUND-REACTIVE ART';$('listenBtn').disabled=true;$('stopBtn').disabled=false;$('generateBtn').disabled=false;
  draw();tick();
 }catch(e){$('hint').textContent='Microphone access was not available. Open this app from its secure hosted address in Safari and allow microphone access.'}
}
function stop(){
 if(!stream)return;cancelAnimationFrame(raf);stream.getTracks().forEach(t=>t.stop());stream=null;
 if(audioCtx){audioCtx.close();audioCtx=null}analyser=null;
 $('statusText').textContent='Listening stopped';$('statusDot').classList.remove('active');$('listenBtn').disabled=false;$('stopBtn').disabled=true;$('canvasLabel').textContent='READY TO GENERATE';draw(0,true);
}
function generate(){
 seed++;draw(0,true);const url=canvas.toDataURL('image/png');const a=document.createElement('a');a.href=url;a.download=`TT-Bacha-${new Date().toISOString().replace(/[:.]/g,'-')}.png`;a.click();
 const img=document.createElement('img');img.src=url;img.alt='Generated T T Bacha artwork';$('gallery').querySelector('.empty')?.remove();$('gallery').prepend(img);gallery.push(url);
 $('hint').textContent='Artwork generated as a PNG. On iPhone, use the download/share prompt to save it to Files or Photos.';
}
document.querySelectorAll('[data-style]').forEach(b=>b.addEventListener('click',()=>{style=b.dataset.style;document.querySelectorAll('[data-style]').forEach(x=>x.classList.toggle('selected',x===b));draw(0,true)}));
document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{palette=b.dataset.palette;document.querySelectorAll('[data-palette]').forEach(x=>x.classList.toggle('selected',x===b));draw(0,true)}));
$('sensitivity').addEventListener('input',e=>{sensitivity=+e.target.value;$('sensitivityValue').textContent=sensitivity+'%'});
$('complexity').addEventListener('input',e=>{complexity=+e.target.value;$('complexityValue').textContent=complexity+'%';draw(0,true)});
$('listenBtn').addEventListener('click',listen);$('stopBtn').addEventListener('click',stop);$('generateBtn').addEventListener('click',generate);
$('clearGallery').addEventListener('click',()=>{$('gallery').innerHTML='<p class="empty">Your generated images will appear here.</p>';gallery=[]});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
if(!navigator.onLine)$('offlineBadge').textContent='OFFLINE';
window.addEventListener('offline',()=>$('offlineBadge').textContent='OFFLINE');window.addEventListener('online',()=>$('offlineBadge').textContent='OFFLINE READY');
draw(0,true);
