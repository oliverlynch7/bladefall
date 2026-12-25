import * as T from './three.module.js';

// Operate once in world space, after the room and its dressing have been joined.
// All edits are to render objects. Never edit a shared model, a collider or a save.
const axes = ['x', 'y', 'z'];
const tolerance = 0.018;
const faceStep = 0.085;
const key = (v) => Math.round(v * 10000);
const vector = () => new T.Vector3();

// A face is two half-edges and a centre. Test both sets of tangent axes, even
// for rotated slats on the same wall. Edge-only contact is intentional.
function faceCenter(face){
  face.rect=false;
  const center=face.c.clone(),axis=axes[face.i];
  center[axis]+=face.sign*face.box.direction[face.i]*face.box.half[face.i];
  return center;
}
function intersects(a, b) {
  if (a.rect && b.rect) return Math.abs(a.c[axes[(a.i+1)%3]]-b.c[axes[(a.i+1)%3]])<a.w+b.w-.002 &&
    Math.abs(a.c[axes[(a.i+2)%3]]-b.c[axes[(a.i+2)%3]])<a.h+b.h-.002;
  if(a.rect)a.c=faceCenter(a);
  if(b.rect)b.c=faceCenter(b);
  for (const axis of [a.u, a.v, b.u, b.v]) {
    const span =
      Math.abs(a.u.dot(axis)) * a.w +
      Math.abs(a.v.dot(axis)) * a.h +
      Math.abs(b.u.dot(axis)) * b.w +
      Math.abs(b.v.dot(axis)) * b.h;
    if (Math.abs(a.c.dot(axis) - b.c.dot(axis)) >= span - 0.002) return false;
  }
  return true;
}

// glTF forgets the Three primitive type. Accept a kit block only when all six
// outer planes really contain a broad face. A tree's bounding box is not a wall.
const blockTypes = new WeakMap();
function blockGeometry(g) {
  if (g?.type === 'BoxGeometry') return true;
  const p = g?.attributes?.position;
  if (g?.type !== 'BufferGeometry' || !p || p.count > 192 || p.count < 8) return false;
  if (blockTypes.has(g)) return blockTypes.get(g);
  if (!g.boundingBox) g.computeBoundingBox();
  const a = vector(),
    b = vector(),
    c = vector(),
    size = g.boundingBox.getSize(vector());
  const areas = new Float64Array(6),
    index = g.index;
  if (size.x * size.y * size.z > 0) {
    for (let i = 0; i + 2 < (index ? index.count : p.count); i += 3) {
      a.fromBufferAttribute(p, index ? index.getX(i) : i);
      b.fromBufferAttribute(p, index ? index.getX(i + 1) : i + 1);
      c.fromBufferAttribute(p, index ? index.getX(i + 2) : i + 2);
      for (let n = 0; n < 3; n++) {
        const k = axes[n],
          u = axes[(n + 1) % 3],
          v = axes[(n + 2) % 3];
        if (Math.abs(a[k] - b[k]) + Math.abs(a[k] - c[k]) > size[k] * 0.0001) continue;
        const side =
          Math.abs(a[k] - g.boundingBox.min[k]) < size[k] * 0.0001
            ? 0
            : Math.abs(a[k] - g.boundingBox.max[k]) < size[k] * 0.0001
              ? 1
              : -1;
        if (side >= 0)
          areas[2 * n + side] +=
            Math.abs((b[u] - a[u]) * (c[v] - a[v]) - (c[u] - a[u]) * (b[v] - a[v])) / (2 * size[u] * size[v]);
      }
    }
  }
  const result = areas.every((r) => r > 0.58);
  blockTypes.set(g, result);
  return result;
}
// Most kit pieces have no rotation. Reuse a unit basis and store four
// bounds instead of building a normal, centre and axes per face. Feed both
// paths to the same sweep so a slanted block can still touch an upright one.
const basis = [new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)];
const alignedPlanes = ['-10000,0,0','10000,0,0','0,-10000,0','0,10000,0','0,0,-10000','0,0,10000'];
function aligned(box, c, planes) {
  const {half}=box;
  for(let i=0;i<3;i++){
    const j=(i+1)%3,k=(i+2)%3, horizontal=i===0?2:0;
    const mid=c[axes[horizontal]];
    for(let sign=-1;sign<=1;sign+=2){
      const normal=sign*box.direction[i];
      const id=alignedPlanes[2*i+(normal>0?1:0)];
      let list=planes.get(id);
      if(!list)planes.set(id,(list=[]));
      list.push({box,i,sign,c,u:basis[j],v:basis[k],w:half[j],h:half[k],
        level:normal*c[axes[i]]+half[i],min:mid-half[horizontal],max:mid+half[horizontal],
        rect:true,touch:null,final:null});
    }
  }
}
function collect(mesh, slot, local, world, bounds, planes, stats, size, origin) {
  const e=world.elements;
  if(!(e[1]||e[2]||e[4]||e[6]||e[8]||e[9])&&e[0]*(1/e[0])===1&&e[5]*(1/e[5])===1&&e[10]*(1/e[10])===1){
    const half=[Math.abs(e[0])*size.x*.5,Math.abs(e[5])*size.y*.5,Math.abs(e[10])*size.z*.5];
    if(!(half[0]>.0001&&half[1]>.0001&&half[2]>.0001&&Number.isFinite(half[0]+half[1]+half[2])))return;
    stats.boxes++;
    const direction=[Math.sign(e[0]),Math.sign(e[5]),Math.sign(e[10])];
    aligned({mesh,slot,local,half,size,origin,offset:null,direction},origin.clone().applyMatrix4(world),planes);
    return;
  }
  const c = bounds.getCenter(vector()).applyMatrix4(world);
  const dir = [0, 1, 2].map((i) => vector().setFromMatrixColumn(world, i));
  const half = dir.map((d, i) => size[axes[i]] * 0.5 * d.length());
  if (half.some((n) => !(n > 0.0001 && Number.isFinite(n)))) return;
  dir.forEach((d) => d.normalize());
  // A sheared parallelepiped needs different separating axes. Leave it alone.
  if (dir.some((d, i) => Math.abs(d.dot(dir[(i + 1) % 3])) > 0.0001)) return;
  const box = { mesh, slot, local, half, size, origin: bounds.getCenter(vector()), offset: null };
  stats.boxes++;
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3,
      k = (i + 2) % 3,
      u = dir[j],
      v = dir[k],
      w = half[j],
      h = half[k];
    for (const sign of [-1, 1]) {
      const normal = dir[i].clone().multiplyScalar(sign);
      const id = key(normal.x) + ',' + key(normal.y) + ',' + key(normal.z);
      let list = planes.get(id);
      if (!list) planes.set(id, (list = []));
      const center = c.clone().addScaledVector(normal, half[i]);
      const horizontal = Math.abs(normal.x) < 0.8 ? 'x' : 'z';
      const radius = Math.abs(u[horizontal]) * w + Math.abs(v[horizontal]) * h;
      list.push({
        box,
        i,
        sign,
        c: center,
        u,
        v,
        w,
        h,
        level: center.dot(normal),
        min: center[horizontal] - radius,
        max: center[horizontal] + radius,rect:false,touch:null,final:null,
      });
    }
  }
}

// Scan only faces pointing in the same direction. Sort on plane distance, then
// sweep on one tangent. A small trim face owns the top layer over a large slab.
function separate(list, stats, changed) {
  if (list.length < 2) return;
  list.sort((a, b) => a.level - b.level);
  for (let i = 0, end; i < list.length; i = end) {
    end = i + 1;
    while (end < list.length && list[end].level - list[end - 1].level <= faceStep + tolerance) end++;
    if (end - i < 2) continue;
    const row = list.slice(i, end).sort((a, b) => a.min - b.min);
    for (let j = 0; j < row.length; j++) {
      const a = row[j];
      for (let k = j + 1; k < row.length && row[k].min < a.max - 0.002; k++) {
        const b = row[k];
        if (a.box === b.box || Math.abs(a.level - b.level) > faceStep + tolerance || !intersects(a, b))
          continue;
        (a.touch ??= []).push(b);
        (b.touch ??= []).push(a);
      }
    }
    // Deterministic ties. Layer only true overlaps and any neighbour reached
    // by the lift. An outward correction keeps the other five planes fixed.
    row.sort((a, b) => a.level - b.level || b.w * b.h - a.w * a.h);
    for (const f of row) {
      let height = f.level;
      if (f.touch)
        for (const other of f.touch) {
          if (other.final == null || Math.abs(other.final - height) > tolerance) continue;
          stats.conflicts++;
          height = other.final + faceStep;
        }
      if (height > f.level) {
        // A third neighbour may already occupy the target layer.
        while (f.touch.some((q) => q.final != null && Math.abs(q.final - height) <= tolerance))
          height += faceStep;
        // Dense stair corners may already occupy the coarse layer slots.
        // Try gaps between them before leaving a face unresolved.
        if (height - f.level > 0.6) {
          height = f.level + faceStep / 2;
          while (
            height - f.level <= 0.6 &&
            f.touch.some((q) => q.final != null && Math.abs(q.final - height) <= tolerance)
          )
            height += faceStep / 2;
        }
        const shift = height - f.level;
        if (shift > 0.6) {
          stats.unresolved++;
          f.final = f.level;
          continue;
        }
        (f.box.offset ??= new Float64Array(6))[f.i * 2 + (f.sign > 0 ? 1 : 0)] = shift;
        changed.add(f.box);
        stats.faces++;
      }
      f.final = height;
    }
  }
}

function lift(box) {
  const result = box.local.clone(),
    m = result.elements;
  for (let i = 0; i < 3; i++) {
    const lo = box.offset[i * 2],
      hi = box.offset[i * 2 + 1],
      scale = 1 + (lo + hi) / (box.half[i] * 2);
    for (let j = 0; j < 3; j++) {
      m[12 + j] +=
        m[i * 4 + j] *
        (((hi - lo) / (4 * box.half[i])) * box.size[axes[i]] - box.origin[axes[i]] * (scale - 1));
      m[i * 4 + j] *= scale;
    }
  }
  return result;
}

// The occlusion system restores a hidden instance from the builder's original
// matrix. Preserve that slot, and substitute the correction only on exact restore.
function install(mesh, edits) {
  const write = mesh.setMatrixAt;
  for (const [slot, entry] of edits) write.call(mesh, slot, entry.fixed);
  mesh.instanceMatrix.needsUpdate = true;
  mesh.setMatrixAt = function (slot, mat) {
    const e = edits.get(slot);
    if (e && mat.elements.every((x, j) => Math.fround(x) === e.original.elements[j])) mat = e.fixed;
    write.call(this, slot, mat);
  };
  return () => {
    mesh.setMatrixAt = write;
  };
}

// Depth masks, cutouts and acrylic windows can have different contracts.
// Never turn depth testing off to force a decal through an intervening wall.
function maybeRoad(m) {
  return m.polygonOffset && !m.transparent && m.polygonOffsetFactor < 0;
}
export function layerFor(mesh, mat) {
  const policy = mesh.userData?.surfaceLayer || mat.userData?.surfaceLayer;
  if (policy) return policy;
  if (!mat.depthTest || !mat.colorWrite || mat.alphaTest > 0 || mat.alphaHash || mat.isShadowMaterial)
    return 'keep';
  if (mat.transparent && (mat.blending === T.AdditiveBlending || mesh.isPoints || mesh.isSprite))
    return 'light';
  const label = mesh.name + ' ' + mat.name;
  const flat = ['PlaneGeometry', 'CircleGeometry', 'RingGeometry', 'ShapeGeometry'].includes(
    mesh.geometry?.type,
  );
  if (maybeRoad(mat)) return 'road';
  if (
    flat &&
    (/(decal|paint|inscription|marking|scorch|rug|puddle|shadow)/i.test(label) ||
      (mat.transparent && mat.map && mesh.geometry.type === 'PlaneGeometry' && !mat.isShaderMaterial))
  )
    return 'decal';
  if (mat.transparent && /water|ocean|river|lake|glass/i.test(label)) return 'water';
  if (mat.transparent && (flat || mat.opacity < 1 || mat.isShaderMaterial)) return 'blend';
  return 'keep';
}

function style(mesh, seen, stats, undo) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const m of materials) {
    if (!m) continue;
    const layer = layerFor(mesh, m);
    if (layer === 'keep') continue;
    if (mesh.renderOrder === 0) {
      const order = { road: -0.25, water: 1, decal: 2, blend: 3, light: 4 }[layer];
      if (order) {
        mesh.renderOrder = order;
        undo.push(() => {
          mesh.renderOrder = 0;
        });
      }
    }
    if (seen.has(m)) continue;
    seen.add(m);
    const { depthWrite, polygonOffset, polygonOffsetUnits, polygonOffsetFactor } = m;
    if (m.transparent && m.depthWrite) {
      m.depthWrite = false;
      stats.blends++;
    }
    if (layer === 'road') stats.roads++;
    if (layer === 'decal' && !m.polygonOffset) {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -0.5;
      m.polygonOffsetUnits = -2;
      stats.decals++;
    }
    undo.push(() => Object.assign(m, { depthWrite, polygonOffset, polygonOffsetUnits, polygonOffsetFactor }));
  }
}

// A smaller cone sharing a summit and taper with a larger one is a flush
// skin (e.g. snow over rock). Group by world-space tip and basis per unit
// of height so unrelated conical props, including tilted ones, stay untouched.
function summitKey(g, m) {
  const a = m.elements,
    h = Math.hypot(a[4], a[5], a[6]);
  if (!h) return null;
  return [
    g.uuid,
    ...[0, 1, 2].map((i) => Math.round((a[12 + i] + 0.5 * g.parameters.height * a[4 + i]) * 100)),
    ...[0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => Math.round((a[i] * 1e4) / h)),
  ].join('|');
}

export function stabilizeWorld(root) {
  const started = performance.now(),
    undo = [],
    seen = new Set(),
    planes = new Map(),
    changed = new Set(),
    updates = new Map();
  const summits = new Map();
  const stats = {
    caps: 0,
    boxes: 0,
    duplicates: 0,
    conflicts: 0,
    faces: 0,
    unresolved: 0,
    blends: 0,
    roads: 0,
    decals: 0,
    ms: 0,
  };
  const record = (mesh, slot, original, fixed) => {
    if (!updates.has(mesh)) updates.set(mesh, new Map());
    updates.get(mesh).set(slot, { original, fixed });
  };
  root.updateWorldMatrix(true, true);
  const world = new T.Matrix4();
  root.traverse((mesh) => {
    if (!mesh.material || mesh.userData.dynamicSurface) return;
    style(mesh, seen, stats, undo);
    const g = mesh.geometry,
      mat = mesh.material;
    const cone = mesh.isInstancedMesh && g?.type === 'ConeGeometry';
    if (
      !mesh.isMesh ||
      (!cone && !blockGeometry(g)) ||
      Array.isArray(mat) ||
      mat.transparent ||
      mat.wireframe ||
      !mat.depthWrite ||
      !mat.depthTest ||
      mat.alphaTest > 0 ||
      mesh.isSkinnedMesh ||
      mesh.morphTargetInfluences
    )
      return;
    if (!g.boundingBox) g.computeBoundingBox();
    const size=g.boundingBox.getSize(vector()),origin=g.boundingBox.getCenter(vector());
    const entries = new Map();
    for (let slot = 0; slot < (mesh.isInstancedMesh ? mesh.count : 1); slot++) {
      const local = new T.Matrix4();
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(slot, local);
        if (!local.elements[15] || !local.determinant()) continue;
        // Cull only identical draws with identical tint in the same batch.
        // Keep indices stable for doors, movable parts and cutaways.
        const rgb = mesh.instanceColor?.array;
        // Hash is only a bucket. Compare every matrix component and tint
        // before hiding a duplicate, including when several trims share a centre.
        const e=local.elements, arr=mesh.instanceMatrix.array;
        let id=0;
        for(let j=0;j<15;j++)id=Math.imul(id,31)+(e[j]*1024|0)|0;
        let same=false;
        const bucket=entries.get(id);
        if(bucket) for(const k of bucket){
          if(rgb&&(rgb[k*3]!==rgb[slot*3]||rgb[k*3+1]!==rgb[slot*3+1]||rgb[k*3+2]!==rgb[slot*3+2]))continue;
          let j=0;while(j<16&&arr[k*16+j]===e[j])j++;
          if(j===16){same=true;break}
        }
        if (same) {
          record(mesh, slot, local, new T.Matrix4().makeScale(0, 0, 0));
          stats.duplicates++;
          continue;
        }
        if(bucket)bucket.push(slot); else entries.set(id,[slot]);
        world.multiplyMatrices(mesh.matrixWorld, local);
      } else {
        local.copy(mesh.matrix);
        world.copy(mesh.matrixWorld);
      }
      if (cone) {
        const key = summitKey(g, world);
        if (key) {
          if (!summits.has(key)) summits.set(key, []);
          const e = world.elements;
          summits.get(key).push({ mesh, slot, local, h: Math.hypot(e[4], e[5], e[6]) });
        }
        continue;
      }
      collect(mesh, slot, local, world, g.boundingBox, planes, stats,size,origin);
    }
  });
  for (const stack of summits.values()) {
    if (stack.length < 2) continue;
    stack.sort((a, b) => b.h - a.h);
    for (let i = 1; i < stack.length; i++) {
      const { mesh, slot, local, h } = stack[i],
        fixed = local.clone();
      const lift = i * Math.min(3, Math.max(0.15, stack[0].h * 0.004));
      for (let j = 0; j < 3; j++) fixed.elements[12 + j] += (local.elements[4 + j] * lift) / h;
      record(mesh, slot, local, fixed);
      stats.caps++;
    }
  }
  for (const list of planes.values()) separate(list, stats, changed);
  for (const box of changed) {
    const { mesh, slot, local } = box;
    const fixed = lift(box);
    if (mesh.isInstancedMesh) record(mesh, slot, local, fixed);
    else {
      fixed.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.matrix.copy(fixed);
      mesh.matrixWorldNeedsUpdate = true;
    }
  }
  for (const [mesh, edits] of updates) undo.push(install(mesh, edits));
  stats.ms = +(performance.now() - started).toFixed(2);
  return {
    stats,
    dispose() {
      for (const fn of undo) fn();
    },
  };
}
