(() => {
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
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
  const inspect=document.createElement('button');
  inspect.id='inspectPart';
  inspect.hidden=true;
  board.appendChild(inspect);
  let solo=false, flight=null, gestureFrame, playing=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const homeYaw=-.46,homePitch=.28;
  function captions(){
    play.textContent=playing?I18N.t('Pausa','Pause'):flight?I18N.t('Riprendi','Resume'):motion.matches?
      (range.valueAsNumber>=50?I18N.t('Chiudi','Close'):I18N.t('Apri','Open')):I18N.t('Riproduci','Replay');
    inspect.textContent=solo?I18N.t('Torna al modello','Full model'):I18N.t('Isola pezzo','Isolate part');
    inspect.hidden=picked<0;
    label.hidden=picked<0;
    range.disabled=solo;
    $('#xray').disabled=solo;
    board.classList.toggle('solo',solo);
  }
  function choose(index){
    picked=index;
    if(index<0)solo=false;
    if(draw)draw.select(index);
    picker.value=String(index);
    label.textContent=index>=0?I18N.t(...names[index]):'';
    captions();paint();
  }
  picker.onchange=()=>{interact();choose(Number(picker.value))};
  inspect.onclick=()=>{
    interact();
    solo=!solo;
    if(!motion.matches)canvas.animate([{opacity:.3,transform:'scale(.89)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    captions();paint();
  };
  board.appendChild(label);
  localize();captions();
  function paint(){
    const k=range.valueAsNumber/100;
    $('#percentage').textContent=Math.round(range.valueAsNumber)+'%';
    board.style.setProperty('--amount', k);
    range.style.setProperty('--progress',range.value+'%');
    if(draw)draw(k,yaw,pitch,glass,solo);
  }
  function stop(keep=false){
    cancelAnimationFrame(animation);cancelAnimationFrame(gestureFrame);
    playing=false;
    if(!keep)flight=null;
    play.classList.remove('playing');
    captions();
  }
  function interact(){touched=true;stop()}
  const ease=t=>t*t*(3-2*t);
  function replay(){
    touched=true;
    if(playing){stop(true);return}
    cancelAnimationFrame(gestureFrame);
    if(picked>=0)choose(-1);
    if(motion.matches){
      range.value=range.valueAsNumber>=50?0:100;
      stop();paint();return;
    }
    if(!flight){
      const from=range.valueAsNumber;
      flight={time:0,from,yaw,pitch,close:from*16};
    }
    const plan=flight;
    playing=true;
    play.classList.add('playing');
    captions();
    const start=performance.now()-plan.time;
    function tick(now){
      if(!playing)return;
      const elapsed=plan.time=Math.max(now-start,0);
      const closing=plan.close ? Math.min(1,elapsed/plan.close) : 1;
      const opening=Math.max(0,Math.min(1,(elapsed-plan.close-480)/3400));
      const sweep=Math.sin(Math.PI*opening);
      yaw=plan.yaw-.22*Math.sin(Math.PI*closing)+.25*sweep;
      pitch=plan.pitch+.085*sweep;
      range.value=closing<1?plan.from*(1-ease(closing)):100*(opening-.11*Math.sin(2*Math.PI*opening));
      paint();
      if(opening<1)animation=requestAnimationFrame(tick);
      else stop();
    }
    tick(performance.now());
  }
  board.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&solo){interact();solo=false;captions();paint();inspect.focus()}
  });
  range.step='0.1';
  range.oninput=()=>{interact();paint()};
  range.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();interact();
    range.value=range.valueAsNumber+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1);
    paint();
  };
  play.onclick=replay;
  $('#xray').onclick=e=>{
    interact();glass=!glass;
    e.currentTarget.setAttribute('aria-pressed',String(glass));choose(-1);
  };
  function turnTo(y,p,duration=410){
    cancelAnimationFrame(gestureFrame);
    const start=performance.now(),a=yaw,b=pitch;
    function turn(now){
      const f=motion.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
      yaw=a+(y-a)*ease(f);pitch=b+(p-b)*ease(f);
      paint();
      if(f<1)gestureFrame=requestAnimationFrame(turn);
    }
    turn(start);
  }
  $('#recenter').onclick=()=>{
    interact();glass=false;$('#xray').setAttribute('aria-pressed','false');
    choose(-1);turnTo(yaw+Math.atan2(Math.sin(homeYaw-yaw),Math.cos(homeYaw-yaw)),homePitch);
  };
  all('.angle button').forEach((btn,n)=>btn.onclick=()=>{interact();turnTo(yaw+(n?1:-1)*.52,pitch)});
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    interact();canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch,last:performance.now(),velocity:0,moved:false};
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    const next=drag.yaw+dx*4/canvas.clientWidth,now=performance.now();
    drag.velocity=.6*drag.velocity+.4*(next-yaw)/Math.max(5,now-drag.last);
    drag.last=now;yaw=next;
    pitch=Math.max(-1.12,Math.min(1.12,drag.pitch+dy*2.7/canvas.clientHeight));
    cancelAnimationFrame(gestureFrame);gestureFrame=requestAnimationFrame(paint);
  };
  canvas.onpointercancel=()=>drag=null;

  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    if(!drag.moved&&draw){
      const r=canvas.getBoundingClientRect();
      choose(draw.pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height));
    }else if(!motion.matches&&performance.now()-drag.last<65){
      const a=yaw,carry=Math.max(-.55,Math.min(.55,drag.velocity*96)),start=performance.now();
      cancelAnimationFrame(gestureFrame);
      function coast(now){
        const t=Math.min(1,Math.max(0,(now-start)/390));
        yaw=a+carry*(1-(1-t)**3);paint();
        if(t<1)gestureFrame=requestAnimationFrame(coast);
      }
      gestureFrame=requestAnimationFrame(coast);
    }
    drag=null;
  };
  motion.addEventListener('change',()=>stop());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true)});
  function fallback(){
    draw=null;solo=false;picked=-1;stop();canvas.hidden=true;$('.still').hidden=false;
    for(const s of ['.angle','#recenter','#xray'])$(s).hidden=true;
    $('#p-gun p').textContent=I18N.t('Confronta le due viste con il cursore.','Compare the two views with the slider.');
  }
  canvas.addEventListener('webglcontextlost',fallback);
  document.addEventListener('dossier:lang',()=>{stop();localize();if(canvas.hidden)fallback()});
  new ResizeObserver(paint).observe(board);
  function script(src){
    return new Promise((ok,fail)=>{
      const tag=document.createElement('script');
      tag.src='assets/lab/'+src+'.js?v=504';tag.onload=ok;tag.onerror=fail;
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
      if(!motion.matches&&!touched&&draw){range.value=0;paint();replay()}
    },{threshold:.48}).observe(board);
  },{rootMargin:'500px'}).observe(board);
  new MutationObserver(()=>{if($('#p-gun').hidden)stop(true);else paint()}).observe($('#p-gun'),{attributes:true,attributeFilter:['hidden']});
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
