// src/types/index.ts
export interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  completedAt: Date | null;
}

export interface DeletionTimer {
  timerId: number
  timeLeft: number
}

export interface ActivityEvent {
  id: number;
  taskId: number;
  taskTitle: string;
  action: 'create' | 'update' | 'delete' | 'toggle';
  timestamp: Date;
}

export type TaskFilter = 'all' | 'active' | 'completed';