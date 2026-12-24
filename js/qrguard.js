/* PHSAR.ASIA – BANK QR CODES CAN'T BE UPLOADED (owner, 2026-12-24, after an "ad" made only of KHQR codes).
   PH_QR.isPay(file or blob) → Promise<true|false>. Runs in the visitor's browser, before upload; other QR codes are fine.
   If a photo can't be checked here (old browser, no network) it answers false – api/qrcheck.js checks every published ad again. */
(function(){
var SIZES=[1000,700,1500,450],worker=null,seq=0,wait={};
function drop(){Object.keys(wait).forEach(function(k){wait[k](false)});wait={};if(worker)worker.terminate();worker=null;}
function ask(d){return new Promise(function(ok){
  if(!worker){try{worker=new Worker('/js/qrworker.js?v=1');}catch(e){return ok(false);}
    worker.onmessage=function(e){var f=wait[e.data.id];delete wait[e.data.id];if(f)f(e.data.pay)};worker.onerror=drop;}
  var id=++seq;wait[id]=ok;worker.postMessage({id:id,buf:d.data.buffer,w:d.width,h:d.height},[d.data.buffer]);});}
function open(f){return (window.createImageBitmap?createImageBitmap(f):Promise.reject()).catch(function(){return new Promise(function(ok,no){
  var i=new Image(),u=URL.createObjectURL(f);i.onload=function(){URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u;});});}
function isPay(f){
  return open(f).then(function(im){var W=im.width,H=im.height,last=0,t0=Date.now();
    return SIZES.reduce(function(p,s){return p.then(function(hit){
      if(hit||Date.now()-t0>5000)return hit;
      var k=Math.min(1,s/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k);if(w===last)return false;last=w;
      var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d',{willReadFrequently:true});
      x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
      return ask(x.getImageData(0,0,w,h));});},Promise.resolve(false));
  }).catch(function(){return false});}
window.PH_QR={isPay:function(f){return Promise.race([isPay(f),new Promise(function(ok){setTimeout(function(){ok(false)},9000)})]);}};
})();
