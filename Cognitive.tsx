import { useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { processes, structures } from "./data";
import Graph from "./Graph";
export function Range({
  label,
  value,
  set,
  min,
  max,
  step = 1,
  unit = "",
}: {
  label: string;
  value: number;
  set: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  return (
    <label className="range">
      <span>
        {label}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Chart({
  rows,
  label = "Точність, %",
}: {
  rows: { trial: number; value: number }[];
  label?: string;
}) {
  return (
    <div className="chart">
      <h4>{label}</h4>
      {rows.length ? (
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={rows}>
            <CartesianGrid stroke="#263044" strokeDasharray="3 4" />
            <XAxis dataKey="trial" stroke="#a0acc2" />
            <YAxis stroke="#a0acc2" />
            <Tooltip
              contentStyle={{
                background: "#192235",
                border: "1px solid #394258",
              }}
              labelFormatter={(v) => "Спроба " + v}
            />
            <Line
              dataKey="value"
              name={label}
              stroke="#a193f7"
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="empty">Тут з’являться результати ваших спроб.</div>
      )}
    </div>
  );
}
function Memory() {
  const [n, setN] = useState(4),
    [duration, setDuration] = useState(3),
    [delay, setDelay] = useState(2),
    [phase, setPhase] = useState("idle"),
    [seq, setSeq] = useState<number[]>([]),
    [input, setInput] = useState<number[]>([]),
    [rows, setRows] = useState<{ trial: number; value: number }[]>([]),
    [correct, setCorrect] = useState(0);
  useEffect(() => {
    if (!["show", "wait"].includes(phase)) return;
    const t = setTimeout(
      () => setPhase(phase === "show" ? "wait" : "recall"),
      (phase === "show" ? duration : delay) * 1000,
    );
    return () => clearTimeout(t);
  }, [phase, duration, delay]);
  function answer(i: number) {
    const a = [...input, i];
    setInput(a);
    if (a.length === seq.length) {
      const c = a.filter((v, k) => v === seq[k]).length;
      setCorrect(c);
      setRows((r) => [
        ...r,
        { trial: r.length + 1, value: Math.round((c / seq.length) * 100) },
      ]);
      setPhase("done");
    }
  }
  return (
    <>
      <div className="parameter-row">
        <Range label="Довжина" value={n} set={setN} min={3} max={9} />
        <Range
          label="Показ"
          value={duration}
          set={setDuration}
          min={1}
          max={8}
          unit=" с"
        />
        <Range
          label="Затримка"
          value={delay}
          set={setDelay}
          min={1}
          max={10}
          unit=" с"
        />
      </div>
      <div className="task-stage">
        <span className="eyebrow">
          {phase === "show"
            ? "ЗАПАМ’ЯТАЙТЕ ПОСЛІДОВНІСТЬ"
            : phase === "wait"
              ? "ЗАЧЕКАЙТЕ…"
              : phase === "recall"
                ? "ВІДТВОРІТЬ ПОСЛІДОВНІСТЬ"
                : phase === "done"
                  ? "СПРОБУ ЗАВЕРШЕНО"
                  : "ГОТОВІ ДОСЛІДИТИ ПАМ’ЯТЬ?"}
        </span>
        <div className="sequence">
          {phase === "show" ? (
            seq.map((x, i) => <span key={i}>{x + 1}</span>)
          ) : phase === "recall" ? (
            Array.from({ length: seq.length }, (_, i) => (
              <span key={i}>{input[i] === undefined ? "·" : input[i] + 1}</span>
            ))
          ) : phase === "done" ? (
            <strong>
              {correct} / {seq.length}
            </strong>
          ) : (
            <span className="big-symbol">✳</span>
          )}
        </div>
        {phase === "recall" && (
          <div className="number-pad">
            {Array.from({ length: 9 }, (_, i) => (
              <button key={i} onClick={() => answer(i)}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
        {phase === "done" && (
          <p>Правильний порядок: {seq.map((x) => x + 1).join(" → ")}</p>
        )}
      </div>
      <div className="controls">
        <button
          className="primary"
          onClick={() => {
            setSeq(
              Array.from({ length: n }, () => Math.floor(Math.random() * 9)),
            );
            setInput([]);
            setPhase("show");
          }}
        >
          Почати спробу
        </button>
        <button
          onClick={() => {
            setPhase("idle");
            setInput([]);
          }}
        >
          Скинути завдання
        </button>
      </div>
      <p className="caption">
        Оцінюється збіг цифри та її позиції. Зміна параметрів впливає на
        складність, тому порівнюйте спроби з однаковими умовами.
      </p>
      <Chart rows={rows} />
    </>
  );
}
function Attention() {
  const [count, setCount] = useState(20),
    [similar, setSimilar] = useState(0),
    [target, setTarget] = useState(-1),
    [active, setActive] = useState(false),
    [feedback, setFeedback] = useState(""),
    [rows, setRows] = useState<{ trial: number; value: number }[]>([]);
  const started = useRef(0);
  function start() {
    setTarget(Math.floor(Math.random() * (count + 1)));
    setFeedback("Знайдіть коло з розривом праворуч — C");
    setActive(true);
    started.current = performance.now();
  }
  return (
    <>
      <div className="parameter-row">
        <Range
          label="Відволікальні елементи"
          value={count}
          set={(v) => {
            setCount(v);
            setActive(false);
          }}
          min={5}
          max={59}
        />
        <Range
          label="Подібність"
          value={similar}
          set={(v) => {
            setSimilar(v);
            setActive(false);
          }}
          min={0}
          max={2}
        />
      </div>
      <div className="task-stage">
        <p aria-live="polite">
          {feedback || "Знайдіть ціль серед інших символів."}
        </p>
        {active ? (
          <div className="search-grid">
            {Array.from({ length: count + 1 }, (_, i) => (
              <button
                aria-label={"Символ " + (i + 1)}
                key={i}
                onClick={() => {
                  const seconds = (performance.now() - started.current) / 1000;
                  setActive(false);
                  setFeedback(
                    i === target
                      ? `Правильно · ${seconds.toFixed(2)} с`
                      : `Це інший символ · ${seconds.toFixed(2)} с. Спробуйте ще раз.`,
                  );
                  if (i === target)
                    setRows((r) => [
                      ...r,
                      { trial: r.length + 1, value: +seconds.toFixed(2) },
                    ]);
                }}
              >
                {i === target
                  ? "C"
                  : similar === 0
                    ? "+"
                    : similar === 1
                      ? "O"
                      : i % 2
                        ? "Ɔ"
                        : "O"}
              </button>
            ))}
          </div>
        ) : (
          <span className="big-symbol">⌖</span>
        )}
      </div>
      <div className="controls">
        <button className="primary" onClick={start}>
          Почати пошук
        </button>
        <button
          onClick={() => {
            setActive(false);
            setFeedback("");
          }}
        >
          Скинути
        </button>
      </div>
      <p className="caption">
        Час залежить також від пристрою та способу введення. Графік містить
        тільки правильні відповіді; це не тест на СДУГ або інтелект.
      </p>
      <Chart rows={rows} label="Час правильної відповіді, с" />
    </>
  );
}
function Perception() {
  const [background, setBackground] = useState(24),
    [size, setSize] = useState(34),
    [reveal, setReveal] = useState(false);
  return (
    <>
      <h3>Контраст: однакове виглядає різним</h3>
      <Range
        label="Яскравість оточення"
        min={5}
        max={45}
        value={background}
        set={setBackground}
        unit="%"
      />
      <div className="contrast-demo">
        <div style={{ background: `hsl(0 0% ${reveal ? 50 : background}%)` }}>
          <i />
        </div>
        <div
          style={{ background: `hsl(0 0% ${reveal ? 50 : 100 - background}%)` }}
        >
          <i />
        </div>
      </div>
      <button onClick={() => setReveal(!reveal)}>
        {reveal ? "Повернути оточення" : "Прибрати різницю оточення"}
      </button>
      <p>
        Обидва квадрати мають однакову яскравість. Сприйняття залежить від
        контексту навколо них.
      </p>
      <h3>Контекст розміру</h3>
      <Range
        label="Розмір оточення"
        min={15}
        max={48}
        value={size}
        set={setSize}
      />
      <svg viewBox="0 0 700 220" className="perception-svg">
        {[175, 525].map((cx, g) => (
          <g key={cx}>
            {Array.from({ length: 6 }, (_, i) => (
              <circle
                key={i}
                cx={cx + Math.cos((i * Math.PI) / 3) * 75}
                cy={110 + Math.sin((i * Math.PI) / 3) * 75}
                r={g === 0 ? size : 12}
                fill="#53617c"
              />
            ))}
            <circle cx={cx} cy="110" r="23" fill="#a193f7" />
          </g>
        ))}
      </svg>
      <p>
        Центральні фіолетові кола однакові. Зміна оточення може змінювати їхній
        видимий розмір; сила ефекту відрізняється між людьми.
      </p>
    </>
  );
}
function Learning() {
  const [trial, setTrial] = useState(0),
    [symbol, setSymbol] = useState(0),
    [active, setActive] = useState(false),
    [message, setMessage] = useState(
      "Вивчіть відповідність символів клавішам: ◆ → 1, ● → 2, ▲ → 3.",
    ),
    [rows, setRows] = useState<{ trial: number; value: number }[]>([]),
    [previous, setPrevious] = useState<number | null>(null);
  const correct = useRef(0);
  const signs = ["◆", "●", "▲"];
  function answer(i: number) {
    if (!active) return;
    const ok = i === symbol;
    if (ok) correct.current++;
    const next = trial + 1;
    setTrial(next);
    setRows((r) => [
      ...r,
      { trial: next, value: Math.round((correct.current / next) * 100) },
    ]);
    setMessage(
      ok
        ? "Правильно. Наступний символ."
        : `Відповідь: ${symbol + 1}. Спробуйте наступний.`,
    );
    setSymbol(Math.floor(Math.random() * 3));
    if (next >= 12) {
      setActive(false);
      setMessage("Серію з 12 спроб завершено.");
    }
  }
  return (
    <>
      <p>Повторюйте відповідності й спостерігайте за власною точністю.</p>
      <div className="task-stage">
        <span className="eyebrow">{trial} / 12 СПРОБ</span>
        <div className="big-symbol">{active ? signs[symbol] : "◇"}</div>
        <p aria-live="polite">{message}</p>
        {active && (
          <div className="controls">
            {[0, 1, 2].map((i) => (
              <button key={i} onClick={() => answer(i)}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        className="primary"
        onClick={() => {
          if (rows.length) setPrevious(rows[rows.length - 1].value);
          setTrial(0);
          setRows([]);
          correct.current = 0;
          setActive(true);
          setSymbol(Math.floor(Math.random() * 3));
          setMessage("Оберіть відповідну цифру.");
        }}
      >
        Почати нову серію
      </button>
      {previous !== null && (
        <p>Попередня серія: {previous}% правильних відповідей.</p>
      )}
      <Chart rows={rows} />
      <p className="caption">
        Графік показує накопичену точність у вправі. Покращення не гарантоване;
        результат не вимірює синаптичні зміни чи нейропластичність
        безпосередньо.
      </p>
    </>
  );
}
function Decision() {
  const [p, setP] = useState(50),
    [reward, setReward] = useState(80),
    [safe, setSafe] = useState(35),
    [outcomes, setOutcomes] = useState<number[]>([]);
  const expected = (p / 100) * reward;
  return (
    <>
      <div className="parameter-row">
        <Range
          label="Імовірність виграшу"
          min={0}
          max={100}
          value={p}
          set={setP}
          unit="%"
        />
        <Range
          label="Виграш"
          min={10}
          max={150}
          value={reward}
          set={setReward}
        />
        <Range
          label="Гарантовано"
          min={0}
          max={100}
          value={safe}
          set={setSafe}
        />
      </div>
      <div className="decision-cards">
        <div>
          <span className="eyebrow">АЛЬТЕРНАТИВА А</span>
          <h2>
            {safe} <small>балів</small>
          </h2>
          <p>Гарантований результат</p>
          <button onClick={() => setOutcomes((r) => [...r, safe])}>
            Обрати А
          </button>
        </div>
        <div>
          <span className="eyebrow">АЛЬТЕРНАТИВА Б</span>
          <h2>
            {reward} <small>балів</small>
          </h2>
          <p>{p}% отримати виграш · інакше 0</p>
          <button
            onClick={() =>
              setOutcomes((r) => [...r, Math.random() < p / 100 ? reward : 0])
            }
          >
            Обрати Б
          </button>
        </div>
      </div>
      <div className="callout">
        Очікувана цінність Б: {p}/100 × {reward} ={" "}
        <b>{expected.toFixed(1)} бала</b>
        <p>
          Це середнє за багатьох повторень з однаковими умовами, а не обіцянка
          результату одного вибору.
        </p>
      </div>
      <p aria-live="polite">
        {outcomes.length
          ? `Останній результат: ${outcomes.at(-1)} балів. Виборів: ${outcomes.length}.`
          : "Зробіть вибір, щоб побачити результат."}
      </p>
      <button onClick={() => setOutcomes([])}>Очистити результати</button>
      <p>
        Вибір залежить від ставлення до невизначеності й цілей. Якщо ймовірності
        невідомі або оцінені неточно, очікувана цінність теж невизначена.
      </p>
    </>
  );
}
const explanations = [
  "Робоча пам’ять тимчасово утримує та використовує інформацію. Її підтримують розподілені мережі, зокрема лобові й тім’яні ділянки. Гіпокамп особливо важливий для нових епізодичних спогадів.",
  "Вибіркова увага надає пріоритет частині інформації. На пошук впливають кількість і схожість відволікальних стимулів.",
  "Сприйняття поєднує сенсорні сигнали з контекстом та попереднім досвідом. Це активний процес обробки інформації.",
  "Практика й зворотний зв’язок можуть змінювати виконання завдання. На результат впливають також увага, втома й стратегія.",
  "Рішення передбачає зіставлення альтернатив, інформації та можливих наслідків. Математична очікувана цінність — лише один спосіб порівняння.",
];
export default function Cognitive({
  process,
  setProcess,
  go,
}: {
  process: number;
  setProcess: (p: number) => void;
  go: (page: string, p?: number) => void;
}) {
  const [graph, setGraph] = useState(false);
  const components = [Memory, Attention, Perception, Learning, Decision];
  const Activity = components[process];
  return (
    <>
      <div className="page-title">
        <div>
          <span className="eyebrow">ЛАБОРАТОРІЯ 03 / МИСЛЕННЯ В ДІЇ</span>
          <h1>Cognitive Lab</h1>
          <p>Спробуйте. Змініть умови. Знайдіть зв’язок.</p>
        </div>
        <button
          className={graph ? "primary" : ""}
          onClick={() => setGraph(!graph)}
        >
          {graph ? "← До експериментів" : "⌘ Конструктор зв’язків"}
        </button>
      </div>
      {graph ? (
        <Graph
          onExplore={(p) => {
            setProcess(p);
            setGraph(false);
          }}
        />
      ) : (
        <>
          <div className="tabs">
            {processes.map((p, i) => (
              <button
                className={process === i ? "active" : ""}
                key={p}
                onClick={() => setProcess(i)}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="experiment-layout">
            <section className="panel activity">
              <div className="model-top">
                <h2>{processes[process]}</h2>
                <span className="live-dot">Ваш експеримент</span>
              </div>
              <Activity key={process} />
            </section>
            <aside className="panel info-panel">
              <span className="eyebrow">ЗРОЗУМІТИ МЕХАНІЗМ</span>
              <h2>Що ми досліджуємо?</h2>
              <p>{explanations[process]}</p>
              <h4>Пов’язані структури</h4>
              {structures.map(
                (s, i) =>
                  s.process.includes(process) && (
                    <button
                      className="text-link"
                      key={s.name}
                      onClick={() => go("brain", i)}
                    >
                      {s.name} ↗
                    </button>
                  ),
              )}
              <div className="callout">
                <h4>Жоден процес не працює сам</h4>
                <p>З’єднайте його з іншими й прочитайте пояснення взаємодії.</p>
                <button className="text-link" onClick={() => setGraph(true)}>
                  Відкрити конструктор ↗
                </button>
              </div>
              <p className="caption">
                Освітні вправи, не клінічне оцінювання. Результати не
                діагностують розлади й не визначають інтелект.
              </p>
            </aside>
          </div>
        </>
      )}
    </>
  );
}
