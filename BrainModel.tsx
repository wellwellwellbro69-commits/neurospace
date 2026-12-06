import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import { DoubleSide } from "three";
import { createBrainParts, brainColors } from "./brainGeometry";
import { structures } from "./data";

type Props = {
  selected?: number;
  onSelect?: (id: number) => void;
  isolate?: boolean;
  connections?: boolean;
  hero?: boolean;
};
class RenderBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function Model({
  selected = -1,
  onSelect = () => {},
  isolate = false,
  connections = false,
}: Props) {
  const parts = useMemo(() => createBrainParts(), []);
  useEffect(() => () => parts.forEach((p) => p.geometry.dispose()), [parts]);
  return (
    <group>
      {parts.map((part, i) => {
        const faded =
          (isolate && selected !== part.id) || (selected >= 6 && part.id < 6);
        return (
          <mesh
            key={i}
            geometry={part.geometry}
            onClick={(e) => {
              if (faded) return;
              e.stopPropagation();
              onSelect(part.id);
            }}
          >
            <meshStandardMaterial
              color={brainColors[part.id]}
              roughness={0.8}
              metalness={0.02}
              side={DoubleSide}
              flatShading
              transparent={faded}
              opacity={faded ? 0.1 : 1}
              depthWrite={!faded}
              emissive={brainColors[part.id]}
              emissiveIntensity={part.id === selected ? 0.15 : 0}
            />
          </mesh>
        );
      })}
      {connections &&
        selected >= 0 &&
        structures[selected].related.map((i) => (
          <Line
            key={i}
            points={[
              structures[selected].pos as [number, number, number],
              structures[i].pos as [number, number, number],
            ]}
            color="#ffdda2"
            lineWidth={2}
            dashed
            dashSize={0.08}
            gapSize={0.05}
          />
        ))}
    </group>
  );
}
export function BrainScene(props: Props) {
  const [reset, setReset] = useState(0);
  return (
    <div className={"brain-canvas " + (props.hero ? "hero-brain" : "")}>
      <RenderBoundary key={reset} fallback={<SoftwareBrain {...props} />}>
        <Suspense fallback={<p className="empty">Завантаження…</p>}>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [-0.25, 0.8, 5.4], fov: 44 }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight position={[-3, 5, 5]} intensity={2.3} />
            <directionalLight
              position={[4, 1, -3]}
              color="#99cdd9"
              intensity={1}
            />
            <Model {...props} />
            <OrbitControls
              target={[0, -0.1, 0]}
              enablePan={false}
              minDistance={3}
              maxDistance={9}
              autoRotate={
                props.hero &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              }
              autoRotateSpeed={0.35}
            />
          </Canvas>
        </Suspense>
      </RenderBoundary>
      {!props.hero && (
        <button className="camera small" onClick={() => setReset((r) => r + 1)}>
          ↺ Скинути вигляд
        </button>
      )}
    </div>
  );
}

/** CPU fallback renders the same surfaces, rather than a static image. */
function SoftwareBrain({
  selected = -1,
  onSelect = () => {},
  isolate = false,
  connections = false,
  hero = false,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [rotation, setRotation] = useState({ y: -0.2, x: 0.1 }),
    [zoom, setZoom] = useState(1);
  const triangles = useMemo(() => {
    const parts = createBrainParts(88);
    const result: { id: number; v: number[][] }[] = [];
    for (const p of parts) {
      const g = p.geometry.index ? p.geometry.toNonIndexed() : p.geometry;
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i += 3)
        result.push({
          id: p.id,
          v: [0, 1, 2].map((k) => [
            pos.getX(i + k),
            pos.getY(i + k),
            pos.getZ(i + k),
          ]),
        });
      if (g !== p.geometry) g.dispose();
      p.geometry.dispose();
    }
    return result;
  }, []);
  const screen = useRef<{ id: number; v: number[][] }[]>([]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const size = 600;
    el.width = size;
    el.height = size;
    ctx.clearRect(0, 0, size, size);
    function project(v: number[]) {
      const x = v[0] * Math.cos(rotation.y) + v[2] * Math.sin(rotation.y),
        z = -v[0] * Math.sin(rotation.y) + v[2] * Math.cos(rotation.y),
        y = v[1] * Math.cos(rotation.x) - z * Math.sin(rotation.x);
      return [
        300 + x * 145 * zoom,
        285 - y * 145 * zoom,
        z * Math.cos(rotation.x) + v[1] * Math.sin(rotation.x),
      ];
    }
    const faces = triangles
      .map((t) => ({ ...t, v: t.v.map(project) }))
      .sort(
        (a, b) =>
          a.v.reduce((s, v) => s + v[2], 0) - b.v.reduce((s, v) => s + v[2], 0),
      );
    screen.current = [];
    for (const t of faces) {
      if ((isolate && t.id !== selected) || (selected >= 6 && t.id < 6))
        continue;
      const [a, b, c] = t.v;
      const cross =
        (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(cross) < 0.05) continue;
      const ux = (b[0] - a[0]) / 145,
        uy = -(b[1] - a[1]) / 145,
        uz = b[2] - a[2],
        vx = (c[0] - a[0]) / 145,
        vy = -(c[1] - a[1]) / 145,
        vz = c[2] - a[2];
      const nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const light =
        0.48 + 0.52 * Math.abs((-0.3 * nx + 0.6 * ny + 0.74 * nz) / len);
      const col = brainColors[t.id];
      const rgb = [1, 3, 5].map((k) =>
        Math.min(
          255,
          parseInt(col.slice(k, k + 2), 16) * light +
            (selected === t.id ? 12 : 0),
        ),
      );
      ctx.fillStyle = `rgb(${rgb.join(",")})`;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.closePath();
      ctx.fill();
      screen.current.push(t);
    }
    if (connections && selected >= 0) {
      ctx.strokeStyle = "#ffdda2";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      const a = project(structures[selected].pos);
      for (const i of structures[selected].related) {
        const b = project(structures[i].pos);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
    }
  }, [rotation, zoom, selected, isolate, connections, triangles]);
  return (
    <div className="software-brain">
      <canvas
        ref={canvas}
        aria-label="Інтерактивна модель мозку"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true;
          setRotation((r) => ({
            y: r.y + dx * 0.009,
            x: Math.max(-1, Math.min(1, r.x + dy * 0.009)),
          }));
          d.x = e.clientX;
          d.y = e.clientY;
        }}
        onPointerUp={(e) => {
          if (drag.current && !drag.current.moved) {
            const rect = e.currentTarget.getBoundingClientRect(),
              x = ((e.clientX - rect.left) / rect.width) * 600,
              y = ((e.clientY - rect.top) / rect.height) * 600;
            for (const t of [...screen.current].reverse()) {
              const [a, b, c] = t.v;
              const sign = (p: number[], q: number[]) =>
                (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]);
              const signs = [sign(a, b), sign(b, c), sign(c, a)];
              if (signs.every((v) => v >= 0) || signs.every((v) => v <= 0)) {
                onSelect(t.id);
                break;
              }
            }
          }
          drag.current = null;
        }}
        onWheel={(e) =>
          setZoom((z) => Math.max(0.6, Math.min(1.6, z - e.deltaY * 0.001)))
        }
      />
      {!hero && (
        <span className="projection-note">
          Сумісний режим · перетягніть для обертання
        </span>
      )}
    </div>
  );
}
