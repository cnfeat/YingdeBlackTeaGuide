
import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/jsm/controls/OrbitControls.js';

try {

const COL = {
  paper:'#eee8dc', paperLight:'#f8f4ea', ink:'#252721',
  cinnabar:'#9f4436', jade:'#3f554b', gold:'#a28659'
};

// ---- 渲染器 / 场景 / 相机 ----
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
const stageEl = document.getElementById('app');
const vw = () => (stageEl && stageEl.clientWidth) || innerWidth;
const vh = () => (stageEl && stageEl.clientHeight) || innerHeight;
renderer.setSize(vw(), vh());
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(COL.paper);

const camera = new THREE.PerspectiveCamera(45, vw()/vh(), 0.1, 1000);
const CAM_HOME = new THREE.Vector3(0, 30, 78);
const TARGET = new THREE.Vector3(0, 23, 0);
camera.position.copy(CAM_HOME);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 30;
controls.maxDistance = 140;
controls.maxPolarAngle = Math.PI * 0.52;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.9;

// ---- 光照（toon 需要方向光产生明暗分层）----
scene.add(new THREE.HemisphereLight(0xfff6e6, 0x6b6354, 0.85));
const key = new THREE.DirectionalLight(0xfff3df, 1.05);
key.position.set(28, 60, 36);
scene.add(key);
const fill = new THREE.DirectionalLight(0xbfd0c4, 0.35);
fill.position.set(-30, 20, -20);
scene.add(fill);

// ---- toon 纸感渐变贴图 ----
function toonGradient(){
  const data = new Uint8Array([70, 165, 235, 255]); // 4 级明暗
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}
const grad = toonGradient();
const matBody  = new THREE.MeshToonMaterial({ color:COL.cinnabar,  gradientMap:grad });
const matEave  = new THREE.MeshToonMaterial({ color:COL.paperLight, gradientMap:grad });
const matDoor  = new THREE.MeshToonMaterial({ color:COL.ink,       gradientMap:grad });
const matBase  = new THREE.MeshToonMaterial({ color:COL.jade,      gradientMap:grad });
const matSpire = new THREE.MeshToonMaterial({ color:COL.gold,      gradientMap:grad });

// ---- 程序化八角九层文峰塔 ----
const TIERS = 9;
const BASE_R = 6.4, TOP_R = 2.3, TIER_H = 4.7, EAVE_H = 0.8, GAP = 0.18;
const EXPLODE = 3.4;
const tower = new THREE.Group();
const tiers = [];

function octCyl(rt, rb, h, mat){
  const g = new THREE.CylinderGeometry(rt, rb, h, 8, 1);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

let y = 1.4;
for(let i=0;i<TIERS;i++){
  const t = i/(TIERS-1);
  const rb = BASE_R * (1 - 0.64*t);          // 底层半径向顶层收
  const rt = rb * 0.9;                        // 层内微微收分
  const grp = new THREE.Group();

  const body = octCyl(rt, rb, TIER_H, matBody);
  grp.add(body);

  const eave = octCyl(rb*1.18, rb*1.34, EAVE_H, matEave);
  eave.position.y = TIER_H/2 + EAVE_H/2 - 0.1;
  grp.add(eave);

  // 每层 8 个船蓬式券门（墨色暗龛）
  for(let k=0;k<8;k++){
    const a = k * Math.PI/4;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, TIER_H*0.5, 0.18), matDoor);
    door.position.set(Math.cos(a)*rb*0.86, 0, Math.sin(a)*rb*0.86);
    door.rotation.y = -a;
    grp.add(door);
  }

  grp.position.y = y + TIER_H/2;
  grp.userData.y0 = grp.position.y;
  tower.add(grp);
  tiers.push(grp);
  y += TIER_H + EAVE_H*0.55 + GAP;
}

// 塔刹（金顶）
const spire = new THREE.Group();
const cone = new THREE.Mesh(new THREE.ConeGeometry(TOP_R*0.55, 5.2, 8), matSpire);
cone.position.y = 2.6;
spire.add(cone);
const ball = new THREE.Mesh(new THREE.SphereGeometry(TOP_R*0.42, 12, 10), matSpire);
ball.position.y = 5.6;
spire.add(ball);
const ring = new THREE.Mesh(new THREE.TorusGeometry(TOP_R*0.5, 0.18, 8, 16), matSpire);
ring.position.y = 4.4; ring.rotation.x = Math.PI/2;
spire.add(ring);
spire.position.y = y + 0.4;
spire.userData.y0 = spire.position.y;
tower.add(spire);

// 台基 + 地面
const base = octCyl(BASE_R*1.5, BASE_R*1.62, 1.6, matBase);
base.position.y = 0.8;
tower.add(base);
const ground = new THREE.Mesh(new THREE.CircleGeometry(46, 48),
  new THREE.MeshToonMaterial({ color:COL.paper, gradientMap:grad }));
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.02;
scene.add(ground);
scene.add(tower);

// 居中：让塔体在原点附近
tower.position.y = 0;

// ---- 交互 ----
let exploded = false;
const btnRotate  = document.getElementById('btn-rotate');
const btnExplode = document.getElementById('btn-explode');
const btnReset   = document.getElementById('btn-reset');

btnRotate.onclick = () => {
  controls.autoRotate = !controls.autoRotate;
  btnRotate.classList.toggle('on', controls.autoRotate);
};
btnExplode.onclick = () => {
  exploded = !exploded;
  btnExplode.classList.toggle('on', exploded);
};
btnReset.onclick = () => {
  camera.position.copy(CAM_HOME);
  controls.target.copy(TARGET);
  controls.update();
};

// ---- 主循环 ----
function animate(){
  requestAnimationFrame(animate);
  tiers.forEach((g,i)=>{
    const target = exploded ? g.userData.y0 + (i+1)*EXPLODE : g.userData.y0;
    g.position.y += (target - g.position.y) * 0.12;
  });
  const st = exploded ? spire.userData.y0 + (TIERS+1)*EXPLODE : spire.userData.y0;
  spire.position.y += (st - spire.position.y) * 0.12;
  controls.update();
  renderer.render(scene, camera);
}
animate();

// ---- 自适应 ----
addEventListener('resize', () => {
  camera.aspect = vw()/vh();
  camera.updateProjectionMatrix();
  const stageEl = document.getElementById('app');
const vw = () => (stageEl && stageEl.clientWidth) || innerWidth;
const vh = () => (stageEl && stageEl.clientHeight) || innerHeight;
renderer.setSize(vw(), vh());
});

// 隐藏 loader（初始化成功）
function hideLoader(){ const el = document.getElementById('loader'); if(el) el.classList.add('hide'); }
hideLoader();

} catch (err) {
  console.error(err);
  if (window.__fail) window.__fail(err && err.message ? err.message : String(err));
}
