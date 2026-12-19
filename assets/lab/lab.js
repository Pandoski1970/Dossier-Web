(() => {
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas=$('#gun'), board=$('#blueprint'), range=$('#explode'), play=$('#playModel');
  let draw, yaw=-.46, pitch=.28, glass=false, animation, drag, touched=false;
  const label=document.createElement('output');
  label.className='partLabel';
  label.hidden=true;
  const names=[['Fusto','Frame'],['Carrello','Slide'],['Canna','Barrel'],['Molla','Spring'],['Grilletto','Trigger'],['Cane','Hammer'],['Caricatore','Magazine'],['Guancetta','Grip panel'],['Guancetta','Grip panel']];
  const picker=document.createElement('select');
  picker.className='pickPart';
  $('.angle span').replaceWith(picker);
  let picked=-1;
  function localize(){
    const prompt=I18N.t('Componenti','Parts');
    picker.setAttribute('aria-label',prompt);
    picker.replaceChildren(new Option(prompt,'-1'),...names.map((a,k)=>new Option(I18N.t(...a)+(k>=7?' '+(k-6):''),String(k))));
    picker.value=String(picked);
    label.textContent=picked>=0?I18N.t(...names[picked]):'';
  }
  function choose(index){
    picked=index;
    if(draw)draw.select(index);
    picker.value=String(index);
    label.hidden=index<0;
    label.textContent=index>=0?I18N.t(...names[index]):'';
    paint();
  }
  picker.onchange=()=>choose(Number(picker.value));
  board.appendChild(label);
  localize();
  function paint(){
    const k=range.valueAsNumber/100;
    $('#percentage').textContent=range.value+'%';
    board.style.setProperty('--amount', k);
    if(draw)draw(k,yaw,pitch,glass);
  }
  function stop(){
    cancelAnimationFrame(animation);
    play.classList.remove('playing');
    play.textContent=I18N.t('Riproduci','Replay');
  }
  function replay(){
    if(play.classList.contains('playing')){stop();return}
    if(reduce){range.value=range.valueAsNumber>50?0:100;paint();return}
    play.classList.add('playing');
    play.textContent=I18N.t('Pausa','Pause');
    const start=performance.now(),from=range.valueAsNumber;
    function tick(now){
      const f=Math.min(1,(now-start)/2700);
      const x=f<.38?from*(1+Math.cos(Math.PI*f/.38))/2:50*(1-Math.cos(Math.PI*(f-.38)/.62));
      range.value=Math.round(x);paint();
      if(f<1)animation=requestAnimationFrame(tick);else stop();
    }
    tick(start);
  }
  range.oninput=()=>{touched=true;stop();paint()};
  play.onclick=()=>{touched=true;replay()};
  $('#xray').onclick=e=>{choose(-1);glass=!glass;e.currentTarget.setAttribute('aria-pressed',String(glass));paint()};
  $('#recenter').onclick=()=>{stop();choose(-1);yaw=-.46;pitch=.28;glass=false;$('#xray').setAttribute('aria-pressed','false');paint()};
  all('.angle button').forEach((btn,n)=>btn.onclick=()=>{yaw+=(n?1:-1)*.34;paint()});
  canvas.onpointerdown=e=>{
    touched=true;stop();canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag.yaw+(e.clientX-drag.x)*4/canvas.clientWidth;
    pitch=Math.max(-1,Math.min(1,drag.pitch+(e.clientY-drag.y)*3/canvas.clientHeight));
    paint();
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointerup=e=>{
    if(drag && draw && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) {
      const r=canvas.getBoundingClientRect();
      choose(draw.pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height));
    }
    drag=null;
  };
  function fallback(){
    label.hidden=true;draw=null;canvas.hidden=true;$('.still').hidden=false;
    for(const s of ['.angle','#recenter','#xray'])$(s).hidden=true;
    $('#p-gun p').textContent=I18N.t('Confronta le due viste con il cursore.','Compare the two views with the slider.');
  }
  canvas.addEventListener('webglcontextlost',fallback);
  document.addEventListener('dossier:lang',()=>{stop();localize();if(canvas.hidden)fallback()});
  new ResizeObserver(paint).observe(board);
  function script(src){
    return new Promise((ok,fail)=>{
      const tag=document.createElement('script');
      tag.src='assets/lab/'+src+'.js';tag.onload=ok;tag.onerror=fail;
      document.head.appendChild(tag);
    });
  }
  new IntersectionObserver(async ([entry],watcher)=>{
    if(!entry.isIntersecting)return;
    watcher.disconnect();
    try{
      await Promise.all(['three.min','model'].map(script));
      draw=createExhibit(canvas);
      if(picked>=0)draw.select(picked);
      paint();$('.still').hidden=true;
    } catch {fallback()}
    new IntersectionObserver(([e],watch)=>{
      if(!e.isIntersecting)return;
      watch.disconnect();
      if(!reduce&&!touched&&draw)replay();
    },{threshold:.48}).observe(board);
  },{rootMargin:'500px'}).observe(board);
  new MutationObserver(()=>{if($('#p-gun').hidden)stop();else paint()}).observe($('#p-gun'),{attributes:true,attributeFilter:['hidden']});
  function choices(id,action){
    const options=all('#'+id+' button');
    options.forEach((b,k)=>b.onclick=()=>{
      options.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k)));action(k);
    });
  }
  $('#divider').oninput=e=>$('.scope').style.setProperty('--division',e.target.value+'%');
  choices('detailScale',k=>$('.scope').style.setProperty('--lens',k?1.8:1));
  function focus(selector,points,k){
    const img=$(selector),[x,y]=points[k],zoom=k?2.08:1;
    img.style.transform='translate('+((50-x)*zoom)+'%,'+((50-y)*zoom)+'%) scale('+zoom+')';
    img.parentElement.classList.toggle('zoomed',k>0);
  }
  choices('fingerViews',k=>focus('.finger',[[50,50],[50,51],[29,34]],k));
  choices('treadViews',k=>focus('.tread',[[50,50],[70,28],[26,74]],k));
  choices('journey',k=>{
    focus('.bag',[[50,50],[44,23],[70,74]],k);
    all('.ledger span').forEach((el,i)=>el.hidden=i!==k);
  });
  const chart=$('#traces');
  const tones=['#62bdff','#51eca0','#ffcf69','#ff637d'];
  chart.innerHTML=tones.map((color,n)=>{
    const peaks=[48,95,119,185,221,262,304,339,421,454];
    let d='';
    for(let x=28;x<480;x++){
      const amplitude=peaks.reduce((sum,c,i)=>sum+(16+54*Math.pow(Math.sin(i*31+n*8),2))*Math.exp(-Math.pow((x-c-12*Math.sin(i+3*n))/(2+i%3),2)),0);
      const y=95+103*n-amplitude-1.6*Math.sin(x*11+n)*Math.cos(x*.17);
      d+=(x===28?'M':'L')+x+' '+y.toFixed(1);
    }
    return '<g fill="'+color+'"><text x="9" y="'+(80+n*103)+'" font-family="monospace">'+String.fromCharCode(65+n)+'</text><path d="'+d+'" pathLength="1" stroke="'+color+'" stroke-width="1.8" fill="none"/></g>';
  }).join('');
  choices('channels',k=>all('#traces g').forEach((el,i)=>el.style.opacity=!k||k===i+1?1:.13));
})();
