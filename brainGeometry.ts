import {
  BufferGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  Vector3,
} from "three";

/** Procedural educational anatomy: geometry is not an MRI reconstruction. */
export type BrainPart = { id: number; geometry: BufferGeometry };
export const brainColors = [
  "#a58bdf",
  "#51becb",
  "#c47aae",
  "#7fc69e",
  "#aa8ce3",
  "#d38b65",
  "#d6b7f0",
  "#eeb67e",
  "#e0b750",
  "#ee93a3",
];

// x: anterior -> posterior; y: inferior -> superior; z: left/right.
function cortexPoint(theta: number, phi: number, side: number): Vector3 {
  const sx = Math.sin(theta) * Math.cos(phi);
  const sy = Math.cos(theta);
  const sz = Math.sin(theta) * Math.sin(phi);
  const u = theta + 0.12 * Math.sin(3 * phi + theta);
  const v = phi + 0.15 * Math.sin(5 * theta) + 0.1 * Math.sin(3 * phi);
  // Narrow grooves separate broad rounded gyri; warping avoids regular rings.
  const a = Math.abs(
    Math.sin(10 * u + 2.3 * Math.sin(v * 3) + 0.8 * Math.sin(v * 7)),
  );
  const b = Math.abs(Math.sin(7 * v + 2 * Math.cos(u * 4)));
  const groove =
    Math.exp((-a * a) / 0.11) * 0.12 + Math.exp((-b * b) / 0.07) * 0.055;
  const fold = 1 - groove + 0.015 * Math.sin(u * 19 + v * 13);
  let x = sx * 1.52 * fold;
  let y = sy * 1.02 * fold + 0.26;
  let z = side * (0.48 + sz * 0.46 * fold);
  // Lower frontal surface and temporal pole; medial surfaces retain a fissure.
  y += 0.09 * sx - 0.07 * sx * sx;
  if (sy < -0.25) x *= 0.96;
  const lateral = Math.abs(z);
  const sylvian = Math.exp(-Math.pow((y + 0.12 - 0.11 * x) / 0.06, 2));
  if (lateral > 0.45 && x < 0.95) z -= side * sylvian * 0.07;
  return new Vector3(x, y, z);
}
function lobeAt(p: Vector3): number {
  if (p.x > 0.87) return 3;
  if (p.y < -0.05 + 0.1 * p.x && p.x < 0.9) return 2;
  return p.x < -0.25 + 0.16 * p.y ? 0 : 1;
}
function ellipsoid(
  id: number,
  center: number[],
  scale: number[],
  detail: number,
  folia = false,
): BrainPart {
  const g = new SphereGeometry(1, detail, Math.round(detail * 0.66));
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    const ridges = folia
      ? 1 - 0.065 * Math.pow(0.5 + 0.5 * Math.sin(y * 55 + Math.sin(x * 7)), 4)
      : 1;
    a.setXYZ(
      i,
      center[0] + x * scale[0] * ridges,
      center[1] + y * scale[1] * ridges,
      center[2] + z * scale[2] * ridges,
    );
  }
  g.computeVertexNormals();
  return { id, geometry: g };
}
export function createBrainParts(detail = 112): BrainPart[] {
  const buckets: number[][] = [[], [], [], []];
  const rows = Math.round(detail * 0.7);
  for (const side of [-1, 1]) {
    const vertices: Vector3[][] = [];
    for (let j = 0; j <= rows; j++) {
      vertices[j] = [];
      for (let i = 0; i <= detail; i++)
        vertices[j][i] = cortexPoint(
          (j / rows) * Math.PI,
          (i / detail) * Math.PI * 2,
          side,
        );
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < detail; i++) {
        const a = vertices[j][i],
          b = vertices[j + 1][i],
          c = vertices[j + 1][i + 1],
          d = vertices[j][i + 1];
        for (const tri of [
          [a, b, d],
          [b, c, d],
        ]) {
          const center = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3);
          const ordered = side === 1 ? tri : [tri[0], tri[2], tri[1]];
          for (const p of ordered) buckets[lobeAt(center)].push(p.x, p.y, p.z);
        }
      }
  }
  const parts = buckets.map((arr, id) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(arr, 3));
    geometry.computeVertexNormals();
    return { id, geometry };
  });
  for (const side of [-1, 1])
    parts.push(
      ellipsoid(
        4,
        [0.85, -0.74, side * 0.33],
        [0.61, 0.43, 0.43],
        detail,
        true,
      ),
    );
  parts.push(ellipsoid(5, [0.29, -1.05, 0], [0.23, 0.65, 0.24], 40));
  parts.push(ellipsoid(6, [0.05, 0.05, 0], [0.32, 0.22, 0.32], 32));
  parts.push(ellipsoid(7, [-0.04, -0.24, 0], [0.18, 0.14, 0.19], 24));
  for (const side of [-1, 1]) {
    parts.push(
      ellipsoid(8, [0.05, -0.35, side * 0.43], [0.47, 0.12, 0.14], 40),
    );
    parts.push(
      ellipsoid(9, [-0.46, -0.35, side * 0.43], [0.13, 0.15, 0.14], 24),
    );
  }
  return parts;
}
