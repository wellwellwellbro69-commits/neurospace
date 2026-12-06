import { useEffect, useState } from "react";
const parts = [
  "Дендрити",
  "Тіло нейрона",
  "Ядро",
  "Аксон",
  "Мієлінова оболонка",
  "Аксонні закінчення",
];
const descriptions = [
  "Отримують сигнали від інших клітин. Синаптичні впливи можуть бути збуджувальними або гальмівними.",
  "Підтримує життєдіяльність клітини та інтегрує вхідні сигнали разом з іншими ділянками нейрона.",
  "Містить генетичний матеріал і бере участь у регуляції синтезу білків.",
  "Проводить потенціали дії від ділянки їх виникнення до закінчень. Потенціал дії — коротка зміна мембранного потенціалу.",
  "Ізолює ділянки аксона. Потенціал дії регенерується у вузлах Ранв’є, що забезпечує сальтаторне проведення.",
  "У хімічному синапсі надходження потенціалу дії запускає процеси вивільнення нейромедіатора.",
];
const stages = [
  "Надходження потенціалу дії",
  "Вивільнення нейромедіатора",
  "Дифузія через синаптичну щілину",
  "Зв’язування з рецепторами",
  "Постсинаптична відповідь",
];
const stageTexts = [
  "Електричний сигнал досягає пресинаптичного закінчення.",
  "Вхід кальцію сприяє злиттю везикул із мембраною і вивільненню нейромедіатора.",
  "Молекули нейромедіатора дифундують через простір між клітинами.",
  "Нейромедіатор зв’язується з відповідними рецепторами постсинаптичної клітини.",
  "Відповідь залежить від типу рецептора; вона не обов’язково спричиняє новий потенціал дії.",
];
export default function Neural({
  go,
}: {
  go: (page: string, p?: number) => void;
}) {
  const [tab, setTab] = useState(0),
    [part, setPart] = useState(0),
    [running, setRunning] = useState(false),
    [progress, setProgress] = useState(0),
    [myelin, setMyelin] = useState(true);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(
      () =>
        setProgress((p) => {
          if (p >= 100) {
            setRunning(false);
            return 100;
          }
          return Math.min(100, p + (tab === 1 ? 0.35 : myelin ? 0.8 : 0.35));
        }),
      30,
    );
    return () => clearInterval(t);
  }, [running, myelin, tab]);
  const stage = Math.min(4, Math.floor(progress / 20));
  return (
    <>
      <div className="page-title">
        <div>
          <span className="eyebrow">ЛАБОРАТОРІЯ 02 / КЛІТИНИ ТА СИГНАЛИ</span>
          <h1>Neural Lab</h1>
          <p>Один імпульс. Мільярди можливих взаємодій.</p>
        </div>
        <span className="badge">Інтерактивна модель</span>
      </div>
      <div className="tabs">
        {["Нейрон і сигнал", "Синаптична передача"].map((x, i) => (
          <button
            className={tab === i ? "active" : ""}
            key={x}
            onClick={() => {
              setTab(i);
              setRunning(false);
              setProgress(0);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="experiment-layout">
        <section className="panel large-visual">
          <div className="model-top">
            <span>{tab === 0 ? "Будова нейрона" : "Хімічний синапс"}</span>
            <span className="badge">{Math.round(progress)}%</span>
          </div>
          {tab === 0 ? (
            <>
              <svg
                viewBox="0 0 800 330"
                className="neuron"
                aria-label="Схема нейрона"
              >
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <g stroke="#9686d9" strokeWidth="4" fill="none">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <path
                      key={i}
                      onClick={() => setPart(0)}
                      d={`M 180 165 Q 100 ${20 + i * 65} 35 ${20 + i * 65} M 90 ${30 + i * 60} L 55 ${5 + i * 60}`}
                    />
                  ))}
                  <path
                    d="M225 165H680 M680 165L745 90 M680 165L760 165 M680 165L745 240"
                    onClick={() => setPart(3)}
                  />
                </g>
                <ellipse
                  cx="185"
                  cy="165"
                  rx="58"
                  ry="55"
                  fill="#302648"
                  stroke="#aa96f6"
                  strokeWidth="3"
                  onClick={() => setPart(1)}
                />
                <circle
                  cx="185"
                  cy="165"
                  r="23"
                  fill="#8f7ce0"
                  onClick={() => setPart(2)}
                />
                {myelin &&
                  [300, 380, 460, 540].map((x) => (
                    <rect
                      key={x}
                      onClick={() => setPart(4)}
                      x={x}
                      y="146"
                      width="60"
                      height="38"
                      rx="18"
                      fill="#4a6e7e"
                      stroke="#76d6d3"
                      strokeWidth="2"
                    />
                  ))}
                {[90, 165, 240].map((y) => (
                  <circle
                    key={y}
                    cx={y === 165 ? 760 : 745}
                    cy={y}
                    r="10"
                    fill="#c6a6f7"
                    onClick={() => setPart(5)}
                  />
                ))}
                {progress > 0 && (
                  <>
                    <circle
                      cx={240 + progress * 4.4}
                      cy="165"
                      r="15"
                      fill="#c7fbef"
                      filter="url(#glow)"
                    />
                    <circle
                      cx={240 + progress * 4.4}
                      cy="165"
                      r="6"
                      fill="#ddfff7"
                    />
                  </>
                )}
                <text x="80" y="300" fill="#a0acc2">
                  Вхідні сигнали
                </text>
                <text x="370" y="300" fill="#a0acc2">
                  Проведення імпульсу →
                </text>
                <text x="650" y="300" fill="#a0acc2">
                  Передавання
                </text>
              </svg>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={myelin}
                  onChange={(e) => {
                    setMyelin(e.target.checked);
                    setProgress(0);
                    setRunning(false);
                  }}
                />{" "}
                Мієлінізований аксон
              </label>
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 800 330"
                className="neuron"
                aria-label="Етапи синаптичної передачі"
              >
                <path
                  d="M80 20H720V100Q400 155 80 100Z"
                  fill="#2e2944"
                  stroke="#a193f7"
                  strokeWidth="2"
                />
                <path
                  d="M80 245Q400 200 720 245V320H80Z"
                  fill={stage === 4 ? "#23555b" : "#162f3d"}
                  stroke="#65d4d1"
                  strokeWidth="2"
                />
                {[200, 300, 400, 500, 600].map((x, i) => (
                  <g key={x}>
                    <circle
                      cx={x}
                      cy={stage < 2 ? 80 : stage === 2 ? 155 : 220}
                      r="7"
                      fill="#e2c582"
                    />
                    <path
                      d={`M${x - 12} 230v-15h24v15`}
                      fill="none"
                      stroke={stage >= 3 ? "#e2c582" : "#65d4d1"}
                      strokeWidth="4"
                    />
                    {stage < 2 && (
                      <circle
                        cx={x}
                        cy="80"
                        r="18"
                        fill="none"
                        stroke="#a193f7"
                      />
                    )}
                  </g>
                ))}
                <text x="85" y="180" fill="#a0acc2">
                  Синаптична щілина
                </text>
              </svg>
              <h3>
                {stage + 1}. {stages[stage]}
              </h3>
            </>
          )}
          <div className="progress">
            <i style={{ width: progress + "%" }} />
          </div>
          <div className="controls">
            <button
              className="primary"
              onClick={() => {
                if (progress >= 100) setProgress(0);
                setRunning(!running);
              }}
            >
              {running ? "Ⅱ Пауза" : "▷ Запустити"}
            </button>
            <button
              onClick={() => {
                setProgress(0);
                setRunning(true);
              }}
            >
              ↻ Повторити
            </button>
            <button
              onClick={() => {
                setProgress(0);
                setRunning(false);
              }}
            >
              Скинути
            </button>
            {tab === 1 && (
              <button
                onClick={() => {
                  setRunning(false);
                  setProgress((p) =>
                    Math.min(100, (Math.floor(p / 20) + 1) * 20),
                  );
                }}
              >
                Наступний етап →
              </button>
            )}
          </div>
          <p className="caption">
            Концептуальна анімація. Її швидкість і масштаб не є фізіологічними
            вимірюваннями.
          </p>
        </section>
        <aside className="panel info-panel">
          <span className="eyebrow">ЯК ЦЕ ПРАЦЮЄ</span>
          {tab === 0 ? (
            <>
              <h2>{parts[part]}</h2>
              <p>{descriptions[part]}</p>
              <div className="part-list">
                {parts.map((x, i) => (
                  <button
                    className={part === i ? "selected" : ""}
                    onClick={() => setPart(i)}
                    key={x}
                  >
                    {String(i + 1).padStart(2, "0")} <span>{x}</span>
                  </button>
                ))}
              </div>
              <p className="caption">
                Без мієліну імпульс послідовно регенерується вздовж мембрани. З
                мієліном — у вузлах між сегментами оболонки.
              </p>
            </>
          ) : (
            <>
              <h2>{stages[stage]}</h2>
              <p>{stageTexts[stage]}</p>
              {stages.map((s, i) => (
                <button
                  key={s}
                  className={"stage " + (stage === i ? "selected" : "")}
                  onClick={() => {
                    setRunning(false);
                    setProgress(i * 20);
                  }}
                >
                  {i + 1}. {s}
                </button>
              ))}
            </>
          )}
          <div className="callout">
            <h4>Від синапсів до навчання</h4>
            <p>
              Досвід може змінювати ефективність синапсів. Когнітивні процеси
              залежать від мереж, а не одного нейрона.
            </p>
            <button className="text-link" onClick={() => go("cognitive", 3)}>
              Дослідити навчання ↗
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
