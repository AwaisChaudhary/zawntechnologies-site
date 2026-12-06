(function(){
  var grid=document.getElementById('pf-grid');
  if(grid){
    var cards=[].slice.call(grid.children),btns=[].slice.call(document.querySelectorAll('.pf-filters button')),
        input=document.querySelector('.pf-search input'),empty=document.querySelector('.pf-empty'),f='all';
    var apply=function(){
      var q=(input&&input.value||'').trim().toLowerCase(),n=0;
      cards.forEach(function(c){var ok=(f==='all'||c.getAttribute('data-cat')===f)&&(!q||(c.getAttribute('data-q')||'').indexOf(q)>-1);
        c.hidden=!ok;if(ok){n++;c.classList.add('rv-in');c.classList.remove('rv-wait');}});
      if(empty)empty.hidden=n>0;
    };
    btns.forEach(function(b){b.addEventListener('click',function(){f=b.getAttribute('data-f');
      btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});apply();
      try{history.replaceState(null,'',f==='all'?location.pathname:'#'+f)}catch(e){}});});
    if(input)input.addEventListener('input',apply);
    var h=location.hash.slice(1);if(h){var b=btns.filter(function(x){return x.getAttribute('data-f')===h})[0];if(b)b.click();}
  }
  var links=[].slice.call(document.querySelectorAll('[data-full]'));
  if(!links.length)return;
  var lb,img,i=0;
  function show(k){i=(k+links.length)%links.length;img.src=links[i].getAttribute('data-full');}
  function open(k){
    lb=document.createElement('div');lb.className='pf-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Screenshot');
    lb.innerHTML='<img alt=""><button type="button" aria-label="Close">✕</button><button type="button" class="pf-nav pf-prev" aria-label="Previous">‹</button><button type="button" class="pf-nav pf-next" aria-label="Next">›</button>';
    img=lb.querySelector('img');document.body.appendChild(lb);show(k);
    lb.addEventListener('click',function(e){var t=e.target;if(t.classList.contains('pf-prev'))show(i-1);else if(t.classList.contains('pf-next'))show(i+1);else if(t!==img)close();});
    document.addEventListener('keydown',key);
  }
  function close(){if(lb){lb.remove();lb=null;document.removeEventListener('keydown',key);}}
  function key(e){if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1);}
  links.forEach(function(a,k){a.addEventListener('click',function(e){e.preventDefault();open(k);});});
})();
