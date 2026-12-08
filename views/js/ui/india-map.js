/* Hero map of India: click a state to see its famous places, culture and food.
   Map outlines come from data/india-map.js and the text from data/india-states.js. */
(function(){
  var box=document.querySelector('.india-explorer'),svg=$('ie-map'),panel=$('ie-panel'),sel=$('ie-select'),tip=$('ie-tip'),stage=$('ie-stage');
  if(!svg||!panel||!window.INDIA_MAP||!window.INDIA_STATES)return;
  var NS='http://www.w3.org/2000/svg',alias=window.INDIA_ALIAS||{},current=null;
  function key(id){return alias[id]||id}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  /* draw the states */
  var g=document.createElementNS(NS,'g');
  INDIA_MAP.shapes.forEach(function(s){
    var p=document.createElementNS(NS,'path');
    p.setAttribute('d',s.d);p.setAttribute('data-id',s.id);
    p.setAttribute('class','st '+(s.c<0?'cr':'c'+s.c)+(key(s.id)==='rj'?' home':''));
    g.appendChild(p);
  });
  svg.appendChild(g);
  /* draw big states first and tiny ones last, so small territories can still be clicked */
  [].slice.call(g.children).map(function(p){var b=p.getBBox();return{p:p,a:b.width*b.height}})
    .sort(function(x,y){return y.a-x.a}).forEach(function(o){g.appendChild(o.p)});
  var rj=svg.querySelector('[data-id="rj"]');
  if(rj){var b=rj.getBBox(),dot=document.createElementNS(NS,'circle');
    dot.setAttribute('cx',b.x+b.width*.5);dot.setAttribute('cy',b.y+b.height*.5);dot.setAttribute('r',5);dot.setAttribute('class','pulse');svg.appendChild(dot);}

  /* the list (also the keyboard route into the map) */
  Object.keys(INDIA_STATES).sort(function(a,b){return INDIA_STATES[a].name.localeCompare(INDIA_STATES[b].name)}).forEach(function(k){
    var o=document.createElement('option');o.value=k;o.textContent=INDIA_STATES[k].name;sel.appendChild(o);
  });

  function mark(k){
    [].forEach.call(svg.querySelectorAll('.st'),function(p){
      var on=k&&key(p.getAttribute('data-id'))===k;p.classList.toggle('sel',!!on);if(on)g.appendChild(p);
    });
  }

  function render(k){
    var s=INDIA_STATES[k],home=k==='rj';
    var places=s.places.map(function(x){var a=x.split('|');return '<li><b>'+esc(a[0])+'</b>'+(a[1]?'<span>'+esc(a[1])+'</span>':'')+'</li>'}).join('');
    var food=s.food.map(function(f){return '<li>'+esc(f)+'</li>'}).join('');
    panel.innerHTML=
      '<button type="button" class="ie-back">← Back to map</button>'+
      '<h3 id="ie-name" tabindex="-1">'+esc(s.name)+'</h3>'+(s.tag?'<p class="ie-tag">'+esc(s.tag)+'</p>':'')+
      '<div class="ie-tabs" role="tablist" aria-label="About '+esc(s.name)+'">'+
        '<button type="button" role="tab" id="ie-t-places" aria-controls="ie-p-places" aria-selected="true">Places</button>'+
        '<button type="button" role="tab" id="ie-t-culture" aria-controls="ie-p-culture" aria-selected="false" tabindex="-1">Culture</button>'+
        '<button type="button" role="tab" id="ie-t-food" aria-controls="ie-p-food" aria-selected="false" tabindex="-1">Food</button></div>'+
      '<div role="tabpanel" id="ie-p-places" aria-labelledby="ie-t-places"><ul class="ie-list">'+places+'</ul></div>'+
      '<div role="tabpanel" id="ie-p-culture" aria-labelledby="ie-t-culture" hidden><p class="ie-text">'+esc(s.culture)+'</p></div>'+
      '<div role="tabpanel" id="ie-p-food" aria-labelledby="ie-t-food" hidden><ul class="ie-chips">'+food+'</ul></div>'+
      '<a class="btn ie-cta" href="'+(home?'#places':'#contact')+'">'+(home?'See our Rajasthan destinations':'Ask us about '+esc(s.name))+' <span>↗</span></a>';
  }

  function open(k){
    if(!INDIA_STATES[k])return;
    current=k;render(k);mark(k);hideTip();
    sel.value=k;panel.hidden=false;box.classList.add('ie-open');
    var h=$('ie-name');if(h)h.focus({preventScroll:true});
  }
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;box.classList.remove('ie-open');sel.focus({preventScroll:true});
  }

  function tab(id){
    ['places','culture','food'].forEach(function(n){
      var on=n===id,t=$('ie-t-'+n);
      t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;$('ie-p-'+n).hidden=!on;
    });
    $('ie-t-'+id).focus();
  }

  /* hover label (mouse only) */
  function hideTip(){tip.hidden=true}
  svg.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse'||!panel.hidden)return;
    var p=e.target.closest&&e.target.closest('.st');
    if(!p){hideTip();return}
    var r=stage.getBoundingClientRect();
    tip.textContent=INDIA_STATES[key(p.getAttribute('data-id'))].name;tip.hidden=false;
    var x=e.clientX-r.left+14,y=e.clientY-r.top+14;
    x=Math.min(x,r.width-tip.offsetWidth-4);y=Math.min(y,r.height-tip.offsetHeight-4);
    tip.style.left=Math.max(4,x)+'px';tip.style.top=Math.max(4,y)+'px';
  });
  svg.addEventListener('pointerleave',hideTip);
  svg.addEventListener('click',function(e){
    var p=e.target.closest&&e.target.closest('.st');
    if(p)open(key(p.getAttribute('data-id')));
  });
  sel.addEventListener('change',function(){if(sel.value)open(sel.value);else{panel.hidden=true;box.classList.remove('ie-open');mark(null)}});

  panel.addEventListener('click',function(e){
    if(e.target.closest('.ie-back'))close();
    var t=e.target.closest('[role="tab"]');if(t)tab(t.id.replace('ie-t-',''));
  });
  panel.addEventListener('keydown',function(e){
    var t=e.target.closest&&e.target.closest('[role="tab"]');if(!t)return;
    var ids=['places','culture','food'],i=ids.indexOf(t.id.replace('ie-t-',''));
    if(e.key==='ArrowRight')i=(i+1)%3;else if(e.key==='ArrowLeft')i=(i+2)%3;else if(e.key==='Home')i=0;else if(e.key==='End')i=2;else return;
    e.preventDefault();tab(ids[i]);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)close()});
})();
