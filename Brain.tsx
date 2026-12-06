import { useState } from "react";
import { structures, processes } from "./data";
import { BrainScene } from "./BrainModel";
export { BrainScene } from "./BrainModel";
export default function Brain({
  selected,
  setSelected,
  go,
}: {
  selected: number;
  setSelected: (i: number) => void;
  go: (page: string, p?: number) => void;
}) {
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState(-1),
    [isolate, setIsolate] = useState(false),
    [connections, setConnections] = useState(false);
  const s = structures[selected];
  return (
    <>
      <div className="page-title">
        <div>
          <span className="eyebrow">ЛАБОРАТОРІЯ 01 / АНАТОМІЯ</span>
          <h1>Brain Explorer</h1>
          <p>Обирайте структури на моделі або у списку.</p>
        </div>
        <span className="badge">10 структур</span>
      </div>
      <div className="brain-layout">
        <section className="panel structure-list">
          <label>
            Знайти структуру
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Назва або функція…"
            />
          </label>
          <select
            aria-label="Фільтр за процесом"
            value={filter}
            onChange={(e) => setFilter(+e.target.value)}
          >
            <option value={-1}>Усі процеси</option>
            {processes.map((p, i) => (
              <option key={p} value={i}>
                {p}
              </option>
            ))}
          </select>
          {structures.map(
            (x, i) =>
              (filter < 0 || x.process.includes(filter)) &&
              (x.name + " " + x.functions.join(" "))
                .toLowerCase()
                .includes(q.toLowerCase()) && (
                <button
                  key={x.name}
                  className={"structure " + (i === selected ? "selected" : "")}
                  onClick={() => setSelected(i)}
                >
                  <i style={{ background: x.color }} />
                  {x.name}
                  <span>↗</span>
                </button>
              ),
          )}
        </section>
        <section className="panel model-panel">
          <div className="model-top">
            <span>Схематична 3D-модель</span>
            <span className="live-dot">Інтерактивна</span>
          </div>
          <BrainScene
            key={selected >= 6 ? "deep" : "surface"}
            selected={selected}
            onSelect={setSelected}
            isolate={isolate}
            connections={connections}
          />
          <div className="controls">
            <label>
              <input
                type="checkbox"
                checked={isolate}
                onChange={(e) => setIsolate(e.target.checked)}
              />{" "}
              Ізолювати
            </label>
            <label>
              <input
                type="checkbox"
                checked={connections}
                onChange={(e) => setConnections(e.target.checked)}
              />{" "}
              Зв’язки
            </label>
          </div>
          <p className="caption">
            Перетягніть — обертання · Коліщатко — масштаб. Навчальна модель;
            лінії позначають функціональні асоціації.
          </p>
        </section>
        <section className="panel info-panel">
          <span className="eyebrow">ОБРАНА СТРУКТУРА</span>
          <h2 style={{ color: s.color }}>{s.name}</h2>
          <p>{s.text}</p>
          <h4>Розташування</h4>
          <p>{s.location}</p>
          <h4>Основні функції</h4>
          <div className="tags">
            {s.functions.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
          <h4>Пов’язані структури</h4>
          {s.related.map((i) => (
            <button
              className="text-link"
              key={i}
              onClick={() => setSelected(i)}
            >
              {structures[i].name} ↗
            </button>
          ))}
          <h4>Дослідити процес</h4>
          {s.process.map((i) => (
            <button
              className="small"
              key={i}
              onClick={() => go("cognitive", i)}
            >
              {processes[i]} ↗
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
