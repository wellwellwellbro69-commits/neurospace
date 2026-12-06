import { useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { processes, colors, relations, relationKey } from "./data";
const makeNode = (i: number): Node => ({
  id: String(i),
  data: { label: processes[i] },
  position: { x: 60 + (i % 3) * 230, y: 80 + Math.floor(i / 3) * 180 },
  style: {
    background: "#192235",
    color: colors[i],
    border: `1px solid ${colors[i]}`,
    borderRadius: 14,
    padding: 18,
    width: 175,
  },
});
const makeEdge = (a: string, b: string): Edge => ({
  id: a + "-" + b,
  source: a,
  target: b,
  animated: !!relations[relationKey(a, b)],
  style: {
    stroke: relations[relationKey(a, b)] ? "#a193f7" : "#748099",
    strokeWidth: 2,
    strokeDasharray: relations[relationKey(a, b)] ? undefined : "5 5",
  },
});
export default function Graph({
  onExplore,
}: {
  onExplore: (p: number) => void;
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState([
      makeNode(2),
      makeNode(1),
      makeNode(0),
    ]),
    [edges, setEdges, onEdgesChange] = useEdgesState([
      makeEdge("2", "1"),
      makeEdge("1", "0"),
    ]);
  const [selected, setSelected] = useState<Edge | null>(null),
    [node, setNode] = useState<string | null>(null),
    [name, setName] = useState("Моя когнітивна схема"),
    [notice, setNotice] = useState(""),
    [saved, setSaved] = useState<string[]>(() => {
      try {
        return Object.keys(
          JSON.parse(localStorage.getItem("neurospace-diagrams") || "{}"),
        );
      } catch {
        return [];
      }
    }),
    [loadName, setLoadName] = useState("");
  const connect = useCallback(
    (c: Connection) => {
      if (!c.source || !c.target || c.source === c.target) return;
      setEdges((e) => addEdge(makeEdge(c.source, c.target), e));
      setSelected(makeEdge(c.source, c.target));
      setNode(null);
    },
    [setEdges],
  );
  const r = selected
    ? relations[relationKey(selected.source, selected.target)]
    : null;
  function preset(i: number) {
    const lists = [
      [2, 1, 0],
      [1, 0, 3],
      [2, 1, 4],
    ];
    const list = lists[i];
    setNodes(
      list.map((x, j) => ({
        ...makeNode(x),
        position: { x: 60 + j * 230, y: 140 },
      })),
    );
    setEdges(list.slice(1).map((x, j) => makeEdge(String(list[j]), String(x))));
    setSelected(null);
    setNode(null);
    setName(
      ["Запам’ятовування інформації", "Навчання", "Прийняття рішення"][i],
    );
  }
  function save() {
    try {
      const all = JSON.parse(
        localStorage.getItem("neurospace-diagrams") || "{}",
      );
      const title = name.trim() || "Без назви";
      all[title] = { nodes, edges };
      localStorage.setItem("neurospace-diagrams", JSON.stringify(all));
      setSaved(Object.keys(all));
      setLoadName(title);
      setNotice("Схему збережено в цьому браузері.");
    } catch {
      setNotice("Не вдалося зберегти. Перевірте доступ до сховища браузера.");
    }
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem("neurospace-diagrams") || "{}")[
        loadName
      ];
      if (!d || !Array.isArray(d.nodes) || !Array.isArray(d.edges))
        throw Error();
      setNodes(d.nodes);
      setEdges(d.edges);
      setName(loadName);
      setSelected(null);
      setNotice("Схему завантажено.");
    } catch {
      setNotice("Оберіть збережену схему.");
    }
  }
  return (
    <>
      <div className="graph-toolbar panel">
        <label>
          Назва схеми
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="primary" onClick={save}>
          Зберегти схему
        </button>
        <select
          aria-label="Збережені схеми"
          value={loadName}
          onChange={(e) => setLoadName(e.target.value)}
        >
          <option value="">Оберіть схему</option>
          {saved.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={load}>Завантажити</button>
        <button
          onClick={() => {
            setNodes([]);
            setEdges([]);
            setName("Нова схема");
            setSelected(null);
            setNode(null);
          }}
        >
          Нова схема
        </button>
      </div>
      <p className="caption" aria-live="polite">
        {notice ||
          "Схеми зберігаються локально. Перетягуйте вузли, з’єднуйте точки на їхніх краях; Delete видаляє обране."}
      </p>
      <div className="graph-layout">
        <section className="panel graph-area">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={connect}
            onNodeClick={(_, n) => {
              setNode(n.id);
              setSelected(null);
            }}
            onEdgeClick={(_, e) => {
              setSelected(e);
              setNode(null);
            }}
            fitView
            colorMode="dark"
            deleteKeyCode={["Backspace", "Delete"]}
            ariaLabelConfig={{
              "controls.zoomIn.ariaLabel": "Збільшити",
              "controls.zoomOut.ariaLabel": "Зменшити",
              "controls.fitView.ariaLabel": "Показати всю схему",
              "controls.interactive.ariaLabel": "Перемкнути взаємодію",
            }}
          >
            <Background gap={24} color="#33405a" />
            <Controls />
            <MiniMap nodeColor={(n) => colors[+n.id]} maskColor="#090e1a99" />
          </ReactFlow>
        </section>
        <aside className="panel info-panel">
          <span className="eyebrow">КОНСТРУКТОР ЗВ’ЯЗКІВ</span>
          <h3>Додати процес</h3>
          <div className="tags">
            {processes.map((p, i) => (
              <button
                key={p}
                className="small"
                disabled={nodes.some((n) => n.id === String(i))}
                onClick={() => setNodes((n) => [...n, makeNode(i)])}
              >
                + {p}
              </button>
            ))}
          </div>
          {selected ? (
            <div className="callout">
              <h3>
                {processes[+selected.source]} ↔ {processes[+selected.target]}
              </h3>
              <p>
                {r?.text ||
                  "Зв’язок не описано в моделі. Це користувацька гіпотеза, а не перевірений факт."}
              </p>
              {r && (
                <p>
                  <b>Приклад:</b> {r.example}
                </p>
              )}
              {[selected.source, selected.target].map((i) => (
                <button
                  key={i}
                  className="text-link"
                  onClick={() => onExplore(+i)}
                >
                  Дослідити: {processes[+i]} ↗
                </button>
              ))}
              <button
                className="small"
                onClick={() => {
                  setEdges((e) => e.filter((x) => x.id !== selected.id));
                  setSelected(null);
                }}
              >
                Видалити зв’язок
              </button>
            </div>
          ) : node !== null ? (
            <div className="callout">
              <h3>{processes[+node]}</h3>
              <button onClick={() => onExplore(+node)}>
                Дослідити процес ↗
              </button>
            </div>
          ) : (
            <p>Натисніть на лінію, щоб прочитати пояснення зв’язку.</p>
          )}
          <h4>Готові моделі</h4>
          {["Запам’ятовування інформації", "Навчання", "Прийняття рішення"].map(
            (p, i) => (
              <button key={p} className="text-link" onClick={() => preset(i)}>
                {p} ↗
              </button>
            ),
          )}
          <div className="controls">
            <button
              className="small"
              onClick={() =>
                setNodes((ns) =>
                  ns.map((n, i) => ({
                    ...n,
                    position: {
                      x: 60 + (i % 3) * 230,
                      y: 80 + Math.floor(i / 3) * 180,
                    },
                  })),
                )
              }
            >
              Впорядкувати
            </button>
            <button
              className="small"
              onClick={() => {
                setNodes([]);
                setEdges([]);
                setSelected(null);
                setNode(null);
              }}
            >
              Очистити
            </button>
          </div>
          <p className="caption">
            Суцільні лінії: описані асоціації. Пунктирні: зв’язки поза моделлю.
            Схеми спрощені й не є повними причинними моделями.
          </p>
        </aside>
      </div>
    </>
  );
}
