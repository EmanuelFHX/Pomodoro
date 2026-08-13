"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type Mode = "focus" | "shortBreak";
type View = "timer" | "stats" | "history" | "goals" | "settings";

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

const navItems: Array<[View, string, string]> = [
  ["timer", "⏱", "Timer"],
  ["stats", "📊", "Estatísticas"],
  ["history", "↩", "Histórico"],
  ["goals", "◎", "Metas"],
  ["settings", "⚙", "Configurações"],
];

const hashToView: Record<string, View> = {
  timer: "timer",
  stats: "stats",
  statistics: "stats",
  history: "history",
  goals: "goals",
  settings: "settings",
};

function getViewFromLocation() {
  if (typeof window === "undefined") return "timer";

  const paramsView = window.location.search.replace("?view=", "");
  const hashView = window.location.hash.replace("#", "");

  return hashToView[paramsView] ?? hashToView[hashView] ?? "timer";
}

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

export default function PomodoroApp({ initialView = "timer" }: { initialView?: View }) {
  const [activeView, setActiveView] = useState<View>(initialView);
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
    const syncHash = () => {
      setActiveView(getViewFromLocation());
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("tomato-pomodoro-settings");
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);
      setFocusMinutes(parsed.focusMinutes ?? 25);
      setBreakMinutes(parsed.breakMinutes ?? 5);
      setLongBreakMinutes(parsed.longBreakMinutes ?? 15);
      setCyclesUntilLongBreak(parsed.cyclesUntilLongBreak ?? 4);
      setSecondsLeft((parsed.focusMinutes ?? 25) * 60);
    } catch {
      window.localStorage.removeItem("tomato-pomodoro-settings");
    }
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
        setActiveView("timer");
      }
      if (event.key.toLowerCase() === "p") skipSession();
      if (event.key.toLowerCase() === "s") resetTimer();
      if (event.key.toLowerCase() === "c") setActiveView("settings");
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
      ...items.slice(0, 7),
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
    setActiveView("timer");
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

  function navigate(view: View) {
    setActiveView(view);
    window.history.replaceState(null, "", `#${view}`);
  }

  return (
    <main className="shell">
      <div className="app-frame">
        <aside className="sidebar glass">
          <button className="brand" type="button" onClick={() => navigate("timer")}>
            <span className="tomato-mini">🍅</span>
            <span>Pomodoro</span>
          </button>

          <nav className="nav-list" aria-label="Navegação do aplicativo">
            {navItems.map(([view, icon, label]) => (
              <button
                className={activeView === view ? "active" : ""}
                key={view}
                onClick={() => navigate(view)}
                type="button"
              >
                <span>{icon}</span>
                {label}
              </button>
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

        <section className="content-area">
          {activeView === "timer" && (
            <section className="timer-layout">
              <section className="timer-stage" aria-label="Timer Pomodoro">
                <div className="top-actions" aria-label="Ações rápidas">
                  <button type="button" onClick={() => navigate("stats")}>
                    ▥
                  </button>
                  <button type="button" onClick={() => navigate("settings")}>
                    ⚙
                  </button>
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

              <aside className="right-rail compact-rail">
                <section className="panel glass">
                  <div className="panel-title">
                    <h2>Resumo do ciclo</h2>
                    <span>🍅</span>
                  </div>
                  <div className="mini-summary">
                    <p>
                      Próximo modo <strong>{mode === "focus" ? "Descanso" : "Foco"}</strong>
                    </p>
                    <p>
                      Foco hoje <strong>{completedFocus} sessões</strong>
                    </p>
                    <p>
                      Tempo focado{" "}
                      <strong>
                        {focusedHours}h {focusedMinutes.toString().padStart(2, "0")}
                      </strong>
                    </p>
                  </div>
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
          )}

          {activeView === "stats" && (
            <section className="view-stack">
              <header className="screen-header">
                <span>📊 Estatísticas</span>
                <h1>Visão geral de hoje</h1>
                <p>Acompanhe sessões, tempo focado e a distribuição do seu ritmo diário.</p>
              </header>

              <section className="overview glass">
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
            </section>
          )}

          {activeView === "history" && (
            <section className="view-stack">
              <header className="screen-header">
                <span>↩ Histórico</span>
                <h1>Sessões recentes</h1>
                <p>Veja a sequência dos ciclos concluídos e acompanhe seu padrão de foco.</p>
              </header>

              <section className="history glass">
                <div className="card-heading">
                  <h2>Hoje</h2>
                  <button type="button">Exportar</button>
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
            </section>
          )}

          {activeView === "goals" && (
            <section className="view-stack">
              <header className="screen-header">
                <span>◎ Metas</span>
                <h1>Metas de foco</h1>
                <p>Defina um norte simples para o dia e acompanhe seu progresso sem fricção.</p>
              </header>

              <section className="goals-grid">
                {[
                  ["🎯", "Meta diária", `${completedFocus}/8 sessões`, "75%"],
                  ["⏳", "Tempo focado", `${focusedHours}h ${focusedMinutes.toString().padStart(2, "0")}/4h`, "63%"],
                  ["🔥", "Sequência", "4/7 dias", "57%"],
                ].map(([icon, title, value, progressValue]) => (
                  <article className="goal-card glass" key={title}>
                    <span>{icon}</span>
                    <h2>{title}</h2>
                    <strong>{value}</strong>
                    <div className="goal-track">
                      <i style={{ width: progressValue }} />
                    </div>
                    <small>{progressValue} concluído</small>
                  </article>
                ))}
              </section>

              <section className="focus-note glass">
                <h2>Meta sugerida para amanhã</h2>
                <p>
                  Comece com 4 ciclos de foco pela manhã. É pequeno o bastante para caber no dia e grande o bastante
                  para mudar o jogo.
                </p>
              </section>
            </section>
          )}

          {activeView === "settings" && (
            <section className="view-stack">
              <header className="screen-header">
                <span>⚙ Configurações</span>
                <h1>Duração dos ciclos</h1>
                <p>Ajuste foco, descansos e quantidade de ciclos antes do descanso longo.</p>
              </header>

              <section className="settings-layout">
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
                  <h2>Preferências rápidas</h2>
                  <div>
                    <span>🔔</span>
                    <p>Som ao finalizar ciclo</p>
                    <kbd>On</kbd>
                  </div>
                  <div>
                    <span>🌙</span>
                    <p>Tema escuro</p>
                    <kbd>On</kbd>
                  </div>
                  <div>
                    <span>▶</span>
                    <p>Iniciar descanso automático</p>
                    <kbd>Off</kbd>
                  </div>
                </section>
              </section>
            </section>
          )}
        </section>
      </div>

      <footer>
        <span>🍅</span>
        Pequenos ciclos. <strong>Grandes resultados.</strong>
      </footer>
    </main>
  );
}
