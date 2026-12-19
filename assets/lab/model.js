/* Fictional exhibition prop. The pieces and travel paths are artistic approximations. */
window.createExhibit = function(canvas) {
  const T=Studio3D, V=T.Vector3;
  const engine=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  engine.toneMapping=T.ACESFilmicToneMapping;
  engine.toneMappingExposure=1.28;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(26,1,.1,100);
  const pmrem=new T.PMREMGenerator(engine), room=new T.RoomEnvironment();
  scene.environment=pmrem.fromScene(room,.015).texture;
  pmrem.dispose();room.dispose();
  const model=new T.Group();
  scene.add(model);
  function light(color,power,x,y,z){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
  }
  light(0xe4f1ff,3,-4,8,5);light(0x9dcfff,5,4,4,-3);light(0xffcd93,3,6,-3,3);
  scene.add(new T.HemisphereLight(0xc3d7ff,0x443b33,.55));
  light(0xe1eaff,2.1,-5,1.3,6);
  const metal=document.createElement('canvas');
  metal.width=metal.height=512;
  const brush=metal.getContext('2d');
  let seed=5;
  function noise(){seed=seed*16807%2147483647;return seed/2147483647}
  const grade=brush.createLinearGradient(0,0,180,512);
  ['#ddd','#888','#ddd','#fff','#999'].forEach((col,i)=>grade.addColorStop(i/4,col));
  brush.fillStyle=grade;brush.fillRect(0,0,512,512);
  for(let n=0;n<28000;n++){
    brush.fillStyle=noise()>.5?'#00000012':'#ffffff21';
    brush.fillRect(noise()*512,noise()*512,noise()*42,.7);
  }
  const grain=new T.CanvasTexture(metal);grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.repeat.set(.163,.30);grain.offset.set(.47,.52);
  const mat=(color,metalness=.7,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const blue=mat(0x596572),iron=mat(0x434b54),steel=mat(0x9da4ab,.9,.29),black=mat(0x080a0c,.32,.72),rubber=mat(0x292a2c,.16,.71),trim=mat(0x918679);
  const brass=mat(0xd2a36e,.79,.31);
  for(const m of [blue,iron,steel,trim]){m.map=grain;m.bumpMap=grain;m.bumpScale=.074}
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const pen=tile.getContext('2d');
  pen.fillStyle='#111';pen.fillRect(0,0,256,256);
  for(let i=0;i<256;i+=16)for(let k=0;k<256;k+=16){
    pen.fillStyle='#999';pen.beginPath();pen.moveTo(i,k+8);pen.lineTo(i+8,k);pen.lineTo(i+16,k+8);pen.lineTo(i+8,k+16);pen.fill();
    pen.fillStyle='#fff';pen.beginPath();pen.moveTo(i,k+8);pen.lineTo(i+8,k);pen.lineTo(i+16,k+8);pen.fill();
  }
  const check=new T.CanvasTexture(tile);check.wrapS=check.wrapT=T.RepeatWrapping;check.repeat.set(1.48,1.48);
  const stipple=mat(0x5d5851,.23,.61);stipple.bumpMap=check;stipple.bumpScale=.046;stipple.map=check;
  const groups=[];
  function part(x,y,z,angle=0){
    const g=new T.Group();model.add(g);groups.push({g,to:new V(x,y,z),angle});return g;
  }
  function attach(g,geo,m,x=0,y=0,z=0){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function plate(g,path,d,m,z=0,b=.028){
    const s=new T.Shape(path.map(([x,y])=>new V(x,y,0)));
    const geo=new T.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:4});
    return attach(g,geo,m,0,0,z-d/2);
  }
  function block(g,x,y,z,w,h,d,m,b=.018){
    const o=plate(g,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,m,0,b);
    o.position.set(x,y,z-d/2);return o;
  }
  function cyl(g,x,y,z,r,len,m,axis='x'){
    const o=attach(g,new T.CylinderGeometry(r,r,len,36),m,x,y,z);
    if(axis==='x')o.rotation.z=Math.PI/2;else if(axis==='z')o.rotation.x=Math.PI/2;return o;
  }
  function tube(g,points,r,m,segments=40){
    return attach(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),segments,r,10,false),m);
  }
  // Sculpted contours and engraved surfaces of an imaginary museum prop.
  function contour(group,path,depth,material,z=0,bevel=.02){
    const shape=new T.Shape();
    for(const [op,...values] of path)shape[op](...values);
    return attach(group,new T.ExtrudeGeometry(shape,{curveSegments:12,depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5}),material,0,0,z-depth/2);
  }
  const M="moveTo",L="lineTo",Q="quadraticCurveTo",C="bezierCurveTo";
  function stud(g,x,y,z,r,side){
    cyl(g,x,y,z,r,.026,black,'z');
    cyl(g,x,y,z+side*.014,r*.82,.026,steel,'z');
    cyl(g,x,y,z+side*.029,r*.64,.009,iron,'z');
    block(g,x,y,z+side*.037,r*.94,.016,.005,black,.002).rotation.z=.62;
  }
  const body=part(0,-.29,0);
  contour(body,[[M,-2.61,.69],[L,2.38,.69],[L,2.34,.4],[Q,2.31,.29,2.16,.29],[L,.72,.29],[Q,.47,.29,.45,.14],[L,.38,.09],[L,-.83,.09],[Q,-1.02,.08,-1.06,-.31],[L,-1.51,-1.9],[Q,-1.53,-2.02,-1.41,-2.13],[L,-2.96,-2.13],[Q,-2.89,-1.31,-2.53,-.42],[C,-2.24,.19,-2.48,.29,-2.91,.37],[Q,-3.04,.49,-3,.58],[Q,-2.75,.52,-2.61,.69]],.65,iron,0,.052);
  contour(body,[[M,-1.2,-.55],[Q,-.87,-.46,-.56,-.52],[L,.06,-.55],[Q,.41,-.55,.39,-.27],[L,.34,.21],[L,.57,.26],[L,.53,-.38],[Q,.53,-.73,.11,-.72],[L,-.85,-.68],[Q,-1.05,-.65,-1.31,-.85]],.29,iron,0,.032);
  for(const side of [1,-1]){
    plate(body,[[-2.62,-1.92],[-2.02,-.16],[-1.41,-.16],[-1.85,-1.92]],.012,black,.384*side,.014);
    plate(body,[[-2.44,-1.78],[-1.96,-.26],[-1.54,-.26],[-1.95,-1.78]],.012,iron,.404*side,.01);
    for(const [x,y] of [[-1.74,-.31],[-2.16,-1.71]])stud(body,x,y,.421*side,.108,side);
  }
  const slide=part(-1.06,1.93,0);
  contour(slide,[[M,-2.38,.79],[L,2.59,.79],[Q,2.83,.79,2.83,1.03],[L,2.83,1.38],[Q,2.78,1.57,2.46,1.59],[L,-2.37,1.59],[Q,-2.58,1.55,-2.58,1.33],[L,-2.58,.95],[Q,-2.54,.8,-2.38,.79]],.67,blue,0,.076);
  block(slide,.08,1.62,0,4.84,.046,.44,iron);
  plate(slide,[[-2.4,1.62],[-2.38,1.8],[-2.24,1.83],[-1.95,1.65]],.5,iron,0,.018);
  block(slide,2.43,1.688,0,.19,.108,.15,iron);
  cyl(slide,2.45,1.704,0,.032,.17,brass,'z');
  for(const side of [1,-1]){
    const Z=side*.418;
    plate(slide,[[-2.46,1.46],[2.65,1.46],[2.46,1.57],[-2.36,1.57]],.012,iron,Z,.006);
    block(slide,.09,.868,Z,5.04,.036,.014,iron,.006);
    block(slide,.68,.97,Z,2.29,.018,.018,steel,.003);
    for(let n=0;n<16;n++){
      const x=-2.38+n*.069;
      block(slide,x,1.18,Z,.035,.532,.016,black,.005).rotation.z=-.26;
      block(slide,x+.024,1.18,Z,.009,.532,.019,blue,.002).rotation.z=-.26;
    }
    for(let n=0;n<6;n++)block(slide,1.86+n*.104,1.16,Z,.037,.471,.009,iron,.01).rotation.z=-.26;
    plate(slide,[[-.27,1.14],[.68,1.14],[.76,1.51],[-.27,1.51]],.022,black,Z,.01);
    plate(slide,[[-.23,1.18],[.65,1.18],[.71,1.51],[-.23,1.51]],.026,trim,Z+side*.014,.012);
    block(slide,.23,1.257,side*.463,.87,.014,.006,iron,.002);
    for(const [x,y,r] of [[-2.31,.473,.078],[-1.43,.41,.09],[-.91,.39,.065],[-1.17,.23,.053]])stud(body,x,y,.374*side,r,side);
    plate(body,[[-2.15,.42],[-2.07,.59],[-1.59,.61],[-1.53,.5],[-1.63,.43]],.079,blue,.409*side,.021);
    for(let i=0;i<8;i++)block(body,-2.04+.052*i,.526,side*.475,.018,.08,.008,iron,.005).rotation.z=-.22;
    plate(body,[[-.42,.51],[.19,.51],[.34,.61],[-.42,.61]],.056,blue,.4*side,.019);
    stud(body,-.45,.54,side*.41,.115,side);
    block(body,1.43,.535,side*.382,1.69,.062,.015,black,.004);
    for(let k=0;k<4;k++)block(body,1.43+k*.233,.335,side*.338,.09,.089,.056,black,.006);
    for(let k=0;k<12;k++)block(body,-1.159-k*.026,-.75-.095*k,side*.227,.044,.024,.19,rubber,.006);
  }
  cyl(slide,2.866,1.247,0,.268,.086,iron);
  cyl(slide,2.91,1.247,0,.226,.018,steel);
  cyl(slide,2.923,1.247,0,.179,.018,black);
  const shaft=part(1.69,.832,.04);
  cyl(shaft,1.21,1.24,0,.211,3.349,steel);
  block(shaft,-.34,1.24,0,.78,.42,.49,trim,.04);
  for(let k=0;k<3;k++)cyl(shaft,.127+.079*k,1.24,0,.22,.036,iron);
  cyl(shaft,2.89,1.24,0,.157,.021,black);
  const spring=part(1.61,.36,.19);
  cyl(spring,1.25,.89,0,.052,2.71,iron);
  const spiral=Array.from({length:400},(_,n)=>[.03+n*.0063,.89+.107*Math.sin(n*.32),.107*Math.cos(n*.32)]);
  tube(spring,spiral,.023,steel,480);
  for(const x of [-.045,2.57])cyl(spring,x,.89,0,.147,.101,trim);
  const trigger=part(3.54,-1.32,.24);
  contour(trigger,[[M,-.69,.25],[L,-.4,.25],[Q,-.56,-.15,-.21,-.37],[Q,-.46,-.41,-.6,-.19],[Q,-.7,.01,-.69,.25]],.194,blue);
  const back=part(-1.06,.51,.28);
  contour(back,[[M,-2.54,.59],[Q,-2.74,1.11,-2.99,1.14],[L,-2.9,1.33],[Q,-2.43,1.22,-2.42,.84]],.25,trim);
  const mag=part(.69,-2.56,0);
  plate(mag,[[-2.64,-2.16],[-2.07,-.21],[-1.24,-.21],[-1.8,-2.16]],.49,blue);
  for(let side of [-1,1]){
    for(let n=0;n<5;n++)cyl(mag,-1.66-n*.092,-.44-n*.31,.284*side,.056,.014,black,'z');
    for(let x of [-2.27,-1.73])block(mag,x,-1.23,.275*side,.035,1.67,.022,iron,.008).rotation.z=-.297;
  }
  block(mag,-2.18,-2.24,0,1.49,.104,.75,iron,.043);
  for(const side of [1,-1]){
    const panel=part(side===1?3.52:-3.94,-.82,side*1.03);
    contour(panel,[[M,-2.78,-1.99],[Q,-2.72,-1.5,-2.2,-.07],[Q,-2.13,.14,-1.96,.14],[L,-1.36,.14],[Q,-1.19,.08,-1.23,-.15],[L,-1.64,-1.99],[Q,-1.67,-2.05,-1.79,-2.05],[L,-2.7,-2.05]],.122,rubber,.446*side,.062);
    plate(panel,[[-2.64,-1.92],[-2.12,-.07],[-1.32,-.07],[-1.75,-1.92]],.012,stipple,.575*side,.022);
    plate(panel,[[-2.65,-1.95],[-2.1,-.01],[-1.28,-.01],[-1.72,-1.95]],.018,iron,.322*side,.012);
    for(let n=0;n<6;n++)block(panel,-1.76-n*.072,-.35-n*.255,.299*side,.49,.079,.014,black,.012);
    for(const [x,y] of [[-1.74,-.31],[-2.16,-1.71]])stud(panel,x,y,.609*side,.122,side);
    cyl(panel,-1.935,-.965,.603*side,.22,.03,black,'z');
    cyl(panel,-1.935,-.965,.625*side,.185,.022,trim,'z');
    cyl(panel,-1.935,-.965,.64*side,.151,.02,iron,'z');
    for(let n=0;n<3;n++)block(panel,-2.003+n*.065,-.966,.657*side,.021,.131,.013,brass,.005).rotation.z=-.3;
  }
  // Cache local bounds once. Keep the framing stable while the camera turns.
  const box=new T.Box3(),center=new V(),extent=new V(),scratch=new T.Box3();
  const phases=[[0,.94],[0,.76],[.18,.87],[.31,.98],[.2,.96],[.13,.77],[.01,.76],[.04,.84],[.06,.86]];
  const accents=[0,-.045,.038,.045,.18,-.21,.04,.13,-.14];
  // Glass pass over the existing prop, controlled by a travelling light plane.
  const scan={value:0};
  const shell=mat(0x688195,.64,.34);
  shell.transparent=true;shell.depthWrite=false;
  shell.onBeforeCompile=program=>{
    program.uniforms.uScan=scan;
    program.vertexShader='varying vec3 vSurface;\n'+program.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n vSurface=(modelMatrix*vec4(transformed,1.)).xyz;');
    program.fragmentShader='uniform float uScan; varying vec3 vSurface;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
      float edge = pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.1);
      float pos = vSurface.x + vSurface.y*.25;
      float plane = mix(-6.,6.,uScan);
      float transition = 1.-smoothstep(plane-.44,plane+.44,pos);
      float beam = exp(-24.*abs(pos-plane)) * step(.005,uScan)*(1.-step(.995,uScan));
      vec2 grid = abs(fract(vSurface.xy*3.0)-.5);
      float line = 1.-smoothstep(.0,.018,min(grid.x,grid.y));
      vec3 tint = vec3(.035,.38,.55);
      outgoingLight = mix(outgoingLight,vec3(.012,.065,.10)+outgoingLight*.34+tint*(2.2*edge+.09*line),transition);
      outgoingLight += vec3(.12,.95,1.)*beam*3.;
      diffuseColor.a = mix(1.,clamp(.115+edge*.79+.036*line,.1,.91),transition);
      diffuseColor.a=max(diffuseColor.a,beam);
      #include <opaque_fragment>
    `);
  };
  const amber=mat(0xe2924b,.72,.3), silver=mat(0xb7d6e0,.82,.22);
  amber.emissive.set(0x572308);
  const target=new V(),pin=new V();
  const overlays=new Map();
  function glassFor(base){
    if(!overlays.has(base)){
      const copy=base.clone();
      copy.transparent=true;copy.depthWrite=false;
      copy.onBeforeCompile=shell.onBeforeCompile;
      overlays.set(base,copy);
    }
    return overlays.get(base);
  }
  const highlight=mat(0xd0a974,.67,.29);
  highlight.emissive.set(0x503017);
  const ray = new T.Raycaster();
  let selected=-1,previous, width=0,height=0;
  groups.forEach(item=>{
    item.bounds=new T.Box3().setFromObject(item.g);
    item.pivot=item.bounds.getCenter(new V());
    item.g.traverse(o=>{if(o.isMesh)o.userData.original=o.material});
  });
  function tint(xray,isolate){
    const token=selected+':'+xray+':'+isolate;
    if(previous===token)return;
    previous=token;
    groups.forEach(({g},i)=>g.traverse(o=>{
      if(!o.isMesh)return;
      const base=o.userData.original;
      const outside=[0,1,7,8].includes(i);
      if(!isolate && i===selected && base!==black)o.material=highlight;
      else if(!xray)o.material=base;
      else if(outside)o.material=glassFor(base);
      else o.material=base===black?base:(i===3 || base===steel && i===6?silver:amber);
    }));
  }
  function draw(k,yaw,pitch,xray,isolate=false,closeup=0,subject=-1,travel=0){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;engine.setPixelRatio(Math.min(2,devicePixelRatio));engine.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    scan.value=isolate?0:xray;
    tint(xray>0&&!isolate,isolate);
    groups.forEach(({g,to,pivot},i)=>{
      const [a,b]=phases[i];
      const u=Math.min(1,Math.max(0,(k-a)/(b-a)));
      const f=u*u*(3-2*u);
      const arc=Math.sin(f*Math.PI);
      g.rotation.set(0,arc*accents[i],accents[i]*f);
      g.position.copy(pivot).applyQuaternion(g.quaternion).negate().add(pivot).addScaledVector(to,f);
      g.position.z+=arc*accents[i]*2;
    });
    model.rotation.set(pitch,yaw,-.035,'YXZ');
    model.updateMatrixWorld(true);
    box.makeEmpty();
    groups.forEach(({bounds,g})=>box.union(scratch.copy(bounds).applyMatrix4(g.matrixWorld)));
    box.getCenter(center);box.getSize(extent);
    groups.forEach(({g},i)=>g.visible=!isolate||selected<0||selected===i);
    if(isolate&&selected>=0){
      const item=groups[selected];
      scratch.copy(item.bounds).applyMatrix4(item.g.matrixWorld);
      scratch.getCenter(center);scratch.getSize(extent);
    }
    const tracked=subject>=0?groups[subject]:null;
    if(tracked&&!isolate){
      // Glide between the two moving focal points in world space.
      const start=groups[3], end=groups[6];
      pin.copy(start.pivot).applyMatrix4(start.g.matrixWorld);
      pin.lerp(target.copy(end.pivot).applyMatrix4(end.g.matrixWorld),travel);
      target.copy(tracked.pivot).applyMatrix4(tracked.g.matrixWorld);
      center.lerp(pin,.72*closeup);
    }
    camera.position.copy(center);
    const depth=Math.max(extent.y,extent.x/camera.aspect)*2.34+extent.z*.45;
    camera.position.z+=depth/(1+closeup*.75);
    engine.render(scene,camera);
    if(tracked&&!isolate){
      pin.copy(target).project(camera);
      return [(pin.x+1)*50,(1-pin.y)*50];
    }
  }
  draw.select=index=>{selected=index};
  draw.pick=(x,y)=>{
    ray.setFromCamera({x,y},camera);
    const hit=ray.intersectObject(model,true).find(h=>h.object.parent.visible && (scan.value<.9 || !h.object.material.transparent));
    const index=hit?groups.findIndex(item=>item.g===hit.object.parent):-1;
    return index===selected?-1:index;
  };
  return draw;
};
