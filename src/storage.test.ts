import { beforeEach, describe, expect, it } from "vitest";
import { createSeedTasks, loadTasks, saveTasks, STORAGE_KEY } from "./storage";

describe("task storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns starter tasks when storage is empty", () => {
    expect(loadTasks()).toHaveLength(createSeedTasks().length);
  });

  it("round-trips valid tasks through localStorage", () => {
    const tasks = createSeedTasks().slice(0, 2);
    saveTasks(tasks);

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")).toHaveLength(2);
    expect(loadTasks()).toEqual(tasks);
  });

  it("recovers from malformed storage", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");
    expect(loadTasks()).toHaveLength(createSeedTasks().length);
  });

  it("drops invalid task records while keeping valid ones", () => {
    const validTask = createSeedTasks()[0];
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([validTask, { title: "missing fields" }])
    );

    expect(loadTasks()).toEqual([validTask]);
  });
});
