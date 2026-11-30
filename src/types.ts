export type Track = "foundations" | "building" | "career";

export type Filter = "all" | "active" | "done";

export interface Task {
  id: string;
  title: string;
  track: Track;
  dueDate: string;
  done: boolean;
  createdAt: string;
}

export const TRACKS: Record<
  Track,
  { label: string; shortLabel: string; description: string }
> = {
  foundations: {
    label: "AI 基础",
    shortLabel: "基础",
    description: "Python、数据处理与模型概念"
  },
  building: {
    label: "项目交付",
    shortLabel: "交付",
    description: "把想法变成可访问、可验证的作品"
  },
  career: {
    label: "求职行动",
    shortLabel: "求职",
    description: "简历、项目叙事与真实投递"
  }
};
