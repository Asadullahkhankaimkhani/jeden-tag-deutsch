import { create } from "zustand";
import * as repo from "@/database/repository";
type State = {
  ready: boolean;
  goal: number;
  dashboard: {
    learned: number;
    due: number;
    todayNew: number;
    completed: number;
  };
  streak: number;
  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  setGoal: (n: number) => Promise<void>;
};
export const useLearningStore = create<State>((set, get) => ({
  ready: false,
  goal: 10,
  dashboard: { learned: 0, due: 0, todayNew: 10, completed: 0 },
  streak: 0,
  hydrate: async () => {
    const goal = await repo.getSetting("goal", 10);
    set({ goal, ready: true });
    await get().refresh();
  },
  refresh: async () => {
    const { goal } = get();
    const [dashboard, streak] = await Promise.all([
      repo.getDashboard(goal),
      repo.getStreak(),
    ]);
    set({ dashboard, streak });
  },
  setGoal: async (goal) => {
    await repo.setSetting("goal", goal);
    set({ goal });
    await get().refresh();
  },
}));
