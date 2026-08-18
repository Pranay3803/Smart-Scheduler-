import { create } from 'zustand';

export type TaskStatus = 'todo' | 'in_progress' | 'done';

type Task = {
  id: string;
  title: string;
  status: TaskStatus;
};

type TaskState = {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
};

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  setTasks: (tasks) => set({ tasks })
}));
