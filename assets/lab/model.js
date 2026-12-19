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
  light(0xe4f1ff,3,-4,8,5);light(0x9dcfff,5,4,4,-3);light(0xffcd93,2,6,-3,3);
  scene.add(new T.HemisphereLight(0xc3d7ff,0x443b33,.55));
  light(0xe1eaff,2.4,-5,2,6);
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
  grain.repeat.set(.27,.42);
  const mat=(color,metalness=.7,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const blue=mat(0x8192a5),iron=mat(0x555f69),steel=mat(0x9da4ab,.9,.29),black=mat(0x080a0c,.32,.72),rubber=mat(0x1e1e1e,.16,.71),trim=mat(0xa69d8c);
  for(const m of [blue,iron,steel,trim]){m.map=grain;m.bumpMap=grain;m.bumpScale=.035}
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const pen=tile.getContext('2d');
  pen.fillStyle='#111';pen.fillRect(0,0,256,256);
  for(let i=0;i<256;i+=16)for(let k=0;k<256;k+=16){
    pen.fillStyle='#999';pen.beginPath();pen.moveTo(i,k+8);pen.lineTo(i+8,k);pen.lineTo(i+16,k+8);pen.lineTo(i+8,k+16);pen.fill();
    pen.fillStyle='#fff';pen.beginPath();pen.moveTo(i,k+8);pen.lineTo(i+8,k);pen.lineTo(i+16,k+8);pen.fill();
  }
  const check=new T.CanvasTexture(tile);check.wrapS=check.wrapT=T.RepeatWrapping;check.repeat.set(.85,.85);
  const stipple=mat(0x42413f,.23,.61);stipple.bumpMap=check;stipple.bumpScale=.046;stipple.map=check;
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
  const body=part(0,-.28,0);
  plate(body,[[-2.52,.68],[2.25,.68],[2.17,.41],[1.94,.34],[.51,.34],[.38,.22],[-.87,.22],[-1.02,-.08],[-1.46,-1.92],[-1.39,-2.14],[-2.93,-2.14],[-2.27,.03],[-2.34,.26],[-2.72,.38],[-2.84,.53]],.67,iron,0,.055);
  tube(body,[[-1.28,-.48,0],[-.75,-.53,0],[.13,-.53,0],[.39,-.41,0],[.46,.34,0]],.077,iron);
  for(const z of [-.035,.035])tube(body,[[-1.28,-.48,z],[-.75,-.53,z],[.13,-.53,z],[.39,-.41,z],[.46,.34,z]],.068,iron);
  const slide=part(-1.28,1.82,0);
  plate(slide,[[-2.44,.78],[2.7,.78],[2.8,.89],[2.8,1.41],[2.61,1.58],[-2.37,1.58],[-2.52,1.4],[-2.52,.92]],.72,blue,0,.055);
  block(slide,.1,1.59,0,4.92,.045,.53,iron);
  block(slide,-2.17,1.69,0,.32,.135,.43,iron);
  block(slide,2.4,1.675,0,.16,.11,.14,iron);
  for(const side of [1,-1]){
    for(let n=0;n<11;n++){
      const bar=block(slide,-2.25+n*.082,1.16,.421*side,.036,.59,.009,iron,.006);
      bar.rotation.z=-.2;
    }
    block(slide,.16,.867,.418*side,4.96,.018,.006,iron,.002);
    block(slide,.19,1.352,.42*side,1,.35,.015,black);
    block(slide,.19,1.37,.439*side,.94,.285,.014,trim);
    block(slide,.19,1.29,.447*side,.92,.012,.007,iron,.002);
    for(let n=0;n<4;n++) block(slide,2.03+n*.11,1.23,.42*side,.046,.4,.01,iron,.006).rotation.z=-.25;
    for(const [x,y,r] of [[-2.27,.48,.076],[-1.41,.4,.09],[-.95,.49,.06]])cyl(body,x,y,.367*side,r,.08,steel,'z');
    block(body,-1.62,.52,.414*side,.66,.095,.07,blue);
    block(body,1.43,.506,.36*side,1.23,.05,.024,black);
  }
  cyl(slide,2.84,1.24,0,.264,.05,black);
  const shaft=part(1.68,.78,.09);
  cyl(shaft,1.21,1.24,0,.214,3.36,steel);
  block(shaft,-.34,1.24,0,.78,.42,.49,trim);
  cyl(shaft,2.9,1.24,0,.169,.02,black);
  const spring=part(1.45,.49,.15);
  cyl(spring,1.25,.89,0,.061,2.71,iron);
  const spiral=Array.from({length:400},(_,n)=>[.03+n*.0063,.89+.107*Math.sin(n*.32),.107*Math.cos(n*.32)]);
  tube(spring,spiral,.023,steel,480);
  cyl(spring,2.57,.89,0,.134,.09,trim);
  const trigger=part(3.21,-1.45,.24);
  tube(trigger,[[-.56,.31,0],[-.54,-.04,0],[-.39,-.29,0],[-.22,-.37,0]],.092,blue);
  const back=part(-1.15,.42,.27);
  plate(back,[[-2.56,.55],[-2.78,1.14],[-2.97,1.26],[-2.83,1.4],[-2.58,1.17],[-2.42,.84]],.25,trim);
  const mag=part(.21,-2.16,0);
  plate(mag,[[-2.64,-2.16],[-2.07,-.21],[-1.24,-.21],[-1.8,-2.16]],.49,blue);
  for(let n=0;n<5;n++)cyl(mag,-1.66-n*.092,-.44-n*.31,.284,.056,.014,black,'z');
  block(mag,-2.18,-2.24,0,1.49,.104,.75,iron,.032);
  for(const side of [1,-1]){
    const panel=part(side===1?3.21:-3.24,-.56,side*1.16);
    plate(panel,[[-2.78,-2.03],[-2.2,-.01],[-2.06,.1],[-1.21,.1],[-1.13,-.07],[-1.61,-2.03]],.122,rubber,.446*side,.054);
    plate(panel,[[-2.65,-1.91],[-2.12,-.07],[-1.26,-.07],[-1.71,-1.91]],.012,stipple,.571*side,.014);
    for(const [x,y] of [[-1.74,-.31],[-2.16,-1.71]]){
      cyl(panel,x,y,.598*side,.122,.025,black,'z');
      cyl(panel,x,y,.618*side,.087,.028,trim,'z');
      block(panel,x,y,.639*side,.13,.025,.009,black,.002).rotation.z=.62;
    }
  }
  const bounds=new T.Box3(),center=new V(),extent=new V();
  let width=0,height=0;
  function draw(k,yaw,pitch,xray){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;engine.setPixelRatio(Math.min(2,devicePixelRatio));engine.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    groups.forEach(({g,to})=>g.position.copy(to).multiplyScalar(k));
    for(const m of [blue,iron,rubber,stipple]) {
      m.transparent=xray;m.opacity=xray?.32:1;m.depthWrite=!xray;
    }
    model.rotation.set(pitch,yaw+.14*Math.sin(k*Math.PI),-.035,'YXZ');
    bounds.setFromObject(model);bounds.getCenter(center);bounds.getSize(extent);
    camera.position.copy(center);
    camera.position.z+=Math.max(extent.y,extent.x/camera.aspect)*2.38+extent.z*.48;
    engine.render(scene,camera);
  }
  const ray = new T.Raycaster();
  let selected = -1;
  draw.select = (index) => {
    if(selected>=0) groups[selected].g.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.material.dispose();
      obj.material=obj.userData.base;
    });
    selected=index;
    if(index>=0) groups[index].g.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.userData.base=obj.material;
      obj.material=obj.material.clone();
      obj.material.emissive.set(0x86391a);
    });
  };
  draw.pick = (x,y) => {
    ray.setFromCamera({x,y},camera);
    const hit=ray.intersectObject(model,true)[0];
    const index=hit?groups.findIndex(item=>item.g===hit.object.parent):-1;
    return index===selected?-1:index;
  };
  return draw;
};
