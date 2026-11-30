import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { STORAGE_KEY } from "./storage";

describe("AI career board", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it("renders starter tasks and progress", () => {
    render(<App />);

    expect(
      screen.getByRole("button", { name: "完成 Python 数据处理小练习" })
    ).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "总体进度" })).toBeVisible();
  });

  it("adds a task and saves it locally", async () => {
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText("例如：完成第一版项目 README"), {
      target: { value: "完成一次模拟面试" }
    });
    fireEvent.click(screen.getByRole("button", { name: "添加" }));

    expect(screen.getByText("完成一次模拟面试")).toBeInTheDocument();
    await waitFor(() => {
      expect(localStorage.getItem(STORAGE_KEY)).toContain("完成一次模拟面试");
    });
  });

  it("marks a task as complete and updates persistence", async () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: "标记为已完成" })[0]);

    expect(screen.getAllByRole("button", { name: "标记为未完成" })).toHaveLength(
      1
    );
    await waitFor(() => {
      const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      expect(storedTasks.some((task: { done: boolean }) => task.done)).toBe(true);
    });
  });
});
