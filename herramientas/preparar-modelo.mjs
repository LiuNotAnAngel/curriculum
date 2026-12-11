// Prepara el GLB de Hunyuan3D para la web: separa la cabeza (nodo "Head"), añade los anclajes sticker_<id>
// y, opcionalmente, cambia la textura de color (p. ej. con los ojos retocados).
// Uso: npm i @gltf-transform/core@4 && node herramientas/preparar-modelo.mjs 0.392 modelo/liu.glb textured_mesh.glb [textura.jpg]
import { NodeIO } from '@gltf-transform/core';
import fs from 'node:fs';
const Y0 = +process.argv[2] || 0.392;
const io = new NodeIO(); const doc = await io.read(process.argv[4] || 'textured_mesh.glb');
const root = doc.getRoot();
if (process.argv[5]) { const tx = root.listTextures().find(t => t.getMimeType() === 'image/jpeg'); tx.setImage(new Uint8Array(fs.readFileSync(process.argv[5]))); } const mesh = root.listMeshes()[0]; const prim = mesh.listPrimitives()[0];
const P = prim.getAttribute('POSITION').getArray(); const I = prim.getIndices().getArray();
const hi=[], bi=[];
for (let t=0;t<I.length;t+=3){ let cy=0,cz=0,cx=0; for(let k=0;k<3;k++){ cx+=P[I[t+k]*3]; cy+=P[I[t+k]*3+1]; cz+=P[I[t+k]*3+2]; }
  (cy/3>Y0 && cz/3>-0.42 ? hi : bi).push(I[t],I[t+1],I[t+2]); }
const buf = root.listBuffers()[0];
const mk = arr => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(arr)).setBuffer(buf);
prim.setIndices(mk(bi)); mesh.setName('Cuerpo');
const hp = prim.clone().setIndices(mk(hi)); const hmesh = doc.createMesh('Cabeza').addPrimitive(hp);
const pivot = [0, Y0, -0.12];
const scene = root.listScenes()[0];
for (const m of root.listMaterials()) { const mr = m.getMetallicRoughnessTexture(); m.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(0.85); }
for (const t of root.listTextures()) if (!t.listParents().some(p => p !== root)) t.dispose();
for (const n of root.listNodes()) { n.dispose(); }
const pers = doc.createNode('Personaje');
pers.addChild(doc.createNode('Cuerpo').setMesh(mesh));
const head = doc.createNode('Head').setTranslation(pivot); pers.addChild(head);
head.addChild(doc.createNode('CabezaMalla').setMesh(hmesh).setTranslation(pivot.map(v=>-v)));
const FZ = 0.078; // plano de la cara
const st = { 'sobre-mi':[0.14,0.805,FZ,0], 'contacto':[-0.14,0.805,FZ,0], 'formacion':[-0.25,0.6,FZ,0], 'experiencia':[0.22,0.58,FZ,0],
  'proyectos':[-0.385,0.67,-0.1,-1], 'habilidades':[0.355,0.67,-0.1,1] };
for (const [id,[x,y,z,side]] of Object.entries(st)) {
  const n = doc.createNode('sticker_'+id).setTranslation([x-pivot[0], y-pivot[1], z-pivot[2]]);
  if (side) n.setRotation([0, Math.sin(side*Math.PI/4), 0, Math.cos(Math.PI/4)]);
  head.addChild(n);
}
// párpado para el guiño: arriba-centro del ojo derecho de la pantalla, mirando hacia fuera de la cara
const ojo = [0.084, 0.6495, 0.0655], yaw = -0.065;
head.addChild(doc.createNode('guino').setTranslation([ojo[0]-pivot[0], ojo[1]-pivot[1], ojo[2]-pivot[2]]).setRotation([0, Math.sin(yaw/2), 0, Math.cos(yaw/2)]));
// cejas 3D (la textura ya no las lleva): la escala del vacío = ancho y alto de la ceja
const cy = -0.07, qy = [0, Math.sin(cy/2), 0, Math.cos(cy/2)];
for (const [nombre, c, w, h] of [['ceja_izq', [-0.14, 0.697, 0.055], 0.135, 0.042], ['ceja_der', [0.084, 0.704, 0.064], 0.135, 0.042]])
  head.addChild(doc.createNode(nombre).setTranslation([c[0]-pivot[0], c[1]-pivot[1], c[2]-pivot[2]]).setRotation(qy).setScale([w, h, 1]));
scene.addChild(pers);
await io.write(process.argv[3]||'modelo/liu.glb', doc);
console.log('head tris', hi.length/3, 'body tris', bi.length/3);
