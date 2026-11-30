import { FormEvent, useEffect, useMemo, useState } from "react";
import { loadTasks, saveTasks } from "./storage";
import { TRACKS, type Filter, type Task, type Track } from "./types";

const trackOrder: Track[] = ["foundations", "building", "career"];
const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "进行中" },
  { value: "done", label: "已完成" }
];

function localDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function calculateProgress(tasks: Task[], track?: Track) {
  const scoped = track ? tasks.filter((task) => task.track === track) : tasks;
  if (scoped.length === 0) {
    return 0;
  }
  return Math.round(
    (scoped.filter((task) => task.done).length / scoped.length) * 100
  );
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [track, setTrack] = useState<Track>("building");
  const [dueDate, setDueDate] = useState(localDate(7));

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const completed = tasks.filter((task) => task.done).length;
  const overallProgress = calculateProgress(tasks);
  const today = localDate();
  const nextTask = tasks.find((task) => !task.done);

  const visibleTasks = useMemo(() => {
    const scoped = tasks.filter((task) => {
      if (filter === "active") return !task.done;
      if (filter === "done") return task.done;
      return true;
    });

    return scoped.sort((a, b) => {
      if (a.done !== b.done) return Number(a.done) - Number(b.done);
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [filter, tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      track,
      dueDate,
      done: false,
      createdAt: new Date().toISOString()
    };

    setTasks((current) => [...current, newTask]);
    setTitle("");
    setFilter("all");
  }

  function toggleTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  function removeTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main" aria-label="回到主要内容">
          <span className="brand-mark">AC</span>
          <span>AI Career Sprint</span>
        </a>
        <span className="edition">作品集冲刺 · 01</span>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">从学习任务到可展示的 AI 项目</p>
            <h1>
              把求职目标，
              <br />
              拆成今天
              <br />
              <span>能做完的事。</span>
            </h1>
            <p className="hero-intro">
              这是一个面向 AI 应用开发岗位的学习冲刺板。管理基础学习、
              项目交付和求职行动，让每次投入都留下可验证的进度。
            </p>
            <a className="primary-link" href="#task-composer">
              添加下一个行动
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <aside className="progress-panel" aria-label="总体进度">
            <div className="progress-heading">
              <span>冲刺进度</span>
              <strong>{overallProgress}%</strong>
            </div>
            <div
              className="progress-ring"
              style={{ "--progress": `${overallProgress * 3.6}deg` } as React.CSSProperties}
              role="progressbar"
              aria-label="总体进度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overallProgress}
            >
              <div>
                <strong>{completed}</strong>
                <span>/ {tasks.length} 项</span>
              </div>
            </div>
            <div className="next-action">
              <span>下一个关键动作</span>
              <p>{nextTask?.title ?? "所有任务已完成，准备下一轮冲刺。"}</p>
            </div>
          </aside>
        </section>

        <section className="track-grid" aria-label="能力方向进度">
          {trackOrder.map((trackKey, index) => {
            const metadata = TRACKS[trackKey];
            const trackTasks = tasks.filter((task) => task.track === trackKey);
            const progress = calculateProgress(tasks, trackKey);

            return (
              <article className={`track-card track-${trackKey}`} key={trackKey}>
                <div className="track-topline">
                  <span>0{index + 1}</span>
                  <span>
                    {trackTasks.filter((task) => task.done).length}/
                    {trackTasks.length} 完成
                  </span>
                </div>
                <h2>{metadata.label}</h2>
                <p>{metadata.description}</p>
                <div
                  className="track-progress"
                  role="progressbar"
                  aria-label={`${metadata.label}完成度`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <span style={{ width: `${progress}%` }} />
                </div>
              </article>
            );
          })}
        </section>

        <div className="workspace">
          <section className="task-section" aria-labelledby="task-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">本周行动</p>
                <h2 id="task-heading">任务清单</h2>
              </div>
              <div className="filters" aria-label="筛选任务">
                {filters.map((item) => (
                  <button
                    className={filter === item.value ? "active" : ""}
                    key={item.value}
                    onClick={() => setFilter(item.value)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <form className="task-composer" id="task-composer" onSubmit={addTask}>
              <label className="title-field">
                <span>新任务</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="例如：完成第一版项目 README"
                  maxLength={100}
                />
              </label>
              <label>
                <span>方向</span>
                <select
                  value={track}
                  onChange={(event) => setTrack(event.target.value as Track)}
                >
                  {trackOrder.map((trackKey) => (
                    <option key={trackKey} value={trackKey}>
                      {TRACKS[trackKey].label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>截止日期</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  required
                />
              </label>
              <button className="add-button" type="submit">
                <span aria-hidden="true">＋</span>
                添加
              </button>
            </form>

            <div className="task-list">
              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <span>✓</span>
                  <h3>这里已经清空了</h3>
                  <p>切换筛选条件，或者添加一项新的求职行动。</p>
                </div>
              ) : (
                visibleTasks.map((task) => (
                  <article
                    className={`task-row ${task.done ? "is-done" : ""}`}
                    key={task.id}
                  >
                    <button
                      className="check-button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={task.done ? "标记为未完成" : "标记为已完成"}
                      aria-pressed={task.done}
                      type="button"
                    >
                      {task.done ? "✓" : ""}
                    </button>
                    <div className="task-content">
                      <button
                        className="task-title"
                        onClick={() => toggleTask(task.id)}
                        type="button"
                      >
                        {task.title}
                      </button>
                      <div className="task-meta">
                        <span className={`track-badge badge-${task.track}`}>
                          {TRACKS[task.track].label}
                        </span>
                        <span
                          className={
                            !task.done && task.dueDate < today
                              ? "due-date overdue"
                              : "due-date"
                          }
                        >
                          {!task.done && task.dueDate < today
                            ? "已逾期 · "
                            : "截止 "}
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                    <button
                      className="delete-button"
                      onClick={() => removeTask(task.id)}
                      aria-label={`删除任务：${task.title}`}
                      type="button"
                    >
                      ×
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

          <aside className="side-column">
            <section className="side-card pitch-card">
              <p className="eyebrow">求职叙事</p>
              <h2>让作品替你回答问题</h2>
              <ol>
                <li>
                  <span>01</span>
                  我发现了什么问题？
                </li>
                <li>
                  <span>02</span>
                  我如何验证并实现方案？
                </li>
                <li>
                  <span>03</span>
                  上线后产生了什么结果？
                </li>
              </ol>
            </section>

            <section className="side-card roadmap-card">
              <div className="roadmap-label">下一里程碑</div>
              <h2>接入 AI 周计划</h2>
              <p>
                用服务端接口保护 API Key，根据你的目标生成下一周任务。
              </p>
              <div className="tech-tags">
                <span>Serverless</span>
                <span>AI API</span>
                <span>Prompt</span>
              </div>
            </section>

            <p className="storage-note">
              数据保存在当前浏览器中。清理站点数据会重置任务。
            </p>
          </aside>
        </div>
      </main>

      <footer>
        <span>AI Career Sprint · 2026</span>
        <span>Built with React + TypeScript</span>
      </footer>
    </div>
  );
}

export default App;
