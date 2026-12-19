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
  let travel=0,focusOpacity=0,sceneMix=0,closeup=0,subject=-1;
  const callout=document.createElement('span');
  callout.className='callout';callout.hidden=true;
  callout.append(document.createElement('i'),document.createElement('b'));board.append(callout);
  const rail=document.createElement('div');
  rail.className='chapters';
  const views=[['Esterno','Exterior'],['Interno','Inside'],['Esplosa','Exploded']];
  const chapters=views.map((view,i)=>{
    const button=document.createElement('button');
    button.onclick=()=>chapter(i);rail.append(button);return button;
  });
  function chapterLanguage(){chapters.forEach((b,i)=>b.textContent=I18N.t(...views[i]))}
  chapterLanguage();
  $('#p-gun .scale').before(rail);
  function chapter(n){
    stop();touched=true;
    const initial=Math.max(Number(glass),sceneMix), k=range.valueAsNumber;
    const start=performance.now(),a=yaw,b=pitch;
    const dest=n===1?-.13:homeYaw;
    const delta=Math.atan2(Math.sin(dest-a),Math.cos(dest-a));
    glass=false;solo=false;subject=-1;closeup=0;sceneMix=initial;choose(-1);
    function slide(now){
      const f=motion.matches?1:Math.min(1,Math.max(0,(now-start)/1350));
      const u=ease(f);
      yaw=a+delta*u;pitch=b+((n===1?.06:homePitch)-b)*u;
      sceneMix=initial+((n===1?1:0)-initial)*u;
      range.value=k+((n===2?100:0)-k)*u;
      if(f===1){glass=n===1;sceneMix=0}
      paint();
      if(f<1)gestureFrame=requestAnimationFrame(slide);
    }
    slide(start);
  }

  function paint(){
    const k=range.valueAsNumber/100;
    $('#percentage').textContent=Math.round(range.valueAsNumber)+'%';
    board.style.setProperty('--amount', k);
    range.style.setProperty('--progress',range.value+'%');
    if(!draw)return;
    const inside=solo?0:Math.max(Number(glass),sceneMix);
    const marker=draw(k,yaw,pitch,inside,solo,solo?0:closeup,subject,travel);
    board.style.setProperty('--beam',inside);
    board.classList.toggle('scanning',inside>.01);
    $('#xray').setAttribute('aria-pressed',String(inside>.5));
    board.style.setProperty('--focus',marker?focusOpacity:0);
    callout.hidden=!marker || solo || picked>=0;
    callout.style.opacity=focusOpacity;
    if(!callout.hidden){
      board.style.setProperty('--focus-x',marker[0]+'%');
      board.style.setProperty('--focus-y',marker[1]+'%');
      callout.style.setProperty('--lock',1.65-.65*focusOpacity);
      callout.style.left=marker[0]+'%';callout.style.top=marker[1]+'%';
      callout.classList.toggle('leftSide',marker[0]>54);
      callout.lastChild.textContent=I18N.t(...names[subject]);
    }
    chapters.forEach((b,n)=>b.setAttribute('aria-pressed',String((k>.02?2:inside>.5?1:0)===n)));
  }
  function stop(keep=false){
    cancelAnimationFrame(animation);cancelAnimationFrame(gestureFrame);
    playing=false;
    if(!keep)flight=null;
    movieMode();
    play.classList.remove('playing');
    captions();
  }
  function interact(){
    touched=true;stop();
    glass=glass||sceneMix>.5;
    sceneMix=0;closeup=0;subject=-1;
  }
  const ease=t=>t*t*(3-2*t);
  const scrub=document.createElement('input');
  scrub.type='range';scrub.step='10';scrub.min='0';scrub.id='movieTime';
  range.after(scrub);scrub.hidden=true;
  const scale=$('#p-gun .scale'), clock=document.createElement('div');
  clock.className='filmClock';clock.hidden=true;
  clock.innerHTML='<span></span><output></output>';scale.after(clock);
  const slow=document.createElement('button');
  slow.type='button';slow.className='slowMode';
  clock.firstChild.after(slow);
  let speed=1;
  function speedLabel(){
    clock.firstChild.textContent=I18N.t('Velocità','Speed');
    slow.setAttribute('aria-label',I18N.t('Rallentatore','Slow motion'));
    slow.setAttribute('aria-pressed',String(speed===.5));
    slow.textContent=speed===1?'1×':I18N.t('0,5×','0.5×');
  }
  slow.onclick=()=>{speed=speed===1?.5:1;speedLabel()};
  function movieMode(){
    speedLabel();
    const visible=Boolean(flight && draw);
    scrub.hidden=clock.hidden=!visible;
    scale.hidden=range.hidden=visible;
    scrub.setAttribute('aria-label',I18N.t('Tempo animazione','Animation time'));
  }
  function frameAt(plan,elapsed){
    scrub.max=plan.close+9540;
    scrub.value=elapsed;
    scrub.style.setProperty('--progress',Math.min(100,elapsed*100/scrub.max)+'%');
    clock.lastChild.textContent=(elapsed/1000).toFixed(1)+' / '+(scrub.max/1000).toFixed(1)+' s';

      const t=elapsed-plan.close;
      const ramp=(a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
      const fit=ramp(-Math.max(1,plan.close),680);
      const yawHome=plan.yaw+Math.atan2(Math.sin(-plan.yaw),Math.cos(-plan.yaw));
      const swing=ramp(1750,5100), reveal=ramp(6100,9100);
      yaw=plan.yaw+(yawHome-.14-plan.yaw)*fit+.31*swing-.63*reveal;
      pitch=plan.pitch+(.055-plan.pitch)*fit+.12*swing+.105*reveal;
      sceneMix=plan.initial*(1-fit)+ramp(620,2100)-ramp(6800,8810);
      travel=ramp(3160,4580);
      closeup=ramp(1760,2770)-ramp(5130,6110)-.44*Math.sin(Math.PI*travel)**2;
      focusOpacity=ramp(2310,2750)-ramp(3160,3550)+ramp(4230,4600)-ramp(5200,5630);
      subject=closeup>0?(travel<.5?3:6):-1;
      range.value=t<0?plan.from*(1-ramp(-plan.close,0)):100*ramp(6060,9540);
      paint();
  }
  scrub.oninput=()=>{
    if(!flight)return;
    stop(true);flight.time=scrub.valueAsNumber;
    frameAt(flight,flight.time);
    if(flight.time>=Number(scrub.max))stop();
  };
  function replay(){
    touched=true;
    if(playing){stop(true);return}
    cancelAnimationFrame(gestureFrame);
    if(picked>=0)choose(-1);
    if(motion.matches||!draw){
      sceneMix=0;glass=false;closeup=0;subject=-1;
      range.value=range.valueAsNumber>=50?0:100;
      stop();paint();return;
    }
    if(!flight){
      const from=range.valueAsNumber;
      flight={time:0,from,yaw,pitch,close:from*15,initial:Math.max(Number(glass),sceneMix)};
      glass=false;
    }
    const plan=flight;
    playing=true;movieMode();
    play.classList.add('playing');
    captions();
    let previous=performance.now();
    function tick(now){
      if(!playing)return;
      const elapsed=plan.time+=Math.max(0,now-previous)*speed;
      previous=Math.max(previous,now);
      frameAt(plan,Math.min(elapsed,9540+plan.close));
      if(elapsed<9540+plan.close)animation=requestAnimationFrame(tick);
      else stop();
    }
    tick(performance.now());
  }
  board.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&solo){interact();solo=false;captions();paint();inspect.focus()}
  });
  range.step='0.1';
  range.oninput=()=>{interact();glass=false;paint()};
  range.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();interact();
    range.value=range.valueAsNumber+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1);
    paint();
  };
  play.onclick=replay;
  $('#xray').onclick=e=>{
    if(range.valueAsNumber<1){chapter(glass||sceneMix>.5?0:1);return}
    interact();glass=!glass;choose(-1);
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
    touched=true;stop(true);canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch,last:performance.now(),velocity:0,moved:false};
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<5)return;
    if(!drag.moved)interact();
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
      const hit=draw.pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
      interact();choose(hit);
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
  motion.addEventListener('change',()=>{interact();paint()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true)});
  function fallback(){
    draw=null;solo=false;picked=-1;stop();callout.hidden=true;canvas.hidden=true;$('.still').hidden=false;
    for(const s of ['.chapters','.angle','#recenter','#xray'])$(s).hidden=true;
    $('#p-gun p').textContent=I18N.t('Confronta le due viste con il cursore.','Compare the two views with the slider.');
  }
  canvas.addEventListener('webglcontextlost',fallback);
  document.addEventListener('dossier:lang',()=>{stop(true);localize();chapterLanguage();if(canvas.hidden)fallback();else paint()});
  new ResizeObserver(paint).observe(board);
  function script(src){
    return new Promise((ok,fail)=>{
      const tag=document.createElement('script');
      tag.src='assets/lab/'+src+'.js?v=506';tag.onload=ok;tag.onerror=fail;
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
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&playing)stop(true);
  }).observe($('#p-gun'));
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
