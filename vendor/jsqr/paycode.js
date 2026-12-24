/* PHSAR.ASIA – is the text inside a QR code a bank payment code? Used by js/qrworker.js (browser) and api/qrcheck.js (server).
   KHQR and every other bank QR follow the EMV standard and start with 000201; bank payment links (ABA PayWay, ACLEDA, Wing, Bakong) count too.
   Any other QR code (on a product box, a website address, a Telegram link …) is allowed. */
(function(g){
  function pay(t){t=String(t||'').trim();
    return /^000201/.test(t)||/^https?:\/\/([\w-]+\.)*(ababank\.com|payway\.com\.kh|acledabank\.com\.kh|acledapay\.com\.kh|wingbank\.com\.kh|wingmoney\.com|bakong\.nbc\.gov\.kh|bakong\.nbc\.org\.kh)(\/|$|\?)/i.test(t);}
  if(typeof module==='object'&&module.exports)module.exports=pay;else g.PH_PAYCODE=pay;
})(typeof self!=='undefined'?self:this);
