/* Reads QR codes off the main thread, so the Post page never freezes while photos are checked (js/qrguard.js). */
importScripts('/vendor/jsqr/jsqr.min.js?v=1','/vendor/jsqr/paycode.js?v=1');
onmessage=function(e){var m=e.data,q=null;try{q=jsQR(new Uint8ClampedArray(m.buf),m.w,m.h);}catch(x){}
  postMessage({id:m.id,pay:!!(q&&PH_PAYCODE(q.data))});};
