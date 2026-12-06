import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Brain,
  Activity,
  Network,
  ArrowUpRight,
  ArrowRight,
  House,
  Info,
  Menu,
  Sparkles,
  Compass,
} from "lucide-react";
import { motion } from "framer-motion";
import BrainLab, { BrainScene } from "./Brain";
import Neural from "./Neural";
import Cognitive from "./Cognitive";
import "./style.css";
const labs = [
  {
    id: "brain",
    name: "Brain Explorer",
    title: "Почніть із будови.",
    text: "Відкрийте структури мозку та зв’язки між ними.",
    icon: Brain,
    tag: "АНАТОМІЯ",
    color: "#a193f7",
  },
  {
    id: "neural",
    name: "Neural Lab",
    title: "Простежте за сигналом.",
    text: "Дізнайтеся, як нейрони передають інформацію.",
    icon: Activity,
    tag: "НЕЙРОННІ МЕХАНІЗМИ",
    color: "#65d4d1",
  },
  {
    id: "cognitive",
    name: "Cognitive Lab",
    title: "Дослідіть власне мислення.",
    text: "Експериментуйте з пам’яттю, увагою та сприйняттям.",
    icon: Network,
    tag: "КОГНІТИВНІ ПРОЦЕСИ",
    color: "#edb985",
  },
];
function App() {
  const [page, setPage] = useState(() => {
      const p = location.hash.slice(1);
      return ["home", "brain", "neural", "cognitive"].includes(p) ? p : "home";
    }),
    [structure, setStructure] = useState(0),
    [process, setProcess] = useState(0),
    [menu, setMenu] = useState(false);
  function go(p: string, i?: number) {
    setPage(p);
    location.hash = p;
    if (i !== undefined) {
      if (p === "brain") setStructure(i);
      if (p === "cognitive") setProcess(i);
    }
    setMenu(false);
    window.scrollTo(0, 0);
  }
  React.useEffect(() => {
    const handler = () => {
      const p = location.hash.slice(1);
      if (["home", "brain", "neural", "cognitive"].includes(p)) setPage(p);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  return (
    <div className="app-shell">
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <a href="#home" className="brand" onClick={() => go("home")}>
          <span className="brand-mark">
            <Network size={23} />
          </span>
          NEUROSPACE<span className="brand-period">.</span>
        </a>
        <div className="sidebar-caption">ПРОСТІР ДОСЛІДЖЕНЬ</div>
        <nav>
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => go("home")}
          >
            <House size={18} />
            Огляд<span>↗</span>
          </button>
          <div className="nav-label">ЛАБОРАТОРІЇ</div>
          {labs.map((l, i) => (
            <button
              key={l.id}
              className={page === l.id ? "active" : ""}
              onClick={() => go(l.id)}
            >
              <l.icon size={19} />
              {l.name}
              <small>0{i + 1}</small>
            </button>
          ))}
        </nav>
      </aside>
      <div className="main-shell">
        <header>
          <button
            className="mobile-menu"
            aria-label="Відкрити навігацію"
            onClick={() => setMenu(!menu)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            Простір досліджень <span>/</span>{" "}
            <b>
              {page === "home"
                ? "Огляд"
                : labs.find((l) => l.id === page)?.name}
            </b>
          </div>
        </header>
        <main>
          {page === "home" ? (
            <>
              <section className="hero">
                <div className="hero-copy">
                  <motion.h1
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    Усередині мозку.
                    <br />
                    <em>На межі відкриттів.</em>
                  </motion.h1>
                  <p>
                    Досліджуй мозок. Відкривай нейронні механізми.
                    <br className="desktop-break" /> Пізнавай мислення — через
                    власний досвід.
                  </p>
                  <button
                    className="primary hero-cta"
                    onClick={() => go("brain")}
                  >
                    Почати дослідження <ArrowRight size={18} />
                  </button>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <BrainScene hero />
                </div>
              </section>
              <section className="labs-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">ТРИ РІВНІ. ОДНА СИСТЕМА.</span>
                    <h2>Оберіть напрям дослідження</h2>
                  </div>
                  <span className="muted">
                    Від будови до мислення <ArrowUpRight size={17} />
                  </span>
                </div>
                <div className="lab-cards">
                  {labs.map((l, i) => (
                    <button
                      key={l.id}
                      className="lab-card"
                      style={{ "--accent": l.color } as React.CSSProperties}
                      onClick={() => go(l.id)}
                    >
                      <div className="card-top">
                        <span className="lab-icon">
                          <l.icon size={27} />
                        </span>
                        <span className="lab-number">0{i + 1}</span>
                      </div>
                      <span className="card-eyebrow">{l.tag}</span>
                      <h3>{l.name}</h3>
                      <p>{l.text}</p>
                      <div className="card-bottom">
                        <span>
                          {i === 0
                            ? "Інтерактивна 3D-модель"
                            : i === 1
                              ? "Нейрони та синапси"
                              : "Експерименти та схеми"}
                        </span>
                        <ArrowUpRight size={21} />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : page === "brain" ? (
            <BrainLab selected={structure} setSelected={setStructure} go={go} />
          ) : page === "neural" ? (
            <Neural go={go} />
          ) : (
            <Cognitive process={process} setProcess={setProcess} go={go} />
          )}
        </main>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
