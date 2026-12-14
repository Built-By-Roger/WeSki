// The fun items of Customize (issue #477): costumes, hats, eyes and back items, built from the parts lists of the
// concept-art sheets (docs/costumes/). Each piece: [shape, size, centre or start, tilt or end, colour, arm].
//   Coordinates in cm from the snow under the rider, as on the sheets: x to the rider's left (right on the front
//   view), y forward, z up. Shapes: o oval taper (width x depth at each end, start to end), s sphere (width, depth,
//   height), S faceted mirror ball, b box (width, depth, height, tilt: + moves the top forward), c cone and y cylinder
//   (diameter at the start and the end), w / W wedge pointing down / up (width, depth, height, yaw), d dome sector
//   (width, depth, height, yaw: 30° slices from the front toward the rider's left).
//   Colour "J" is the rider's own jacket colour, "K" a darker shade of it (the cape, so it shows against the jacket). Arm "R" pieces ride on the right arm (it waves), "L" on the left.
// The lists in look.js give the order of the items; their keys are the names here.
import * as THREE from 'three';

export const FUN_PARTS = {
  banana: [
    ["o",[6,7,10,11],[0,16,68],[0,13,73],"724122"],
    ["o",[10,11,31,26],[0,13,73],[0,3,83],"efb51a"],
    ["o",[31,26,53,41],[0,3,83],[0,-6,101],"ffdb22"],
    ["o",[53,41,56,44],[0,-6,101],[0,-5,126],"ffdb22"],
    ["o",[56,44,49,46],[0,-5,126],[0,3,148],"ffdb22"],
    ["o",[49,46,47,43],[0,3,148],[0,7,165],"ffdb22"],
    ["o",[47,43,32,30],[0,7,165],[0,13,179],"ffdb22"],
    ["o",[32,30,13,14],[0,13,179],[0,21,187],"f8cc18"],
    ["o",[13,14,10,11],[0,21,187],[0,29,195],"93a438"],
    ["o",[10,11,12,12],[0,29,195],[0,32,198],"704326"],
    ["b",[14,18,15],[-28,1,123],[-40],"J","R"],
    ["b",[14,17,43],[-37,14,110],[-40],"J","R"],
    ["b",[14,18,15],[28,1,117],[-40],"J","L"],
    ["b",[14,17,43],[37,14,104],[-40],"J","L"],
  ],
  penguin: [
    ["c",[26,12],[-30,0,128],[-38,31,91],"202733","R"],
    ["b",[18,20,10],[-37,26,97],[-40],"J","R"],
    ["s",[11,28,12],[-21,7,11],[],"ff9021"],
    ["s",[11,28,12],[-14,10,11],[],"ff9021"],
    ["s",[11,28,12],[-7,7,11],[],"ff9021"],
    ["c",[26,12],[30,0,122],[38,31,85],"202733","L"],
    ["b",[18,20,10],[37,26,91],[-40],"J","L"],
    ["s",[11,28,12],[7,7,11],[],"ff9021"],
    ["s",[11,28,12],[14,10,11],[],"ff9021"],
    ["s",[11,28,12],[21,7,11],[],"ff9021"],
    ["s",[64,51,82],[0,-5,106],[],"202733"],
    ["s",[49,48,50],[0,3,155],[],"202733"],
    ["c",[50,48],[0,2,129],[0,2,140],"J"],
    ["s",[46,21,60],[0,12,103],[],"fafcff"],
    ["c",[14,0],[0,23,141],[0,44,138],"ff9021"],
  ],
  dino: [
    ["s",[64,51,82],[0,-5,106],[],"2cb469"],
    ["s",[49,48,50],[0,3,155],[],"2cb469"],
    ["b",[46,40,13],[0,20,171],[],"2cb469"],
    ["b",[46,38,8],[0,16,139],[],"2cb469"],
    ["c",[6,0],[-19,34,165],[-19,34,157],"fafcff"],
    ["c",[6,0],[-19,34,143],[-19,34,150],"fafcff"],
    ["c",[6,0],[19,34,165],[19,34,157],"fafcff"],
    ["c",[6,0],[19,34,143],[19,34,150],"fafcff"],
    ["c",[36,20],[0,-16,92],[0,-54,75],"2cb469"],
    ["c",[20,0],[0,-54,75],[0,-80,86],"2cb469"],
    ["c",[20,0],[0,5,176],[0,1,194],"ffaf25"],
    ["c",[20,0],[0,-10,171],[0,-26,181],"ffaf25"],
    ["c",[20,0],[0,-18,156],[0,-34,166],"ffaf25"],
    ["c",[20,0],[0,-20,137],[0,-36,147],"ffaf25"],
    ["c",[20,0],[0,-26,118],[0,-42,128],"ffaf25"],
    ["c",[20,0],[0,-28,99],[0,-44,109],"ffaf25"],
    ["c",[20,0],[0,-42,92],[0,-58,110],"ffaf25"],
    ["c",[20,0],[0,-57,82],[0,-73,100],"ffaf25"],
  ],
  duck: [
    ["c",[26,12],[-30,0,128],[-38,31,91],"ffdb22","R"],
    ["b",[18,20,10],[-37,26,97],[-40],"J","R"],
    ["s",[11,28,12],[-21,7,11],[],"ff9021"],
    ["s",[11,28,12],[-14,10,11],[],"ff9021"],
    ["s",[11,28,12],[-7,7,11],[],"ff9021"],
    ["c",[26,12],[30,0,122],[38,31,85],"ffdb22","L"],
    ["b",[18,20,10],[37,26,91],[-40],"J","L"],
    ["s",[11,28,12],[7,7,11],[],"ff9021"],
    ["s",[11,28,12],[14,10,11],[],"ff9021"],
    ["s",[11,28,12],[21,7,11],[],"ff9021"],
    ["s",[64,51,82],[0,-5,106],[],"ffdb22"],
    ["s",[49,48,50],[0,3,155],[],"ffdb22"],
    ["c",[50,48],[0,2,129],[0,2,140],"J"],
    ["s",[42,37,10],[0,32,142],[],"ff9021"],
    ["c",[26,2],[0,-21,94],[0,-47,110],"ffdb22"],
  ],
  alien: [
    ["s",[64,51,82],[0,-5,106],[],"94eb76"],
    ["s",[49,48,50],[0,3,155],[],"94eb76"],
    ["y",[4,4],[-10,3,172],[-21,2,197],"94eb76"],
    ["s",[14,14,14],[-21,2,197],[],"ae67f8"],
    ["y",[4,4],[10,3,172],[21,2,197],"94eb76"],
    ["s",[14,14,14],[21,2,197],[],"ae67f8"],
    ["s",[46,18,31],[0,23,155],[],"202733"],
    ["s",[40,15,25],[0,27,155],[],"29336b"],
    ["c",[60,62],[0,-5,87],[0,-5,96],"adbed5"],
    ["b",[15,4,11],[0,25,92],[],"J"],
  ],
  pizza: [
    ["s",[49,48,50],[0,3,155],[],"e99730"],
    ["b",[18,16,15],[-22,0,123],[-40],"J","R"],
    ["b",[18,16,15],[22,0,117],[-40],"J","L"],
    ["w",[100,35,116],[0,0,121],[],"ca3825"],
    ["w",[94,4,108],[0,18,123],[],"ffcb34"],
    ["y",[20,20],[-51,5,179],[51,5,179],"dd8027"],
    ["y",[14,14],[-30,19,161],[-30,22,161],"e63625"],
    ["y",[14,14],[29,19,153],[29,22,153],"e63625"],
    ["y",[14,14],[-18,19,130],[-18,22,130],"e63625"],
    ["y",[14,14],[12,19,119],[12,22,119],"e63625"],
    ["y",[14,14],[0,19,98],[0,22,98],"e63625"],
  ],
  viking: [
    ["s",[49,48,33],[0,3,165],[],"8499ac"],
    ["y",[50,50],[0,3,161],[0,3,166],"ffd342"],
    ["c",[16,12],[-19,2,170],[-34,2,175],"fff2cc"],
    ["c",[12,0],[-34,2,175],[-41,2,194],"fff2cc"],
    ["c",[16,12],[19,2,170],[34,2,175],"fff2cc"],
    ["c",[12,0],[34,2,175],[41,2,194],"fff2cc"],
  ],
  antlers: [
    ["c",[8,4],[-12,3,172],[-29,3,191],"995634"],
    ["c",[8,4],[-29,3,191],[-33,3,207],"995634"],
    ["c",[8,4],[-23,3,185],[-19,3,201],"995634"],
    ["c",[8,4],[-29,3,192],[-43,3,200],"995634"],
    ["c",[8,4],[12,3,172],[29,3,191],"995634"],
    ["c",[8,4],[29,3,191],[33,3,207],"995634"],
    ["c",[8,4],[23,3,185],[19,3,201],"995634"],
    ["c",[8,4],[29,3,192],[43,3,200],"995634"],
  ],
  unicorn: [
    ["c",[20,15],[0,13,172],[0,16,182],"ff82b4"],
    ["c",[15,10],[0,16,182],[0,19,192],"bd86f5"],
    ["c",[10,5],[0,19,192],[0,22,202],"75e3ed"],
    ["c",[5,0],[0,22,202],[0,25,212],"ffd342"],
  ],
  propeller: [
    ["d",[46,46,21],[0,7,161],[],"f04150"],
    ["d",[46,46,21],[0,7,161],[30],"ff892a"],
    ["d",[46,46,21],[0,7,161],[60],"ffd342"],
    ["d",[46,46,21],[0,7,161],[90],"27cf78"],
    ["d",[46,46,21],[0,7,161],[120],"318bff"],
    ["d",[46,46,21],[0,7,161],[150],"9651ea"],
    ["d",[46,46,21],[0,7,161],[180],"f04150"],
    ["d",[46,46,21],[0,7,161],[210],"ff892a"],
    ["d",[46,46,21],[0,7,161],[240],"ffd342"],
    ["d",[46,46,21],[0,7,161],[270],"27cf78"],
    ["d",[46,46,21],[0,7,161],[300],"318bff"],
    ["d",[46,46,21],[0,7,161],[330],"9651ea"],
    ["y",[48,48],[0,7,162],[0,7,166],"2460ca"],
    ["y",[4,4],[0,7,181],[0,7,191],"202733"],
    ["s",[11,11,11],[0,7,191],[],"ffd342"],
    ["s",[42,15,5],[-23,7,191],[],"39d8bd"],
    ["s",[42,15,5],[23,7,191],[],"39d8bd"],
  ],
  crown: [
    ["y",[50,50],[0,6,161],[0,6,178],"ffd342"],
    ["W",[15.45,3,16],[6.88,27.19,186],[18],"ffd342"],
    ["c",[11,8],[6.7,26.7,170],[8,30.5,170],"f04150"],
    ["W",[15.45,3,12],[18.02,19.09,184],[54],"ffd342"],
    ["c",[11,8],[17.6,18.8,170],[20.9,21.2,170],"16c99b"],
    ["W",[15.45,3,16],[22.28,6,186],[90],"ffd342"],
    ["c",[11,8],[21.8,6,170],[25.8,6,170],"4862f9"],
    ["W",[15.45,3,12],[18.02,-7.09,184],[126],"ffd342"],
    ["c",[11,8],[17.6,-6.8,170],[20.9,-9.2,170],"f43aa6"],
    ["W",[15.45,3,16],[6.88,-15.19,186],[162],"ffd342"],
    ["c",[11,8],[6.7,-14.7,170],[8,-18.5,170],"893bdf"],
    ["W",[15.45,3,12],[-6.88,-15.19,184],[198],"ffd342"],
    ["c",[11,8],[-6.7,-14.7,170],[-8,-18.5,170],"f04150"],
    ["W",[15.45,3,16],[-18.02,-7.09,186],[234],"ffd342"],
    ["c",[11,8],[-17.6,-6.8,170],[-20.9,-9.2,170],"16c99b"],
    ["W",[15.45,3,12],[-22.28,6,184],[270],"ffd342"],
    ["c",[11,8],[-21.8,6,170],[-25.8,6,170],"4862f9"],
    ["W",[15.45,3,16],[-18.02,19.09,186],[306],"ffd342"],
    ["c",[11,8],[-17.6,18.8,170],[-20.9,21.2,170],"f43aa6"],
    ["W",[15.45,3,12],[-6.88,27.19,184],[342],"ffd342"],
    ["c",[11,8],[-6.7,26.7,170],[-8,30.5,170],"893bdf"],
  ],
  cone: [
    ["b",[48,48,6],[0,3,165],[],"ff621c"],
    ["c",[42,30],[0,3,168],[0,3,183],"ff621c"],
    ["c",[30,18],[0,3,183],[0,3,198],"fafcff"],
    ["c",[18,6],[0,3,198],[0,3,213],"ff621c"],
  ],
  bunny: [
    ["s",[17,12,47],[-12,3,193],[],"fafcff"],
    ["s",[10,7,37],[-12,7,193],[],"ff82b4"],
    ["s",[17,12,47],[12,3,193],[],"fafcff"],
    ["s",[10,7,37],[12,7,193],[],"ff82b4"],
  ],
  disco: [
    ["s",[46,43,25],[0,7,161],[],"523eb0"],
    ["y",[48,48],[0,7,161],[0,7,166],"39e3ee"],
    ["c",[30,20],[0,7,166],[0,7,176],"7549de"],
    ["S",[60,60,60],[0,7,199],[],"dbf9ff"],
    ["s",[4,3,22.5],[-25,19,213],[],"fff585"],
    ["s",[18,3,4],[-25,19,213],[],"fff585"],
    ["s",[4,3,25],[24,23,196],[],"fff585"],
    ["s",[20,3,4],[24,23,196],[],"fff585"],
    ["s",[4,3,15],[9,20,225],[],"fff585"],
    ["s",[12,3,4],[9,20,225],[],"fff585"],
  ],
  googly: [
    ["s",[20,16,21],[-10,33,155],[],"fafcff"],
    ["s",[10,5,11],[-12,40,153],[],"111723"],
    ["s",[20,16,21],[10,33,155],[],"fafcff"],
    ["s",[10,5,11],[8,40,157],[],"111723"],
  ],
  crab: [
    ["y",[8,8],[-12,4,170],[-20,9,199],"f04150"],
    ["s",[20,16,21],[-20,9,199],[],"fafcff"],
    ["s",[10,5,11],[-22,16,197],[],"111723"],
    ["y",[8,8],[12,4,170],[20,9,199],"f04150"],
    ["s",[20,16,21],[20,9,199],[],"fafcff"],
    ["s",[10,5,11],[18,16,201],[],"111723"],
  ],
  heart: [
    ["b",[38,6,5],[0,27,155],[],"f04150"],
    ["s",[11,8,12],[-15.5,30,158],[],"ff3366"],
    ["s",[11,8,12],[-6.5,30,158],[],"ff3366"],
    ["w",[19,7,13],[-11,30,149],[],"ff3366"],
    ["s",[11,8,12],[6.5,30,158],[],"ff3366"],
    ["s",[11,8,12],[15.5,30,158],[],"ff3366"],
    ["w",[19,7,13],[11,30,149],[],"ff3366"],
  ],
  cyclops: [
    ["y",[36,36],[0,24,155],[0,31,155],"202733"],
    ["y",[30,30],[0,31,155],[0,33,155],"57d4ff"],
    ["y",[16,16],[0,33,155],[0,35,155],"163670"],
  ],
  cape: [
    ["b",[49,17,9],[0,-13,131],[],"K"],
    ["b",[22,4,64],[-21,-31,104],[26],"K"],
    ["b",[22,4,64],[0,-31,104],[26],"K"],
    ["b",[22,4,64],[21,-31,104],[26],"K"],
  ],
  jetpack: [
    ["b",[42,21,43],[0,-28,107],[],"637891"],
    ["b",[26,7,31],[0,-41,108],[],"adbed5"],
    ["y",[22,22],[-20,-39,87],[-20,-39,130],"adbed5"],
    ["c",[26,18],[-20,-39,78],[-20,-39,90],"202733"],
    ["y",[18,18],[-20,-39,76],[-20,-39,79],"ff9021"],
    ["c",[20,0],[-20,-39,77],[-24,-46,26],"ff5322"],
    ["c",[16,0],[-20,-44,76],[-22,-49,37],"ffb21a"],
    ["c",[10,0],[-20,-49,76],[-21,-52,49],"fff599"],
    ["c",[10,0],[-25,-39,72],[-34,-42,52],"ff8121"],
    ["c",[10,0],[-15,-39,72],[-6,-42,44],"ff8121"],
    ["y",[22,22],[20,-39,87],[20,-39,130],"adbed5"],
    ["c",[26,18],[20,-39,78],[20,-39,90],"202733"],
    ["y",[18,18],[20,-39,76],[20,-39,79],"ff9021"],
    ["c",[20,0],[20,-39,77],[24,-46,26],"ff5322"],
    ["c",[16,0],[20,-44,76],[22,-49,37],"ffb21a"],
    ["c",[10,0],[20,-49,76],[21,-52,49],"fff599"],
    ["c",[10,0],[15,-39,72],[6,-42,44],"ff8121"],
    ["c",[10,0],[25,-39,72],[34,-42,52],"ff8121"],
  ],
  wings: [
    ["b",[29,12,25],[0,-23,111],[],"adbed5"],
    ["c",[20,14],[-8,-28,114],[-56,-36,144],"fafcff"],
    ["c",[20,14],[-8,-28,107],[-47,-36,124],"ddebff"],
    ["c",[20,14],[-8,-28,100],[-38,-36,104],"fafcff"],
    ["c",[20,14],[8,-28,114],[56,-36,144],"fafcff"],
    ["c",[20,14],[8,-28,107],[47,-36,124],"ddebff"],
    ["c",[20,14],[8,-28,100],[38,-36,104],"fafcff"],
  ],
};

/** What a fun item takes the place of on the plain rider. */
const REPLACES = {
  outfit: ['hair', 'head', 'pack', 'torso'],              // every costume has its own hood and body; the sleeves stay
  viking: ['head'], propeller: ['head'], disco: ['head'], crown: ['head'],   // worn instead of the helmet or beanie
  googly: ['goggles'], heart: ['goggles'], cyclops: ['goggles'],
  back: ['pack'],
};
export function funHides(L, keys) {
  const out = new Set();
  const add = (list) => { for (const x of list || []) out.add(x); };
  if (L.outfit > 0) add(REPLACES.outfit);
  if (L.back > 0) add(REPLACES.back);
  for (const k of [keys.topper, keys.eyes]) add(REPLACES[k]);
  return out;
}

const D = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0);
const v = (p) => new THREE.Vector3(p[0] / 100, p[2] / 100, p[1] / 100);      // sheet cm -> model units (y up, z forward)

/** A triangular prism (width w, height h, depth d), point down or up, with the attributes the other parts have. */
function prism(w, h, d, down) {
  const t = down ? [[-w / 2, h / 2], [w / 2, h / 2], [0, -h / 2]] : [[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]];
  const P = (i, z) => [t[i][0], t[i][1], z];
  const f = d / 2, b = -d / 2, tri = [];
  tri.push(P(0, f), P(2, f), P(1, f), P(0, b), P(1, b), P(2, b));                  // front and back
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    tri.push(P(i, f), P(i, b), P(j, b), P(i, f), P(j, b), P(j, f));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(tri.length * 2).fill(0), 2));
  g.computeVertexNormals();
  // the winding of the sides depends on the point's direction: face every triangle away from the middle
  const pos = g.attributes.position, nor = g.attributes.normal;
  for (let i = 0; i < pos.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(pos, i), b2 = new THREE.Vector3().fromBufferAttribute(pos, i + 1), c = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
    const n = new THREE.Vector3().subVectors(b2, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    const mid = a.clone().add(b2).add(c).divideScalar(3);
    if (n.dot(mid) < 0) { pos.setXYZ(i + 1, c.x, c.y, c.z); pos.setXYZ(i + 2, b2.x, b2.y, b2.z); n.negate(); }
    for (let k = 0; k < 3; k++) nor.setXYZ(i + k, n.x, n.y, n.z);
  }
  return g;
}

/** A tube from `a` to `b` (model units), its ends scaled by fx(t), fz(t) for t 0 (start) .. 1 (end). */
function tube(a, b, sides, fx, fz) {
  const len = a.distanceTo(b) || 0.001;
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, sides);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;
    pos.setXYZ(i, pos.getX(i) * fx(t), t * len, pos.getZ(i) * fz(t));
  }
  g.computeVertexNormals();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

const lerp = (p, q) => (t) => (p + (q - p) * t) / 100;
const MIRROR = ['38dff5', '719cff', 'a96bef', 'ff79c8', 'ffffff'];

/**
 * The sheets drew the rider standing straighter than the model does (its jacket leans forward, its head is a few cm
 * further forward): lean the pieces the same way, by nothing at the knees up to 4 cm from the chest up.
 */
export function leanForward(g) {
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + 0.04 * Math.min(1, Math.max(0, (y - 0.7) / 0.5)));
  }
  g.computeVertexNormals();
  return g;
}

/** The sheets' head sits about 7 cm lower than the model's: hats and eyes (`onHead`) move up by that much. */
export const HEAD_LIFT = 0.07;

/** The geometry of one piece, in model units. */
export function pieceGeometry(p, onHead = false) {
  const g = leanForward(shapeGeometry(p));
  if (onHead) g.translate(0, HEAD_LIFT, 0);
  return g;
}

function shapeGeometry([shape, size, c, e]) {
  const C = v(c);
  if (shape === 'o') {
    const [w0, d0, w1, d1] = size;
    return tube(C, v(e), 10, lerp(w0, w1), lerp(d0, d1));
  }
  if (shape === 'c' || shape === 'y') {
    const [d0, d1] = size;
    return tube(C, v(e), 10, lerp(d0, d1), lerp(d0, d1));
  }
  if (shape === 's' || shape === 'S') {
    const g = shape === 'S' ? new THREE.SphereGeometry(0.5, 12, 8) : new THREE.SphereGeometry(0.5, 10, 8);
    g.scale(size[0] / 100, size[2] / 100, size[1] / 100);
    g.translate(C.x, C.y, C.z);
    return g;
  }
  if (shape === 'b') {
    const g = new THREE.BoxGeometry(size[0] / 100, size[2] / 100, size[1] / 100);
    g.rotateX((e[0] || 0) * D);
    g.translate(C.x, C.y, C.z);
    return g;
  }
  if (shape === 'w' || shape === 'W') {
    const g = prism(size[0] / 100, size[2] / 100, size[1] / 100, shape === 'w');
    g.rotateY((e[0] || 0) * D);
    g.translate(C.x, C.y, C.z);
    return g;
  }
  if (shape === 'd') {
    // a 30° slice of a dome, starting at the brim; yaw turns from the front (+z) toward +x
    const g = new THREE.SphereGeometry(0.5, 4, 6, Math.PI / 2 + (e[0] || 0) * D - 15 * D, 30 * D, 0, Math.PI / 2);
    g.scale(size[0] / 100, (size[2] / 100) * 2, size[1] / 100);
    g.translate(C.x, C.y, C.z);
    return g;
  }
  throw new Error(`unknown costume shape ${shape}`);
}

/** Colour every facet (two triangles) of a faceted ball from the mirror colours, in a fixed scattered order. */
export function mirrorColors(geo) {
  const n = geo.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const facet = Math.floor(i / 6);
    c.set('#' + MIRROR[(facet * 7 + (facet >> 3) * 3) % MIRROR.length]);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
