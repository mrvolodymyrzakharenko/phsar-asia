/* PHSAR.ASIA dropdown picker – RULE (owner, 2026-11-30): every dropdown opens as a centred card over the page
   (css/picker.css), never as the native list that pushes the page down.
   Works on every <select> on the page, including ones added later: the real <select> stays in the form (values,
   Reset and "change" listeners keep working); it only stops receiving taps, and taps on it, its .f box or its
   <label> open the card instead. A button with data-picker="<select id>" (e.g. the EN language button) opens the card
   for that (hidden) select and shows the picked option's text. Keyboard: Enter / Space / arrows on a focused select open it; Esc or × closes. */
(function(){
var root=document.documentElement;root.classList.add('pk-js');
var pk,box,title,list,cur=null,curBtn=null,lastFocus=null;
/* currency picker (owner, 2026-12-20): 2 per row, code + full name, a wider and lower card */
var CUR_NAMES={USD:'US Dollar',KHR:'Cambodian Riel',THB:'Thai Baht',CNY:'Chinese Yuan',JPY:'Japanese Yen',EUR:'Euro'};

function eligible(s){return s&&s.tagName==='SELECT'&&!s.multiple&&!(s.size>1)&&!s.disabled&&!s.hidden&&s.offsetParent!==null;}
function label(s){
  if(s.getAttribute('aria-label'))return s.getAttribute('aria-label');
  var l=s.closest('label')||(s.id&&document.querySelector('label[for="'+s.id+'"]'));
  if(l){for(var i=0;i<l.childNodes.length;i++){var n=l.childNodes[i];if(n.nodeType===3&&n.textContent.trim())return n.textContent.trim();}return l.textContent.trim();}
  return s.name||'';
}
function build(){
  pk=document.createElement('div');pk.className='pk';pk.hidden=true;
  pk.innerHTML='<div class="pk-back"></div><div class="pk-box" role="dialog" aria-modal="true" aria-labelledby="pkTitle">'+
    '<div class="pk-head"><p class="pk-title" id="pkTitle"></p><button type="button" class="pk-x" aria-label="Close">'+
    '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul class="pk-list" role="listbox"></ul></div>';
  document.body.appendChild(pk);
  box=pk.querySelector('.pk-box');title=pk.querySelector('.pk-title');list=pk.querySelector('.pk-list');
  pk.querySelector('.pk-back').addEventListener('click',close);
  pk.querySelector('.pk-x').addEventListener('click',close);
  list.addEventListener('click',function(e){var b=e.target.closest('.pk-opt');if(b&&!b.disabled)pick(+b.dataset.i);});
  pk.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key==='Tab'){e.preventDefault();return;}
    pk.classList.add('kb');var opts=[].slice.call(list.querySelectorAll('.pk-opt:not(:disabled)')),i=opts.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(opts[i+1]||opts[0]).focus();}
    else if(e.key==='ArrowUp'){e.preventDefault();(opts[i-1]||opts[opts.length-1]).focus();}
    else if(e.key==='Home'){e.preventDefault();opts[0].focus();}
    else if(e.key==='End'){e.preventDefault();opts[opts.length-1].focus();}
  });
}
function open(s,btn){
  if(!pk)build();
  cur=s;curBtn=btn||null;lastFocus=document.activeElement;
  title.textContent=btn?(btn.getAttribute('aria-label')||label(s)):label(s);
  list.innerHTML='';
  var isCur=s.id==='cur';pk.classList.toggle('pk-cur',isCur);
  var lastGrp=null,sel=null;
  [].forEach.call(s.options,function(o,i){
    if(o.hidden)return;
    var g=o.parentNode.tagName==='OPTGROUP'?o.parentNode:null;
    if(g&&g!==lastGrp){var gl=document.createElement('li');gl.className='pk-grp';gl.setAttribute('role','presentation');gl.textContent=g.label;list.appendChild(gl);}
    lastGrp=g;
    var li=document.createElement('li'),b=document.createElement('button');
    b.type='button';b.className='pk-opt';b.dataset.i=i;b.setAttribute('role','option');b.textContent=o.textContent;
    if(isCur&&CUR_NAMES[o.textContent.trim()]){b.innerHTML='<b>'+o.textContent.trim()+'</b><small>'+CUR_NAMES[o.textContent.trim()]+'</small>';}
    b.disabled=o.disabled||(g&&g.disabled);
    var on=i===s.selectedIndex;b.setAttribute('aria-selected',on);if(on)sel=b;
    li.appendChild(b);list.appendChild(li);
  });
  pk.classList.remove('kb');pk.hidden=false;root.classList.add('pk-open');
  requestAnimationFrame(function(){pk.classList.add('open');});
  var f=sel||list.querySelector('.pk-opt:not(:disabled)');
  if(f){list.scrollTop=Math.max(0,f.offsetTop-list.clientHeight/2+f.offsetHeight/2);f.focus({preventScroll:true});}
}
function close(){
  if(!pk||pk.hidden)return;
  pk.classList.remove('open');root.classList.remove('pk-open');
  setTimeout(function(){if(!pk.classList.contains('open'))pk.hidden=true;},260);
  var s=curBtn||cur;cur=null;curBtn=null;
  if(s&&s.offsetParent!==null&&s.focus)s.focus({preventScroll:true});else if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
}
function pick(i){
  var s=cur;if(!s)return;
  if(s.selectedIndex!==i){s.selectedIndex=i;
    s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}
  if(curBtn){var t=curBtn.querySelector('.lcd')||curBtn;t.textContent=s.options[i].textContent;}
  close();
}
/* which select did this tap mean? the select itself (by position, since it ignores taps), else its <label> or .f box */
function find(e){
  if(e.target.closest&&e.target.closest('.pk'))return null;
  var x=e.clientX,y=e.clientY,all=document.querySelectorAll('select');
  for(var i=0;i<all.length;i++){var s=all[i];if(!eligible(s))continue;
    var r=s.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return s;}
  if(!e.target.closest)return null;
  var l=e.target.closest('label');
  if(l){var s2=l.control&&l.control.tagName==='SELECT'?l.control:l.querySelector('select');if(eligible(s2))return s2;}
  var f=e.target.closest('.sbox .f'),s3=f&&f.querySelector('select');
  return eligible(s3)?s3:null;
}
document.addEventListener('click',function(e){
  var pb=e.target.closest&&e.target.closest('[data-picker]');
  if(pb){var ps=document.getElementById(pb.dataset.picker);if(ps&&ps.tagName==='SELECT'){e.preventDefault();e.stopPropagation();open(ps,pb);return;}}
  if(e.target.closest&&e.target.closest('a,button:not(.pk-opt),input,textarea')&&!e.target.closest('label'))return;
  var s=find(e);if(!s)return;
  e.preventDefault();e.stopPropagation();open(s);
},true);
document.addEventListener('keydown',function(e){
  var s=e.target;if(!eligible(s)||(pk&&!pk.hidden))return;
  var k=e.key;
  if(k==='Enter'||k===' '||k==='ArrowDown'||k==='ArrowUp'||k==='F4'){e.preventDefault();open(s);}
},true);
})();
