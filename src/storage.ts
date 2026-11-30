import type { Task, Track } from "./types";

export const STORAGE_KEY = "ai-career-board:v1";

const validTracks: Track[] = ["foundations", "building", "career"];

function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createSeedTasks(): Task[] {
  const now = new Date().toISOString();

  return [
    {
      id: "seed-1",
      title: "完成 Python 数据处理小练习",
      track: "foundations",
      dueDate: dateAfter(3),
      done: false,
      createdAt: now
    },
    {
      id: "seed-2",
      title: "理解 LLM、Prompt、RAG 和 Agent 的区别",
      track: "foundations",
      dueDate: dateAfter(7),
      done: false,
      createdAt: now
    },
    {
      id: "seed-3",
      title: "将求职冲刺板发布到 GitHub Pages",
      track: "building",
      dueDate: dateAfter(2),
      done: false,
      createdAt: now
    },
    {
      id: "seed-4",
      title: "补充 README：问题、方案、技术选型与结果",
      track: "building",
      dueDate: dateAfter(5),
      done: false,
      createdAt: now
    },
    {
      id: "seed-5",
      title: "整理一个 STAR 项目叙事",
      track: "career",
      dueDate: dateAfter(9),
      done: false,
      createdAt: now
    },
    {
      id: "seed-6",
      title: "更新简历并加入在线作品链接",
      track: "career",
      dueDate: dateAfter(12),
      done: false,
      createdAt: now
    }
  ];
}

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") {
    return false;
  }

  const task = value as Record<string, unknown>;

  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    task.title.trim().length > 0 &&
    typeof task.track === "string" &&
    validTracks.includes(task.track as Track) &&
    typeof task.dueDate === "string" &&
    !Number.isNaN(Date.parse(`${task.dueDate}T00:00:00`)) &&
    typeof task.done === "boolean" &&
    typeof task.createdAt === "string"
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeedTasks();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return createSeedTasks();
    }

    return parsed.filter(isTask);
  } catch {
    return createSeedTasks();
  }
}

export function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
