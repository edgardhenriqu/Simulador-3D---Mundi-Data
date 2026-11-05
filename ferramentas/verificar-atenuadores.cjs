// Confere as geometrias dos atenuadores e as portas da cobertura, executando trechos dos acabamentos fora do navegador.
// Uso (na pasta MundiData3D): runtime\node.exe ferramentas\verificar-atenuadores.cjs  (também roda em ferramentas\testar.cjs)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert/strict');
const app = path.join(__dirname, '..', 'app');
const THREE = require(path.join(app, 'vendor', 'three.module.js')); // Node 22+ carrega módulos ES com require.
const baseScale = 0.035277777777777776;
const context = {window: {}, THREE, baseScale, height: 2.7, materials: {wall: new THREE.MeshStandardMaterial()}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(app, 'edicao', 'cobertura.js'), 'utf8'), context);
const cob = context.cob = {equipGroup: new THREE.Group(), wallGroup: new THREE.Group()};
const entries = context.window.PAVIMENTOS_EDITAVEIS.cob.equipment.filter(e => e.name.startsWith('Atenuador '));
context.addMesh = (parent, geo, material, x, y, z) => {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};
context.box = (f, x, z, w, d, h, material, group, a, y) => {
  assert(w > 0 && d > 0 && h > 0);
  return context.addMesh(group, new THREE.BoxGeometry(w * baseScale, h, d * baseScale), material, x * baseScale, y + h / 2, z * baseScale);
};
for (const e of entries) {
  const mesh = context.addMesh(cob.equipGroup, new THREE.BoxGeometry((e.w - .8) * baseScale, e.h, (e.d - .8) * baseScale), context.materials.wall, e.x * baseScale, e.h / 2, e.z * baseScale);
  mesh.userData.name = e.name;
}
// Junta os scripts de acabamento na ordem do index.html; os trechos abaixo são localizados por marcadores do código.
const source = [...fs.readFileSync(path.join(app, 'index.html'), 'utf8').matchAll(/src="(js\/acabamentos\/[^"]+)"/g)]
  .map(m => fs.readFileSync(path.join(app, m[1]), 'utf8'))
  .join('\n');
vm.runInContext(source.slice(source.indexOf('const attenuatorOpenings ='), source.indexOf('// Portas da cobertura nos vãos')), context);
const expected = [[1, 1, 8.7], [6.47, 2.3, 1.2], [1.5, 2.4, 1.43], [1.5, 2.4, 2.3]];
cob.equipGroup.children.forEach((mesh, i) => {
  const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3()).toArray();
  size.forEach((value, axis) => assert(Math.abs(value - expected[i][axis]) < 0.00001));
  assert(mesh.userData.detail.includes('D03'));
  console.log(mesh.userData.name, size.map(n => n.toFixed(2)).join(' × '), 'm');
});
assert.equal(cob.wallGroup.children.length, 12);
const frontal = entries.find(e => e.name === 'Atenuador frontal');
assert(Math.abs(frontal.z * baseScale - 1.2 / 2 - (1164.57 - 4) * baseScale) < 1e-8);
console.log('OK: quatro geometrias, 12 fechamentos e encaixe frontal na face interna da parede.');
const ch1 = cob.equipGroup.children.find(m => m.userData.name === 'Atenuador CH1');
assert.equal(ch1.children[0].rotation.y, 0);
assert.equal(ch1.children[0].children.length, 8); // quatro aletas + quatro peças da moldura
context.P = (x,z) => [x * baseScale,z * baseScale];
context.doorLeafH = 2.08;
context.doorWhiteFrame = context.doorGrey = context.entranceMetal = context.materials.wall;
context.swingDoors = [];
context.objectMeta = (mesh,f,name) => {mesh.userData.name = name;};
cob.obstacles = [];
vm.runInContext(source.slice(source.indexOf('function doorLeaf('), source.indexOf('// Vão envidraçado:')),context);
vm.runInContext(source.slice(source.indexOf('function doorHandle('), source.indexOf('function doorPlate(')),context);
vm.runInContext(source.slice(source.indexOf('function roofDoorSet('), source.indexOf('// Na vista com os pavimentos empilhados')),context);
assert.equal(context.swingDoors.length,3);
assert.equal(cob.obstacles.length,3);
const scheduled = [];
context.requestAnimationFrame = fn => scheduled.push(fn);
context.slidingDoors = [];
context.current = 'cob'; context.mode = 'walk'; context.factor = 1;
context.eye = {x:1061.29*baseScale,z:945.5*baseScale};
vm.runInContext(source.slice(source.indexOf('function updateSwingDoors('), source.indexOf('window.entranceDebug.westDoors')),context);
cob.wallGroup.updateMatrixWorld(true);
for(let t=100;t<1200;t+=50) context.updateSwingDoors(t);
assert(context.swingDoors.slice(0,2).every(l=>l.open>0.99 && l.obstacle.w===-1));
assert.equal(context.swingDoors[2].open,0);
context.eye = {x:((1061.273+1124.471)/2)*baseScale,z:777.425*baseScale};
for(let t=1200;t<2400;t+=50) context.updateSwingDoors(t);
assert(context.swingDoors[2].open>0.99 && context.swingDoors[2].obstacle.w===-1);
assert(context.swingDoors.slice(0,2).every(l=>l.open===0 && l.obstacle.w>0));
console.log('OK: CH1 voltado para o pátio; três folhas abrem, liberam a passagem e fecham ao se afastar.');
