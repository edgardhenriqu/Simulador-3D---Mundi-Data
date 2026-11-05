// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: materials, baseScale, center, P, height, floors, wallMeshes, wallsHeight, button
// Usa de visual.js: surface, grain, cabinet, addMesh
// ----
// Pátio técnico do térreo: acabamento fotográfico, mantendo as posições da D04.
// Alturas, ferragens e trajetos aparentes são ilustrativos, sem cotas na fotografia.
(() => {
  const floor = floors.ter;
  const finish = new THREE.Group();
  floor.wallGroup.add(finish);
  const grey = new THREE.MeshStandardMaterial({color: 0x666d6d, roughness: 0.93});
  const seam = new THREE.MeshStandardMaterial({color: 0x424a49, roughness: 0.9});
  const cabinet = new THREE.MeshStandardMaterial({color: 0xa6aaa0, roughness: 0.72, metalness: 0.18});
  const black = new THREE.MeshStandardMaterial({color: 0x202825, roughness: 0.7});
  const yellow = new THREE.MeshStandardMaterial({color: 0xd9bd32, roughness: 0.55, metalness: 0.3});
  const metal = new THREE.MeshStandardMaterial({color: 0x909c99, roughness: 0.65, metalness: 0.35});
  const red = new THREE.MeshStandardMaterial({color: 0xaf3028, roughness: 0.8});
  const lamp = new THREE.MeshStandardMaterial({color: 0xffeee0, emissive: 0xffe4c5, emissiveIntensity: 1.2});
  const cube = (g,w,h,d,m,x,y,z) => addMesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function tube(g,a,b,r=0.025,m=metal) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b), delta = end.clone().sub(start);
    const mesh = addMesh(g,new THREE.CylinderGeometry(r,r,delta.length(),10),m,...start.clone().add(end).multiplyScalar(.5).toArray());
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    return mesh;
  }
  function at(x,z) {
    const g = new THREE.Group(), p = P(x,z);
    g.position.set(p[0],0,p[1]); finish.add(g); return g;
  }
  // Paredes: preserva material e alturas originais do modelo.
  // Canaleta junto à parede. O corredor mantém o piso original, sem sobreposição com juntas.
  const ground = new THREE.MeshStandardMaterial({color: 0x85877f, roughness: .97, bumpMap: grain, bumpScale: .008});
  const drain = at(1194,641);
  cube(drain,.16,.025,3.6,black,0,.016,0);
  for(let z=-1.75;z<1.8;z+=.12) cube(drain,.15,.015,.025,metal,0,.035,z);
  // Gabinetes existentes: conserva posição, volume e identificação da planta.
  for (const mesh of floor.equipGroup.children) {
    const name = mesh.userData.name;
    if (name!=='QD-OLD-1') continue;
    const p = mesh.geometry.parameters;
    mesh.clear(); mesh.material = cabinet;
    const front = new THREE.Group(); mesh.add(front);
    const control = name==='QD-OLD-1';
    front.rotation.y = control ? Math.PI/2 : Math.PI;
    const w = control?p.depth:p.width, d = control?p.width:p.depth;
    cube(front,w-.06,p.height-.15,.025,grey,0,0,d/2+.015);
    cube(front,w-.09,p.height-.18,.03,cabinet,0,0,d/2+.035);
    cube(front,.025,.2,.04,black,w/2-.12,-.1,d/2+.07);
    cube(front,w+.02,.09,d+.02,black,0,-p.height/2+.045,0);
    const rows = control?3:2;
    for(let row=0;row<rows;row++) for(let col=0;col<3;col++) {
      const lit = control && row===2;
      const m = lit ? new THREE.MeshStandardMaterial({color:0xe74732,emissive:0xff2510,emissiveIntensity:.9}) : black;
      const button = addMesh(front,new THREE.CylinderGeometry(.025,.025,.018,12),m,(col-1)*.12,.45-row*.13,d/2+.065);
      button.rotation.x = Math.PI/2;
    }
    if(control) for(const x of [-w*.3,0,w*.3]) tube(front,[x,-p.height/2,0],[x,-p.height/2-.12,0],.022,black);
    mesh.userData.detail += ' Gabinete detalhado conforme referência fotográfica; ferragens e sinalizadores ilustrativos.';
  }
  // Tanques verticais e escadas marinheiro voltadas para o corredor a leste.
  for(const mesh of floor.equipGroup.children) {
    if(!/^TQ-0[12]$/.test(mesh.userData.name||'')) continue;
    const p=mesh.geometry.parameters, r=p.radiusTop, h=4.2;
    mesh.clear(); mesh.geometry=new THREE.CylinderGeometry(r,r,h,40);
    mesh.position.y=h/2; mesh.material=metal;
    for(const y of [-h/2+.12,0,h/2-.12]) {
      const ring=addMesh(mesh,new THREE.TorusGeometry(r+.015,.025,8,48),seam,0,y,0); ring.rotation.x=Math.PI/2;
    }
    addMesh(mesh,new THREE.CylinderGeometry(.12,.12,.16,12),black,0,h/2+.08,0);
    const ladder=new THREE.Group(); mesh.add(ladder);
    ladder.position.set(r+.22,-h/2,0);
    for(const z of [-.25,.25]) tube(ladder,[0,.12,z],[0,h+.85,z],.025,yellow);
    for(let y=.2;y<h+.1;y+=.28) tube(ladder,[0,y,-.25],[0,y,.25],.022,metal);
    // Arcos semicirculares abertos para o tanque e proteção no lado externo.
    for(let y=1.9;y<h+.9;y+=.6) {
      const points=[];
      for(let i=0;i<=20;i++) { const a=-Math.PI/2+i*Math.PI/20;points.push(new THREE.Vector3(.42*Math.cos(a),y,.42*Math.sin(a))); }
      addMesh(ladder,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.018,6,false),yellow,0,0,0);
    }
    for(const a of [-Math.PI/2,-Math.PI/4,0,Math.PI/4,Math.PI/2])
      tube(ladder,[.42*Math.cos(a),1.9,.42*Math.sin(a)],[.42*Math.cos(a),h+.85,.42*Math.sin(a)],.014,yellow);
    mesh.userData.detail += ' Aspecto vertical e escada com proteção amarela conforme foto. Altura de 4,20 m ilustrativa; posição e diâmetro mantidos.';
  }
  // Bombas existentes: base, motor, voluta e conexões aparentes no lugar dos blocos azuis.
  for(const mesh of floor.equipGroup.children) {
    if(!/^Bomba B-0[12]$/.test(mesh.userData.name||'')) continue;
    const p=mesh.geometry.parameters;
    mesh.clear();mesh.material=black;
    mesh.geometry=new THREE.BoxGeometry(p.width,.12,p.depth);
    mesh.position.y=.24;
    const motor=addMesh(mesh,new THREE.CylinderGeometry(.18,.18,.42,20),grey,0,.3,0);
    motor.rotation.x=Math.PI/2;
    for(let z=-.18;z<=.18;z+=.06) {
      const ring=addMesh(mesh,new THREE.TorusGeometry(.185,.012,6,20),black,0,.3,z);
      ring.rotation.y=0;
    }
    addMesh(mesh,new THREE.SphereGeometry(.2,16,12),black,0,.22,p.depth*.25);
    tube(mesh,[0,.22,p.depth*.3],[0,.22,p.depth*.48],.055,metal);
    tube(mesh,[0,.22,p.depth*.48],[0,.65,p.depth*.48],.055,metal);
    mesh.userData.detail += ' Conjunto sobre base metálica na bacia de contenção, com coletores, válvulas e manômetros inspirados na foto. Posição da D04 preservada; trajetos e diâmetros ilustrativos.';
  }
  // B-01/B-02: bacia baixa branca e plataforma comum, sem parede adicional sobre o muro dos tanques.
  const pumpBase = at(1019,495);
  const basinWidth=1.65, basinLength=2.65, basinWall=.12;
  cube(pumpBase,basinWidth,.08,basinLength,ground,0,.04,0);
  for(const side of [-1,1]) {
    cube(pumpBase,basinWall,.25,basinLength,materials.wall,side*(basinWidth-basinWall)/2,.125,0);
    cube(pumpBase,basinWidth,.25,basinWall,materials.wall,0,.125,side*(basinLength-basinWall)/2);
  }
  const brickTexture=surface((g,w,h)=>{
    g.fillStyle='#c49e81';g.fillRect(0,0,w,h);
    const rows=8, rowHeight=h/rows, brickWidth=w/4;
    for(let row=0;row<rows;row++) for(let col=-1;col<5;col++) {
      g.fillStyle=['#ac7253','#b57c58','#bf8963'][(row+col+6)%3];
      g.fillRect(col*brickWidth+(row%2)*brickWidth/2+2,row*rowHeight+2,brickWidth-4,rowHeight-4);
    }
  },256,256);
  function brickFace(width,height) {
    const texture=brickTexture.clone();
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(width/.88,height/.52);
    texture.needsUpdate=true;
    return new THREE.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.003,roughness:.95});
  }
  function brickWall(mesh) {
    const p=mesh.geometry.parameters;
    const end=brickFace(p.depth,p.height),top=brickFace(p.width,p.depth),face=brickFace(p.width,p.height);
    mesh.material=[end,end,top,top,face,face];
  }
  // Todo o perímetro da bacia dos tanques da D04: tijolos nas duas faces, pontas e topo.
  const tankWalls=floor.walls.filter(([x,z,u,v])=>
    Math.min(x,u)>742 && Math.max(x,u)<1002 && Math.min(z,v)>422 && Math.max(z,v)<539);
  for(const mesh of wallMeshes) {
    if(mesh.parent!==floor.wallGroup) continue;
    const x=mesh.position.x/baseScale+center[0],z=mesh.position.z/baseScale+center[1];
    if(tankWalls.some(([a,b,c,d])=>Math.abs(x-(a+c)/2)<.01 && Math.abs(z-(b+d)/2)<.01))
      brickWall(mesh);
  }
  floor.obstacles.push({x:pumpBase.position.x,z:pumpBase.position.z,w:basinWidth,d:basinLength,a:0});
  const skid=new THREE.Group();
  skid.position.copy(pumpBase.position);floor.equipGroup.add(skid);
  for(const x of [-.5,.35]) {
    cube(skid,.08,.12,2.25,black,x,.15,0);
    for(const z of [-.95,.95]) cube(skid,.1,.16,.12,black,x,.08,z);
  }
  for(const z of [-1,0,1]) cube(skid,.95,.1,.08,black,-.075,.17,z);
  // Dois coletores paralelos e ramais individuais. Não atravessam a faixa de circulação.
  for(const x of [-.58,.55]) tube(skid,[x,.53,-1.12],[x,.53,1.12],.065,black);
  function valve(group,x,y,z) {
    addMesh(group,new THREE.SphereGeometry(.085,12,8),metal,x,y,z);
    tube(group,[x,y,z],[x,y+.18,z],.018,metal);
    const wheel=addMesh(group,new THREE.TorusGeometry(.10,.014,6,20),black,x,y+.19,z);
    wheel.rotation.x=Math.PI/2;
    tube(group,[x-.1,y+.19,z],[x+.1,y+.19,z],.012,black);
    tube(group,[x,y+.19,z-.1],[x,y+.19,z+.1],.012,black);
  }
  for(const z of [480.636,509.608]) {
    const offset=(z-495)*baseScale, px=(1012.984-1019)*baseScale;
    tube(skid,[-.58,.53,offset],[px,.53,offset],.045,black);
    tube(skid,[px,.53,offset],[.55,.53,offset],.045,black);
    valve(skid,.32,.53,offset);
    for(const x of [-.48,.15,.46]) {
      const flange=addMesh(skid,new THREE.CylinderGeometry(.085,.085,.035,16),metal,x,.53,offset);
      flange.rotation.z=Math.PI/2;
    }
    tube(skid,[.4,.53,offset],[.4,.91,offset],.014,metal);
    const gauge=addMesh(skid,new THREE.CylinderGeometry(.07,.07,.035,20),cabinet,.4,.94,offset);
    gauge.rotation.z=Math.PI/2;
    tube(skid,[.422,.94,offset],[.422,.975,offset+.02],.005,black);
  }
  // Tubos aparentes junto à parede dos tanques, com descidas para os coletores.
  const pipework=new THREE.Group();floor.equipGroup.add(pipework);
  const west=P(750,547),east=P(1034,547),header=P(1034,526);
  for(let i=0;i<3;i++) {
    const y=2.05+i*.16, z=west[1]+i*.09;
    tube(pipework,[west[0],y,z],[east[0],y,z],.028,metal);
    tube(pipework,[east[0],y,z],[east[0],y,header[1]],.028,metal);
    tube(pipework,[east[0],y,header[1]],[east[0],.53,header[1]],.028,metal);
  }
  for(const x of [770,850,930,1025]) {
    const q=P(x,547);tube(pipework,[q[0],1.92,q[1]-.05],[q[0],2.5,q[1]-.05],.018,black);
    tube(pipework,[q[0],1.92,q[1]-.05],[q[0],1.92,q[1]+.25],.018,black);
  }
  // Extintor junto à parede frontal e luminária alta do pátio.
  const extinguisher=at(1196,656);
  addMesh(extinguisher,new THREE.CylinderGeometry(.13,.16,.72,16),red,0,.43,0);
  addMesh(extinguisher,new THREE.SphereGeometry(.13,12,8),red,0,.79,0);
  cube(extinguisher,.13,.08,.05,black,0,.92,0);
  tube(extinguisher,[.09,.86,0],[.2,.25,0],.018,black);
  cube(extinguisher,.08,.31,.015,cabinet,.13,.5,0);
  floor.obstacles.push({x:extinguisher.position.x,z:extinguisher.position.z,w:.4,d:.4,a:0});
  const lighting=at(1193,572);
  tube(lighting,[0,.1,0],[0,4.35,0],.028,metal);
  tube(lighting,[0,4.35,0],[.45,4.35,0],.028,metal);
  cube(lighting,.25,.09,.18,black,.45,4.3,0);
  cube(lighting,.2,.02,.14,lamp,.45,4.245,0);
  const light=new THREE.PointLight(0xffedda,.8,11,2);light.position.set(.45,4.1,0);lighting.add(light);
  wallsHeight();
})();
