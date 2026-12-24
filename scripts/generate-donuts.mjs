import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }

  readAsDataURL(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = `data:${blob.type};base64,${Buffer.from(result).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

const variants = [
  {
    slug: 'strawberry-dream',
    name: 'Strawberry Dream',
    seed: 17,
    dough: '#E5B36E',
    icing: '#F2A4B8',
    topping: 'sprinkles',
    toppingColors: ['#F7D54A', '#F28CA0', '#70C9B5', '#7EA6E0', '#FFF4E0', '#D95D7A'],
    toppingCount: 78,
    background: '#F6C6D2',
  },
  {
    slug: 'chocolate-explosion',
    name: 'Chocolate Explosion',
    seed: 29,
    dough: '#C98B4E',
    icing: '#2B1512',
    topping: 'chocolate',
    toppingColors: ['#160A08', '#3B1D16', '#6B3828'],
    toppingCount: 46,
    background: '#6B3828',
  },
  {
    slug: 'pistachio-cream',
    name: 'Pistachio Cream',
    seed: 41,
    dough: '#E2B77B',
    icing: '#B7D6A0',
    topping: 'pistachio',
    toppingColors: ['#6E9B52', '#9AB87A', '#D5E4B5', '#4F743E'],
    toppingCount: 58,
    background: '#DDE8CE',
  },
  {
    slug: 'cookies-cream',
    name: 'Cookies & Cream',
    seed: 53,
    dough: '#DFAE70',
    icing: '#FFF0D9',
    topping: 'cookie',
    toppingColors: ['#2B1712', '#4A2A20', '#6B3828', '#F6EBDD'],
    toppingCount: 50,
    background: '#E8D4B8',
  },
  {
    slug: 'salted-caramel',
    name: 'Salted Caramel',
    seed: 67,
    dough: '#D9A15E',
    icing: '#C78B50',
    topping: 'salt',
    toppingColors: ['#FFF9F1', '#F6EBDD', '#E8D4B8'],
    toppingCount: 62,
    drizzle: '#8A4B32',
    background: '#E8D4B8',
  },
  {
    slug: 'blueberry-fantasy',
    name: 'Blueberry Fantasy',
    seed: 79,
    dough: '#DDB17A',
    icing: '#A99BD4',
    topping: 'fruit',
    toppingColors: ['#625A9E', '#8C82C2', '#B7A9E0', '#4E5E9E'],
    toppingCount: 48,
    background: '#D9D5EE',
  },
];

const createRandom = (seed) => {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
};

const majorRadius = (u, seed) =>
  1 + 0.026 * Math.sin(3 * u + seed) + 0.014 * Math.cos(5 * u - seed * 0.3);

const tubeRadius = (u, seed) =>
  0.42 * (1 + 0.055 * Math.sin(2 * u + seed * 0.7) + 0.025 * Math.cos(7 * u));

const surfacePoint = (u, v, seed, tubeOffset = 0) => {
  const tube = tubeRadius(u, seed) + tubeOffset;
  const ring = majorRadius(u, seed) + tube * Math.cos(v);
  const irregular = 0.016 * Math.sin(4 * u + 3 * v + seed) + 0.008 * Math.cos(9 * u - 2 * v);
  return new THREE.Vector3(
    (ring + irregular) * Math.cos(u),
    tube * Math.sin(v) + 0.012 * Math.sin(5 * u + 4 * v),
    (ring + irregular) * Math.sin(u),
  );
};

const createDoughGeometry = (variant) => {
  const segmentsU = 144;
  const segmentsV = 44;
  const positions = [];
  const colors = [];
  const indices = [];
  const baseColor = new THREE.Color(variant.dough);

  for (let i = 0; i <= segmentsU; i += 1) {
    const u = (i / segmentsU) * Math.PI * 2;
    for (let j = 0; j <= segmentsV; j += 1) {
      const v = (j / segmentsV) * Math.PI * 2;
      const point = surfacePoint(u, v, variant.seed);
      positions.push(point.x, point.y, point.z);
      const color = baseColor.clone();
      const bake = 0.5 + 0.5 * Math.sin(v - 0.4) + 0.08 * Math.sin(6 * u + variant.seed);
      color.offsetHSL(0, 0, (bake - 0.5) * 0.12);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let i = 0; i < segmentsU; i += 1) {
    for (let j = 0; j < segmentsV; j += 1) {
      const a = i * (segmentsV + 1) + j;
      const b = (i + 1) * (segmentsV + 1) + j;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const createIcingGeometry = (variant) => {
  const segmentsU = 144;
  const segmentsV = 36;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segmentsU; i += 1) {
    const u = (i / segmentsU) * Math.PI * 2;
    const outerDrip = Math.pow(Math.max(0, Math.sin(3 * u + variant.seed) + 0.35 * Math.sin(7 * u)), 3) * 0.34;
    const innerDrip = Math.pow(Math.max(0, Math.cos(4 * u - variant.seed) + 0.25 * Math.sin(8 * u)), 3) * 0.2;
    const start = -0.12 - outerDrip;
    const end = Math.PI + 0.12 + innerDrip;

    for (let j = 0; j <= segmentsV; j += 1) {
      const v = start + (end - start) * (j / segmentsV);
      const point = surfacePoint(u, v, variant.seed, 0.022 + 0.008 * Math.sin(5 * u + 2 * v));
      positions.push(point.x, point.y + 0.012, point.z);
    }
  }

  for (let i = 0; i < segmentsU; i += 1) {
    for (let j = 0; j < segmentsV; j += 1) {
      const a = i * (segmentsV + 1) + j;
      const b = (i + 1) * (segmentsV + 1) + j;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const toppingGeometry = (kind) => {
  if (kind === 'sprinkles') return new THREE.BoxGeometry(0.045, 0.045, 0.16);
  if (kind === 'chocolate') return new THREE.DodecahedronGeometry(0.09, 0);
  if (kind === 'pistachio') return new THREE.DodecahedronGeometry(0.075, 0);
  if (kind === 'cookie') return new THREE.BoxGeometry(0.13, 0.055, 0.11);
  if (kind === 'salt') return new THREE.OctahedronGeometry(0.035, 0);
  return new THREE.SphereGeometry(0.065, 8, 6);
};

const createToppings = (variant) => {
  const group = new THREE.Group();
  group.name = 'Toppings_geometriques';
  const random = createRandom(variant.seed + 101);
  const baseGeometry = toppingGeometry(variant.topping);
  const groups = new Map();

  for (let index = 0; index < variant.toppingCount; index += 1) {
    const u = random() * Math.PI * 2;
    const v = Math.PI / 2 + (random() - 0.5) * 1.35;
    const point = surfacePoint(u, v, variant.seed, 0.052);
    const dummy = new THREE.Object3D();
    const scale = variant.topping === 'salt' ? 0.65 + random() * 0.8 : 0.72 + random() * 0.65;
    dummy.position.set(point.x, point.y + 0.018 - random() * 0.018, point.z);
    dummy.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
    dummy.scale.set(scale, scale * (0.75 + random() * 0.5), scale);
    dummy.updateMatrix();
    const geometry = baseGeometry.clone();
    geometry.applyMatrix4(dummy.matrix);
    const color = variant.toppingColors[Math.floor(random() * variant.toppingColors.length)];
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(geometry);
  }

  for (const [color, geometries] of groups) {
    const merged = mergeGeometries(geometries, false);
    if (!merged) throw new Error(`Unable to merge toppings for ${variant.slug}`);
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: variant.topping === 'salt' ? 0.24 : 0.56,
      metalness: 0,
    });
    const mesh = new THREE.Mesh(merged, material);
    mesh.name = `Toppings_${color.replace('#', '')}`;
    group.add(mesh);
    geometries.forEach((geometry) => geometry.dispose());
  }

  baseGeometry.dispose();
  return group;
};

const createDrizzle = (variant) => {
  if (!variant.drizzle) return null;
  const points = [];
  for (let index = 0; index < 96; index += 1) {
    const u = (index / 96) * Math.PI * 2;
    const point = surfacePoint(u, Math.PI / 2, variant.seed, 0.075);
    point.y += 0.025 * Math.sin(4 * u + variant.seed);
    points.push(point);
  }
  const curve = new THREE.CatmullRomCurve3(points, true);
  const geometry = new THREE.TubeGeometry(curve, 128, 0.018, 8, true);
  const material = new THREE.MeshPhysicalMaterial({
    color: variant.drizzle,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Filet_de_caramel';
  return mesh;
};

const createIcingBubbles = (variant) => {
  const random = createRandom(variant.seed + 303);
  const geometries = [];
  for (let index = 0; index < 22; index += 1) {
    const u = random() * Math.PI * 2;
    const v = Math.PI / 2 + (random() - 0.5) * 1.1;
    const point = surfacePoint(u, v, variant.seed, 0.04);
    const geometry = new THREE.SphereGeometry(0.009 + random() * 0.009, 6, 4);
    geometry.translate(point.x, point.y + 0.025, point.z);
    geometries.push(geometry);
  }
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  if (!merged) throw new Error(`Unable to merge icing bubbles for ${variant.slug}`);
  const material = new THREE.MeshPhysicalMaterial({
    color: variant.icing,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = 'Microbulles_du_glaçage';
  return mesh;
};

const createDonut = (variant) => {
  const scene = new THREE.Scene();
  scene.name = variant.name;
  scene.userData = { demonstration: true, generator: 'Three.js procedural', flavor: variant.slug };
  const model = new THREE.Group();
  model.name = 'Donut_organique';

  const dough = new THREE.Mesh(
    createDoughGeometry(variant),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', vertexColors: true, roughness: 0.78, metalness: 0 }),
  );
  dough.name = 'Pate_cuite_irreguliere';
  model.add(dough);

  const icing = new THREE.Mesh(
    createIcingGeometry(variant),
    new THREE.MeshPhysicalMaterial({
      color: variant.icing,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    }),
  );
  icing.name = 'Glaçage_independant';
  model.add(icing);
  model.add(createIcingBubbles(variant));
  model.add(createToppings(variant));

  const drizzle = createDrizzle(variant);
  if (drizzle) model.add(drizzle);
  scene.add(model);
  return scene;
};

const outputDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models/donuts');
await mkdir(outputDirectory, { recursive: true });
const manifest = [];

for (const variant of variants) {
  const scene = createDonut(variant);
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
  const filename = `${variant.slug}.glb`;
  await writeFile(path.join(outputDirectory, filename), Buffer.from(result));
  manifest.push({
    slug: variant.slug,
    name: variant.name,
    file: filename,
    background: variant.background,
    generator: 'Three.js procedural',
    blenderExport: false,
  });
  console.log(`${filename}: ${result.byteLength} bytes`);
}

await writeFile(path.join(outputDirectory, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
