/* PHSAR.ASIA – the top menu gets out of the way (owner, 2026-12-25: "Hogyha valaki lefelé görget, akkor tűnjön el a felső
   menü … hogyha vissza nyomja föl egy picit, akkor megjelenik"). Phones and tablets: scrolling down slides the header out,
   a small scroll up brings it back at once. The bottom menu is not touched. Styles: css/yh-header.css (.hdr-off). */
(function(){
var h=document.querySelector('.hdr');if(!h)return;
var mq=matchMedia('(max-width:900px),(pointer:coarse)'),dr=document.getElementById('drawer'),DOWN=10,UP=6;
/* never past the ends: the iPhone's bounce at the top / bottom is not a scroll */
function pos(){return Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight))}
var turn=pos(),last=turn,dir=0;
function show(on){h.classList.toggle('hdr-off',!on)}
/* an open menu or a card opened from the header keeps it in place */
function busy(){return (dr&&!dr.hidden)||!!h.querySelector('[aria-expanded="true"]')}
function run(){
  var y=pos(),d=y>last?1:y<last?-1:0;
  if(d&&d!==dir){dir=d;turn=last}   /* the finger turned back: count from here */
  last=y;
  if(!mq.matches||y<=h.offsetHeight||busy())show(true);
  else if(dir>0&&y-turn>=DOWN)show(false);
  else if(dir<0&&turn-y>=UP)show(true);
}
addEventListener('scroll',run,{passive:true});
addEventListener('resize',run);
h.addEventListener('focusin',function(){show(true)});   /* keyboard: a focused button is always visible */
})();
