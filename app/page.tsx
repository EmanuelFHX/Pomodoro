"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type Mode = "focus" | "shortBreak";

const modeCopy = {
  focus: {
    label: "Foco",
    eyebrow: "Hora de proteger sua atenção",
    dot: "var(--tomato)",
  },
  shortBreak: {
    label: "Descanso",
    eyebrow: "Respire, alongue, volte melhor",
    dot: "var(--mint)",
  },
};

const recentSeed = [
  { type: "Foco", duration: "25:00", time: "Hoje, 16:00", icon: "🎯" },
  { type: "Descanso curto", duration: "05:00", time: "Hoje, 15:35", icon: "☕" },
  { type: "Foco", duration: "25:00", time: "Hoje, 15:10", icon: "🎯" },
  { type: "Descanso curto", duration: "05:00", time: "Hoje, 14:45", icon: "☕" },
];

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function Home() {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [cyclesUntilLongBreak, setCyclesUntilLongBreak] = useState(4);
  const [mode, setMode] = useState<Mode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [cycle, setCycle] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [completedFocus, setCompletedFocus] = useState(6);
  const [completedBreaks, setCompletedBreaks] = useState(6);
  const [recent, setRecent] = useState(recentSeed);

  const activeMinutes = mode === "focus" ? focusMinutes : breakMinutes;
  const progress = useMemo(() => {
    const total = activeMinutes * 60;
    return total > 0 ? 1 - secondsLeft / total : 0;
  }, [activeMinutes, secondsLeft]);

  const focusedTotalMinutes = completedFocus * focusMinutes;
  const focusedHours = Math.floor(focusedTotalMinutes / 60);
  const focusedMinutes = focusedTotalMinutes % 60;

  useEffect(() => {
    const saved = window.localStorage.getItem("tomato-pomodoro-settings");
    if (!saved) return;
    const parsed = JSON.parse(saved);
    setFocusMinutes(parsed.focusMinutes ?? 25);
    setBreakMinutes(parsed.breakMinutes ?? 5);
    setLongBreakMinutes(parsed.longBreakMinutes ?? 15);
    setCyclesUntilLongBreak(parsed.cyclesUntilLongBreak ?? 4);
    setSecondsLeft((parsed.focusMinutes ?? 25) * 60);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current > 1) return current - 1;
        completeSession();
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, focusMinutes, breakMinutes, cycle]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        setIsRunning((value) => !value);
      }
      if (event.key.toLowerCase() === "p") skipSession();
      if (event.key.toLowerCase() === "s") resetTimer();
      if (event.key.toLowerCase() === "c") {
        document.getElementById("quick-settings")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, focusMinutes, breakMinutes]);

  function addRecent(type: string, duration: string, icon: string) {
    const now = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    setRecent((items) => [
      { type, duration, time: `Hoje, ${now}`, icon },
      ...items.slice(0, 3),
    ]);
  }

  function completeSession() {
    if (mode === "focus") {
      setCompletedFocus((value) => value + 1);
      addRecent("Foco", `${focusMinutes.toString().padStart(2, "0")}:00`, "🎯");
      setMode("shortBreak");
      setSecondsLeft(breakMinutes * 60);
    } else {
      setCompletedBreaks((value) => value + 1);
      addRecent(
        cycle % cyclesUntilLongBreak === 0 ? "Descanso longo" : "Descanso curto",
        `${breakMinutes.toString().padStart(2, "0")}:00`,
        "☕",
      );
      setCycle((value) => (value >= cyclesUntilLongBreak ? 1 : value + 1));
      setMode("focus");
      setSecondsLeft(focusMinutes * 60);
    }
    setIsRunning(false);
  }

  function skipSession() {
    setIsRunning(false);
    if (mode === "focus") {
      setMode("shortBreak");
      setSecondsLeft(breakMinutes * 60);
    } else {
      setMode("focus");
      setCycle((value) => (value >= cyclesUntilLongBreak ? 1 : value + 1));
      setSecondsLeft(focusMinutes * 60);
    }
  }

  function resetTimer() {
    setIsRunning(false);
    setSecondsLeft(activeMinutes * 60);
  }

  function saveSettings() {
    const next = {
      focusMinutes,
      breakMinutes,
      longBreakMinutes,
      cyclesUntilLongBreak,
    };
    window.localStorage.setItem("tomato-pomodoro-settings", JSON.stringify(next));
    setSecondsLeft((mode === "focus" ? focusMinutes : breakMinutes) * 60);
    setIsRunning(false);
  }

  function chooseMode(nextMode: Mode) {
    setMode(nextMode);
    setIsRunning(false);
    setSecondsLeft((nextMode === "focus" ? focusMinutes : breakMinutes) * 60);
  }

  return (
    <main className="shell">
      <section className="hero">
        <aside className="sidebar glass">
          <a className="brand" href="#timer" aria-label="Pomodoro início">
            <span className="tomato-mini">🍅</span>
            <span>Pomodoro</span>
          </a>

          <nav className="nav-list" aria-label="Navegação do aplicativo">
            {[
              ["⏱", "Timer"],
              ["📊", "Estatísticas"],
              ["↩", "Histórico"],
              ["◎", "Metas"],
              ["⚙", "Configurações"],
            ].map(([icon, label], index) => (
              <a className={index === 0 ? "active" : ""} href={`#${label}`} key={label}>
                <span>{icon}</span>
                {label}
              </a>
            ))}
          </nav>

          <div className="quote-card">
            <span>“</span>
            <p>Distração custa caro. Foco gera liberdade.</p>
            <small>– Autor desconhecido</small>
          </div>

          <div className="sleepy-tomato" aria-hidden="true">
            🍅
          </div>
        </aside>

        <section className="timer-stage" id="timer">
          <div className="top-actions" aria-label="Ações rápidas">
            <button type="button">▥</button>
            <button type="button">⚙</button>
            <button type="button">☾</button>
          </div>

          <div className="mode-switch" role="tablist" aria-label="Modo do timer">
            <button
              className={mode === "focus" ? "selected" : ""}
              onClick={() => chooseMode("focus")}
              type="button"
            >
              🎯 Foco
            </button>
            <button
              className={mode === "shortBreak" ? "selected rest" : ""}
              onClick={() => chooseMode("shortBreak")}
              type="button"
            >
              ☕ Descanso
            </button>
          </div>

          <div className="cycle-pill">
            <span style={{ background: modeCopy[mode].dot }} />
            Ciclo {cycle} de {cyclesUntilLongBreak}
          </div>

          <div
            className="timer-ring"
            style={{ "--progress": `${progress * 360}deg` } as CSSProperties}
            aria-label={`${formatTime(secondsLeft)} restantes em ${modeCopy[mode].label}`}
          >
            <div className="ring-dot" />
            <div className="timer-face">
              <span className="tomato-face" aria-hidden="true">
                🍅
              </span>
              <strong>{formatTime(secondsLeft)}</strong>
              <em>{modeCopy[mode].label}</em>
              <small>{modeCopy[mode].eyebrow}</small>
            </div>
          </div>

          <div className="controls">
            <button className="primary" onClick={() => setIsRunning((value) => !value)} type="button">
              <span>{isRunning ? "⏸" : "▶"}</span>
              {isRunning ? "Pausar" : "Iniciar"}
            </button>
            <button className="ghost" onClick={skipSession} type="button">
              ↻ Pular
            </button>
          </div>
        </section>

        <aside className="right-rail">
          <section className="panel glass" id="quick-settings">
            <div className="panel-title">
              <h2>Configuração rápida</h2>
              <span>☷</span>
            </div>

            <label>
              <span>
                <i className="dot tomato" />
                Foco
              </span>
              <input
                min="1"
                max="90"
                type="number"
                value={focusMinutes}
                onChange={(event) => setFocusMinutes(Number(event.target.value))}
              />
              <em>min</em>
            </label>

            <label>
              <span>
                <i className="dot mint" />
                Descanso curto
              </span>
              <input
                min="1"
                max="45"
                type="number"
                value={breakMinutes}
                onChange={(event) => setBreakMinutes(Number(event.target.value))}
              />
              <em>min</em>
            </label>

            <label>
              <span>
                <i className="dot blue" />
                Descanso longo
              </span>
              <input
                min="1"
                max="60"
                type="number"
                value={longBreakMinutes}
                onChange={(event) => setLongBreakMinutes(Number(event.target.value))}
              />
              <em>min</em>
            </label>

            <label>
              <span>Ciclos até descanso longo</span>
              <input
                min="2"
                max="8"
                type="number"
                value={cyclesUntilLongBreak}
                onChange={(event) => setCyclesUntilLongBreak(Number(event.target.value))}
              />
              <em>ciclos</em>
            </label>

            <button className="save" onClick={saveSettings} type="button">
              Salvar configurações
            </button>
          </section>

          <section className="panel glass shortcuts">
            <h2>Atalhos</h2>
            {[
              ["▷", "Iniciar / Pausar", "Space"],
              ["↻", "Pular", "P"],
              ["□", "Parar", "S"],
              ["⚙", "Configurações", "C"],
            ].map(([icon, label, key]) => (
              <div key={label}>
                <span>{icon}</span>
                <p>{label}</p>
                <kbd>{key}</kbd>
              </div>
            ))}
          </section>
        </aside>
      </section>

      <section className="overview glass" id="Estatísticas">
        <h2>Visão geral de hoje</h2>
        <div className="stat-grid">
          <article>
            <span className="badge red">⏱</span>
            <p>Sessões</p>
            <strong>{completedFocus}</strong>
            <small>↑ 2 vs ontem</small>
          </article>
          <article>
            <span className="badge green">◷</span>
            <p>Tempo focado</p>
            <strong>
              {focusedHours}h {focusedMinutes.toString().padStart(2, "0")}
            </strong>
            <small>↑ 30m vs ontem</small>
          </article>
          <article>
            <span className="badge blue">☕</span>
            <p>Descansos</p>
            <strong>{completedBreaks}</strong>
            <small>↑ 2 vs ontem</small>
          </article>
          <article>
            <span className="badge orange">🔥</span>
            <p>Sequência</p>
            <strong>4 dias</strong>
            <small>🔥 Melhor: 7 dias</small>
          </article>
        </div>
      </section>

      <section className="analytics">
        <article className="chart-card glass">
          <div className="card-heading">
            <h2>Foco ao longo do dia</h2>
            <button type="button">Hoje⌄</button>
          </div>
          <div className="bar-chart" aria-label="Gráfico de minutos focados por hora">
            {[0, 0, 0, 0, 0, 28, 58, 0, 43, 0, 51, 0, 27, 42].map((value, index) => (
              <span key={index} style={{ height: `${Math.max(value, 2)}%` }} />
            ))}
          </div>
          <div className="axis">
            <span>00</span>
            <span>04</span>
            <span>08</span>
            <span>12</span>
            <span>16</span>
            <span>20</span>
            <span>24h</span>
          </div>
        </article>

        <article className="chart-card glass distribution">
          <h2>Distribuição de sessões</h2>
          <div className="donut-wrap">
            <div className="donut">
              <strong>{completedFocus}</strong>
              <span>sessões</span>
            </div>
            <div className="legend">
              <p>
                <i className="dot tomato" /> Foco <span>4 (66%)</span>
              </p>
              <p>
                <i className="dot mint" /> Descanso <span>2 (34%)</span>
              </p>
            </div>
          </div>
        </article>
      </section>

      <section className="history glass" id="Histórico">
        <div className="card-heading">
          <h2>Sessões recentes</h2>
          <button type="button">Ver todo histórico</button>
        </div>
        <div className="session-list">
          {recent.map((item, index) => (
            <article key={`${item.type}-${item.time}-${index}`}>
              <span className={item.type.includes("Foco") ? "session-icon focus" : "session-icon rest"}>
                {item.icon}
              </span>
              <strong>{item.type}</strong>
              <p>{item.duration}</p>
              <small>{item.time}</small>
              <em>✓</em>
            </article>
          ))}
        </div>
      </section>

      <footer>
        <span>🍅</span>
        Pequenos ciclos. <strong>Grandes resultados.</strong>
      </footer>
    </main>
  );
}
